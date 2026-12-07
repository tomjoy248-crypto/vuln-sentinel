#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs::OpenOptions;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc;
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use tauri::path::BaseDirectory;
use tauri::Manager;

const BACKEND_EXE: &str = "vuln-sentinel-backend.exe";

/// 上次启动时 WebView2 渲染进程被安全软件拦下的标记文件。
///
/// 被拦截时壳会卡在 webview 创建里（事件循环根本没起来，`setup` 不执行），
/// 既没法注入提示、也没法从进程内恢复；唯一能做的是记住这次失败，
/// 下次启动时换成兼容模式（见 `apply_webview_compat_mode`）。
const WEBVIEW_BLOCKED_FLAG: &str = "vs-webview-blocked.flag";

/// setup 是否真的进来了。webview 创建一旦卡住，这个值永远是 false。
static SETUP_ENTERED: AtomicBool = AtomicBool::new(false);

/// 壳的诊断日志。安装包是 windows 子系统，没有控制台，出问题时唯一能看的通道。
fn diag_log_path() -> PathBuf {
  std::env::temp_dir().join("vuln-sentinel-shell.log")
}

fn backend_log_path() -> PathBuf {
  std::env::temp_dir().join("vuln-sentinel-backend-startup.log")
}

fn diag(message: &str) {
  let stamp = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .map(|d| d.as_millis())
    .unwrap_or(0);
  let line = format!("[{stamp}] {message}\n");
  for candidate in diag_paths() {
    if write_line(&candidate, &line) {
      return;
    }
  }
  // 不能用 print!：windows 子系统下 stdout 无效，print! 失败会 panic
  let _ = std::io::stdout().write_all(line.as_bytes());
}

/// 三个落点依次尝试：临时目录 → 应用数据目录 → 安装目录。
///
/// 安全软件（火绒这类 HIPS）会拦截无签名新装程序的文件写入与子进程创建，
/// 只写一个位置的话，出问题时连「到底走到哪一步」都拿不到。
fn diag_paths() -> Vec<PathBuf> {
  let mut paths = vec![diag_log_path()];
  if let Some(base) = std::env::var_os("LOCALAPPDATA") {
    paths.push(
      PathBuf::from(base)
        .join("com.tomjoy248.vulnsentinel")
        .join("vuln-sentinel-shell.log"),
    );
  }
  if let Ok(exe) = std::env::current_exe() {
    if let Some(dir) = exe.parent() {
      paths.push(dir.join("vuln-sentinel-shell.log"));
    }
  }
  paths
}

fn write_line(path: &Path, line: &str) -> bool {
  if let Some(parent) = path.parent() {
    let _ = std::fs::create_dir_all(parent);
  }
  match OpenOptions::new().create(true).append(true).open(path) {
    Ok(mut file) => file.write_all(line.as_bytes()).is_ok(),
    Err(_) => false,
  }
}

/// 阶段标记。每一步单独一个文件，不依赖同一个日志文件是否还能写。
///
/// 排障时最怕「一条也没留下」，所以标记不复用同一个文件：临时目录写不进去就换
/// 安装目录，都失败才退回共用日志。
fn mark(name: &str) {
  let content = format!("{name}\n");
  let temp_file = std::env::temp_dir().join(format!("vs-mark-{name}.txt"));
  if write_line(&temp_file, &content) {
    diag(&format!("mark: {name}"));
    return;
  }
  if let Ok(exe) = std::env::current_exe() {
    if let Some(dir) = exe.parent() {
      if write_line(&dir.join(format!("vs-mark-{name}.txt")), &content) {
        diag(&format!("mark: {name}（安装目录）"));
        return;
      }
    }
  }
  diag(&format!("mark: {name}（共用日志）"));
}

fn push_candidate(candidates: &mut Vec<(PathBuf, String)>, path: PathBuf, source: &str) {
  candidates.push((path, source.to_string()));
}

/// 后端可执行文件的候选位置。
///
/// `bundle.resources` 里写的是 `../runtime/backend-dist/vuln-sentinel-backend.exe`，
/// Tauri 打包时会把 `..` 映射成 `_up_`，所以装完之后真实落点是
/// `<安装目录>/_up_/runtime/backend-dist/vuln-sentinel-backend.exe`。
/// 早期版本只列了 `backend-dist/`，正好错过这个目录，只能靠递归查找碰运气。
fn candidate_backend_paths(app: Option<&tauri::AppHandle>) -> Vec<(PathBuf, String)> {
  let mut candidates: Vec<(PathBuf, String)> = Vec::new();

  // 只有拿到 AppHandle 时才能解析 Resource 目录；main 阶段拿不到，靠 exe 目录覆盖
  if let Some(app) = app {
    let relatives: [(String, &str); 7] = [
      (BACKEND_EXE.to_string(), "resource:/"),
      (format!("backend-dist/{BACKEND_EXE}"), "resource:/backend-dist"),
      (format!("backend/{BACKEND_EXE}"), "resource:/backend"),
      (format!("resources/backend-dist/{BACKEND_EXE}"), "resource:/resources/backend-dist"),
      (format!("_up_/runtime/backend-dist/{BACKEND_EXE}"), "resource:/_up_/runtime/backend-dist"),
      (format!("_up_/runtime/{BACKEND_EXE}"), "resource:/_up_/runtime"),
      (format!("runtime/backend-dist/{BACKEND_EXE}"), "resource:/runtime/backend-dist"),
    ];
    for (relative, label) in relatives {
      if let Ok(path) = app.path().resolve(relative.as_str(), BaseDirectory::Resource) {
        push_candidate(&mut candidates, path, label);
      }
    }

    if let Ok(dir) = app.path().resource_dir() {
      push_candidate(&mut candidates, dir.join(BACKEND_EXE), "resdir:/");
      push_candidate(
        &mut candidates,
        dir.join("backend-dist").join(BACKEND_EXE),
        "resdir:/backend-dist",
      );
      push_candidate(
        &mut candidates,
        dir.join("_up_").join("runtime").join("backend-dist").join(BACKEND_EXE),
        "resdir:/_up_/runtime/backend-dist",
      );
    }
  }

  if let Ok(exe) = std::env::current_exe() {
    if let Some(dir) = exe.parent() {
      push_candidate(&mut candidates, dir.join(BACKEND_EXE), "exedir:/");
      push_candidate(
        &mut candidates,
        dir.join("backend-dist").join(BACKEND_EXE),
        "exedir:/backend-dist",
      );
      push_candidate(
        &mut candidates,
        dir.join("_up_").join("runtime").join("backend-dist").join(BACKEND_EXE),
        "exedir:/_up_/runtime/backend-dist",
      );
      push_candidate(
        &mut candidates,
        dir.join("_up_").join("runtime").join(BACKEND_EXE),
        "exedir:/_up_/runtime",
      );
      push_candidate(
        &mut candidates,
        dir.join("runtime").join("backend-dist").join(BACKEND_EXE),
        "exedir:/runtime/backend-dist",
      );
    }
  }

  candidates
}

fn walk_for_backend(dir: &Path, depth: usize, found: &mut Vec<PathBuf>) {
  if depth == 0 {
    return;
  }
  let entries = match std::fs::read_dir(dir) {
    Ok(entries) => entries,
    Err(_) => return,
  };
  for entry in entries.flatten() {
    let path = entry.path();
    if path.is_dir() {
      walk_for_backend(&path, depth - 1, found);
    } else if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
      let lower = name.to_ascii_lowercase();
      if lower == BACKEND_EXE || (lower.starts_with("vuln-sentinel-backend") && lower.ends_with(".exe")) {
        found.push(path);
      }
    }
  }
}

/// 找不到后端时把安装目录结构写进日志，省掉「靠猜目录布局」的来回。
fn snapshot_dir(dir: &Path, depth: usize) -> Vec<String> {
  let mut out: Vec<String> = Vec::new();
  let mut stack: Vec<(PathBuf, usize)> = vec![(dir.to_path_buf(), depth)];
  while let Some((current, left)) = stack.pop() {
    if left == 0 {
      continue;
    }
    if let Ok(entries) = std::fs::read_dir(&current) {
      for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
          out.push(format!("{}/", path.display()));
          stack.push((path, left - 1));
        } else {
          out.push(path.display().to_string());
        }
        if out.len() >= 200 {
          return out;
        }
      }
    }
  }
  out
}

fn try_start_local_backend(app: Option<&tauri::AppHandle>, port: u16) -> Option<PathBuf> {
  diag("backend: 开始定位后端可执行文件");

  let candidates = candidate_backend_paths(app);
  diag(&format!("backend: 候选路径 {} 个", candidates.len()));
  let mut found: Vec<PathBuf> = Vec::new();
  for (path, source) in &candidates {
    let exists = path.exists();
    diag(&format!("  [{source}] exists={exists} {}", path.display()));
    if exists {
      found.push(path.clone());
    }
  }

  if found.is_empty() {
    match std::env::current_exe() {
      Ok(exe) => match exe.parent() {
        Some(dir) => {
          diag(&format!("backend: 候选全未命中，递归查找 {}", dir.display()));
          walk_for_backend(dir, 6, &mut found);
          diag(&format!("backend: 递归命中 {} 个", found.len()));
          if found.is_empty() {
            diag("backend: 目录结构快照 ↓");
            for line in snapshot_dir(dir, 3) {
              diag(&format!("  dir: {line}"));
            }
          }
        }
        None => diag("backend: current_exe 没有父目录"),
      },
      Err(err) => diag(&format!("backend: 取不到 current_exe：{err}")),
    }
  }

  let backend_path = match found.into_iter().next() {
    Some(path) => path,
    None => {
      diag("backend: 未找到后端，放弃启动");
      return None;
    }
  };
  diag(&format!("backend: 选中 {}", backend_path.display()));

  let log_file = OpenOptions::new()
    .create(true)
    .append(true)
    .open(backend_log_path())
    .ok();

  let mut command = Command::new(&backend_path);
  if let Some(parent) = backend_path.parent() {
    command.current_dir(parent);
  }
  if let Some(file) = log_file {
    if let Ok(stderr_file) = file.try_clone() {
      command.stdout(Stdio::from(file));
      command.stderr(Stdio::from(stderr_file));
    }
  }
  match command
    .env("PORT", port.to_string())
    .env("AUTH_CHALLENGE_DISABLED", "1")
    .env("ENV", "development")
    .creation_flags(0x08000000)
    .spawn()
  {
    Ok(child) => {
      diag(&format!("backend: 已启动 pid={}", child.id()));
      Some(backend_path)
    }
    Err(err) => {
      diag(&format!("backend: 启动失败 {err}"));
      None
    }
  }
}

/// 「端口能连上」不等于「后端真的在跑」。
///
/// 本机装了代理/安全过滤驱动时，连一个没人监听的本地端口也可能被接住并返回成功，
/// 于是壳会误判「后端已在运行」而放弃启动，表现就是安装完白屏、后端进程不存在。
/// 所以这里不看 connect 结果，只认 HTTP 健康检查的真实响应。
fn backend_is_alive(addr: &str) -> bool {
  let socket = match addr.parse::<SocketAddr>() {
    Ok(socket) => socket,
    Err(_) => return false,
  };
  let mut stream = match TcpStream::connect_timeout(&socket, Duration::from_millis(800)) {
    Ok(stream) => stream,
    Err(_) => return false,
  };
  let _ = stream.set_read_timeout(Some(Duration::from_millis(1200)));
  let _ = stream.set_write_timeout(Some(Duration::from_millis(800)));
  let request = format!("GET /health/live HTTP/1.1\r\nHost: {addr}\r\nConnection: close\r\n\r\n");
  if stream.write_all(request.as_bytes()).is_err() {
    return false;
  }
  let mut buffer = [0u8; 256];
  match stream.read(&mut buffer) {
    Ok(count) if count > 0 => {
      let text = String::from_utf8_lossy(&buffer[..count]);
      text.starts_with("HTTP/") && text.contains(" 200")
    }
    _ => false,
  }
}

/// 带硬上限的健康检查。
///
/// 本机装了 HIPS/代理时，连本地端口可能既不回 RST 也不完成握手，阻塞式探测会把
/// 调用线程卡住（实测 `connect_timeout` 都会超出预期）。放独立线程 + 通道超时，
/// 保证不管底层网络多诡异，判断都能在限定时间内给出结果。
fn backend_alive_with_deadline(addr: &str, budget: Duration) -> bool {
  let (tx, rx) = mpsc::channel();
  let target = addr.to_string();
  thread::spawn(move || {
    let _ = tx.send(backend_is_alive(&target));
  });
  rx.recv_timeout(budget).unwrap_or(false)
}

/// 按墙上时间等待，不用迭代次数当时间——每次探测本身的耗时是不确定的。
fn wait_for_backend_ready(addr: &str, timeout_seconds: u64) -> bool {
  let deadline = Instant::now() + Duration::from_secs(timeout_seconds);
  while Instant::now() < deadline {
    if backend_alive_with_deadline(addr, Duration::from_secs(3)) {
      return true;
    }
    thread::sleep(Duration::from_millis(300));
  }
  false
}

fn escape_js_text(text: &str) -> String {
  text
    .replace('\\', "\\\\")
    .replace('`', "\\`")
    .replace('$', "\\$")
}

fn show_loading(window: &tauri::WebviewWindow, message: &str) {
  let html = format!(
    r#"(function() {{
      var existing = document.getElementById('vs-boot-screen');
      if (existing) existing.remove();
      var boot = document.createElement('div');
      boot.id = 'vs-boot-screen';
      boot.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#0f172a 0%,#111827 100%);color:#e5e7eb;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;';
      boot.innerHTML = '<div style="max-width:560px;padding:28px 30px;border-radius:16px;background:rgba(15,23,42,.78);border:1px solid rgba(148,163,184,.18);box-shadow:0 20px 60px rgba(0,0,0,.38);"><div style="font-size:22px;font-weight:700;margin-bottom:10px;">Vuln Sentinel 正在启动</div><div style="font-size:14px;line-height:1.8;color:#cbd5e1;">{}<\/div><div style="margin-top:18px;height:10px;border-radius:999px;overflow:hidden;background:rgba(148,163,184,.14);"><div style="width:40%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#38bdf8,#22c55e);animation:slide 1.2s ease-in-out infinite;"></div></div></div><style>@keyframes slide {{ 0% {{ transform: translateX(-120%); }} 100% {{ transform: translateX(260%); }} }}</style>';
      (document.body || document.documentElement).appendChild(boot);
    }})();"#,
    escape_js_text(message)
  );
  let _ = window.eval(&html);
}

fn hide_loading(window: &tauri::WebviewWindow) {
  let _ = window.eval(
    "(function(){var boot=document.getElementById('vs-boot-screen'); if (boot && boot.parentNode) boot.parentNode.removeChild(boot);})();",
  );
}

fn show_backend_fallback(window: &tauri::WebviewWindow) {
  let banner_text = format!(
    "本地服务暂未启动，界面已打开。请检查防火墙、安全软件拦截或安装包完整性后重试。诊断日志：{}",
    diag_log_path().display()
  );
  let escaped = escape_js_text(&banner_text);
  let script = format!(
    r#"(function() {{
      var boot = document.getElementById('vs-boot-screen');
      if (boot && boot.parentNode) boot.parentNode.removeChild(boot);
      var old = document.getElementById('vs-backend-banner');
      if (old) old.remove();
      var banner = document.createElement('div');
      banner.id = 'vs-backend-banner';
      banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#7c2d12;color:#fff;padding:10px 16px;font-size:13px;line-height:1.5;font-family:system-ui,-apple-system,Segoe UI,Microsoft YaHei,sans-serif';
      banner.textContent = `{}`;
      (document.body || document.documentElement).appendChild(banner);
    }})();"#,
    escaped
  );
  let _ = window.eval(&script);
}

/// 页面加载完成前 eval 会被丢弃，所以这类注入必须重试——单次调用就是白屏的成因。
fn inject_with_retry(window: &tauri::WebviewWindow, rounds: u32, interval: Duration, mut paint: impl FnMut()) {
  for _ in 0..rounds {
    paint();
    thread::sleep(interval);
  }
}

/// 窗口是在 setup 之后才由 runtime 创建的，setup 里直接取可能拿不到。
/// 这里在后台线程里轮询等待，既不会卡住主线程，也不受创建顺序影响。
fn find_main_window(handle: &tauri::AppHandle, tries: u32) -> Option<tauri::WebviewWindow> {
  for _ in 0..tries {
    if let Some(window) = handle.get_webview_window("main") {
      return Some(window);
    }
    thread::sleep(Duration::from_millis(100));
  }
  None
}

/// 启动流程全部跑在后台线程：找窗口 → 显示启动页 → 拉起后端 → 等就绪 → 收尾。
///
/// 放在独立线程的另一个原因是容错：本机若装了会拦截无签名程序的 HIPS，
/// 任何一步被拖住都只影响这个线程，主线程的消息循环照常运转。
fn startup_worker(
  window: tauri::WebviewWindow,
  handle: tauri::AppHandle,
  port: u16,
  started_early: bool,
) {
  let address = format!("127.0.0.1:{}", port);
  mark("worker-start");

  // 前 2 秒页面可能还在加载，多打几轮保证启动页真的出现
  inject_with_retry(&window, 8, Duration::from_millis(250), || {
    show_loading(&window, "正在启动本地安全体检服务，请稍候。");
  });

  if started_early {
    mark("backend-started-in-main");
  } else if backend_alive_with_deadline(&address, Duration::from_secs(3)) {
    mark("backend-already-alive");
  } else {
    // main 阶段没能拉起（或环境不允许），这里用 AppHandle 再试一次
    match try_start_local_backend(Some(&handle), port) {
      Some(path) => {
        mark("backend-spawn-requested");
        diag(&format!("shell: 后端启动指令已发出 path={}", path.display()));
      }
      None => mark("backend-not-found"),
    }
  }

  if wait_for_backend_ready(&address, 30) {
    mark("backend-ready");
    inject_with_retry(&window, 5, Duration::from_millis(200), || hide_loading(&window));
  } else {
    mark("backend-not-ready");
    inject_with_retry(&window, 6, Duration::from_millis(240), || {
      show_backend_fallback(&window);
    });
  }
}

fn webview_blocked_flag() -> PathBuf {
  std::env::temp_dir().join(WEBVIEW_BLOCKED_FLAG)
}

/// 兼容模式：给 WebView2 关闭渲染进程沙箱。
///
/// 只在「上次启动确实被拦过」时才启用。国内安全软件（实测火绒 HIPS）会拦掉
/// `msedgewebview2.exe --type=renderer` 的创建，表现就是窗口全白、页面停在
/// `about:blank`、`Runtime.evaluate` 连超时都不返回。加 `--no-sandbox` 后同一台
/// 机器上页面立刻正常渲染（已实测）。
///
/// 不默认开启：渲染沙箱是纵深防御的一层，没必要为大多数正常环境关掉它。
fn apply_webview_compat_mode() -> bool {
  if !webview_blocked_flag().exists() {
    return false;
  }
  let existing = std::env::var("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS").unwrap_or_default();
  let merged = if existing.contains("--no-sandbox") {
    existing
  } else {
    format!("{} --no-sandbox", existing).trim().to_string()
  };
  std::env::set_var("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", &merged);
  diag(&format!("shell: 上次界面被拦截，本次启用兼容模式 args={merged}"));
  true
}

/// 原生提示框。webview 卡死时页面本身就用不了，只能借系统对话框把话说清楚。
fn show_native_alert(text: &str) {
  // CI 无人值守，弹窗会一直挂着；用环境变量关掉
  if std::env::var("VS_SILENT_PROMPT").map(|v| v == "1").unwrap_or(false) {
    diag("shell: VS_SILENT_PROMPT=1，跳过原生提示");
    return;
  }
  use windows_sys::Win32::UI::WindowsAndMessaging::{
    MessageBoxW, MB_ICONWARNING, MB_OK, MB_SETFOREGROUND, MB_TOPMOST,
  };
  let body: Vec<u16> = text.encode_utf16().chain(std::iter::once(0)).collect();
  let caption: Vec<u16> = "Vuln Sentinel"
    .encode_utf16()
    .chain(std::iter::once(0))
    .collect();
  // SAFETY: 两个宽字符串都以 NUL 结尾，句柄传空表示无父窗口，调用期间缓冲区有效。
  unsafe {
    MessageBoxW(
      std::ptr::null_mut(),
      body.as_ptr(),
      caption.as_ptr(),
      MB_OK | MB_ICONWARNING | MB_TOPMOST | MB_SETFOREGROUND,
    );
  }
}

/// 用兼容模式重启自身。当前进程卡在 webview 创建里，没法原地恢复，
/// 所以由看门狗把新实例拉起来再退出自己——用户只看到一次自动重启，不用手动再点一次。
fn relaunch_in_compat_mode() -> bool {
  let exe = match std::env::current_exe() {
    Ok(path) => path,
    Err(err) => {
      diag(&format!("shell: 重启取不到 current_exe：{err}"));
      return false;
    }
  };
  let existing = std::env::var("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS").unwrap_or_default();
  let merged = if existing.contains("--no-sandbox") {
    existing
  } else {
    format!("{} --no-sandbox", existing).trim().to_string()
  };
  // 标准流全部断开：父进程马上要退出，子进程不该继承这几个句柄
  match Command::new(&exe)
    .env("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", &merged)
    .env("VS_COMPAT_RELAUNCH", "1")
    .stdin(Stdio::null())
    .stdout(Stdio::null())
    .stderr(Stdio::null())
    .spawn()
  {
    Ok(child) => {
      diag(&format!(
        "shell: 已用兼容模式重启自身 pid={} args={merged}",
        child.id()
      ));
      true
    }
    Err(err) => {
      diag(&format!("shell: 兼容模式重启失败 {err}"));
      false
    }
  }
}

/// 界面看门狗：`setup` 迟迟不进来，说明 webview 创建被卡住。
///
/// 这种情况下应用是「活着但永远白屏」，用户完全无从下手。处理顺序：
/// 首次卡住 → 写标记 → 自动以兼容模式重启；兼容模式下仍卡住 → 原生提示让用户加白名单。
fn spawn_webview_watchdog(compat_used: bool) {
  thread::spawn(move || {
    let deadline = Instant::now() + Duration::from_secs(20);
    while Instant::now() < deadline {
      if SETUP_ENTERED.load(Ordering::SeqCst) {
        // setup 正常进来了：非兼容模式启动成功就把历史标记清掉
        if !compat_used {
          let _ = std::fs::remove_file(webview_blocked_flag());
        }
        return;
      }
      thread::sleep(Duration::from_millis(400));
    }
    if SETUP_ENTERED.load(Ordering::SeqCst) {
      return;
    }
    let _ = write_line(&webview_blocked_flag(), "webview-create-stalled\n");
    diag("shell: 20 秒内未进入 setup，判定 WebView2 创建被拦截");

    let already_relaunched = std::env::var("VS_COMPAT_RELAUNCH").map(|v| v == "1").unwrap_or(false);
    let relaunch_disabled = std::env::var("VS_DISABLE_RELAUNCH").map(|v| v == "1").unwrap_or(false);

    if !compat_used && !already_relaunched && !relaunch_disabled {
      if relaunch_in_compat_mode() {
        // 新实例已经起来了，留着这个卡死的壳没有任何意义。
        // 这里只等一小会儿让日志落地——新实例自己会先等本进程释放 WebView2 用户数据目录。
        thread::sleep(Duration::from_millis(250));
        std::process::exit(0);
      }
    }

    if compat_used || already_relaunched {
      show_native_alert(
        "界面组件仍然启动失败。\n\n\
         请把本程序加入安全软件白名单（火绒：安全工具 → 信任区 → 添加程序），\n\
         或先临时关闭 WebView2 相关拦截后重试。\n\n\
         诊断日志：%TEMP%\\vuln-sentinel-shell.log",
      );
    } else {
      show_native_alert(
        "界面组件（WebView2）被安全软件拦下了，窗口无法显示内容。\n\n\
         程序已记录本次失败，下次启动会自动切到兼容模式。\n\
         更彻底的做法是把本程序加入安全软件白名单（火绒：安全工具 → 信任区 → 添加程序）。\n\n\
         诊断日志：%TEMP%\\vuln-sentinel-shell.log",
      );
    }
  });
}

/// 兼容模式重启的实例，先等上一实例退出。
///
/// WebView2 的用户数据目录同一时间只认一个进程：父进程还活着时新实例去建 webview，
/// 会直接失败（用户数据目录被占用），表现和原来的白屏一模一样——自动重启就白做了。
/// 父进程 spawn 完之后立刻 exit，所以这里只要让出一点时间给它退干净。
fn wait_previous_instance_gone() {
  let relaunched = std::env::var("VS_COMPAT_RELAUNCH")
    .map(|v| v == "1")
    .unwrap_or(false);
  if !relaunched {
    return;
  }
  let ms: u64 = std::env::var("VS_RELAUNCH_DELAY_MS")
    .ok()
    .and_then(|v| v.parse().ok())
    .unwrap_or(2000);
  diag(&format!("shell: 兼容模式重启实例，先等 {ms} ms 让上一实例释放 WebView2 数据目录"));
  thread::sleep(Duration::from_millis(ms));
}

fn main() {
  mark("main-enter");
  match std::env::current_exe() {
    Ok(path) => diag(&format!("shell: exe={}", path.display())),
    Err(err) => diag(&format!("shell: 取不到 current_exe：{err}")),
  }
  diag(&format!("shell: temp={}", std::env::temp_dir().display()));

  // 兼容模式重启时，父进程可能还占着 WebView2 的用户数据目录
  wait_previous_instance_gone();

  // webview 创建卡死时进程内没有补救余地，只能靠「上次失败 → 这次换兼容模式」
  let compat_used = apply_webview_compat_mode();

  // 后端是与 UI 解耦的 sidecar，不依赖 Tauri 的任何生命周期钩子。
  // 在进入 Builder 之前就拉起，这样即便 setup 钩子被环境拦截，服务也照常起来。
  let port: u16 = 8011;
  let address = format!("127.0.0.1:{}", port);
  let started_early = if backend_alive_with_deadline(&address, Duration::from_secs(2)) {
    mark("backend-already-alive-in-main");
    true
  } else {
    match try_start_local_backend(None, port) {
      Some(path) => {
        mark("backend-started-in-main");
        diag(&format!("shell: 后端已拉起 path={}", path.display()));
        true
      }
      None => {
        mark("backend-not-found-in-main");
        false
      }
    }
  };

  spawn_webview_watchdog(compat_used);

  tauri::Builder::default()
    .setup(move |app| {
      SETUP_ENTERED.store(true, Ordering::SeqCst);
      mark("setup-entered");
      let handle = app.handle().clone();
      thread::spawn(move || match find_main_window(&handle, 200) {
        Some(window) => {
          mark("window-found");
          startup_worker(window, handle, port, started_early);
        }
        None => mark("window-missing"),
      });
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("failed to run Vuln Sentinel desktop shell");
}
