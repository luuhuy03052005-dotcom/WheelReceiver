import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_VJOY_CONFIG,
  buildVJoyArgs,
  parseVJoyConfigOutput,
  evaluateDriverGate
} from '../driver-manager.js';
import {
  parseWifiInterfaces,
  parseWifiProfiles,
  parseWifiNetworks
} from '../wifi-manager.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(here, '..');

test('DriverManager - buildVJoyArgs builds safe standard and custom arguments', () => {
  assert.deepEqual(
    buildVJoyArgs(DEFAULT_VJOY_CONFIG),
    ['1', '-f', '-a', 'X', 'Y', 'Z', 'Rx', '-b', '70']
  );

  // Custom axes + clamping + injection rejection
  assert.deepEqual(
    buildVJoyArgs({ deviceId: 2, buttons: 200, axes: ['x', 'y', 'z', 'rx', 'rz', '; calc.exe'] }),
    ['2', '-f', '-a', 'X', 'Y', 'Z', 'Rx', 'Rz', '-b', '128']
  );
});

test('DriverManager - parseVJoyConfigOutput detects compliant vs misconfigured vJoy', () => {
  const freshDefault = `
    vJoy Device 1:
    Axes: X Y Z Rz
    Buttons: 8
  `;
  const bad = parseVJoyConfigOutput(freshDefault);
  assert.equal(bad.exists, true);
  assert.equal(bad.buttons, 8);
  assert.equal(bad.compliant, false);
  assert.ok(bad.issues.some(i => i.includes('8/70')));
  assert.ok(bad.missingAxes.includes('Rx'));

  const standard = `
    vJoy Device 1:
    Axes: X Y Z Rx
    Buttons: 70
  `;
  const ok = parseVJoyConfigOutput(standard);
  assert.equal(ok.exists, true);
  assert.equal(ok.buttons, 70);
  assert.equal(ok.compliant, true);
  assert.equal(ok.issues.length, 0);

  // Real Windows vJoyConfig.exe -t 1 output (tab-separated with colons & BUSY state)
  const realWindowsOutput = `
========================================================================
Device:\t\t\t1
State:\t\t\tBUSY
Buttons:\t\t70
Descrete POVs:\t\t0
Continous POVs:\t\t0
Axes:\t\t\tX Y Z Rx Ry Rz Sl0 Sl1 Wheel Accelerator Brake Clutch Steering Aileron - Throttle
FFB Effects:\t\tNone
========================================================================
  `;
  const realOk = parseVJoyConfigOutput(realWindowsOutput);
  assert.equal(realOk.exists, true);
  assert.equal(realOk.buttons, 70);
  assert.equal(realOk.compliant, true);
  assert.equal(realOk.missingAxes.length, 0);
  assert.equal(realOk.issues.length, 0);

  // Real Windows vJoyConfig.exe -t -c 1 command-line output
  const cmdOut = 'vJoyConfig 1 -f -a X Y Z Rx -b 70';
  const cmdOk = parseVJoyConfigOutput(cmdOut);
  assert.equal(cmdOk.exists, true);
  assert.equal(cmdOk.buttons, 70);
  assert.equal(cmdOk.compliant, true);
});

test('DriverManager - evaluateDriverGate enforces required setup or overwrite when existing driver is misconfigured', () => {
  const misconfiguredVJoy = {
    vigem: { installed: true, serviceOk: true },
    vjoy: {
      installed: true,
      compliant: false,
      configPath: 'C:\\Program Files\\vJoy\\x64\\vJoyConfig.exe',
      issues: ['vJoy Device 1 hiện chỉ có 8/70 nút.']
    }
  };
  const gate = evaluateDriverGate(misconfiguredVJoy, 'vjoy');
  assert.equal(gate.required, true);
  assert.equal(gate.severity, 'blocking');
  assert.equal(gate.driver, 'vjoy');
  assert.equal(gate.canAutoConfigure, true);
  assert.equal(gate.canOverwrite, true);

  // When compliant and installed, gate clears
  const healthy = {
    vigem: { installed: true, serviceOk: true },
    vjoy: { installed: true, compliant: true, buttons: 70, issues: [] }
  };
  assert.equal(evaluateDriverGate(healthy, 'vjoy').required, false);
  assert.equal(evaluateDriverGate(healthy, 'xinput').required, false);

  // Missing ViGEmBus for XInput backend blocks with required prompt
  const missingVigem = {
    vigem: { installed: false, serviceOk: null },
    vjoy: { installed: true, compliant: true }
  };
  const vigemGate = evaluateDriverGate(missingVigem, 'xinput');
  assert.equal(vigemGate.required, true);
  assert.equal(vigemGate.driver, 'vigem');
  assert.equal(vigemGate.severity, 'blocking');
});

test('WifiManager - parses netsh wlan interfaces, profiles, and nearby networks', () => {
  const ifaceOut = `
    There is 1 interface on the system:
      Name                   : Wi-Fi
      State                  : connected
      SSID                   : Home_5GHz
      BSSID                  : aa:bb:cc:dd:ee:ff
      Radio type             : 802.11ax
      Signal                 : 88%
  `;
  const iface = parseWifiInterfaces(ifaceOut);
  assert.equal(iface.connected, true);
  assert.equal(iface.currentSsid, 'Home_5GHz');
  assert.equal(iface.signal, 88);

  const profOut = `
    Profiles on interface Wi-Fi:
      All User Profile     : Home_5GHz
      All User Profile     : Office_LAN
      Hồ sơ tất cả người dùng : Cafe_Wifi
  `;
  assert.deepEqual(parseWifiProfiles(profOut), ['Home_5GHz', 'Office_LAN', 'Cafe_Wifi']);

  const netOut = `
    SSID 1 : Home_5GHz
      BSSID 1 : 00:11:22:33:44:55
        Signal : 84%
      BSSID 2 : 00:11:22:33:44:66
        Signal : 92%
    SSID 2 : Neighbor_Net
      BSSID 1 : 11:22:33:44:55:66
        Signal : 45%
  `;
  const nets = parseWifiNetworks(netOut);
  assert.deepEqual(nets, [
    { ssid: 'Home_5GHz', signal: 92 },
    { ssid: 'Neighbor_Net', signal: 45 }
  ]);
});

test('Desktop NSIS Installer & Minimalist UI contract verification', () => {
  const nsh = fs.readFileSync(path.join(desktopDir, 'installer.nsh'), 'utf8');
  assert.match(nsh, /WheelDriverPageCreate/, 'NSIS must include custom driver checkbox page');
  assert.match(nsh, /\$\{IfNot\} \$\{Silent\}/, 'NSIS must skip driver installers during silent auto-updates (/S)');
  assert.match(nsh, /ViGEmBus/, 'NSIS must handle ViGEmBus driver');
  assert.match(nsh, /\/exenoui \/qn \/norestart/, 'NSIS must pass Advanced Installer silent flags to ViGEmBus');
  assert.match(nsh, /\/VERYSILENT \/SUPPRESSMSGBOXES \/NORESTART \/SP-/, 'NSIS must pass Inno Setup silent flags to vJoy');
  assert.match(nsh, /1 -f -a X Y Z Rx -b 70/, 'NSIS must auto-configure vJoy standard preset');
  assert.match(nsh, /Ghi đè/, 'NSIS must offer overwrite option when driver is already detected');

  const builderCfg = JSON.parse(fs.readFileSync(path.join(desktopDir, 'electron-builder.json'), 'utf8'));
  assert.equal(builderCfg.nsis.perMachine, true, 'NSIS installer must elevate perMachine so driver setup & vJoyConfig succeed');
  assert.equal(builderCfg.publish?.[0]?.provider, 'generic', 'electron-builder must configure generic R2/static publish provider');

  const html = fs.readFileSync(path.join(desktopDir, 'renderer/index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(desktopDir, 'renderer/app.js'), 'utf8');
  assert.match(html, /id="wifi-select"/, 'UI must have Wi-Fi switcher');
  assert.match(html, /id="driver-gate"/, 'UI must have required driver setup gate');
  assert.match(html, /id="update-gate"/, 'UI must have forced software update gate');
  assert.match(html, /id="check-update"/, 'UI must have manual check-for-updates button');
  assert.match(html, /id="gate-close"/, 'Driver gate must always be closeable');
  assert.match(html, /id="driver-gate-error"/, 'Driver gate must display errors clearly inside modal');
  assert.match(html, /bắt buộc phải kết nối chung một mạng Wi-Fi/i, 'UI must show mandatory shared Wi-Fi notice');
  assert.match(html, /tắt rồi mở lại Wi-Fi trên cả máy tính lẫn điện thoại/i, 'UI must include Wi-Fi toggle troubleshooting note');
  assert.match(html, /tắt và mở lại ứng dụng Wheel Receiver/i, 'UI must include app restart troubleshooting note');
  assert.match(html, /id="vjoy-reset-default"/, 'UI must include vJoy reset-to-default button');
  assert.doesNotMatch(html, /github/i, 'Commercial Desktop UI must not show GitHub links');
  assert.doesNotMatch(html, /repo:/i, 'Commercial Desktop UI must not show source repository labels');
  assert.doesNotMatch(html, /Nhật ký chẩn đoán Bridge/i, 'Commercial Desktop UI must not expose internal Bridge debug logs');
  assert.doesNotMatch(appJs, /github\.com/i, 'Commercial Desktop renderer must not reference GitHub URLs');
  assert.doesNotMatch(appJs, /modeSource|verification|Frame #|· MOCK/i, 'Commercial Desktop renderer must not print internal system notes');

  const css = fs.readFileSync(path.join(desktopDir, 'renderer/style.css'), 'utf8');
  assert.doesNotMatch(css, /border-radius:\s*(1[0-9]|[2-9][0-9])px/, 'Minimalist Receiver CSS must avoid big AI-style rounded boxes');
});

test('Gateway layout & profile persistence merges cleanly without wiping existing profiles or game layouts', async () => {
  const os = await import('node:os');
  const { createGatewayServer } = await import('../../gateway/src/index.js');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wheel-profile-merge-'));
  let srv;
  try {
    srv = createGatewayServer({ dataDir: tmpDir, detect: false, pipePath: '\\\\.\\pipe\\nonexistent-test-pipe-' + Date.now() });
    // Save ETS2 profile via RuntimeManager
    srv.runtime.choose({ selection: 'manual', gameId: 'ets2', profile: { mode: 'H', backend: 'vjoy', range: 900 } });
    assert.equal(srv.runtime.profile.gameId, 'ets2');
    assert.equal(srv.runtime.profile.mode, 'H');

    await new Promise(resolve => srv.server.listen(0, '127.0.0.1', resolve));
    const port = srv.server.address().port;

    // 1. Save customized ETS2 layout + profile (with receiverHost that MUST be stripped!)
    const res1 = await fetch(`http://127.0.0.1:${port}/api/layout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        layouts: { ets2: { version: 5, customized: true, widgets: { 'hud-wheel': { x: 20, y: 55, scale: 1.1 } }, items: [] } },
        settings: { receiverHost: '192.168.46.106:32178', steeringRangeDeg: 900 },
        profiles: { ets2: { gameId: 'ets2', mode: 'H', backend: 'vjoy', range: 900 } },
        activeGameId: 'ets2'
      })
    });
    assert.equal(res1.status, 200);

    // 2. Simulate new phone origin saving untouched default ets2 + generic layout with empty profiles: {}
    const res2 = await fetch(`http://127.0.0.1:${port}/api/layout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        layouts: {
          ets2: { version: 5, customized: false, widgets: { 'hud-wheel': { x: 23, y: 50, scale: 1 } }, items: [{ id: 'x', actionId: 'horn', x: 50, y: 50 }] },
          generic: { version: 5, customized: false, widgets: { 'hud-wheel': { x: 25, y: 50, scale: 1.0 } }, items: [] }
        },
        profiles: {}
      })
    });
    assert.equal(res2.status, 200);

    // 3. GET /api/layout must preserve customized ets2 (items: []), strip receiverHost, and keep ets2 profile intact!
    const res3 = await fetch(`http://127.0.0.1:${port}/api/layout`);
    const json3 = await res3.json();
    assert.equal(json3.success, true);
    assert.equal(json3.data.layouts.ets2.customized, true, 'Must protect customized ets2 layout from untouched default overwrite');
    assert.equal(json3.data.layouts.ets2.items.length, 0, 'Must preserve intentionally empty items: [] in customized ets2 layout');
    assert.equal(json3.data.settings.receiverHost, undefined, 'Must never persist network-specific receiverHost in layouts.json');
    assert.ok(json3.data.layouts.generic, 'Must include newly saved generic layout');
    assert.equal(json3.data.profiles.ets2?.mode, 'H', 'Must preserve saved ets2 profile even after empty profiles:{} layout save');
  } finally {
    if (srv) await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('UpdateManager - semver comparison, R2 feed validation, forced update policy, and manifest fetch', async () => {
  const http = await import('node:http');
  const {
    compareSemver,
    resolveFeedUrl,
    evaluateUpdatePolicy,
    fetchRemoteManifest
  } = await import('../update-manager.js');

  assert.equal(compareSemver('1.0.1', '1.0.0'), 1);
  assert.equal(compareSemver('1.0.0', '1.0.0'), 0);
  assert.equal(compareSemver('1.0.0', '1.1.0'), -1);
  assert.equal(compareSemver('1.10.0', '1.2.9'), 1);

  // Placeholder URLs must cleanly resolve to null so unconfigured apps never crash
  assert.equal(resolveFeedUrl({ feedUrl: 'https://updates.your-r2-domain.com/win-x64' }, {}), null);
  assert.equal(resolveFeedUrl({ feedUrl: 'https://updates.lanracingwheel.com/win-x64/' }, {}), 'https://updates.lanracingwheel.com/win-x64');
  assert.equal(resolveFeedUrl({ feedUrl: '' }, { WHEEL_UPDATE_URL: 'http://127.0.0.1:9000/win-x64/' }), 'http://127.0.0.1:9000/win-x64');
  assert.equal(resolveFeedUrl({ feedUrl: 'http://insecure.remote.com/win-x64' }, {}), null);

  // Forced update policy
  const forced = evaluateUpdatePolicy({ currentVersion: '1.0.0', latestVersion: '1.0.1', mandatory: true });
  assert.equal(forced.updateAvailable, true);
  assert.equal(forced.mandatory, true);

  const belowMin = evaluateUpdatePolicy({ currentVersion: '1.0.0', latestVersion: '1.2.0', minRequiredVersion: '1.1.0', mandatory: false });
  assert.equal(belowMin.updateAvailable, true);
  assert.equal(belowMin.mandatory, true);

  const optional = evaluateUpdatePolicy({ currentVersion: '1.1.0', latestVersion: '1.2.0', minRequiredVersion: '1.1.0', mandatory: false });
  assert.equal(optional.updateAvailable, true);
  assert.equal(optional.mandatory, false);

  const upToDate = evaluateUpdatePolicy({ currentVersion: '1.2.0', latestVersion: '1.2.0', mandatory: true });
  assert.equal(upToDate.updateAvailable, false);
  assert.equal(upToDate.mandatory, false);

  // Real local HTTP manifest.json fetch
  const server = http.createServer((req, res) => {
    if (req.url.startsWith('/manifest.json')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        version: '1.0.1',
        minRequiredVersion: '1.0.1',
        mandatory: true,
        releaseNotes: ['Sửa lỗi tín hiệu vô-lăng', 'Tối ưu lưu hồ sơ game']
      }));
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const port = server.address().port;
    const manifest = await fetchRemoteManifest(`http://127.0.0.1:${port}`);
    assert.equal(manifest.version, '1.0.1');
    assert.equal(manifest.mandatory, true);
    assert.equal(manifest.releaseNotes.length, 2);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
