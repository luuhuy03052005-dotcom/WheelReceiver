import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_UPDATE_CONFIG = Object.freeze({
  feedUrl: '',
  mandatoryByDefault: true,
  checkOnStartup: true,
  checkIntervalMinutes: 60,
  allowOfflineUse: true
});

const PLACEHOLDER_HOST_RE = /(?:your-r2-domain|example\.com|placeholder\.invalid)/i;

function parseSemver(raw) {
  const clean = String(raw || '').trim().replace(/^v/i, '');
  const match = clean.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] || ''
  };
}

export function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;
  if (pa.prerelease === pb.prerelease) return 0;
  if (!pa.prerelease) return 1;
  if (!pb.prerelease) return -1;
  return pa.prerelease > pb.prerelease ? 1 : -1;
}

export function resolveFeedUrl(config = {}, env = process.env) {
  const raw = String(env?.WHEEL_UPDATE_URL || config?.feedUrl || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname.toLowerCase());
    if (!isHttps && !isLocalHttp) return null;
    if (PLACEHOLDER_HOST_RE.test(parsed.hostname)) return null;
    return raw.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function evaluateUpdatePolicy({
  currentVersion,
  latestVersion,
  minRequiredVersion = null,
  mandatory = undefined,
  mandatoryByDefault = true
} = {}) {
  const hasLatest = Boolean(parseSemver(latestVersion));
  const updateAvailable = hasLatest && compareSemver(latestVersion, currentVersion) > 0;
  const belowMin =
    Boolean(parseSemver(minRequiredVersion)) &&
    compareSemver(currentVersion, minRequiredVersion) < 0;
  const isMandatory =
    updateAvailable &&
    (mandatory === true || belowMin || (mandatory !== false && Boolean(mandatoryByDefault)));

  return {
    updateAvailable,
    mandatory: isMandatory,
    belowMin,
    currentVersion: String(currentVersion || '0.0.0'),
    latestVersion: hasLatest ? String(latestVersion) : null,
    minRequiredVersion: parseSemver(minRequiredVersion) ? String(minRequiredVersion) : null
  };
}

export function loadUpdateConfig(configPath) {
  try {
    if (configPath && fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      return { ...DEFAULT_UPDATE_CONFIG, ...(parsed || {}) };
    }
  } catch {}
  return { ...DEFAULT_UPDATE_CONFIG };
}

export async function fetchRemoteManifest(feedUrl, { timeoutMs = 6000 } = {}) {
  if (!feedUrl) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${feedUrl}/manifest.json?t=${Date.now()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' }
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data !== 'object') return null;
    return {
      version: typeof data.version === 'string' ? data.version.trim() : null,
      minRequiredVersion: typeof data.minRequiredVersion === 'string' ? data.minRequiredVersion.trim() : null,
      mandatory: typeof data.mandatory === 'boolean' ? data.mandatory : undefined,
      releaseNotes: Array.isArray(data.releaseNotes)
        ? data.releaseNotes.map(String).filter(Boolean).slice(0, 12)
        : typeof data.releaseNotes === 'string' && data.releaseNotes.trim()
          ? [data.releaseNotes.trim()]
          : [],
      publishedAt: data.publishedAt || null
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function formatBytes(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function createUpdateManager({ app, configPath, onStateChange, onBeforeInstall } = {}) {
  const config = loadUpdateConfig(configPath);
  const feedUrl = resolveFeedUrl(config, process.env);
  const currentVersion = app?.getVersion?.() || '1.0.0';

  const state = {
    status: feedUrl ? 'idle' : 'unconfigured',
    currentVersion,
    latestVersion: null,
    minRequiredVersion: null,
    mandatory: false,
    releaseNotes: [],
    percent: 0,
    transferredBytes: 0,
    totalBytes: 0,
    bytesPerSecond: 0,
    message: feedUrl ? 'Sẵn sàng kiểm tra cập nhật.' : 'Chưa kết nối máy chủ cập nhật.',
    error: null,
    feedConfigured: Boolean(feedUrl),
    lastCheckedAt: null
  };

  let updater = null;
  let updaterBound = false;
  let checking = false;
  let periodicTimer = null;
  let startupTimer = null;
  let lastProgressEmit = 0;
  let remoteManifest = null;

  const notify = () => {
    onStateChange?.({ ...state, releaseNotes: [...state.releaseNotes] });
  };

  const setState = patch => {
    Object.assign(state, patch);
    notify();
  };

  async function ensureUpdater() {
    if (updater && updaterBound) return updater;
    const mod = await import('electron-updater');
    updater = mod.autoUpdater || mod.default?.autoUpdater;
    if (!updater) throw new Error('Không thể khởi tạo mô-đun tự cập nhật.');

    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = false;
    updater.allowDowngrade = false;
    updater.fullChangelog = false;
    updater.logger = null;

    if (feedUrl) {
      updater.setFeedURL({ provider: 'generic', url: feedUrl });
    }

    if (!updaterBound) {
      updaterBound = true;

      updater.on('checking-for-update', () => {
        setState({
          status: 'checking',
          error: null,
          message: 'Đang kiểm tra phiên bản mới…'
        });
      });

      updater.on('update-available', info => {
        const latestVersion = info?.version || remoteManifest?.version || null;
        const policy = evaluateUpdatePolicy({
          currentVersion,
          latestVersion,
          minRequiredVersion: remoteManifest?.minRequiredVersion,
          mandatory: remoteManifest?.mandatory,
          mandatoryByDefault: config.mandatoryByDefault
        });

        const notes = remoteManifest?.releaseNotes?.length
          ? remoteManifest.releaseNotes
          : typeof info?.releaseNotes === 'string' && info.releaseNotes.trim()
            ? [info.releaseNotes.trim()]
            : [];

        setState({
          status: 'available',
          latestVersion: policy.latestVersion,
          minRequiredVersion: policy.minRequiredVersion,
          mandatory: policy.mandatory,
          releaseNotes: notes,
          percent: 0,
          transferredBytes: 0,
          totalBytes: 0,
          bytesPerSecond: 0,
          error: null,
          lastCheckedAt: Date.now(),
          message: policy.mandatory
            ? `Phiên bản mới v${policy.latestVersion} là bản cập nhật bắt buộc.`
            : `Đã có phiên bản mới v${policy.latestVersion}.`
        });

        if (policy.mandatory) {
          downloadUpdate().catch(() => {});
        }
      });

      updater.on('update-not-available', () => {
        setState({
          status: 'up-to-date',
          latestVersion: currentVersion,
          mandatory: false,
          error: null,
          lastCheckedAt: Date.now(),
          message: `Bạn đang sử dụng phiên bản mới nhất (v${currentVersion}).`
        });
      });

      updater.on('download-progress', progress => {
        const now = Date.now();
        if (now - lastProgressEmit < 180 && (progress?.percent || 0) < 99.5) return;
        lastProgressEmit = now;
        const pct = Math.max(0, Math.min(100, Math.round(progress?.percent || 0)));
        setState({
          status: 'downloading',
          percent: pct,
          transferredBytes: progress?.transferred || 0,
          totalBytes: progress?.total || 0,
          bytesPerSecond: progress?.bytesPerSecond || 0,
          error: null,
          message: `Đang tải bản cập nhật v${state.latestVersion || ''}… ${pct}% (${formatBytes(progress?.transferred)} / ${formatBytes(progress?.total)})`
        });
      });

      updater.on('update-downloaded', info => {
        setState({
          status: 'downloaded',
          latestVersion: info?.version || state.latestVersion,
          percent: 100,
          error: null,
          message: `Đã tải xong phiên bản v${info?.version || state.latestVersion}. Sẵn sàng cài đặt và khởi động lại.`
        });
      });

      updater.on('error', err => {
        const raw = err?.message || String(err || '');
        const offline = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|net::/i.test(raw);
        if (offline && config.allowOfflineUse && !state.mandatory) {
          setState({
            status: 'offline',
            error: null,
            lastCheckedAt: Date.now(),
            message: 'Không có kết nối Internet để kiểm tra cập nhật.'
          });
          return;
        }
        setState({
          status: 'error',
          error: offline
            ? 'Không kết nối được máy chủ cập nhật. Vui lòng kiểm tra mạng Internet rồi thử lại.'
            : 'Không thể hoàn tất kiểm tra hoặc tải bản cập nhật. Vui lòng thử lại.',
          message: 'Cập nhật tạm thời gặp sự cố.'
        });
      });
    }

    return updater;
  }

  async function checkForUpdates({ manual = false } = {}) {
    if (checking) return getState();
    if (!feedUrl) {
      setState({
        status: 'unconfigured',
        mandatory: false,
        error: null,
        message: manual
          ? 'Máy chủ cập nhật chưa được cấu hình trên bản dựng này.'
          : 'Chưa cấu hình máy chủ cập nhật.'
      });
      return getState();
    }

    checking = true;
    try {
      setState({ status: 'checking', error: null, message: 'Đang kiểm tra phiên bản mới…' });
      remoteManifest = await fetchRemoteManifest(feedUrl);

      // In development mode (unpackaged), allow previewing Forced Update Gate from manifest.json directly
      if (!app?.isPackaged && process.env.WHEEL_UPDATE_FORCE_DEV !== '1') {
        if (remoteManifest?.version) {
          const policy = evaluateUpdatePolicy({
            currentVersion,
            latestVersion: remoteManifest.version,
            minRequiredVersion: remoteManifest.minRequiredVersion,
            mandatory: remoteManifest.mandatory,
            mandatoryByDefault: config.mandatoryByDefault
          });
          if (policy.updateAvailable) {
            setState({
              status: 'available',
              latestVersion: policy.latestVersion,
              minRequiredVersion: policy.minRequiredVersion,
              mandatory: policy.mandatory,
              releaseNotes: remoteManifest.releaseNotes || [],
              lastCheckedAt: Date.now(),
              message: `Phát hiện phiên bản mới v${policy.latestVersion} (chế độ phát triển).`
            });
            return getState();
          }
        }
        setState({
          status: 'up-to-date',
          latestVersion: currentVersion,
          mandatory: false,
          lastCheckedAt: Date.now(),
          message: `Bạn đang dùng phiên bản v${currentVersion}.`
        });
        return getState();
      }

      const au = await ensureUpdater();
      await au.checkForUpdates();
      return getState();
    } catch (err) {
      const raw = err?.message || String(err || '');
      const offline = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED|fetch failed|net::/i.test(raw);
      if (offline && config.allowOfflineUse && !state.mandatory) {
        setState({
          status: 'offline',
          error: null,
          lastCheckedAt: Date.now(),
          message: 'Không có kết nối Internet để kiểm tra cập nhật.'
        });
      } else {
        setState({
          status: 'error',
          error: offline
            ? 'Không kết nối được máy chủ cập nhật. Vui lòng kiểm tra mạng Internet rồi thử lại.'
            : 'Không thể kiểm tra cập nhật lúc này. Vui lòng thử lại sau.',
          message: 'Kiểm tra cập nhật chưa thành công.'
        });
      }
      return getState();
    } finally {
      checking = false;
    }
  }

  async function downloadUpdate() {
    if (!feedUrl) throw new Error('Chưa cấu hình máy chủ cập nhật.');
    if (!app?.isPackaged && process.env.WHEEL_UPDATE_FORCE_DEV !== '1') {
      throw new Error('Tính năng tự tải và cài đè chỉ hoạt động trên bản cài đặt Windows.');
    }
    const au = await ensureUpdater();
    setState({
      status: 'downloading',
      error: null,
      message: `Đang tải bản cập nhật v${state.latestVersion || ''}…`
    });
    await au.downloadUpdate();
    return getState();
  }

  async function installAndRestart() {
    if (state.status !== 'downloaded') {
      throw new Error('Bản cập nhật chưa tải xong.');
    }
    const au = await ensureUpdater();
    setState({
      status: 'installing',
      error: null,
      message: 'Đang cài đặt bản cập nhật và khởi động lại ứng dụng…'
    });
    try {
      await onBeforeInstall?.();
    } catch {}
    // Silent install + automatic relaunch (user never clicks Next again!)
    setImmediate(() => {
      au.quitAndInstall(true, true);
    });
    return getState();
  }

  function startAutoCheck() {
    if (!feedUrl || !config.checkOnStartup) return;
    clearTimeout(startupTimer);
    startupTimer = setTimeout(() => {
      checkForUpdates({ manual: false }).catch(() => {});
    }, 2500);
    startupTimer.unref?.();

    const intervalMin = Math.max(15, Number(config.checkIntervalMinutes) || 60);
    clearInterval(periodicTimer);
    periodicTimer = setInterval(() => {
      if (state.status !== 'downloading' && state.status !== 'downloaded' && state.status !== 'installing') {
        checkForUpdates({ manual: false }).catch(() => {});
      }
    }, intervalMin * 60 * 1000);
    periodicTimer.unref?.();
  }

  function stopAutoCheck() {
    clearTimeout(startupTimer);
    clearInterval(periodicTimer);
    startupTimer = null;
    periodicTimer = null;
  }

  function getState() {
    return { ...state, releaseNotes: [...state.releaseNotes] };
  }

  return {
    getState,
    checkForUpdates,
    downloadUpdate,
    installAndRestart,
    startAutoCheck,
    stopAutoCheck,
    isBlockingUpdate: () => Boolean(state.mandatory && ['available', 'downloading', 'downloaded', 'installing', 'error'].includes(state.status))
  };
}
