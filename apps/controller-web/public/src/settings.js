import { DEFAULT_CONTROL_SETTINGS, validateControlSettings } from '../../../../packages/profiles/src/index.js';

export const DEFAULT_SETTINGS = Object.freeze({
  receiverHost: '',
  ...DEFAULT_CONTROL_SETTINGS
});

export const DEFAULT_CALIB = Object.freeze({ centerOffsetDeg: 0, isCalibrated: false });

const finite = (v, f, min, max) => Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : f;

export function validateSettings(s = {}, base = DEFAULT_CONTROL_SETTINGS) {
  const host = typeof s?.receiverHost === 'string'
    ? s.receiverHost.slice(0, 200)
    : (typeof base?.receiverHost === 'string' ? base.receiverHost.slice(0, 200) : '');
  return {
    receiverHost: host,
    ...validateControlSettings(s, base)
  };
}

export class SettingsManager {
  constructor() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.calibration = { ...DEFAULT_CALIB };
    this.updatedAt = 0;
    this.load();
  }

  load() {
    try {
      this.settings = validateSettings(
        JSON.parse(localStorage.getItem('lan_wheel_settings_v3') || localStorage.getItem('lan_wheel_settings_v2') || '{}')
      );
      this.updatedAt = Number(localStorage.getItem('lan_wheel_settings_ts_v1') || 0) || 0;
      const c = JSON.parse(localStorage.getItem('lan_wheel_calib_v3') || '{}');
      this.calibration = { centerOffsetDeg: finite(c.centerOffsetDeg, 0, -540, 540), isCalibrated: c.isCalibrated === true };
    } catch {}
  }

  saveSettings(s, { updatedAt = Date.now() } = {}) {
    this.settings = validateSettings(s, this.settings);
    this.updatedAt = Number(updatedAt) || Date.now();
    try {
      localStorage.setItem('lan_wheel_settings_v3', JSON.stringify(this.settings));
      localStorage.setItem('lan_wheel_settings_ts_v1', String(this.updatedAt));
    } catch (e) {
      console.warn('[SettingsManager] Failed to save settings:', e);
    }
  }

  exportPortableSettings() {
    const { receiverHost: _omitted, ...portable } = this.settings;
    return validateControlSettings(portable, DEFAULT_CONTROL_SETTINGS);
  }

  saveCalibration(c) {
    this.calibration = { centerOffsetDeg: finite(c.centerOffsetDeg, 0, -540, 540), isCalibrated: c.isCalibrated === true };
    try { localStorage.setItem('lan_wheel_calib_v3', JSON.stringify(this.calibration)); } catch {}
  }

  _readTokenStore() {
    try {
      const parsed = JSON.parse(localStorage.getItem('lan_wheel_tokens_v3') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch { return {}; }
  }

  getPairingToken(host = location.host) {
    const store = this._readTokenStore();
    const tok = store[host];
    return typeof tok === 'string' && tok.length > 0 ? tok : null;
  }

  getCandidateTokens(host = location.host) {
    const store = this._readTokenStore();
    const list = [];
    const pushIfValid = (tok) => {
      if (typeof tok === 'string' && /^[a-f0-9]{64}$/i.test(tok) && !list.includes(tok)) {
        list.push(tok);
      }
    };
    pushIfValid(store[host]);
    if (Array.isArray(store.__recent)) {
      for (const tok of store.__recent) pushIfValid(tok);
    }
    for (const [k, v] of Object.entries(store)) {
      if (k !== '__recent') pushIfValid(v);
    }
    return list.slice(0, 12);
  }

  setPairingToken(token, host = location.host) {
    try {
      const tokens = this._readTokenStore();
      const recent = Array.isArray(tokens.__recent) ? tokens.__recent.filter(t => typeof t === 'string' && t.length === 64) : [];
      if (token) {
        tokens[host] = token;
        tokens.__recent = [token, ...recent.filter(t => t !== token)].slice(0, 10);
      } else {
        const old = tokens[host];
        delete tokens[host];
        if (old) tokens.__recent = recent.filter(t => t !== old);
      }
      localStorage.setItem('lan_wheel_tokens_v3', JSON.stringify(tokens));
    } catch (e) {
      console.warn('[SettingsManager] Failed to set pairing token:', e);
    }
  }

  clearInvalidTokens(badTokens = [], host = location.host) {
    if (!Array.isArray(badTokens) || !badTokens.length) return;
    try {
      const badSet = new Set(badTokens);
      const tokens = this._readTokenStore();
      if (tokens[host] && badSet.has(tokens[host])) delete tokens[host];
      if (Array.isArray(tokens.__recent)) {
        tokens.__recent = tokens.__recent.filter(t => !badSet.has(t));
      }
      for (const [k, v] of Object.entries(tokens)) {
        if (k !== '__recent' && badSet.has(v)) delete tokens[k];
      }
      localStorage.setItem('lan_wheel_tokens_v3', JSON.stringify(tokens));
    } catch {}
  }

  getProfiles() { try { return JSON.parse(localStorage.getItem('lan_wheel_profiles_v1') || '{}'); } catch { return {}; } }
  getProfile(gameId) { return this.getProfiles()[gameId] || null; }

  saveProfile(gameId, profile) {
    if (!gameId || !profile) return;
    const profiles = this.getProfiles();
    profiles[gameId] = profile;
    try { localStorage.setItem('lan_wheel_profiles_v1', JSON.stringify(profiles)); } catch (e) {
      console.warn('[SettingsManager] Failed to save profiles:', e);
    }
  }

  saveProfiles(allProfiles) {
    if (!allProfiles || typeof allProfiles !== 'object') return;
    const profiles = this.getProfiles();
    const merged = { ...profiles, ...allProfiles };
    try { localStorage.setItem('lan_wheel_profiles_v1', JSON.stringify(merged)); } catch (e) {
      console.warn('[SettingsManager] Failed to save profiles:', e);
    }
  }

  resetProfile(gameId) {
    const profiles = this.getProfiles();
    delete profiles[gameId];
    try { localStorage.setItem('lan_wheel_profiles_v1', JSON.stringify(profiles)); } catch {}
  }

  resetSettings({ updatedAt = Date.now() } = {}) {
    this.saveSettings({ ...DEFAULT_SETTINGS, receiverHost: this.settings.receiverHost }, { updatedAt });
  }

  resetCalibration() { this.saveCalibration(DEFAULT_CALIB); }

  factoryReset() {
    for (const key of Object.keys(localStorage)) if (key.startsWith('lan_wheel_')) localStorage.removeItem(key);
    this.settings = { ...DEFAULT_SETTINGS };
    this.calibration = { ...DEFAULT_CALIB };
    this.updatedAt = 0;
  }
}

export const settingsMgr = new SettingsManager();
