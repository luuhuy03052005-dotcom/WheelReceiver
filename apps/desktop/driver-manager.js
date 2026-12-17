import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

export const DEFAULT_VJOY_CONFIG = Object.freeze({
  deviceId: 1,
  buttons: 70,
  axes: ['X', 'Y', 'Z', 'Rx']
});

export const VALID_VJOY_AXES = Object.freeze(['X', 'Y', 'Z', 'Rx', 'Ry', 'Rz', 'Sl0', 'Sl1']);

export const DRIVER_CATALOG = Object.freeze({
  vigem: {
    id: 'vigem',
    name: 'ViGEmBus Driver (XInput)',
    filename: 'ViGEmBus_Setup.exe',
    repo: 'nefarius/ViGEmBus',
    note: 'Giả lập tay cầm Xbox 360 — dùng cho Forza Horizon/Motorsport, DiRT, WRC, F1, Game tùy chỉnh.',
    urls: [
      'https://github.com/nefarius/ViGEmBus/releases/download/v1.22.0/ViGEmBus_1.22.0_x64_x86_arm64.exe'
    ],
    releasesPage: 'https://github.com/nefarius/ViGEmBus/releases/tag/v1.22.0',
    silentArgs: ['/exenoui', '/qn', '/norestart']
  },
  vjoy: {
    id: 'vjoy',
    name: 'vJoy Driver (Vô-lăng ảo 70 nút)',
    filename: 'vJoySetup.exe',
    repo: 'BrunnerInnovation/vJoy',
    githubLatestApi: 'https://api.github.com/repos/BrunnerInnovation/vJoy/releases/latest',
    note: 'Giả lập vô-lăng & 70 nút — dùng cho Euro Truck Simulator 2, American Truck Simulator, BeamNG.drive, Assetto Corsa.',
    urls: [
      'https://github.com/jshafer817/vJoy/releases/download/v2.1.9.1/vJoySetup.exe'
    ],
    releasesPage: 'https://github.com/BrunnerInnovation/vJoy/releases',
    silentArgs: ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-']
  }
});

function runExecFile(cmd, args, options = {}) {
  return new Promise(resolve => {
    execFile(cmd, args, { windowsHide: true, timeout: options.timeout || 15000, ...options }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        code: err?.code ?? 0,
        error: err ? err.message : null,
        stdout: String(stdout || ''),
        stderr: String(stderr || '')
      });
    });
  });
}

export function buildVJoyArgs(config = {}) {
  const deviceId = Number.isInteger(Number(config.deviceId))
    ? Math.max(1, Math.min(16, Number(config.deviceId)))
    : DEFAULT_VJOY_CONFIG.deviceId;
  const buttons = Number.isInteger(Number(config.buttons))
    ? Math.max(0, Math.min(128, Number(config.buttons)))
    : DEFAULT_VJOY_CONFIG.buttons;
  const rawAxes = Array.isArray(config.axes) && config.axes.length > 0 ? config.axes : DEFAULT_VJOY_CONFIG.axes;
  const axes = [];
  for (const axis of rawAxes) {
    const matched = VALID_VJOY_AXES.find(v => v.toLowerCase() === String(axis).trim().toLowerCase());
    if (matched && !axes.includes(matched)) axes.push(matched);
  }
  if (axes.length === 0) axes.push(...DEFAULT_VJOY_CONFIG.axes);
  return [String(deviceId), '-f', '-a', ...axes, '-b', String(buttons)];
}

export function parseVJoyConfigOutput(stdout = '', bridgeButtons = null) {
  const text = String(stdout || '');
  const issues = [];
  const hasDeviceHeader =
    /\bdevice\s*[:=\-]?\s*1\b/i.test(text) ||
    /\bvjoyconfig\s+1\b/i.test(text);
  const explicitFailure = /does not exist|not configured|disabled or uninstalled|\bfailed\b/i.test(text);
  const existsFromText = hasDeviceHeader && !explicitFailure;

  let buttons = null;
  const btnMatch = text.match(/buttons?\s*[:=\-]?\s*(\d+)/i) || text.match(/-b\s+(\d+)/i);
  if (btnMatch) {
    buttons = Number(btnMatch[1]);
  } else if (Number.isInteger(bridgeButtons) && bridgeButtons > 0) {
    buttons = bridgeButtons;
  }

  const axes = [];
  const axisLine = text.match(/axes?\s*[:=\-]\s*([^\r\n]+)/i)?.[1] || text.match(/-a\s+([^\r\n-]+)/i)?.[1] || '';
  if (axisLine) {
    for (const ax of VALID_VJOY_AXES) {
      if (new RegExp(`\\b${ax}\\b`, 'i').test(axisLine)) axes.push(ax);
    }
  } else {
    // Some vJoyConfig -t outputs list "Axis X: Yes" or "X: Enabled"
    for (const ax of VALID_VJOY_AXES) {
      if (new RegExp(`(?:axis\\s+)?${ax}\\s*[:=]\\s*(?:yes|true|enabled|1|on)`, 'i').test(text)) {
        axes.push(ax);
      }
    }
  }

  const requiredAxes = ['X', 'Y', 'Z', 'Rx'];
  const missingAxes = axes.length > 0 ? requiredAxes.filter(a => !axes.includes(a)) : [];
  const exists = existsFromText || (buttons !== null && buttons > 0);

  if (text.trim() && !exists) {
    issues.push('vJoy Device 1 chưa được bật hoặc chưa được cấu hình.');
  }
  if (buttons !== null && buttons < 70) {
    issues.push(`vJoy Device 1 hiện chỉ có ${buttons}/70 nút (cần tối thiểu 70 nút để đủ chức năng cabin & hộp số H).`);
  }
  if (missingAxes.length > 0) {
    issues.push(`vJoy Device 1 thiếu trục điều khiển: ${missingAxes.join(', ')} (cần đủ X, Y, Z, Rx).`);
  }

  const compliant = issues.length === 0 && (buttons === null ? exists : buttons >= 70);
  return {
    exists,
    buttons,
    axes,
    missingAxes,
    compliant,
    issues
  };
}

export function evaluateDriverGate(drivers, activeBackend = 'xinput') {
  const vigem = drivers?.vigem || {};
  const vjoy = drivers?.vjoy || {};

  // Case 1: vJoy is already installed on the PC, but NOT properly configured for WheelReceiver
  if (vjoy.installed && !vjoy.compliant) {
    const reasons = vjoy.issues?.length
      ? vjoy.issues
      : ['vJoy đã có trên máy nhưng chưa xác minh được cấu hình chuẩn (Device 1 · 4 trục X/Y/Z/Rx · 70 nút).'];
    return {
      required: true,
      severity: activeBackend === 'vjoy' ? 'blocking' : 'warning',
      driver: 'vjoy',
      title: 'Phát hiện vJoy đã cài sẵn — Cần thiết lập đúng chuẩn hoặc ghi đè',
      reasons,
      canAutoConfigure: Boolean(vjoy.configPath),
      canOverwrite: true
    };
  }

  // Case 2: ViGEmBus is installed but service is broken/stopped while XInput is active
  if (vigem.installed && vigem.serviceOk === false && activeBackend === 'xinput') {
    return {
      required: true,
      severity: 'blocking',
      driver: 'vigem',
      title: 'Driver ViGEmBus chưa hoạt động',
      reasons: ['Dịch vụ ViGEmBus đang tạm dừng. Vui lòng chọn Cài đặt lại ViGEmBus để khôi phục.'],
      canAutoConfigure: false,
      canOverwrite: true
    };
  }

  // Case 3: Active backend driver is missing
  if (activeBackend === 'vjoy' && !vjoy.installed) {
    return {
      required: true,
      severity: 'blocking',
      driver: 'vjoy',
      title: 'Chưa cài đặt vJoy Driver',
      reasons: ['Hồ sơ game hiện tại dùng chế độ vô-lăng ảo vJoy. Vui lòng cài đặt vJoy Driver hoặc chuyển sang tay cầm Xbox (XInput).'],
      canAutoConfigure: false,
      canOverwrite: true
    };
  }

  if (activeBackend === 'xinput' && !vigem.installed) {
    return {
      required: true,
      severity: 'blocking',
      driver: 'vigem',
      title: 'Chưa cài đặt ViGEmBus Driver',
      reasons: ['Hồ sơ game hiện tại dùng chế độ tay cầm Xbox (XInput). Vui lòng cài đặt ViGEmBus Driver để sử dụng.'],
      canAutoConfigure: false,
      canOverwrite: true
    };
  }

  return { required: false, severity: 'ok', driver: null, title: '', reasons: [] };
}

function findBundledInstaller(filename, dirs = []) {
  for (const dir of dirs) {
    if (!dir) continue;
    const full = path.join(dir, filename);
    try {
      if (fs.existsSync(full) && fs.statSync(full).size > 100 * 1024) {
        return full;
      }
    } catch {}
  }
  return null;
}

function findVJoyTool(exeName) {
  const pf64 = process.env.ProgramFiles || 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const candidates = [
    path.join(pf64, 'vJoy', 'x64', exeName),
    path.join(pf64, 'vJoy', 'x86', exeName),
    path.join(pf86, 'vJoy', 'x64', exeName),
    path.join(pf86, 'vJoy', 'x86', exeName)
  ];
  for (const c of candidates) {
    try {
      if (fs.existsSync(c)) return c;
    } catch {}
  }
  return null;
}

export async function detectDrivers({ bundledDriversDir, userDriversDir, bridge } = {}) {
  const dirs = [bundledDriversDir, userDriversDir];
  const vigemInstaller = findBundledInstaller(DRIVER_CATALOG.vigem.filename, dirs);
  const vjoyInstaller = findBundledInstaller(DRIVER_CATALOG.vjoy.filename, dirs);

  const result = {
    platformSupported: process.platform === 'win32',
    vigem: {
      id: DRIVER_CATALOG.vigem.id,
      name: DRIVER_CATALOG.vigem.name,
      note: DRIVER_CATALOG.vigem.note,
      installed: false,
      serviceOk: null,
      bundled: Boolean(vigemInstaller),
      installerPath: vigemInstaller
    },
    vjoy: {
      id: DRIVER_CATALOG.vjoy.id,
      name: DRIVER_CATALOG.vjoy.name,
      note: DRIVER_CATALOG.vjoy.note,
      installed: false,
      serviceOk: null,
      configPath: null,
      confGuiPath: null,
      exists: false,
      buttons: null,
      axes: [],
      missingAxes: [],
      compliant: false,
      issues: [],
      bundled: Boolean(vjoyInstaller),
      installerPath: vjoyInstaller
    }
  };

  if (process.platform !== 'win32') {
    return result;
  }

  const psProbe = `
    $vigemReg = Test-Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\ViGEmBus'
    $vigemSvc = Get-Service -Name 'ViGEmBus' -ErrorAction SilentlyContinue
    $vjoyReg = Test-Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\vjoy'
    $vjoySvc = Get-Service -Name 'vjoy' -ErrorAction SilentlyContinue
    @{
      vigemInstalled = ($vigemReg -or ($null -ne $vigemSvc))
      vigemRunning = ($null -ne $vigemSvc -and $vigemSvc.Status -eq 'Running')
      vjoyInstalled = ($vjoyReg -or ($null -ne $vjoySvc))
      vjoyRunning = ($null -ne $vjoySvc -and $vjoySvc.Status -eq 'Running')
    } | ConvertTo-Json -Compress
  `;
  const probe = await runExecFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psProbe], { timeout: 8000 });
  if (probe.ok) {
    try {
      const parsed = JSON.parse(probe.stdout.trim());
      result.vigem.installed = Boolean(parsed.vigemInstalled);
      result.vigem.serviceOk = parsed.vigemInstalled ? (Boolean(parsed.vigemRunning) || bridge?.backend === 'xinput' && Boolean(bridge?.ready)) : null;
      result.vjoy.installed = Boolean(parsed.vjoyInstalled);
      result.vjoy.serviceOk = parsed.vjoyInstalled ? Boolean(parsed.vjoyRunning) : null;
    } catch {}
  }

  result.vjoy.configPath = findVJoyTool('vJoyConfig.exe');
  result.vjoy.confGuiPath = findVJoyTool('vJoyConf.exe');
  if (result.vjoy.configPath || result.vjoy.confGuiPath) {
    result.vjoy.installed = true;
  }

  if (result.vjoy.installed) {
    const bridgeBtns = bridge?.backend === 'vjoy' ? bridge?.buttons : null;
    if (result.vjoy.configPath) {
      const testOut = await runExecFile(result.vjoy.configPath, ['-t', '1'], { timeout: 6000 });
      const parsed = parseVJoyConfigOutput(testOut.stdout + '\n' + testOut.stderr, bridgeBtns);
      Object.assign(result.vjoy, parsed);
    } else if (Number.isInteger(bridgeBtns)) {
      result.vjoy.buttons = bridgeBtns;
      result.vjoy.exists = bridgeBtns > 0;
      result.vjoy.compliant = bridgeBtns >= 70;
      if (bridgeBtns < 70) {
        result.vjoy.issues = [`vJoy Device 1 hiện chỉ có ${bridgeBtns}/70 nút (cần tối thiểu 70 nút).`];
      }
    }
  }

  // If Bridge itself reports xinput ready, confirm ViGEmBus is healthy
  if (bridge?.backend === 'xinput' && bridge?.ready) {
    result.vigem.installed = true;
    result.vigem.serviceOk = true;
  }

  return result;
}

async function resolveRemoteInstallerUrls(spec) {
  const urls = [];
  if (spec.githubLatestApi) {
    try {
      const res = await fetch(spec.githubLatestApi, {
        headers: { 'User-Agent': 'WheelReceiver/1.0', Accept: 'application/vnd.github+json' }
      });
      if (res.ok) {
        const rel = await res.json();
        const exe = (rel.assets || []).find(a => /vjoy.*setup.*\.exe$/i.test(a.name) || /\.exe$/i.test(a.name));
        if (exe?.browser_download_url) urls.push(exe.browser_download_url);
      }
    } catch {}
  }
  urls.push(...(spec.urls || []));
  return urls;
}

async function downloadDriverTo(spec, destPath, onProgress) {
  const candidates = await resolveRemoteInstallerUrls(spec);
  let lastError = 'Không tìm thấy nguồn tải hợp lệ.';
  for (const url of candidates) {
    try {
      onProgress?.({ stage: 'downloading', driver: spec.id, message: `Đang tải bộ cài ${spec.name}…` });
      const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'WheelReceiver/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 100 * 1024 || buf[0] !== 0x4d || buf[1] !== 0x5a) {
        throw new Error('File tải về không phải bộ cài Windows hợp lệ.');
      }
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      const tmp = destPath + '.tmp';
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, destPath);
      return destPath;
    } catch (err) {
      lastError = err.message;
    }
  }
  throw new Error(`Không tải được ${spec.name}: ${lastError}`);
}

function psSingleQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function buildElevatedPsCommand(lines = []) {
  return [
    '$ErrorActionPreference = "Continue"',
    ...lines
  ].join('\r\n');
}

async function runElevatedScript(psBody, { timeout = 180000 } = {}) {
  const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const scriptPath = path.join(os.tmpdir(), `wheel-elevated-${stamp}.ps1`);
  const logPath = path.join(os.tmpdir(), `wheel-elevated-${stamp}.log`);

  const wrappedScript = [
    `$logFile = ${psSingleQuote(logPath)}`,
    'try {',
    psBody,
    '} catch {',
    '  $_ | Out-String | Out-File -FilePath $logFile -Append -Encoding utf8',
    '  exit 1',
    '}'
  ].join('\r\n');

  fs.writeFileSync(scriptPath, '\uFEFF' + wrappedScript, 'utf8');
  try {
    const launcher = `
      try {
        $p = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-File',${psSingleQuote(scriptPath)}) -Verb RunAs -WindowStyle Hidden -Wait -PassThru -ErrorAction Stop
        exit $p.ExitCode
      } catch {
        Write-Error $_.Exception.Message
        exit 1223
      }
    `;
    const res = await runExecFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', launcher], { timeout });
    let logText = '';
    try {
      if (fs.existsSync(logPath)) logText = fs.readFileSync(logPath, 'utf8').trim();
    } catch {}
    const uacCancelled =
      res.code === 1223 ||
      /canceled by the user|cancelled by the user|1223/i.test(res.stderr + ' ' + (res.error || ''));
    return {
      ...res,
      uacCancelled,
      logText
    };
  } finally {
    try { if (fs.existsSync(scriptPath)) fs.unlinkSync(scriptPath); } catch {}
    try { if (fs.existsSync(logPath)) fs.unlinkSync(logPath); } catch {}
  }
}

function buildVJoyConfigPsSteps(args) {
  const psArgs = args.map(psSingleQuote).join(', ');
  return [
    '$vjoyCfg = @(',
    '  (Join-Path $env:ProgramFiles "vJoy\\x64\\vJoyConfig.exe"),',
    '  (Join-Path $env:ProgramFiles "vJoy\\x86\\vJoyConfig.exe"),',
    '  (Join-Path ${env:ProgramFiles(x86)} "vJoy\\x64\\vJoyConfig.exe"),',
    '  (Join-Path ${env:ProgramFiles(x86)} "vJoy\\x86\\vJoyConfig.exe")',
    ') | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1',
    'if (-not $vjoyCfg) {',
    '  "ERROR: Khong tim thay vJoyConfig.exe sau khi cai." | Out-File -FilePath $logFile -Append -Encoding utf8',
    '  exit 2',
    '}',
    '$outEnable = & $vjoyCfg "enable" "on" 2>&1 | Out-String',
    'if ($outEnable) { $outEnable | Out-File -FilePath $logFile -Append -Encoding utf8 }',
    'Start-Sleep -Milliseconds 400',
    `$cfgArgs = @(${psArgs})`,
    '$outCfg = & $vjoyCfg @cfgArgs 2>&1 | Out-String',
    '$cfgCode = $LASTEXITCODE',
    'if ($outCfg) { $outCfg | Out-File -FilePath $logFile -Append -Encoding utf8 }',
    'if ($cfgCode -ne 0) {',
    '  Start-Sleep -Milliseconds 800',
    '  $outCfg2 = & $vjoyCfg @cfgArgs 2>&1 | Out-String',
    '  $cfgCode = $LASTEXITCODE',
    '  if ($outCfg2) { $outCfg2 | Out-File -FilePath $logFile -Append -Encoding utf8 }',
    '}',
    'Start-Sleep -Milliseconds 1000',
    'if ($cfgCode -ne 0) { exit $cfgCode }'
  ].join('\r\n');
}

export async function applyVJoyConfig(config = DEFAULT_VJOY_CONFIG, { onProgress } = {}) {
  if (process.platform !== 'win32') {
    throw new Error('Chỉ hỗ trợ cấu hình vJoy trên Windows.');
  }
  const vjoyConfigPath = findVJoyTool('vJoyConfig.exe');
  if (!vjoyConfigPath) {
    throw new Error('Không tìm thấy vJoyConfig.exe. Hãy cài đặt vJoy Driver trước.');
  }
  const args = buildVJoyArgs(config);
  onProgress?.({ stage: 'configuring', driver: 'vjoy', message: 'Đang áp dụng cấu hình vJoy (hãy bấm Yes ở cửa sổ Admin UAC)…' });

  const body = buildElevatedPsCommand([
    buildVJoyConfigPsSteps(args),
    'exit 0'
  ]);
  const res = await runElevatedScript(body, { timeout: 60000 });
  if (!res.ok) {
    if (res.uacCancelled) {
      throw new Error('Bạn đã hủy cửa sổ xác nhận quyền Admin (UAC). Hãy bấm lại và chọn Yes để áp dụng cấu hình vJoy.');
    }
    const detail = res.logText || res.stderr || `Mã lỗi ${res.code}`;
    throw new Error(`Không thể áp dụng cấu hình vJoy: ${detail}`);
  }
  return { ok: true, config: { deviceId: Number(args[0]), buttons: Number(args[args.length - 1]), axes: args.slice(3, -2) } };
}

export async function installDriver(driverId, { overwrite = false, bundledDriversDir, userDriversDir, onProgress } = {}) {
  if (process.platform !== 'win32') {
    throw new Error('Chỉ hỗ trợ cài driver trên Windows.');
  }
  const spec = DRIVER_CATALOG[driverId];
  if (!spec) throw new Error('Driver không hợp lệ.');

  let installerPath = findBundledInstaller(spec.filename, [bundledDriversDir, userDriversDir]);
  if (!installerPath) {
    if (!userDriversDir) throw new Error(`Không tìm thấy file cài ${spec.filename}.`);
    installerPath = await downloadDriverTo(spec, path.join(userDriversDir, spec.filename), onProgress);
  }

  onProgress?.({
    stage: 'installing',
    driver: spec.id,
    message: `${overwrite ? 'Đang ghi đè / cài lại' : 'Đang cài đặt'} ${spec.name} (hãy bấm Yes ở cửa sổ Admin UAC)…`
  });

  const silentList = Array.isArray(spec.silentArgs) ? spec.silentArgs : String(spec.silentArgs || '').split(/\s+/).filter(Boolean);
  const psSilentArgs = silentList.map(psSingleQuote).join(', ');
  const lines = [
    `$installer = ${psSingleQuote(installerPath)}`,
    `$instArgs = @(${psSilentArgs})`,
    '$proc = Start-Process -FilePath $installer -ArgumentList $instArgs -Wait -PassThru',
    '$instCode = $proc.ExitCode',
    '"Installer ExitCode: $instCode" | Out-File -FilePath $logFile -Append -Encoding utf8',
    'if ($instCode -ne 0 -and $instCode -ne 3010) { exit $instCode }'
  ];

  if (driverId === 'vjoy') {
    const defaultArgs = buildVJoyArgs(DEFAULT_VJOY_CONFIG);
    lines.push(
      'Start-Sleep -Milliseconds 2000',
      buildVJoyConfigPsSteps(defaultArgs)
    );
  }
  lines.push('exit 0');

  const res = await runElevatedScript(buildElevatedPsCommand(lines), { timeout: 240000 });
  if (!res.ok) {
    if (res.uacCancelled) {
      throw new Error(`Bạn đã hủy cửa sổ xác nhận quyền Admin (UAC) khi cài ${spec.name}.`);
    }
    const detail = res.logText || res.stderr || `Mã lỗi ${res.code}`;
    throw new Error(`Cài đặt ${spec.name} thất bại: ${detail}`);
  }

  onProgress?.({ stage: 'done', driver: spec.id, message: `Đã hoàn tất cài đặt ${spec.name}.` });
  return { ok: true, message: `Đã cài đặt và thiết lập chuẩn ${spec.name} thành công.` };
}

export async function openVJoyConfigurator() {
  const guiPath = findVJoyTool('vJoyConf.exe');
  if (!guiPath) {
    throw new Error('Không tìm thấy Configure vJoy (vJoyConf.exe). Hãy cài vJoy Driver trước.');
  }
  const escaped = guiPath.replace(/'/g, "''");
  const script = `Start-Process -FilePath '${escaped}' -Verb RunAs`;
  const res = await runExecFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { timeout: 15000 });
  if (!res.ok) throw new Error('Không mở được Configure vJoy.');
  return { ok: true };
}
