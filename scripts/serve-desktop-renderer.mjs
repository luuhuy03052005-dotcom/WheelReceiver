import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import QRCode from 'qrcode';

const PORT = 32180;
const rendererDir = path.resolve('apps/desktop/renderer');

// Get real LAN IP
const nets = os.networkInterfaces();
let lanIp = '192.168.1.15';
for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    if (net.family === 'IPv4' && !net.internal) {
      lanIp = net.address;
      break;
    }
  }
}

const pin = '582491';
const connectionUrl = `http://${lanIp}:32178/#pin=${pin}`;
const qrDataUrl = await QRCode.toDataURL(connectionUrl, { width: 280, margin: 2, errorCorrectionLevel: 'H' });

const mockServerInfo = {
  url: `http://${lanIp}:32178`,
  nonce: pin,
  expiresAt: Date.now() + 115000,
  qrDataUrl,
  port: 32178,
  ip: lanIp,
  network: { kind: 'wifi', name: 'Wi-Fi', address: lanIp, usable: true, usbVerified: false },
  usbStatus: 'Đã sẵn sàng mạng Wi-Fi và USB Tethering.',
  bridgeStatus: { status: 'ready' },
  devices: [{ id: '1', name: 'iPhone 15 Pro (Wi-Fi)', createdAt: Date.now() - 3600000 }],
  runtime: {
    selection: 'auto',
    gameId: 'generic',
    profile: { gameId: 'generic', mode: 'H', backend: 'xinput', range: 900, modeSource: 'Profile', verification: 'Đã xác minh' },
    matches: [{ name: 'Forza Horizon 5', foreground: true }],
    networks: [
      { kind: 'wifi', name: 'Wi-Fi 6', address: lanIp, usable: true, usbVerified: false },
      { kind: 'usb', name: 'USB NDIS', address: '192.168.42.12', usable: true, usbVerified: true }
    ],
    bridge: { backend: 'xinput', ready: true, connected: true },
    armed: false,
    revision: 1,
    connectionTransport: `Phiên kết nối qua Wi-Fi (${lanIp})`,
    input: { steering: 1250, throttle: 64, brake: 0, clutch: 255, gearMode: 4, extended: (1n << 0n).toString() }
  }
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '/index.html') {
    let html = fs.readFileSync(path.join(rendererDir, 'index.html'), 'utf8');
    // Inject mock electronAPI bridge before app.js
    const injection = `
    <script>
      let stateCallback = null;
      let inputCallback = null;
      window.electronAPI = {
        getServerInfo: async () => (${JSON.stringify(mockServerInfo)}),
        refreshPin: async () => (${JSON.stringify(mockServerInfo)}),
        getRuntime: async () => (${JSON.stringify(mockServerInfo.runtime)}),
        setProfile: async () => {},
        pause: async () => {},
        applyProfile: async () => {},
        selectNetwork: async () => (${JSON.stringify(mockServerInfo)}),
        refreshNetworks: async () => (${JSON.stringify(mockServerInfo)}),
        openController: async () => {},
        revokeDevice: async () => [],
        restartBridge: async () => {},
        firewallHelp: async () => 'OK',
        onState: (cb) => { stateCallback = cb; cb(${JSON.stringify(mockServerInfo)}); },
        onInputState: (cb) => { inputCallback = cb; cb(${JSON.stringify(mockServerInfo.runtime.input)}); },
        onServerReady: (cb) => { cb(${JSON.stringify(mockServerInfo)}); },
        onBridgeLog: (cb) => { cb('[Bridge] XInput output controller initialized successfully'); },
        onServerError: (cb) => {}
      };
      window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
          if (typeof update === 'function') {
            update(${JSON.stringify(mockServerInfo)});
          }
        }, 150);
      });
    </script>
    `;
    html = html.replace('</head>', `${injection}</head>`);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  const filePath = path.join(rendererDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mimes = { '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Desktop renderer live server listening at http://127.0.0.1:${PORT}`);
});
