import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');
const driversDir = path.join(rootDir, 'apps/desktop/drivers');

export const DRIVER_SOURCES = Object.freeze({
  vigem: {
    id: 'vigem',
    name: 'ViGEmBus Driver (XInput)',
    filename: 'ViGEmBus_Setup.exe',
    repo: 'nefarius/ViGEmBus',
    version: '1.22.0',
    urls: [
      'https://github.com/nefarius/ViGEmBus/releases/download/v1.22.0/ViGEmBus_1.22.0_x64_x86_arm64.exe'
    ],
    releasesPage: 'https://github.com/nefarius/ViGEmBus/releases/tag/v1.22.0'
  },
  vjoy: {
    id: 'vjoy',
    name: 'vJoy Driver (Virtual Joystick)',
    filename: 'vJoySetup.exe',
    repo: 'BrunnerInnovation/vJoy',
    githubLatestApi: 'https://api.github.com/repos/BrunnerInnovation/vJoy/releases/latest',
    urls: [
      'https://github.com/jshafer817/vJoy/releases/download/v2.1.9.1/vJoySetup.exe'
    ],
    releasesPage: 'https://github.com/BrunnerInnovation/vJoy/releases'
  }
});

async function resolveDownloadUrls(driver) {
  const urls = [];
  if (driver.githubLatestApi) {
    try {
      const res = await fetch(driver.githubLatestApi, {
        headers: { 'User-Agent': 'WheelReceiver-DriverFetcher/1.0', Accept: 'application/vnd.github+json' }
      });
      if (res.ok) {
        const release = await res.json();
        const exeAsset = (release.assets || []).find(a => /vjoy.*setup.*\.exe$/i.test(a.name) || /\.exe$/i.test(a.name));
        if (exeAsset?.browser_download_url) {
          urls.push({ url: exeAsset.browser_download_url, version: release.tag_name || 'latest' });
        }
      }
    } catch (err) {
      console.warn(`[fetch-drivers] Could not query GitHub API for ${driver.repo}: ${err.message}`);
    }
  }
  for (const url of driver.urls) {
    urls.push({ url, version: driver.version || '2.1.9.1' });
  }
  return urls;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'WheelReceiver-DriverFetcher/1.0' }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} when downloading ${url}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 100 * 1024) {
    throw new Error(`Downloaded file too small (${buffer.length} bytes) from ${url}`);
  }
  // Verify PE/MZ Windows executable header
  if (buffer[0] !== 0x4d || buffer[1] !== 0x5a) {
    throw new Error(`Downloaded file from ${url} is not a valid Windows executable`);
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmp = destPath + '.tmp';
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, destPath);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return { size: buffer.length, sha256 };
}

export async function fetchAllDrivers({ force = false, targetDir = driversDir } = {}) {
  fs.mkdirSync(targetDir, { recursive: true });
  const manifestPath = path.join(targetDir, 'manifest.json');
  let manifest = { updatedAt: new Date().toISOString(), drivers: {} };
  try {
    if (fs.existsSync(manifestPath)) {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    }
  } catch {}

  for (const key of ['vigem', 'vjoy']) {
    const spec = DRIVER_SOURCES[key];
    const dest = path.join(targetDir, spec.filename);
    if (!force && fs.existsSync(dest) && fs.statSync(dest).size > 100 * 1024) {
      console.log(`[fetch-drivers] ${spec.name} already present: ${dest}`);
      continue;
    }

    const candidates = await resolveDownloadUrls(spec);
    let ok = false;
    let lastError = null;
    for (const candidate of candidates) {
      try {
        console.log(`[fetch-drivers] Downloading ${spec.name} from ${candidate.url}...`);
        const info = await downloadFile(candidate.url, dest);
        manifest.drivers[key] = {
          id: key,
          name: spec.name,
          filename: spec.filename,
          repo: spec.repo,
          version: candidate.version,
          sourceUrl: candidate.url,
          size: info.size,
          sha256: info.sha256,
          downloadedAt: new Date().toISOString()
        };
        console.log(`[fetch-drivers] Saved ${spec.filename} (${(info.size / 1048576).toFixed(2)} MB, sha256=${info.sha256.slice(0, 12)}...)`);
        ok = true;
        break;
      } catch (err) {
        lastError = err;
        console.warn(`[fetch-drivers] Failed ${candidate.url}: ${err.message}`);
      }
    }
    if (!ok) {
      throw new Error(`Failed to download ${spec.name}: ${lastError?.message || 'unknown error'}`);
    }
  }

  manifest.updatedAt = new Date().toISOString();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  return manifest;
}

if (typeof import.meta.url === 'string' && process.argv[1] === fileURLToPath(import.meta.url)) {
  const force = process.argv.includes('--force');
  fetchAllDrivers({ force }).catch(err => {
    console.error('[fetch-drivers] ERROR:', err.message);
    process.exit(1);
  });
}
