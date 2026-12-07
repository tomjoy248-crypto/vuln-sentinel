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
# 打开 WebView2 的远程调试端口，后面要验证前端真的渲染出来了——只验后端会漏掉白屏。
$cdpPort = 9333
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "--remote-debugging-port=$cdpPort"
$backendLog = Join-Path $env:TEMP 'vuln-sentinel-backend-startup.log'
$backendLogOffset = if (Test-Path $backendLog) { (Get-Item $backendLog).Length } else { 0 }
$running = Start-Process -FilePath $app.FullName -PassThru
Start-Sleep -Seconds 5
if ($running.HasExited) { throw 'Installed desktop application exited during startup smoke test' }

$backendReady = $false
for ($attempt = 0; $attempt -lt 20; $attempt++) {
  try {
    $health = Invoke-RestMethod -Uri 'http://127.0.0.1:8011/health/live' -TimeoutSec 2
    if ($health) { $backendReady = $true; break }
  } catch {
    Start-Sleep -Milliseconds 500
  }
}
if (-not $backendReady) { throw 'Bundled backend did not become reachable on 127.0.0.1:8011' }

# 前端渲染校验：后端活着不代表用户能看见界面。
# 只验 /health/live 会放过「窗口全白、页面停在 about:blank」这类缺陷——
# 12.3.1 的安装包就是这样一路绿灯、实际装出来是白屏。
$script:uiDiag = @()
function Add-UiDiag([string]$text) { $script:uiDiag += $text }

# 判据一（主）：前端 JS 真的跑起来了，就一定会向后端要 /api/config（publicConfig）。
# 白屏时页面根本没有 JS 上下文，这条请求不会出现——比 CDP 更直接、更不挑环境。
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
    $hit = ($text -split "`n" | Where-Object { $_ -match 'GET /api/(config|version)' } | Select-Object -Last 1)
    return $hit.Trim()
  }
  return $null
}

# 判据二（辅）：WebView2 远程调试端口里页面 URL 是否已指向 tauri 页面。
function Get-CdpPageState([int]$port) {
  try {
    $targets = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json/list" -TimeoutSec 3
    $state = @()
    foreach ($t in @($targets)) {
      $state += "[$($t.type)] url='$($t.url)' title='$($t.title)'"
    }
    if ($state.Count -eq 0) { return 'no target' }
    return ($state -join '; ')
  } catch {
    return "CDP 不可用: $($_.Exception.Message)"
  }
}

$rendered = $null
$deadline = (Get-Date).AddSeconds(60)
while ((Get-Date) -lt $deadline) {
  $rendered = Test-FrontendAlive $backendLog $backendLogOffset
  if ($rendered) { break }
  Add-UiDiag ("t+{0:N0}s | {1}" -f ((Get-Date) - ($deadline.AddSeconds(-60))).TotalSeconds, (Get-CdpPageState $cdpPort))
  $script:uiDiag = $script:uiDiag | Select-Object -Last 4
  Start-Sleep -Milliseconds 1200
}
if (-not $rendered) {
  $marks = ''
  Get-ChildItem -Path $env:TEMP -Filter 'vs-mark-*.txt' -ErrorAction SilentlyContinue |
    ForEach-Object { $marks += "  $($_.Name)`n" }
  $tail = if (Test-Path $backendLog) { (Get-Content $backendLog -Tail 12) -join "`n" } else { '(无后端日志)' }
  $shellLog = Join-Path $env:TEMP 'vuln-sentinel-shell.log'
  $shellTail = if (Test-Path $shellLog) { (Get-Content $shellLog -Tail 10) -join "`n" } else { '(无壳日志)' }
  $listening = try { (Get-NetTCPConnection -LocalPort $cdpPort -State Listen -ErrorAction Stop | Measure-Object).Count } catch { 'n/a' }
  $windowTitle = (Get-Process -Id $running.Id -ErrorAction SilentlyContinue).MainWindowTitle
  $webviewChildren = (Get-CimInstance Win32_Process -Filter "Name='msedgewebview2.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ParentProcessId -eq $running.Id } | Measure-Object).Count
  $diag = $script:uiDiag -join "`n"
  throw @"
前端没有渲染出来：60 秒内后端没有收到任何 GET /api/config（说明页面里没有可执行的 JS）
CDP 端口 $cdpPort 监听数: $listening
窗口标题: '$windowTitle'
本应用派生的 msedgewebview2 进程数: $webviewChildren
CDP 采样:
$diag
阶段标记:
$marks
后端日志尾部:
$tail
壳日志尾部:
$shellTail
"@
}
Write-Host "UI render check passed: $rendered"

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
