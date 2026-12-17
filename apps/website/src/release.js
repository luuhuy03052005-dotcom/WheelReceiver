const TRUSTED_DOWNLOAD_SOURCES = [
  {
    hostname: 'pub-956c9c9becda4816a06b655b111ccf21.r2.dev',
    type: 'r2',
    assetPrefix: '/',
    notesPrefixes: ['https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/']
  },
  {
    hostname: 'github.com',
    type: 'github',
    assetPrefix: '/luuhuy03052005-dotcom/WheelReceiver/releases/download/',
    notesPrefixes: ['https://github.com/luuhuy03052005-dotcom/WheelReceiver/releases/tag/']
  }
];

const isValidIsoDate = value => typeof value === 'string' && value.length > 0 && Number.isFinite(Date.parse(value));

/**
 * Validates that an asset URL belongs strictly to an approved HTTPS host and prefix
 * with zero ports, credentials, query strings, hashes, or path traversal.
 */
export function isTrustedAssetUrl(urlString, expectedFileName, version) {
  if (typeof urlString !== 'string' || !expectedFileName || !version) return false;
  try {
    const u = new URL(urlString);
    if (u.protocol !== 'https:' || u.port || u.username || u.password || u.search || u.hash) {
      return false;
    }
    if (u.pathname.includes('..') || u.pathname.includes('\\')) return false;

    const source = TRUSTED_DOWNLOAD_SOURCES.find(s => s.hostname === u.hostname);
    if (!source || !u.pathname.startsWith(source.assetPrefix)) return false;

    const rest = u.pathname.slice(source.assetPrefix.length);
    if (source.type === 'r2') {
      return decodeURIComponent(rest) === expectedFileName && expectedFileName.includes(version);
    }

    const parts = rest.split('/');
    return (
      parts.length === 2 &&
      (decodeURIComponent(parts[0]) === version || decodeURIComponent(parts[0]) === `v${version}`) &&
      decodeURIComponent(parts[1]) === expectedFileName
    );
  } catch {
    return false;
  }
}

export function isTrustedNotesUrl(urlString) {
  if (typeof urlString !== 'string' || !urlString) return false;
  try {
    const u = new URL(urlString);
    if (u.protocol !== 'https:' || u.port || u.username || u.password || u.search || u.hash) return false;
    return TRUSTED_DOWNLOAD_SOURCES.some(s =>
      s.notesPrefixes.some(prefix => urlString.startsWith(prefix) && urlString.length > prefix.length)
    );
  } catch {
    return false;
  }
}

/**
 * Validates both structure and approval state for direct Windows installer downloads (WEB-04 / WEB-05 / AC-13).
 * Never trusts stale snapshots or missing metadata.
 */
export function canDownload(release) {
  if (!release || typeof release !== 'object') return false;
  if (release.status !== 'verified' || release.approvedForWebsite !== true) return false;
  if (!['beta', 'stable'].includes(release.channel)) return false;
  if (typeof release.version !== 'string' || !release.version.trim()) return false;
  if (!isValidIsoDate(release.publishedAt) || !isValidIsoDate(release.approvedAt)) return false;
  if (release.releaseNotesUrl && !isTrustedNotesUrl(release.releaseNotesUrl)) return false;
  if (!Array.isArray(release.notes) || release.notes.length === 0) return false;

  const asset = release.asset;
  const req = release.requirements;
  if (!asset || typeof asset !== 'object') return false;
  if (!req || typeof req.osLabel !== 'string' || !req.osLabel.trim()) return false;
  if (typeof req.cpuLabel !== 'string' || !req.cpuLabel.trim()) return false;
  if (!Array.isArray(req.dependencies) || req.dependencies.length === 0) return false;
  if (!Array.isArray(req.testedConfigurations) || req.testedConfigurations.length === 0) return false;

  if (asset.os !== 'windows' || !['x64', 'arm64'].includes(asset.arch)) return false;
  if (!['installer', 'portable'].includes(asset.kind)) return false;
  if (!Number.isFinite(asset.sizeBytes) || asset.sizeBytes <= 0) return false;
  if (typeof asset.name !== 'string' || !asset.name.trim()) return false;
  if (/^(source|source-code|src)[-_.]/i.test(asset.name) || /\.(zip|tar|gz)$/i.test(asset.name) && asset.kind === 'installer') {
    return false;
  }
  if (asset.kind === 'installer' && !/\.(exe|msi)$/i.test(asset.name)) return false;
  if (!isTrustedAssetUrl(asset.url, asset.name, release.version)) return false;

  if (asset.checksum) {
    if (!asset.checksumChecked || !['sha256', 'sha512'].includes(asset.checksumAlgorithm)) return false;
    const expectedLen = asset.checksumAlgorithm === 'sha256' ? 64 : 128;
    if (!new RegExp(`^[a-f0-9]{${expectedLen}}$`, 'i').test(asset.checksum)) return false;
  }

  return true;
}

/**
 * Validates the public plans payload (WEB-03 / AC-02 / AC-12).
 */
export function validatePlansPayload(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.plans)) return false;
  if (data.plans.length !== 3) return false;
  const requiredIds = ['trial', 'monthly', 'yearly'];
  return requiredIds.every((id, index) => {
    const plan = data.plans[index];
    return (
      plan &&
      plan.id === id &&
      plan.status === 'coming_soon' &&
      plan.price === null &&
      plan.trialDays === null &&
      typeof plan.name === 'string' &&
      plan.name.trim().length > 0
    );
  });
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(bytes / (1024 * 1024))} MB`;
}
