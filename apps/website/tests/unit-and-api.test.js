import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONTENT } from '../src/data/content.js';
import { GUIDE_CATEGORIES, GUIDE_CHAPTERS } from '../src/data/guideLibrary.js';
import { canDownload, isTrustedAssetUrl, validatePlansPayload } from '../src/release.js';
import { createWebsiteServer } from '../server/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');

function makeValidRelease(overrides = {}) {
  return {
    status: 'verified',
    approvedForWebsite: true,
    approvedAt: '2026-12-09T14:00:00.000Z',
    channel: 'stable',
    version: '1.0.6',
    publishedAt: '2026-12-09T13:50:00.000Z',
    releaseNotesUrl: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/v1.0.6',
    notes: ['Tối ưu UI điện thoại và tự cập nhật'],
    asset: {
      name: 'LAN Racing Wheel Receiver Setup 1.0.6.exe',
      url: 'https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.6.exe',
      sizeBytes: 151679080,
      os: 'windows',
      arch: 'x64',
      kind: 'installer',
      checksumChecked: true,
      checksumAlgorithm: 'sha512',
      checksum: 'a'.repeat(128)
    },
    requirements: {
      osLabel: 'Windows 10 / 11 (64-bit)',
      cpuLabel: 'x64',
      dependencies: ['ViGEmBus', 'vJoy'],
      testedConfigurations: ['Windows 11 x64 + ViGEmBus']
    },
    ...overrides
  };
}

test('Guide Library & FAQ cover every verified category, per-game settings, 1:1 specs & tips', () => {
  assert.ok(GUIDE_CATEGORIES.length >= 8);
  assert.equal(GUIDE_CHAPTERS.length, 10);
  assert.equal(SITE_CONTENT.faq.items.length, 8);
  assert.equal(SITE_CONTENT.iosSetup.steps.length, 4);
  assert.match(SITE_CONTENT.iosSetup.heading, /Không cần tải ứng dụng từ App Store/);

  for (const cat of GUIDE_CATEGORIES) {
    if (cat.id === 'all') continue;
    const count = GUIDE_CHAPTERS.filter(ch => ch.category === cat.id).length;
    assert.ok(count >= 1, `Category "${cat.id}" must contain at least 1 chapter`);
  }

  const combinedText = JSON.stringify(GUIDE_CHAPTERS);
  for (const requiredTopic of [
    '32178',
    'ViGEmBus',
    'vJoy',
    '90° – 1080°',
    'Deadzone vô-lăng',
    'Non-linearity',
    'Joystick',
    'H-Pattern',
    'RANGE',
    '150 ms',
    'Euro Truck Simulator 2',
    'Forza Horizon',
    'BeamNG.drive'
  ]) {
    assert.ok(combinedText.includes(requiredTopic), `Guide Library must document verified spec: ${requiredTopic}`);
  }
});

test('Schema & Release Matrix (AC-12 / AC-13 / WEB-03 / WEB-04)', () => {
  const prodPlans = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/plans.json'), 'utf8'));
  const prodRelease = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/release.json'), 'utf8'));

  assert.equal(validatePlansPayload(prodPlans), true, 'Default plans.json must match schema');
  assert.equal(canDownload(prodRelease), true, 'Approved v1.0.11 release.json must pass strict validation');
  assert.equal(prodRelease.version, '1.0.11');
  assert.equal(
    prodRelease.asset.url,
    'https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.11.exe'
  );

  assert.equal(canDownload(makeValidRelease({ status: 'unverified' })), false);
  assert.equal(canDownload(makeValidRelease({ approvedForWebsite: false })), false);
  assert.equal(canDownload(makeValidRelease({ channel: 'nightly' })), false);
  assert.equal(canDownload(makeValidRelease({ notes: [] })), false);
  assert.equal(canDownload(makeValidRelease({ publishedAt: '' })), false);

  assert.equal(
    isTrustedAssetUrl('http://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.6.exe', 'LAN Racing Wheel Receiver Setup 1.0.6.exe', '1.0.6'),
    false
  );
  assert.equal(
    isTrustedAssetUrl('https://evil.example/LAN%20Racing%20Wheel%20Receiver%20Setup%201.0.6.exe', 'LAN Racing Wheel Receiver Setup 1.0.6.exe', '1.0.6'),
    false
  );
  assert.equal(
    canDownload(makeValidRelease({
      asset: { ...makeValidRelease().asset, name: 'source-code.zip', url: 'https://pub-956c9c9becda4816a06b655b111ccf21.r2.dev/source-code.zip' }
    })),
    false
  );
  assert.equal(
    canDownload(makeValidRelease({
      asset: { ...makeValidRelease().asset, checksumChecked: false }
    })),
    false
  );

  assert.equal(canDownload(makeValidRelease({ channel: 'beta' })), true);
  assert.equal(canDownload(makeValidRelease({ channel: 'stable' })), true);
});

test('POST /api/guide-chat validates input, runs Gemini cleanly, and falls back safely without leaking secrets', async () => {
  // 1. Local fallback when no GEMINI_API_KEY configured
  const localOnly = createWebsiteServer({ geminiApiKey: '' });
  await new Promise(resolve => localOnly.server.listen(0, '127.0.0.1', resolve));
  const localPort = localOnly.server.address().port;

  try {
    const badRes = await fetch(`http://127.0.0.1:${localPort}/api/guide-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '   ' })
    });
    assert.equal(badRes.status, 400);

    const etsRes = await fetch(`http://127.0.0.1:${localPort}/api/guide-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Cách cài ETS2 góc 900 độ', gameHint: 'ets2' })
    });
    assert.equal(etsRes.status, 200);
    const etsBody = await etsRes.json();
    assert.equal(etsBody.source, 'local');
    assert.equal(etsBody.suggestedChapterId, 'game-ets2-ats');
    assert.match(etsBody.answer, /900°/);
  } finally {
    await new Promise(resolve => localOnly.server.close(resolve));
  }

  // 2. Gemini API success path with hermetic fetch stub
  let seenHeaderKey = '';
  let seenUrl = '';
  const fakeSecret = 'test_dummy_secret_key_never_leak';
  const withGemini = createWebsiteServer({
    geminiApiKey: fakeSecret,
    geminiModel: 'gemini-2.5-flash',
    fetchImpl: async (url, init) => {
      seenUrl = url;
      seenHeaderKey = init?.headers?.['x-goog-api-key'] || '';
      return {
        ok: true,
        async json() {
          return {
            candidates: [
              {
                content: {
                  parts: [{ text: 'Cài đặt Forza: dùng XInput (ViGEmBus) và góc quay 360°-540°.' }]
                }
              }
            ]
          };
        }
      };
    }
  });
  await new Promise(resolve => withGemini.server.listen(0, '127.0.0.1', resolve));
  const gemPort = withGemini.server.address().port;

  try {
    const res = await fetch(`http://127.0.0.1:${gemPort}/api/guide-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Chơi Forza bị nặng lái', gameHint: 'forza' })
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, 'gemini');
    assert.equal(body.model, 'gemini-2.5-flash');
    assert.equal(body.suggestedChapterId, 'game-forza-f1');
    assert.match(body.answer, /ViGEmBus/);
    assert.match(seenUrl, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-2\.5-flash:generateContent$/);
    assert.equal(seenHeaderKey, fakeSecret);
    assert.equal(JSON.stringify(body).includes(fakeSecret), false);
  } finally {
    await new Promise(resolve => withGemini.server.close(resolve));
  }

  // 3. Upstream failure transparently falls back to verified local matcher
  const failingGemini = createWebsiteServer({
    geminiApiKey: fakeSecret,
    fetchImpl: async () => ({ ok: false, status: 503 })
  });
  await new Promise(resolve => failingGemini.server.listen(0, '127.0.0.1', resolve));
  const failPort = failingGemini.server.address().port;

  try {
    const res = await fetch(`http://127.0.0.1:${failPort}/api/guide-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'BeamNG drift 900 độ', gameHint: 'beamng' })
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, 'local');
    assert.equal(body.model, 'local-fallback');
    assert.equal(body.suggestedChapterId, 'game-beamng-ac-fix');
    assert.equal(JSON.stringify(body).includes(fakeSecret), false);
  } finally {
    await new Promise(resolve => failingGemini.server.close(resolve));
  }
});

test('Express public API, SSR pre-render content & isolation audit (AC-12 / AC-18 / AC-19)', async () => {
  const { server } = createWebsiteServer({ publicOrigin: 'https://wheelreceiver.example' });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.service, 'wheelreceiver-website');
    assert.equal('pairing' in health, false);

    const plansRes = await fetch(`http://127.0.0.1:${port}/api/plans`);
    assert.equal(plansRes.status, 200);
    const plans = await plansRes.json();
    assert.equal(validatePlansPayload(plans), true);

    const relRes = await fetch(`http://127.0.0.1:${port}/api/releases/current`);
    assert.equal(relRes.status, 200);
    assert.match(relRes.headers.get('cache-control') || '', /no-store/);
    const rel = await relRes.json();
    assert.equal(canDownload(rel), true);
    assert.equal(rel.version, '1.0.11');

    if (fs.existsSync(path.join(rootDir, 'dist/index.html'))) {
      const htmlRes = await fetch(`http://127.0.0.1:${port}/`);
      assert.equal(htmlRes.status, 200);
      const html = await htmlRes.text();
      assert.match(html, /Biến điện thoại thành/);
      assert.match(html, /Không cần tải ứng dụng từ App Store/);
      assert.doesNotMatch(html, /id="thu-vien-cam-nang"/);
      assert.doesNotMatch(html, /<a[^>]+\bdownload=/, 'Pre-rendered release snapshot must not enable downloads');
      assert.match(html, /Hỏi cài đặt Game/);
      assert.doesNotMatch(html, /<!--ssr-outlet-->/);
      assert.match(html, /<link rel="canonical" href="https:\/\/wheelreceiver\.example\/"/);

      const guideHtmlRes = await fetch(`http://127.0.0.1:${port}/cam-nang/`);
      assert.equal(guideHtmlRes.status, 200);
      const guideHtml = await guideHtmlRes.text();
      assert.match(guideHtml, /Chọn đúng chủ đề, làm theo từng bước/);
      assert.match(guideHtml, /Mọi cài đặt, bố cục/);
      assert.match(guideHtml, /<link rel="canonical" href="https:\/\/wheelreceiver\.example\/cam-nang\/"/);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  assert.equal('three' in (pkg.dependencies || {}), false, 'Three.js must not remain in package.json');

  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(ent => {
    const p = path.join(dir, ent.name);
    return ent.isDirectory() ? walk(p) : [p];
  });
  for (const f of [...walk(path.join(rootDir, 'src')), ...walk(path.join(rootDir, 'server'))]) {
    const content = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(content, /createGatewayServer|lan_racing_wheel_ipc|generateNonce|from 'three'/i, `Forbidden coupling in ${f}`);
  }
});

test('Development server can mount Vite before the final 404 handler', async () => {
  const { app, server } = createWebsiteServer({
    distDir: '__skip__',
    installNotFoundHandler: false
  });

  app.get('/', (_req, res) => {
    res.status(200).send('vite-development-entry');
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'vite-development-entry');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
