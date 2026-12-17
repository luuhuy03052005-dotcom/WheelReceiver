import { execFile } from 'node:child_process';

function runNetsh(args, timeout = 8000) {
  return new Promise(resolve => {
    execFile('netsh', args, { windowsHide: true, timeout }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        stdout: String(stdout || ''),
        stderr: String(stderr || ''),
        error: err ? err.message : null
      });
    });
  });
}

export function parseWifiInterfaces(output = '') {
  const lines = String(output || '').split(/\r?\n/);
  let currentSsid = '';
  let state = '';
  let signal = null;
  let radio = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const ssidMatch = line.match(/^SSID\s*:\s*(.+)$/i);
    if (ssidMatch && !/^BSSID/i.test(line)) {
      currentSsid = ssidMatch[1].trim();
      continue;
    }
    const stateMatch = line.match(/^(?:State|Trạng thái)\s*:\s*(.+)$/i);
    if (stateMatch) {
      state = stateMatch[1].trim();
      continue;
    }
    const sigMatch = line.match(/^(?:Signal|Tín hiệu)\s*:\s*(\d+)%/i);
    if (sigMatch) {
      signal = Number(sigMatch[1]);
      continue;
    }
    const radioMatch = line.match(/^(?:Radio type|Loại radio)\s*:\s*(.+)$/i);
    if (radioMatch) {
      radio = radioMatch[1].trim();
    }
  }
  const connected = Boolean(currentSsid) && /connected|đã kết nối/i.test(state) && !/disconnected|ngắt/i.test(state);
  return {
    connected,
    currentSsid: connected ? currentSsid : '',
    signal: connected ? signal : null,
    radio,
    state
  };
}

export function parseWifiProfiles(output = '') {
  const profiles = [];
  const seen = new Set();
  for (const raw of String(output || '').split(/\r?\n/)) {
    const match = raw.match(/(?:All User Profile|Current User Profile|Hồ sơ tất cả người dùng|Hồ sơ người dùng hiện tại)\s*:\s*(.+)$/i);
    if (match) {
      const ssid = match[1].trim();
      if (ssid && !seen.has(ssid)) {
        seen.add(ssid);
        profiles.push(ssid);
      }
    }
  }
  return profiles;
}

export function parseWifiNetworks(output = '') {
  const networks = new Map();
  let current = null;
  for (const raw of String(output || '').split(/\r?\n/)) {
    const line = raw.trim();
    const ssidMatch = line.match(/^SSID\s+\d+\s*:\s*(.*)$/i);
    if (ssidMatch) {
      current = ssidMatch[1].trim();
      if (current && !networks.has(current)) {
        networks.set(current, { ssid: current, signal: null });
      }
      continue;
    }
    const sigMatch = line.match(/^(?:Signal|Tín hiệu)\s*:\s*(\d+)%/i);
    if (sigMatch && current && networks.has(current)) {
      const val = Number(sigMatch[1]);
      const prev = networks.get(current).signal;
      if (prev === null || val > prev) {
        networks.get(current).signal = val;
      }
    }
  }
  return [...networks.values()];
}

export async function getWifiState() {
  if (process.platform !== 'win32') {
    return { supported: false, connected: false, currentSsid: '', signal: null, profiles: [] };
  }
  const [ifaceRes, profRes, netRes] = await Promise.all([
    runNetsh(['wlan', 'show', 'interfaces']),
    runNetsh(['wlan', 'show', 'profiles']),
    runNetsh(['wlan', 'show', 'networks', 'mode=bssid'])
  ]);

  const iface = parseWifiInterfaces(ifaceRes.stdout);
  const savedNames = parseWifiProfiles(profRes.stdout);
  const nearby = parseWifiNetworks(netRes.stdout);
  const nearbyMap = new Map(nearby.map(n => [n.ssid, n]));
  const savedSet = new Set(savedNames);

  const items = [];
  for (const ssid of savedNames) {
    const near = nearbyMap.get(ssid);
    items.push({
      ssid,
      saved: true,
      connected: iface.connected && iface.currentSsid === ssid,
      inRange: Boolean(near) || (iface.connected && iface.currentSsid === ssid),
      signal: iface.connected && iface.currentSsid === ssid ? iface.signal : (near?.signal ?? null)
    });
  }

  // Include active SSID even if profile parser missed localized label
  if (iface.connected && iface.currentSsid && !savedSet.has(iface.currentSsid)) {
    items.unshift({
      ssid: iface.currentSsid,
      saved: true,
      connected: true,
      inRange: true,
      signal: iface.signal
    });
  }

  // Sort: connected first, then in-range by signal desc, then offline saved alphabetically
  items.sort((a, b) => {
    if (a.connected !== b.connected) return a.connected ? -1 : 1;
    if (a.inRange !== b.inRange) return a.inRange ? -1 : 1;
    if ((b.signal ?? -1) !== (a.signal ?? -1)) return (b.signal ?? -1) - (a.signal ?? -1);
    return a.ssid.localeCompare(b.ssid);
  });

  return {
    supported: true,
    connected: iface.connected,
    currentSsid: iface.currentSsid,
    signal: iface.signal,
    radio: iface.radio,
    profiles: items
  };
}

export async function connectWifi(ssid) {
  if (process.platform !== 'win32') {
    throw new Error('Chỉ hỗ trợ chuyển Wi-Fi trên Windows.');
  }
  const clean = String(ssid || '').trim();
  if (!clean || clean.length > 64 || /[\r\n\0]/.test(clean)) {
    throw new Error('Tên mạng Wi-Fi không hợp lệ.');
  }
  const res = await runNetsh(['wlan', 'connect', `name=${clean}`], 10000);
  if (!res.ok) {
    throw new Error(`Không thể chuyển sang Wi-Fi "${clean}". Hãy kiểm tra mạng này đã được lưu mật khẩu trên Windows hoặc mở Cài đặt Wi-Fi Windows.`);
  }
  return { ok: true, ssid: clean, message: `Đã gửi lệnh chuyển sang Wi-Fi "${clean}". Đang cập nhật địa chỉ IP…` };
}
