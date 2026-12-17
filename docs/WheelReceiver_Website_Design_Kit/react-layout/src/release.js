export const release = {
  status: 'unverified',
  channel: null,
  version: null,
  publishedAt: null,
  approvedForWebsite: false,
  approvedAt: null,
  asset: null,
  requirements: null,
  releaseNotesUrl: 'https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases',
};

const assetPrefix = '/luuhuy03052005-dotcom/WheelReceiver/releases/download/';
const notesPrefix = '/luuhuy03052005-dotcom/WheelReceiver/releases/tag/';
const validDate = value => typeof value === 'string' && value.length > 0 && Number.isFinite(Date.parse(value));

export function isTrustedUrl(value, pathPrefix) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname === 'github.com' && !u.port &&
      !u.username && !u.password && !u.search && !u.hash &&
      u.pathname.startsWith(pathPrefix) && u.pathname.length > pathPrefix.length;
  } catch { return false; }
}

// This validates the manifest shape/origin, not the contents of a remote binary.
// Release approval remains a human review against the actual tested package.
export function canDownload(value) {
  const a = value?.asset;
  const r = value?.requirements;
  if (value?.status !== 'verified' || !value.approvedForWebsite ||
      !['beta', 'stable'].includes(value.channel) ||
      typeof value.version !== 'string' || !value.version.trim() ||
      !validDate(value.publishedAt) || !validDate(value.approvedAt) ||
      !isTrustedUrl(value.releaseNotesUrl, notesPrefix) ||
      !a || !isTrustedUrl(a.url, assetPrefix) ||
      !Number.isFinite(a.sizeBytes) || a.sizeBytes <= 0 ||
      a.os !== 'windows' || !['x64', 'arm64'].includes(a.arch) ||
      !['installer', 'portable'].includes(a.kind) ||
      typeof r?.osLabel !== 'string' || !r.osLabel.trim() ||
      typeof r?.cpuLabel !== 'string' || !r.cpuLabel.trim() ||
      !Array.isArray(r.dependencies) || !Array.isArray(r.testedConfigurations) ||
      r.testedConfigurations.length === 0) return false;
  if (!/^.+\.(exe|msi|zip)$/i.test(a.name || '') || /^(source|source-code)\./i.test(a.name)) return false;
  if (a.kind === 'installer' && !/\.(exe|msi)$/i.test(a.name)) return false;
  if (a.sha256 && !/^[a-f0-9]{64}$/i.test(a.sha256)) return false;
  // The asset and release notes must refer to the exact approved tag and filename.
  const assetPath = new URL(a.url).pathname.slice(assetPrefix.length).split('/');
  const notesTag = new URL(value.releaseNotesUrl).pathname.slice(notesPrefix.length);
  try {
    return assetPath.length === 2 && decodeURIComponent(assetPath[0]) === value.version &&
      decodeURIComponent(assetPath[1]) === a.name && decodeURIComponent(notesTag) === value.version;
  } catch { return false; }
}

export function formatBytes(bytes) {
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(bytes / 1_000_000)} MB`;
}
