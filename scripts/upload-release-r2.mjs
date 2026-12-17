import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const uploadDir = path.join(rootDir, 'dist', 'release-upload');
const bucket = process.env.R2_BUCKET || 'wheel-receiver-updates';
const prefix = (process.env.R2_PREFIX || '').replace(/^\/+|\/+$/g, '');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const version = pkg.version;
const installerName = `LAN Racing Wheel Receiver Setup ${version}.exe`;
const blockmapName = `${installerName}.blockmap`;

const files = [
  {
    name: installerName,
    contentType: 'application/vnd.microsoft.portable-executable',
    cacheControl: 'public, max-age=31536000, immutable'
  },
  {
    name: blockmapName,
    contentType: 'application/octet-stream',
    cacheControl: 'public, max-age=31536000, immutable'
  },
  {
    name: 'latest.yml',
    contentType: 'text/yaml; charset=utf-8',
    cacheControl: 'no-cache, no-store, must-revalidate'
  },
  {
    name: 'manifest.json',
    contentType: 'application/json; charset=utf-8',
    cacheControl: 'no-cache, no-store, must-revalidate'
  }
];

for (const item of files) {
  const fullPath = path.join(uploadDir, item.name);
  if (!fs.existsSync(fullPath)) {
    console.error(`[release:upload] Thiếu file ${fullPath}. Hãy chạy npm run release:prepare trước.`);
    process.exit(1);
  }
}

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const quoteWin = val => (process.platform === 'win32' && /[\s"&|<>^()]/.test(val) ? `"${val.replace(/"/g, '\\"')}"` : val);

for (const item of files) {
  const fullPath = path.join(uploadDir, item.name);
  const objectKey = prefix ? `${bucket}/${prefix}/${item.name}` : `${bucket}/${item.name}`;
  const sizeMb = (fs.statSync(fullPath).size / (1024 * 1024)).toFixed(2);
  console.log(`\n[release:upload] Đang đẩy lên R2: ${objectKey} (${sizeMb} MB)...`);

  const rawArgs = [
    '--yes',
    'wrangler@latest',
    'r2',
    'object',
    'put',
    objectKey,
    '--file',
    fullPath,
    '--content-type',
    item.contentType,
    '--cache-control',
    item.cacheControl,
    '--remote'
  ].map(quoteWin);

  const res = spawnSync(npxCmd, rawArgs, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    windowsVerbatimArguments: process.platform === 'win32'
  });

  if (res.status !== 0) {
    console.error(`[release:upload] Thất bại khi tải lên ${item.name} (exit code ${res.status}).`);
    process.exit(res.status || 1);
  }
}

console.log(`\n[release:upload] Hoàn tất đẩy cả 4 file bản v${version} lên bucket R2 "${bucket}"!`);
