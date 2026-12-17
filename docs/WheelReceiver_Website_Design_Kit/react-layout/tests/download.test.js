import test from 'node:test';
import assert from 'node:assert/strict';
import { canDownload, release } from '../src/release.js';

// Synthetic fixture only for tests. This is not an existing WheelReceiver release.
const fixture = () => ({
  status: 'verified', channel: 'beta', version: 'TEST-TAG', approvedForWebsite: true,
  approvedAt: '2026-10-08', publishedAt: '2026-10-07',
  releaseNotesUrl: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/TEST-TAG',
  asset: { name: 'TEST-ONLY.exe', url: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/download/TEST-TAG/TEST-ONLY.exe', sizeBytes: 1_000_000, os: 'windows', arch: 'x64', kind: 'installer' },
  requirements: { osLabel: 'Test OS', cpuLabel: 'Test CPU', dependencies: [], testedConfigurations: ['Test-only fixture'] },
});

test('unverified manifest never offers direct download', () => assert.equal(canDownload(release), false));
test('complete approved beta and stable manifests are eligible', () => {
  const r = fixture(); assert.equal(canDownload(r), true);
  r.channel = 'stable'; assert.equal(canDownload(r), true);
});
test('missing approval or metadata blocks download', () => {
  for (const key of ['version', 'approvedAt', 'publishedAt', 'channel', 'requirements', 'asset']) {
    const r = fixture(); r[key] = null; assert.equal(canDownload(r), false, key);
  }
  const r = fixture(); r.approvedForWebsite = false; assert.equal(canDownload(r), false);
});
test('wrong repo, credentials, HTTP or a spoofed host are rejected', () => {
  for (const url of [
    'https://github.com/other/Repo/releases/download/TEST-TAG/TEST-ONLY.exe',
    'https://github.com.evil.example/luuhuy03052005-dotcom/WheelReceiver/releases/download/TEST-TAG/TEST-ONLY.exe',
    'https://user:secret@github.com/luuhuy03052005-dotcom/WheelReceiver/releases/download/TEST-TAG/TEST-ONLY.exe',
    'http://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/download/TEST-TAG/TEST-ONLY.exe',
  ]) { const r = fixture(); r.asset.url = url; assert.equal(canDownload(r), false); }
});
test('notes and asset must match the exact version and filename', () => {
  let r = fixture(); r.version = 'DIFFERENT'; assert.equal(canDownload(r), false);
  r = fixture(); r.asset.name = 'OTHER.exe'; assert.equal(canDownload(r), false);
  r = fixture(); r.releaseNotesUrl = 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/OTHER'; assert.equal(canDownload(r), false);
});
test('source archive, invalid size, unknown CPU and malformed hash are blocked', () => {
  for (const patch of [{ name: 'source.zip', kind: 'portable' }, { sizeBytes: 0 }, { arch: 'unknown' }, { sha256: 'invalid' }]) {
    const r = fixture(); Object.assign(r.asset, patch); assert.equal(canDownload(r), false);
  }
});
