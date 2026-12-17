import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(distDir, 'release-upload');

function parseArgs(argv) {
  const args = { mandatory: true, minRequiredVersion: null, notes: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--optional') {
      args.mandatory = false;
    } else if (token === '--mandatory') {
      args.mandatory = true;
    } else if (token === '--min' && argv[i + 1]) {
      args.minRequiredVersion = argv[++i].trim();
    } else if ((token === '--note' || token === '--notes') && argv[i + 1]) {
      args.notes.push(argv[++i].trim());
    }
  }
  return args;
}

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const version = pkg.version;
const cli = parseArgs(process.argv.slice(2));

const installerName = `LAN Racing Wheel Receiver Setup ${version}.exe`;
const blockmapName = `${installerName}.blockmap`;
const latestYmlName = 'latest.yml';

const requiredFiles = [installerName, blockmapName, latestYmlName];
const missing = requiredFiles.filter(name => !fs.existsSync(path.join(distDir, name)));
if (missing.length > 0) {
  console.error('[release:prepare] Thiếu file build trong dist/:', missing.join(', '));
  console.error('Hãy chạy lệnh build bộ cài trước: npm run build:desktop');
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const name of requiredFiles) {
  fs.copyFileSync(path.join(distDir, name), path.join(outDir, name));
}

const manifest = {
  version,
  minRequiredVersion: cli.minRequiredVersion || version,
  mandatory: cli.mandatory,
  releaseNotes: cli.notes.length
    ? cli.notes
    : [`Cập nhật phiên bản v${version}: cải thiện hiệu năng, độ ổn định tín hiệu và sửa lỗi.`],
  publishedAt: new Date().toISOString()
};

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(`\n[release:prepare] Đã chuẩn bị xong gói phát hành v${version} tại:\n  ${outDir}\n`);
console.log('4 file cần kéo thả trực tiếp vào thư mục gốc (root) bucket Cloudflare R2:');
for (const name of [...requiredFiles, 'manifest.json']) {
  const size = fs.statSync(path.join(outDir, name)).size;
  const mb = size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(2)} MB` : `${(size / 1024).toFixed(1)} KB`;
  console.log(`  - ${name} (${mb})`);
}
console.log('\nLưu ý: Đặt Cache-Control = no-cache cho 2 file latest.yml và manifest.json để máy khách nhận bản mới ngay lập tức.\n');
