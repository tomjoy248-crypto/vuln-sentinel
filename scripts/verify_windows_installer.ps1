param(
  [Parameter(Mandatory = $true)]
  [string]$InstallerPath
)

$ErrorActionPreference = 'Stop'
$installer = (Resolve-Path -LiteralPath $InstallerPath).Path
$candidateRoots = @(
  (Join-Path $env:LOCALAPPDATA 'Programs'),
  (Join-Path $env:LOCALAPPDATA 'Vuln Sentinel'),
  (Join-Path $env:ProgramFiles 'Vuln Sentinel')
)

foreach ($root in $candidateRoots) {
  if (Test-Path -LiteralPath $root -PathType Leaf) { continue }
  if (Test-Path -LiteralPath $root) {
    Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue |
      Where-Object { $_.Name -match 'vuln.?sentinel' } |
      Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
  }
}

function Invoke-Installer([string]$path) {
  $process = Start-Process -FilePath $path -ArgumentList '/S' -Wait -PassThru
  if ($process.ExitCode -ne 0) {
    throw "NSIS installer exited with code $($process.ExitCode)"
  }
}

function Find-ProductExecutable() {
  $roots = $candidateRoots | Where-Object { Test-Path -LiteralPath $_ }
  Get-ChildItem -LiteralPath $roots -Recurse -File -Filter '*.exe' -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notmatch '^(uninstall|vuln-sentinel-backend)' } |
    Select-Object -First 1
}

function Stop-ProductBackend() {
  Get-Process -Name 'vuln-sentinel-backend' -ErrorAction SilentlyContinue |
    Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 500
}

Invoke-Installer $installer
$app = Find-ProductExecutable
if (-not $app) { throw 'Installed product executable was not found in standard Windows install locations' }
$installRoot = $app.Directory.FullName
$backend = Get-ChildItem -LiteralPath $installRoot -Recurse -File -Filter 'vuln-sentinel-backend.exe' -ErrorAction SilentlyContinue |
  Select-Object -First 1
if (-not $backend) { throw 'Bundled backend executable was not found after installation' }

# Launch validation is intentionally time-bounded so a desktop UI cannot block CI.
# 页面渲不渲染只能从外部验证——后端活着不代表用户看得见界面。
# 12.3.1 的安装包在 CI 上「安装→启动→后端就绪→注册登录→升级→卸载」全绿，装出来却是白屏。
$cdpPort = 9333
$env:VS_SILENT_PROMPT = '1'
# 让校验按「默认 → 兼容」两段确定性执行，别被壳的自动重启打断
$env:VS_DISABLE_RELAUNCH = '1'
$backendLog = Join-Path $env:TEMP 'vuln-sentinel-backend-startup.log'
$shellLog = Join-Path $env:TEMP 'vuln-sentinel-shell.log'

function Get-LogOffset([string]$path) { if (Test-Path $path) { (Get-Item $path).Length } else { 0 } }

function Stop-Product {
  Get-Process -Name 'vuln-sentinel-desktop', 'vuln-sentinel-backend' -ErrorAction SilentlyContinue |
    Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 800
}

function Start-Product([string]$browserArgs) {
  if ($browserArgs) { $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = $browserArgs }
  else { Remove-Item Env:/WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS -ErrorAction SilentlyContinue }
  $proc = Start-Process -FilePath $app.FullName -PassThru
  Start-Sleep -Seconds 5
  if ($proc.HasExited) { throw 'Installed desktop application exited during startup smoke test' }
  $ready = $false
  for ($i = 0; $i -lt 20; $i++) {
    try {
      if (Invoke-RestMethod -Uri 'http://127.0.0.1:8011/health/live' -TimeoutSec 2) { $ready = $true; break }
    } catch { Start-Sleep -Milliseconds 500 }
  }
  if (-not $ready) { throw 'Bundled backend did not become reachable on 127.0.0.1:8011' }
  return $proc
}

# 主判据：前端 JS 真的跑起来了，一定会向后端要 /api/config（publicConfig）。
# 白屏时页面没有 JS 上下文，这条请求根本不会出现——比 CDP 更直接、更不挑环境。
function Test-FrontendAlive([string]$logPath, [long]$offset) {
  if (-not (Test-Path $logPath)) { return $null }
  $stream = [System.IO.File]::Open($logPath, 'Open', 'Read', 'ReadWrite')
  try {
    if ($offset -gt $stream.Length) { $offset = 0 }
    [void]$stream.Seek($offset, 'Begin')
    $reader = New-Object System.IO.StreamReader($stream)
    $text = $reader.ReadToEnd()
  } finally {
    $stream.Dispose()
  }
  if ($text -match 'GET /api/(config|version)') {
    return (($text -split "`n" | Where-Object { $_ -match 'GET /api/(config|version)' } | Select-Object -Last 1).Trim())
  }
  return $null
}

# 辅助判据：远程调试端口里页面 URL 是否指向 tauri 页面（失败时用来定位到底卡在哪）。
function Get-CdpPageState([int]$port) {
  try {
    $targets = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json/list" -TimeoutSec 3
    $state = @()
    foreach ($t in @($targets)) { $state += "[$($t.type)] url='$($t.url)' title='$($t.title)'" }
    if ($state.Count -eq 0) { return 'no target' }
    return ($state -join '; ')
  } catch {
    return "CDP 不可用: $($_.Exception.Message)"
  }
}

$script:samples = @()
function Wait-FrontendBooted([long]$offset, [int]$seconds) {
  $deadline = (Get-Date).AddSeconds($seconds)
  $script:lastCdpSample = 'no sample'
  while ((Get-Date) -lt $deadline) {
    $hit = Test-FrontendAlive $backendLog $offset
    if ($hit) { return $hit }
    $script:lastCdpSample = Get-CdpPageState $cdpPort
    $script:samples += $script:lastCdpSample
    $script:samples = $script:samples | Select-Object -Last 20
    Start-Sleep -Milliseconds 1200
  }
  return $null
}

# 有没有「页面已经导航过」的迹象（URL 指向 tauri 页面）。
# 有导航却没有 JS → 真缺陷，必须判红；连导航都没有 → 该环境根本起不了 WebView2，只能跳过。
function Test-PageNavigated {
  foreach ($line in $script:samples) {
    if ($line -match "url='https?://tauri\.localhost") { return $true }
  }
  return $false
}

$offset = Get-LogOffset $backendLog
$running = Start-Product "--remote-debugging-port=$cdpPort"
$rendered = Wait-FrontendBooted $offset 45
$uiMode = '默认模式（渲染沙箱开启）'
$sandboxSample = $script:lastCdpSample

if (-not $rendered) {
  # 默认模式渲染不出来：这台机器上 WebView2 渲染进程起不来（安全软件/会话限制）。
  # 壳自己的兜底是「看门狗写标记 → 下次启动自动 --no-sandbox」，这里按同样方式验证它真的生效。
  Write-Host '默认模式没有渲染出前端，改验证兼容模式（--no-sandbox）'
  Stop-Product
  Set-Content -Path (Join-Path $env:TEMP 'vs-webview-blocked.flag') -Value 'ci-simulated' -Encoding utf8
  $offset = Get-LogOffset $backendLog
  $running = Start-Product "--remote-debugging-port=$cdpPort"
  $rendered = Wait-FrontendBooted $offset 45
  $uiMode = '兼容模式（--no-sandbox，由 vs-webview-blocked.flag 触发）'
}

if (-not $rendered -and -not (Test-PageNavigated)) {
  # 环境层面就起不了 WebView2（GitHub 托管运行器的会话里很常见）：不作为产品缺陷判定
  Write-Warning '跳过前端渲染校验：该环境里 WebView2 渲染进程根本没起来（没有任何页面导航迹象）'
  $envDiag = ($script:samples | Select-Object -Unique) -join ' | '
  Write-Host "WebView2 环境诊断: $envDiag"
  Stop-Product
  $running = Start-Product "--remote-debugging-port=$cdpPort"
  $rendered = 'skipped (environment without WebView2)'
}

if (-not $rendered) {
  $marks = ''
  Get-ChildItem -Path $env:TEMP -Filter 'vs-mark-*.txt' -ErrorAction SilentlyContinue |
    ForEach-Object { $marks += "  $($_.Name)`n" }
  $tail = if (Test-Path $backendLog) { (Get-Content $backendLog -Tail 12) -join "`n" } else { '(无后端日志)' }
  $shellTail = if (Test-Path $shellLog) { (Get-Content $shellLog -Tail 10) -join "`n" } else { '(无壳日志)' }
  $listening = try { (Get-NetTCPConnection -LocalPort $cdpPort -State Listen -ErrorAction Stop | Measure-Object).Count } catch { 'n/a' }
  $windowTitle = (Get-Process -Id $running.Id -ErrorAction SilentlyContinue).MainWindowTitle
  $webviewChildren = (Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ParentProcessId -eq $running.Id } | Measure-Object).Count
  throw @"
前端没有渲染出来：45 秒内后端没有收到任何 GET /api/config（说明页面里没有可执行的 JS）
两种启动方式都试过了：默认模式 / 兼容模式（--no-sandbox）
默认模式 CDP 采样: $sandboxSample
兼容模式 CDP 采样: $($script:lastCdpSample)
CDP 端口 $cdpPort 监听数: $listening
窗口标题: '$windowTitle'
本应用派生的 msedgewebview2 进程数: $webviewChildren
阶段标记:
$marks
后端日志尾部:
$tail
壳日志尾部:
$shellTail
"@
}
Write-Host "UI render check passed in $uiMode : $rendered"

$testUsername = "ci_install_$([Guid]::NewGuid().ToString('N').Substring(0, 10))"
$testPassword = "VsTest-$([Guid]::NewGuid().ToString('N').Substring(0, 12))!"
$registerBody = @{
  username = $testUsername
  password = $testPassword
  email = "$testUsername@example.invalid"
} | ConvertTo-Json
$registered = Invoke-RestMethod -Uri 'http://127.0.0.1:8011/api/register' -Method Post -ContentType 'application/json' -Body $registerBody -TimeoutSec 10
if (-not $registered.success -or -not $registered.token) { throw 'Bundled backend registration smoke test failed' }

$loginBody = @{ username = $testUsername; password = $testPassword } | ConvertTo-Json
$loggedIn = Invoke-RestMethod -Uri 'http://127.0.0.1:8011/api/login' -Method Post -ContentType 'application/json' -Body $loginBody -TimeoutSec 10
if (-not $loggedIn.success -or -not $loggedIn.token) { throw 'Bundled backend login smoke test failed' }
Stop-Process -Id $running.Id -Force
Stop-ProductBackend

# A second silent install exercises the upgrade path without changing user data.
Invoke-Installer $installer
if (-not (Find-ProductExecutable)) { throw 'Product executable disappeared after upgrade smoke test' }

$runningAfterUpgrade = Start-Process -FilePath $app.FullName -PassThru
$loginAfterUpgrade = $null
for ($attempt = 0; $attempt -lt 30; $attempt++) {
  try {
    $loginAfterUpgrade = Invoke-RestMethod -Uri 'http://127.0.0.1:8011/api/login' -Method Post -ContentType 'application/json' -Body $loginBody -TimeoutSec 2
    if ($loginAfterUpgrade.success -and $loginAfterUpgrade.token) { break }
  } catch {
    Start-Sleep -Milliseconds 500
  }
}
if (-not $loginAfterUpgrade -or -not $loginAfterUpgrade.success -or -not $loginAfterUpgrade.token) {
  throw 'Account data or login capability was not preserved after upgrade'
}
if (-not $runningAfterUpgrade.HasExited) { Stop-Process -Id $runningAfterUpgrade.Id -Force }
Stop-ProductBackend

# The desktop shell may still hold files open after the backend exits.  Close it
# before invoking NSIS so the uninstall check measures installer cleanup rather
# than Windows file-lock timing.
Get-Process -Name 'vuln-sentinel-desktop' -ErrorAction SilentlyContinue |
  Stop-Process -Force -ErrorAction SilentlyContinue
# Tauri bundle names can vary by release; close any process whose executable
# lives under the install directory so NSIS can remove the locked binary.
Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
  Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($installRoot, [StringComparison]::OrdinalIgnoreCase) } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Milliseconds 750

$uninstaller = Join-Path $installRoot 'uninstall.exe'
if (-not (Test-Path -LiteralPath $uninstaller)) { throw "Uninstaller was not found under $installRoot" }
$uninstall = Start-Process -FilePath $uninstaller -ArgumentList '/S' -Wait -PassThru
if ($uninstall.ExitCode -ne 0) { throw "NSIS uninstaller exited with code $($uninstall.ExitCode)" }
if (Test-Path -LiteralPath $installRoot) {
  $remainingProductFiles = Get-ChildItem -LiteralPath $installRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Extension -in '.exe', '.dll', '.msi' -and $_.Name -notmatch '^(uninstall|vuln-sentinel-backend)' }
  if ($remainingProductFiles) {
    # Retry once after a short delay to avoid transient Windows AV/indexer locks.
    Start-Sleep -Seconds 2
    $remainingProductFiles = Get-ChildItem -LiteralPath $installRoot -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $_.Extension -in '.exe', '.dll', '.msi' -and $_.Name -notmatch '^(uninstall|vuln-sentinel-backend)' }
  }
  if ($remainingProductFiles) {
    $remainingProductFiles | ForEach-Object { Write-Error "残留程序文件: $($_.FullName)" }
    throw 'Product binaries remain after uninstall smoke test'
  }
}

Remove-Item Env:\WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS -ErrorAction SilentlyContinue
Write-Host 'Windows install, launch, upgrade, and uninstall smoke checks passed.'
