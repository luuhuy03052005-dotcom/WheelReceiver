import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validatePlansPayload } from '../src/release.js';

const require = createRequire(import.meta.url);

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');
const dataDir = path.join(rootDir, 'data');
const distDir = path.join(rootDir, 'dist');
const prerenderDir = path.join(rootDir, '.prerender');

// 1. Validate build-time JSON schemas strictly before bundling
const plansData = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));
if (!validatePlansPayload(plansData)) {
  throw new Error('Build aborted: data/plans.json failed schema validation.');
}
const releaseData = JSON.parse(fs.readFileSync(path.join(dataDir, 'release.json'), 'utf8'));
if (!releaseData || typeof releaseData.status !== 'string' || !releaseData.requirements?.osLabel) {
  throw new Error('Build aborted: data/release.json failed schema validation.');
}

// 2. Vite client build + SSR pre-render bundle
const viteBin = path.join(path.dirname(require.resolve('vite/package.json')), 'bin/vite.js');
execFileSync(process.execPath, [viteBin, 'build'], { cwd: rootDir, stdio: 'inherit' });
execFileSync(
  process.execPath,
  [viteBin, 'build', '--ssr', 'src/prerender-entry.jsx', '--outDir', '.prerender'],
  { cwd: rootDir, stdio: 'inherit' }
);

// 3. Inject pre-rendered HTML & canonical tags if PUBLIC_ORIGIN provided
const ssrEntryUrl = pathToFileURL(path.join(prerenderDir, 'prerender-entry.js')).href;
const { render } = await import(ssrEntryUrl);
const indexFile = path.join(distDir, 'index.html');
const templateHtml = fs.readFileSync(indexFile, 'utf8');
const publicOrigin = (process.env.PUBLIC_ORIGIN || '').replace(/\/$/, '');

function renderPage(routePath) {
  const renderedHtml = render({
    initialPlans: plansData,
    initialRelease: releaseData,
    initialPath: routePath
  });
  let pageHtml = templateHtml.replace('<!--ssr-outlet-->', renderedHtml);

  if (routePath === '/cam-nang/') {
    pageHtml = pageHtml
      .replace(
        '<title>WheelReceiver — Biến điện thoại thành tay lái cho PC Windows</title>',
        '<title>Cẩm nang WheelReceiver — Kết nối, driver và cài đặt game</title>'
      )
      .replace(
        'content="Cầm chiếc điện thoại của bạn lên và vào cua ngay trên PC Windows. Điều khiển vô-lăng, Xbox Joystick, hộp số chữ H qua Wi‑Fi nội bộ hoặc USB tethering."',
        'content="Cẩm nang WheelReceiver gồm hướng dẫn kết nối, driver, vô-lăng, bàn đạp, hộp số và cấu hình theo game trên PC Windows."'
      );
  }

  if (publicOrigin) {
    const canonicalUrl = `${publicOrigin}${routePath}`;
    const canonical = `<link rel="canonical" href="${canonicalUrl}" />\n    <meta property="og:url" content="${canonicalUrl}" />`;
    pageHtml = pageHtml.replace('<!--canonical-slot-->', canonical);
  }
  return pageHtml;
}

fs.writeFileSync(indexFile, renderPage('/'), 'utf8');
const guideDir = path.join(distDir, 'cam-nang');
fs.mkdirSync(guideDir, { recursive: true });
fs.writeFileSync(path.join(guideDir, 'index.html'), renderPage('/cam-nang/'), 'utf8');
fs.rmSync(prerenderDir, { recursive: true, force: true });

// 4. Verify initial entry bundle size budget (exclude lazy DemoViewport/Three chunks!)
const assetsDir = path.join(distDir, 'assets');
const assetFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
const entryJs = assetFiles.filter(f => /^index-.*\.js$/i.test(f));
const demoJs = assetFiles.filter(f => /(DemoViewport|three|scene|carModel).*\.js$/i.test(f));

for (const file of entryJs) {
  const buf = fs.readFileSync(path.join(assetsDir, file));
  const gz = zlib.gzipSync(buf).length;
  console.log(`[build] Entry JS ${file}: ${(buf.length / 1024).toFixed(1)} KB raw / ${(gz / 1024).toFixed(1)} KB gzip`);
}
for (const file of demoJs) {
  const buf = fs.readFileSync(path.join(assetsDir, file));
  const gz = zlib.gzipSync(buf).length;
  console.log(`[build] Lazy 3D chunk ${file}: ${(buf.length / 1024).toFixed(1)} KB raw / ${(gz / 1024).toFixed(1)} KB gzip`);
}
console.log('[build] Completed pre-render build in dist/.');
