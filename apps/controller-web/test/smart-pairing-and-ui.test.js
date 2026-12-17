import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');

function createMockStorage() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); },
    get length() { return map.size; },
    key: i => [...map.keys()][i] ?? null
  };
}

test('SettingsManager remembers pairing tokens across Wi-Fi/USB IP switches and clears revoked tokens', async () => {
  const prevStorage = globalThis.localStorage;
  const prevLocation = globalThis.location;
  globalThis.localStorage = createMockStorage();
  globalThis.location = { host: '192.168.1.10:32178', protocol: 'http:' };

  try {
    const { SettingsManager } = await import(`../public/src/settings.js?t=${Date.now()}`);
    const mgr = new SettingsManager();
    const tokenWifi = '1'.repeat(64);
    const tokenUsb = '2'.repeat(64);

    mgr.setPairingToken(tokenWifi, '192.168.1.10:32178');
    mgr.setPairingToken(tokenUsb, '192.168.42.129:32178');

    // Connecting from a brand-new Wi-Fi/USB IP gets remembered candidate tokens prioritized properly
    const candidates = mgr.getCandidateTokens('10.0.0.5:32178');
    assert.deepEqual(candidates, [tokenUsb, tokenWifi]);

    // Host-specific token stays first when returning to Wi-Fi IP
    const wifiCandidates = mgr.getCandidateTokens('192.168.1.10:32178');
    assert.equal(wifiCandidates[0], tokenWifi);

    // Clearing invalid/revoked tokens removes them everywhere
    mgr.clearInvalidTokens([tokenWifi], '192.168.1.10:32178');
    assert.deepEqual(mgr.getCandidateTokens('192.168.1.10:32178'), [tokenUsb]);
  } finally {
    globalThis.localStorage = prevStorage;
    globalThis.location = prevLocation;
  }
});

test('Desktop & Phone UI enforce deduplication, friendly business copy, and Wi-Fi 5G warning', () => {
  const desktopHtml = fs.readFileSync(path.join(rootDir, 'apps/desktop/renderer/index.html'), 'utf8');
  const phoneHtml = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/index.html'), 'utf8');

  // Removed redundant angle dropdown & redundant save-all button on Desktop
  assert.equal(desktopHtml.includes('id="desktop-range"'), false);
  assert.equal(desktopHtml.includes('id="ds-save-all"'), false);

  // Removed developer jargon
  assert.equal(/schema/i.test(desktopHtml), false);

  // Explicit Wi-Fi 5G warning is present in Desktop & Phone connect instructions
  assert.equal(desktopHtml.includes('5G'), true);
  assert.equal(phoneHtml.includes('5G'), true);

  // Phone Start button remains tappable when blocked (uses is-blocked instead of silent disabled) and translates Win32(0) ViGEm errors
  const phoneAppJs = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/src/app.js'), 'utf8');
  assert.equal(phoneAppJs.includes('getArmBlockInfo()'), true);
  assert.equal(phoneAppJs.includes('operation completed successfully'), true);
  assert.equal(phoneAppJs.includes("classList.add('is-blocked')"), true);
  assert.equal(phoneAppJs.includes("type:'bye'"), true);
});
