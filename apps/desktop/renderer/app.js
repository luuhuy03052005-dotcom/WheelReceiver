import {
  ACTIONS,
  GAMES,
  MODES,
  BACKENDS,
  STEER_RANGE_PRESETS,
  CONTROL_SETTING_DEFINITIONS,
  CONTROL_SETTING_SCHEMA,
  DEFAULT_CONTROL_SETTINGS,
  validateControlSettings,
  formatControlSettingValue,
  createProfile
} from '../../../packages/profiles/src/index.js';

const api = window.electronAPI;
const $ = id => document.getElementById(id);

for (const g of GAMES) {
  $('game').add(new Option(g.name, g.id));
  if ($('mini-game')) $('mini-game').add(new Option(g.name, g.id));
}

function populateModesForGame(gameId) {
  const g = GAMES.find(item => item.id === gameId) || GAMES[0];
  const modeSel = $('mode');
  if (!modeSel) return;
  modeSel.replaceChildren();
  for (const modeId of g.modes || Object.keys(MODES)) {
    modeSel.add(new Option(MODES[modeId] || modeId, modeId));
  }
}

if ($('backend')) {
  $('backend').replaceChildren();
  for (const b of BACKENDS) $('backend').add(new Option(b.label, b.id));
}
if ($('desktop-range')) {
  $('desktop-range').replaceChildren();
  for (const deg of STEER_RANGE_PRESETS) {
    $('desktop-range').add(new Option(`${deg}°`, String(deg)));
  }
}
populateModesForGame($('game')?.value || GAMES[0].id);

const AUX_ACTIONS = ACTIONS.filter(a => a.index >= 10).map(a => ({
  id: a.id,
  name: a.label,
  index: a.index
}));

const PRIMARY_BUTTONS = [
  { mask: 0x1000, id: 'tbtn-a', name: 'Phanh tay (A)' },
  { mask: 0x2000, id: 'tbtn-b', name: 'Lên số (B)' },
  { mask: 0x4000, id: 'tbtn-x', name: 'Xuống số (X)' },
  { mask: 0x8000, id: 'tbtn-y', name: 'Nitro (Y)' },
  { mask: 0x0100, id: 'tbtn-lb', name: 'Côn nhanh (LB)' },
  { mask: 0x0200, id: 'tbtn-rb', name: 'Camera (RB)' },
  { mask: 0x0010, id: 'tbtn-start', name: 'Menu / Start' },
  { mask: 0x0020, id: 'tbtn-back', name: 'View / Back' },
  { mask: 0x0040, id: 'tbtn-l3', name: 'Nhấn cần L3' },
  { mask: 0x0080, id: 'tbtn-r3', name: 'Nhấn cần R3' },
  { mask: 0x0001, id: 'tdpad-up', name: 'D-Pad Lên' },
  { mask: 0x0002, id: 'tdpad-down', name: 'D-Pad Xuống' },
  { mask: 0x0004, id: 'tdpad-left', name: 'D-Pad Trái' },
  { mask: 0x0008, id: 'tdpad-right', name: 'D-Pad Phải' }
];

const auxContainer = $('aux-chips-container');
const auxElements = new Map();
if (auxContainer) {
  for (const act of AUX_ACTIONS) {
    const chip = document.createElement('div');
    chip.className = 'aux-chip';
    chip.id = 'aux-act-' + act.id;
    chip.textContent = act.name;
    auxContainer.appendChild(chip);
    auxElements.set(act.index, { element: chip, name: act.name });
  }
}

let current = null;
let revision = 0;
let netSignature = '';
let deviceSignature = '';
let lastButtons = 0;
let lastExtended = 0n;
let inputActiveTimer = null;
let lastLiveInputAt = 0;
let driverInfo = null;
let gateDismissed = false;
let driverBusy = false;
let updateInfo = null;
let optionalUpdateDismissed = false;
let desktopSettings = { ...DEFAULT_CONTROL_SETTINGS };
let settingsRevision = -1;
let settingsPushTimer = null;

// --- Schema-Driven Steering, Pedal & Experience Settings Grid ---
const settingControls = new Map();

function buildDesktopSettingsGrid() {
  const grid = $('desktop-settings-grid');
  if (!grid) return;
  grid.replaceChildren();
  settingControls.clear();

  const cardSpecs = [
    { title: 'Vô-lăng & Kiểu đánh lái', groups: ['steering'] },
    { title: 'Bàn đạp, Tín hiệu & Trải nghiệm', groups: ['pedals', 'experience'] }
  ];

  for (const spec of cardSpecs) {
    const card = document.createElement('div');
    card.className = 'ds-card';
    const head = document.createElement('div');
    head.className = 'ds-card-title';
    head.textContent = spec.title;
    card.append(head);

    const defs = CONTROL_SETTING_DEFINITIONS.filter(d => spec.groups.includes(d.group));
    for (const def of defs) {
      const wrap = document.createElement('div');
      wrap.className = 'ds-field';
      wrap.id = `ds-row-${def.key}`;
      let hintEl = null;
      const createInfoTrigger = () => {
        if (!def.hint) return null;
        const infoBtn = document.createElement('button');
        infoBtn.type = 'button';
        infoBtn.className = 'ds-info-btn';
        infoBtn.textContent = '?';
        infoBtn.title = def.hint;
        infoBtn.setAttribute('aria-label', `Giải thích: ${def.label}`);
        infoBtn.onclick = () => {
          if (!hintEl) return;
          hintEl.hidden = !hintEl.hidden;
          infoBtn.classList.toggle('active', !hintEl.hidden);
        };
        return infoBtn;
      };

      if (def.type === 'range') {
        const labelRow = document.createElement('div');
        labelRow.className = 'ds-field-head';
        const labelWrap = document.createElement('span');
        labelWrap.className = 'ds-label-wrap';
        const label = document.createElement('span');
        label.textContent = def.label;
        labelWrap.append(label);
        const infoBtn = createInfoTrigger();
        if (infoBtn) labelWrap.append(infoBtn);
        const out = document.createElement('output');
        out.id = `ds-out-${def.key}`;
        labelRow.append(labelWrap, out);

        const input = document.createElement('input');
        input.type = 'range';
        input.id = `ds-ctrl-${def.key}`;
        const scale = def.uiScale || 1;
        input.min = String(Math.round(def.min * scale * 1000) / 1000);
        input.max = String(Math.round(def.max * scale * 1000) / 1000);
        input.step = String(Math.round(def.step * scale * 1000) / 1000);

        input.oninput = () => {
          const val = Number(input.value) / scale;
          desktopSettings = validateControlSettings({ [def.key]: val }, desktopSettings);
          out.textContent = formatControlSettingValue(def, desktopSettings[def.key]);
          if (def.key === 'steeringRangeDeg') syncRangePresetUI(desktopSettings.steeringRangeDeg);
          scheduleSaveDesktopSettings();
        };

        wrap.append(labelRow, input);

        if (Array.isArray(def.presets)) {
          const chipRow = document.createElement('div');
          chipRow.className = 'ds-chips';
          for (const presetVal of def.presets) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'ds-chip';
            chip.dataset.presetFor = def.key;
            chip.dataset.presetVal = String(presetVal);
            chip.textContent = `${presetVal}${def.unit || ''}`;
            chip.onclick = () => {
              desktopSettings = validateControlSettings({ [def.key]: presetVal }, desktopSettings);
              syncDesktopSettingsUI();
              pushDesktopSettingsNow();
            };
            chipRow.append(chip);
          }
          wrap.append(chipRow);
        }

        settingControls.set(def.key, { def, wrap, input, out });
      } else if (def.type === 'select') {
        const label = document.createElement('label');
        label.className = 'field-label ds-label-wrap';
        label.htmlFor = `ds-ctrl-${def.key}`;
        label.textContent = def.label;
        const infoBtn = createInfoTrigger();
        if (infoBtn) label.append(infoBtn);

        const sel = document.createElement('select');
        sel.id = `ds-ctrl-${def.key}`;
        sel.className = 'select select-sm';
        for (const opt of def.options) {
          sel.add(new Option(opt.icon ? `${opt.icon} ${opt.label}` : opt.label, String(opt.id)));
        }
        sel.onchange = () => {
          const raw = def.valueType === 'number' ? Number(sel.value) : sel.value;
          desktopSettings = validateControlSettings({ [def.key]: raw }, desktopSettings);
          syncDesktopSettingsUI();
          pushDesktopSettingsNow();
        };
        wrap.append(label, sel);
        settingControls.set(def.key, { def, wrap, input: sel });
      } else if (def.type === 'boolean') {
        const chkLabel = document.createElement('label');
        chkLabel.className = 'chk';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = `ds-ctrl-${def.key}`;
        cb.onchange = () => {
          desktopSettings = validateControlSettings({ [def.key]: Boolean(cb.checked) }, desktopSettings);
          pushDesktopSettingsNow();
        };
        const span = document.createElement('span');
        span.textContent = def.label;
        chkLabel.append(cb, span);
        const infoBtn = createInfoTrigger();
        if (infoBtn) chkLabel.append(infoBtn);
        wrap.append(chkLabel);
        settingControls.set(def.key, { def, wrap, input: cb });
      }

      if (def.hint) {
        hintEl = document.createElement('div');
        hintEl.className = 'ds-hint';
        hintEl.hidden = true;
        hintEl.textContent = def.hint;
        wrap.append(hintEl);
      }

      card.append(wrap);
    }

    grid.append(card);
  }
}

function syncRangePresetUI(rangeDeg) {
  document.querySelectorAll('[data-preset-for="steeringRangeDeg"]').forEach(chip => {
    chip.classList.toggle('active', Number(chip.dataset.presetVal) === Number(rangeDeg));
  });
}

function syncDesktopSettingsUI() {
  const isXInput = (current?.runtime?.profile?.backend || $('backend')?.value) === 'xinput';
  const curMode = $('mode')?.value || current?.runtime?.profile?.mode || 'AT';
  const hasClutch = ['MTC', 'H'].includes(curMode);
  for (const [key, ctl] of settingControls.entries()) {
    const { def, wrap, input, out } = ctl;
    const val = desktopSettings[key] ?? def.defaultValue;
    if (def.type === 'range') {
      const scale = def.uiScale || 1;
      input.value = def.decimals ? val.toFixed(def.decimals) : String(Math.round(val * scale));
      if (out) out.textContent = formatControlSettingValue(def, val);
      if (key === 'steeringRangeDeg') syncRangePresetUI(val);
    } else if (def.type === 'select') {
      input.value = String(val);
    } else if (def.type === 'boolean') {
      input.checked = Boolean(val);
    }
    if (def.xinputOnly) {
      wrap.classList.toggle('is-dimmed', !isXInput);
      input.disabled = !isXInput;
    } else if (def.clutchOnly) {
      wrap.classList.toggle('is-dimmed', !hasClutch);
      input.disabled = !hasClutch;
    }
  }
}

function pushDesktopSettingsNow({ reset = false } = {}) {
  clearTimeout(settingsPushTimer);
  const badge = $('ds-sync-badge');
  if (badge) {
    badge.textContent = 'Đang lưu…';
    badge.className = 'ds-sync-status is-warn';
  }
  return api?.saveControllerSettings?.({ settings: desktopSettings, reset })
    .then(res => {
      if (res?.controllerSettings) {
        desktopSettings = validateControlSettings(res.controllerSettings);
        settingsRevision = res.settingsRevision ?? settingsRevision;
        syncDesktopSettingsUI();
      }
      if (res?.runtime) update({ runtime: res.runtime });
      if (badge) {
        badge.textContent = current?.controllerConnected ? 'Đã đồng bộ với điện thoại' : 'Đã lưu sẵn sàng';
        badge.className = 'ds-sync-status is-ok';
      }
    })
    .catch(err => {
      if (badge) {
        badge.textContent = 'Lỗi lưu cài đặt';
        badge.className = 'ds-sync-status is-err';
      }
      showError(err);
    });
}

function scheduleSaveDesktopSettings() {
  clearTimeout(settingsPushTimer);
  const badge = $('ds-sync-badge');
  if (badge) {
    badge.textContent = 'Đang lưu…';
    badge.className = 'ds-sync-status';
  }
  settingsPushTimer = setTimeout(() => pushDesktopSettingsNow(), 140);
}

buildDesktopSettingsGrid();
syncDesktopSettingsUI();

// --- Tab Navigation ---
function switchTab(tabId) {
  for (const btn of document.querySelectorAll('.tab')) {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }
  for (const panel of document.querySelectorAll('.tab-panel')) {
    panel.hidden = panel.id !== 'tab-' + tabId;
    panel.classList.toggle('active', !panel.hidden);
  }
  if (tabId === 'drivers') refreshDrivers();
  if (tabId === 'connect') refreshWifi();
}

for (const btn of document.querySelectorAll('.tab')) {
  btn.onclick = () => switchTab(btn.dataset.tab);
}

// --- Message Banner ---
function formatError(e) {
  const raw = e?.message || String(e || '');
  return raw.replace(/^Error invoking remote method '[^']+':\s*(?:Error:\s*)?/i, '').trim() || 'Đã xảy ra lỗi không xác định.';
}

function showMessage(text, isError = false) {
  if (!text) return;
  $('message').textContent = text;
  $('message-bar').classList.toggle('error', Boolean(isError));
  $('message-bar').hidden = false;
}

function showError(e) {
  showMessage(formatError(e), true);
}

function setDriverGateError(text) {
  const el = $('driver-gate-error');
  if (!el) return;
  el.textContent = text || '';
  el.hidden = !text;
}

$('message-close').onclick = () => {
  $('message-bar').hidden = true;
};

// --- Live Input Test ---
function renderInputTest(input) {
  if (!input) return;
  const sig = $('test-signal-status');
  if (sig) {
    sig.textContent = 'Đang nhận tín hiệu';
    sig.className = 'state-tag ok';
    clearTimeout(inputActiveTimer);
    inputActiveTimer = setTimeout(() => {
      if (sig) {
        sig.textContent = 'Đang chờ tín hiệu';
        sig.className = 'state-tag';
      }
    }, 1500);
  }

  const profileRange = current?.runtime?.profile?.range || 900;
  const steer = Number.isFinite(input.steering) ? input.steering : 0;
  const steerDeg = ((steer / 32768) * (profileRange / 2)).toFixed(1);
  const steerPct = Math.max(-100, Math.min(100, (steer / 32768) * 100));

  $('val-steer').textContent = `${steer} (${Number(steerDeg) > 0 ? '+' : ''}${steerDeg}°)`;
  if ($('mini-val-steer')) $('mini-val-steer').textContent = `${Number(steerDeg) > 0 ? '+' : ''}${steerDeg}°`;
  for (const barEl of [$('bar-steer'), $('mini-bar-steer')]) {
    if (!barEl) continue;
    if (steerPct < 0) {
      barEl.style.left = (50 + steerPct / 2) + '%';
      barEl.style.width = (-steerPct / 2) + '%';
    } else {
      barEl.style.left = '50%';
      barEl.style.width = (steerPct / 2) + '%';
    }
  }

  const throttle = Number.isFinite(input.throttle) ? input.throttle : 0;
  const brake = Number.isFinite(input.brake) ? input.brake : 0;
  const clutch = Number.isFinite(input.clutch) ? input.clutch : 0;

  const throttlePct = Math.round((throttle / 255) * 100);
  const brakePct = Math.round((brake / 255) * 100);
  const clutchPct = Math.round((clutch / 255) * 100);

  $('val-throttle').textContent = `${throttlePct}% (${throttle})`;
  $('bar-throttle').style.width = throttlePct + '%';
  if ($('mini-val-throttle')) $('mini-val-throttle').textContent = `${throttlePct}%`;
  if ($('mini-bar-throttle')) $('mini-bar-throttle').style.width = throttlePct + '%';
  $('val-brake').textContent = `${brakePct}% (${brake})`;
  $('bar-brake').style.width = brakePct + '%';
  if ($('mini-val-brake')) $('mini-val-brake').textContent = `${brakePct}%`;
  if ($('mini-bar-brake')) $('mini-bar-brake').style.width = brakePct + '%';
  $('val-clutch').textContent = `${clutchPct}% (${clutch})`;
  $('bar-clutch').style.width = clutchPct + '%';

  const buttons = input.buttons || 0;
  let newlyPressed = null;
  for (const b of PRIMARY_BUTTONS) {
    const isPressed = (buttons & b.mask) !== 0;
    const wasPressed = (lastButtons & b.mask) !== 0;
    const el = $(b.id);
    if (el) el.classList.toggle('active', isPressed);
    if (isPressed && !wasPressed) newlyPressed = b.name;
  }
  lastButtons = buttons;

  let ext = 0n;
  try { ext = BigInt(input.extended || '0'); } catch {}
  const newlyPressedExt = ext & ~lastExtended;
  if (newlyPressedExt !== 0n) {
    for (const [idx, item] of auxElements.entries()) {
      if ((newlyPressedExt & (1n << BigInt(idx))) !== 0n) {
        newlyPressed = item.name;
        break;
      }
    }
  }
  for (const [idx, item] of auxElements.entries()) {
    item.element.classList.toggle('active', (ext & (1n << BigInt(idx))) !== 0n);
  }
  lastExtended = ext;

  const gearMode = input.gearMode || 0;
  const modeNames = { 1: 'AT', 2: 'MT', 3: 'MTC', 4: 'H-Pattern' };
  const currentProfileMode = current?.runtime?.profile?.mode || 'AT';
  $('test-mode-badge').textContent = 'Hộp số: ' + (modeNames[gearMode] || currentProfileMode);

  let activeGear = 'N';
  if ((ext & (1n << 7n)) !== 0n) activeGear = 'P';
  else if ((ext & (1n << 6n)) !== 0n) activeGear = 'R';
  else if ((ext & (1n << 8n)) !== 0n) activeGear = 'D';
  else if ((ext & (1n << 0n)) !== 0n) activeGear = '1';
  else if ((ext & (1n << 1n)) !== 0n) activeGear = '2';
  else if ((ext & (1n << 2n)) !== 0n) activeGear = '3';
  else if ((ext & (1n << 3n)) !== 0n) activeGear = '4';
  else if ((ext & (1n << 4n)) !== 0n) activeGear = '5';
  else if ((ext & (1n << 5n)) !== 0n) activeGear = '6';

  $('test-gear-badge').textContent = activeGear;
  if ($('mini-gear')) $('mini-gear').textContent = activeGear;
  const isH = gearMode === 4 || currentProfileMode === 'H';
  $('h-gates-row').style.display = isH ? 'flex' : 'none';
  $('at-gates-row').style.display = isH ? 'none' : 'flex';

  const gates = [
    ['tgate-r', 'R'], ['tgate-1', '1'], ['tgate-2', '2'], ['tgate-3', '3'],
    ['tgate-4', '4'], ['tgate-5', '5'], ['tgate-6', '6'], ['tgate-n', 'N'],
    ['tat-p', 'P'], ['tat-r', 'R'], ['tat-n', 'N'], ['tat-d', 'D']
  ];
  for (const [id, val] of gates) {
    $(id)?.classList.toggle('active', activeGear === val);
  }

  if (newlyPressed) {
    $('test-last-action').textContent = `Gần nhất: ${newlyPressed} (${new Date().toLocaleTimeString('vi-VN')})`;
  }
}

// --- State Update ---
function update(state) {
  if (!state) return;
  current = { ...(current || {}), ...state };
  const r = state.runtime || current.runtime;

  if (state.qrDataUrl !== undefined) {
    $('qr').hidden = !state.qrDataUrl;
    if (state.qrDataUrl && $('qr').src !== state.qrDataUrl) $('qr').src = state.qrDataUrl;
  }
  if (state.nonce !== undefined) $('pin').textContent = state.nonce;

  const url = state.url ?? current.url ?? '';
  $('url').textContent = url || 'Chưa có địa chỉ mạng khả dụng';
  $('url').disabled = !url;
  $('open-controller').disabled = !url;

  const net = state.network ?? current.network;
  $('network-status').textContent = net
    ? `${net.usbVerified ? 'USB' : net.kind.toUpperCase()} · ${net.name} · ${net.address}`
    : 'Không có IPv4 nội bộ. Kiểm tra Wi-Fi hoặc USB tethering.';
  $('usb-status').textContent = (state.usbStatus ?? current.usbStatus) || 'Đang kiểm tra adapter USB…';

  const expiresAt = state.expiresAt ?? current.expiresAt ?? 0;
  $('expiry').textContent = 'PIN còn ' + Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)) + ' giây';

  if (!r) return;
  const expectedBackend = r.profile?.backend === 'vjoy' ? 'vJoy' : 'Xbox (ViGEmBus)';
  const backendLabel = r.bridge.backend === 'vjoy' ? 'vJoy' : r.bridge.backend === 'xinput' ? 'Xbox (XInput)' : (r.bridge.error ? `Lỗi Driver ${expectedBackend}` : 'Đang khởi tạo');
  const controllerConnected = Boolean(state.controllerConnected ?? current.controllerConnected);
  const transportShort = /USB/i.test(r.connectionTransport || '') ? 'USB' : /Wi-?Fi|LAN/i.test(r.connectionTransport || '') ? 'Wi-Fi' : '';
  const driverBlocked = !r.bridge.connected || !r.bridge.ready;
  const connText = controllerConnected
    ? `${r.armed ? 'Đang kết nối · Đang lái' : (driverBlocked ? `Đã kết nối · Chờ Driver ${expectedBackend}` : 'Đã kết nối · Chờ Bắt đầu')}${transportShort ? ' (' + transportShort + ')' : ''}`
    : 'Chưa có máy kết nối';
  const connCls = controllerConnected ? (r.armed ? 'conn-pill driving' : (driverBlocked ? 'conn-pill warning' : 'conn-pill connected')) : 'conn-pill disconnected';
  for (const [pillId, txtId] of [['conn-pill', 'conn-text'], ['mini-conn-pill', 'mini-conn-text']]) {
    if ($(pillId)) $(pillId).className = connCls;
    if ($(txtId)) $(txtId).textContent = connText;
  }

  $('status').textContent = r.bridge.ready ? `${backendLabel} · Sẵn sàng` : `${backendLabel} · Cần kiểm tra Driver`;
  const gameStatusText = r.error || r.matches.map(m => m.name + (m.foreground ? ' (đang mở)' : '')).join(', ') || 'Chưa phát hiện game đang mở';
  $('game-detected').textContent = gameStatusText;
  if ($('mini-game-state')) $('mini-game-state').textContent = gameStatusText;
  $('transport').textContent = controllerConnected ? (r.connectionTransport || 'Đã kết nối điện thoại') : (r.connectionTransport || 'Chưa có thiết bị kết nối');

  if (revision !== r.revision) {
    revision = r.revision;
    $('selection').value = r.selection;
    $('game').value = r.profile.gameId;
    if ($('mini-game')) $('mini-game').value = r.profile.gameId;
    populateModesForGame(r.profile.gameId);
    $('mode').value = r.profile.mode;
    $('backend').value = r.profile.backend;
    syncRangePresetUI(r.profile.range || CONTROL_SETTING_SCHEMA.steeringRangeDeg.defaultValue);
    // Re-evaluate driver gate when backend changes
    gateDismissed = false;
    refreshDrivers();
    syncDesktopSettingsUI();
  }
  if (r.controllerSettings && r.settingsRevision !== settingsRevision) {
    settingsRevision = r.settingsRevision;
    desktopSettings = validateControlSettings(r.controllerSettings);
    syncDesktopSettingsUI();
    const badge = $('ds-sync-badge');
    if (badge) {
      badge.textContent = controllerConnected ? 'Đã đồng bộ với điện thoại' : 'Đã lưu sẵn sàng';
      badge.className = 'ds-sync-status is-ok';
    }
  }

  const outInfo = r.bridge.backend === 'vjoy'
    ? `Vô-lăng ảo vJoy (${r.bridge.buttons}/70 nút)`
    : 'Tay cầm Xbox (XInput)';
  $('profile-info').textContent = `Hồ sơ đang dùng: ${r.profile.name} · Góc quay ${r.profile.range}° · ${outInfo}`
    + (r.bridge.error ? ` · ${r.bridge.error}` : '');
  if ($('mini-profile')) $('mini-profile').textContent = `${r.profile.name} · ${r.profile.mode} · ${backendLabel} · ${r.profile.range}°`;
  if ($('mini-pause')) $('mini-pause').disabled = !r.armed;
  if ($('pause')) $('pause').disabled = !r.armed;
  $('pending').hidden = !r.profilePending;
  $('apply').disabled = r.armed;
  if ($('mini-game')) $('mini-game').disabled = r.armed;

  const input = r.input || {};
  $('input').textContent = `Vô-lăng ${input.steering || 0} · Ga ${Math.round((input.throttle || 0) / 255 * 100)}% · Phanh ${Math.round((input.brake || 0) / 255 * 100)}%`;
  if (Date.now() - lastLiveInputAt > 500) {
    renderInputTest(input);
  }

  const signature = JSON.stringify(r.networks);
  if (signature !== netSignature) {
    netSignature = signature;
    $('network').replaceChildren();
    for (const n of r.networks) {
      const opt = new Option(`${n.usbVerified ? 'USB' : n.kind.toUpperCase()} · ${n.name} · ${n.address}${n.usable ? '' : ' · CHƯA CÓ IP'}`, n.address);
      opt.disabled = !n.usable;
      $('network').add(opt);
    }
    $('network').value = state.ip || '';
  }

  const devices = JSON.stringify(state.devices);
  if (devices !== deviceSignature) {
    deviceSignature = devices;
    $('devices').replaceChildren();
    if (!state.devices?.length) {
      $('devices').textContent = 'Chưa ghép đôi thiết bị.';
    } else {
      for (const d of state.devices) {
        const row = document.createElement('div');
        row.className = 'device';
        const label = document.createElement('span');
        label.textContent = `${d.name} · ${new Date(d.createdAt).toLocaleDateString('vi-VN')}`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm danger';
        btn.textContent = 'Thu hồi';
        btn.onclick = () => api?.revokeDevice(d.id).catch(showError);
        row.append(label, btn);
        $('devices').append(row);
      }
    }
  }
}

// --- Wi-Fi Switcher ---
async function refreshWifi() {
  if (!api?.getWifiState) return;
  try {
    const wifi = await api.getWifiState();
    const badge = $('wifi-current-badge');
    const select = $('wifi-select');
    select.replaceChildren();

    if (!wifi.supported) {
      badge.textContent = 'Không hỗ trợ trên HĐH này';
      $('wifi-connect').disabled = true;
      return;
    }

    badge.textContent = wifi.connected
      ? `Đang dùng: ${wifi.currentSsid}${wifi.signal !== null ? ` (${wifi.signal}%)` : ''}`
      : 'Chưa kết nối Wi-Fi';

    if (!wifi.profiles.length) {
      select.add(new Option('Chưa có mạng Wi-Fi đã lưu', ''));
      $('wifi-connect').disabled = true;
      return;
    }

    $('wifi-connect').disabled = false;
    for (const p of wifi.profiles) {
      const sig = p.signal !== null ? ` · ${p.signal}%` : '';
      const tag = p.connected ? ' [Đang kết nối]' : p.inRange ? '' : ' (Ngoài vùng phủ)';
      select.add(new Option(`${p.ssid}${sig}${tag}`, p.ssid));
    }
    if (wifi.currentSsid) select.value = wifi.currentSsid;
  } catch (err) {
    $('wifi-current-badge').textContent = 'Không đọc được Wi-Fi';
  }
}

$('wifi-refresh').onclick = () => refreshWifi();
$('wifi-connect').onclick = async () => {
  const ssid = $('wifi-select').value;
  if (!ssid || !api?.connectWifi) return;
  $('wifi-connect').disabled = true;
  try {
    const res = await api.connectWifi(ssid);
    showMessage(res.message);
    setTimeout(() => {
      refreshWifi();
      api.refreshNetworks?.().then(update).catch(() => {});
    }, 2800);
  } catch (err) {
    showError(err);
  } finally {
    $('wifi-connect').disabled = false;
  }
};
$('wifi-settings').onclick = () => api?.openWifiSettings?.().catch(showError);

// --- Driver Manager & Required Gate ---
function setDriverBusy(busy, text = '') {
  driverBusy = busy;
  for (const id of ['install-vigem', 'install-vjoy', 'vjoy-apply-default', 'vjoy-apply-custom', 'vjoy-reset-default', 'gate-autofix', 'gate-overwrite', 'gate-recheck']) {
    const el = $(id);
    if (el) el.disabled = busy;
  }
  const p1 = $('driver-progress');
  const p2 = $('driver-gate-progress');
  if (p1) { p1.hidden = !text; p1.textContent = text; }
  if (p2) { p2.hidden = !text; p2.textContent = text; }
}

function renderDrivers(payload) {
  if (!payload?.drivers) return;
  driverInfo = payload;
  const { drivers, gate } = payload;
  const vigem = drivers.vigem;
  const vjoy = drivers.vjoy;

  // ViGEmBus row
  const vigemBadge = $('vigem-status');
  if (vigem.installed) {
    vigemBadge.textContent = vigem.serviceOk === false ? 'Đã cài · Chưa hoạt động' : 'Đã cài · Sẵn sàng';
    vigemBadge.className = vigem.serviceOk === false ? 'state-tag warn' : 'state-tag ok';
    $('install-vigem').textContent = 'Cài đặt lại';
    $('install-vigem').className = 'btn btn-sm';
  } else {
    vigemBadge.textContent = 'Chưa cài đặt';
    vigemBadge.className = 'state-tag err';
    $('install-vigem').textContent = 'Cài đặt ngay';
    $('install-vigem').className = 'btn primary btn-sm';
  }

  // vJoy row
  const vjoyBadge = $('vjoy-status');
  const vjoyDetail = $('vjoy-detail');
  if (vjoy.installed) {
    if (vjoy.compliant) {
      vjoyBadge.textContent = `Đạt chuẩn · ${vjoy.buttons || 70} nút`;
      vjoyBadge.className = 'state-tag ok';
      vjoyDetail.textContent = vjoy.axes?.length ? `Các trục: ${vjoy.axes.join(', ')}` : 'Thiết bị 1: X, Y, Z, Rx';
    } else {
      vjoyBadge.textContent = 'Cần áp dụng cấu hình chuẩn';
      vjoyBadge.className = 'state-tag warn';
      vjoyDetail.textContent = vjoy.issues?.[0] || 'Cấu hình hiện tại chưa đủ 70 nút và 4 trục điều khiển.';
    }
    $('install-vjoy').textContent = 'Cài đặt lại';
    $('install-vjoy').className = 'btn btn-sm';
    $('vjoy-apply-default').disabled = driverBusy;
  } else {
    vjoyBadge.textContent = 'Chưa cài đặt';
    vjoyBadge.className = 'state-tag err';
    vjoyDetail.textContent = 'Tự động áp dụng cấu hình chuẩn (70 nút · X, Y, Z, Rx) ngay sau khi cài.';
    $('install-vjoy').textContent = 'Cài đặt ngay';
    $('install-vjoy').className = 'btn primary btn-sm';
    $('vjoy-apply-default').disabled = true;
  }

  // Tab alert dot & non-blocking warning bar
  $('driver-tab-dot').hidden = !gate?.required;

  // Required Driver Gate Overlay (always dismissible so the user is never trapped)
  const showGate = Boolean(gate?.required) && !gateDismissed;
  $('driver-gate').hidden = !showGate;
  $('driver-warn-bar').hidden = !(Boolean(gate?.required) && gateDismissed);
  if (gate?.required) {
    $('driver-warn-text').textContent = gate.reasons?.[0] || gate.title || 'Driver chưa đạt chuẩn.';
  } else {
    setDriverGateError('');
  }
  if (showGate) {
    $('driver-gate-title').textContent = gate.title;
    const list = $('driver-gate-reasons');
    list.replaceChildren();
    for (const reason of gate.reasons || []) {
      const li = document.createElement('li');
      li.textContent = reason;
      list.append(li);
    }
    $('gate-autofix').hidden = !gate.canAutoConfigure;
    $('gate-open-conf').hidden = gate.driver !== 'vjoy' || !vjoy.confGuiPath;
    $('gate-overwrite').textContent = gate.driver === 'vjoy'
      ? (vjoy.installed ? 'Cài đặt lại vJoy' : 'Cài đặt vJoy')
      : (vigem.installed ? 'Cài đặt lại ViGEmBus' : 'Cài đặt ViGEmBus');
    $('gate-switch-xinput').hidden = gate.driver !== 'vjoy' || !vigem.installed;
  }
}

async function refreshDrivers() {
  if (!api?.getDriverStatus) return;
  try {
    const res = await api.getDriverStatus();
    renderDrivers(res);
  } catch (err) {
    showError(err);
  }
}

async function handleInstallDriver(id, overwrite) {
  if (!api?.installDriver || driverBusy) return;
  setDriverGateError('');
  setDriverBusy(true, `Đang chuẩn bị cài đặt ${id === 'vjoy' ? 'vJoy' : 'ViGEmBus'}…`);
  try {
    const res = await api.installDriver({ id, overwrite });
    renderDrivers(res);
    showMessage(res.warning || res.message || 'Đã hoàn tất cài đặt driver.');
  } catch (err) {
    const msg = formatError(err);
    setDriverGateError(msg);
    showMessage(msg, true);
  } finally {
    setDriverBusy(false, '');
  }
}

async function handleResetVJoyDefault() {
  if (!api?.resetVJoyDefault || driverBusy) return;
  setDriverGateError('');
  setDriverBusy(true, 'Đang áp dụng thiết lập chuẩn vJoy (Device 1 · X, Y, Z, Rx · 70 nút)…');
  try {
    const res = await api.resetVJoyDefault();
    renderDrivers(res);
    // Sync advanced UI back to default
    $('vjoy-device-id').value = '1';
    $('vjoy-buttons').value = '70';
    for (const cb of document.querySelectorAll('input[name="vjoy-axis"]')) {
      cb.checked = ['X', 'Y', 'Z', 'Rx'].includes(cb.value);
    }
    showMessage('Đã áp dụng cấu hình chuẩn cho vJoy (70 nút · X, Y, Z, Rx) thành công.');
  } catch (err) {
    const msg = formatError(err);
    setDriverGateError(msg);
    showMessage(msg, true);
  } finally {
    setDriverBusy(false, '');
  }
}

$('drivers-refresh').onclick = () => refreshDrivers();
$('install-vigem').onclick = () => handleInstallDriver('vigem', Boolean(driverInfo?.drivers?.vigem?.installed));
$('install-vjoy').onclick = () => handleInstallDriver('vjoy', Boolean(driverInfo?.drivers?.vjoy?.installed));
$('vjoy-apply-default').onclick = () => handleResetVJoyDefault();
$('vjoy-reset-default').onclick = () => handleResetVJoyDefault();
$('vjoy-apply-custom').onclick = async () => {
  if (!api?.configureVJoy || driverBusy) return;
  const axes = [...document.querySelectorAll('input[name="vjoy-axis"]:checked')].map(el => el.value);
  if (!axes.length) {
    showMessage('Cần bật ít nhất 1 trục điều khiển.');
    return;
  }
  const config = {
    deviceId: Number($('vjoy-device-id').value),
    buttons: Number($('vjoy-buttons').value),
    axes
  };
  setDriverBusy(true, 'Đang áp dụng cấu hình vJoy tùy chỉnh…');
  try {
    const res = await api.configureVJoy(config);
    renderDrivers(res);
    showMessage(`Đã áp dụng cấu hình vJoy Thiết bị ${config.deviceId}: ${config.buttons} nút · trục ${axes.join(', ')}.`);
  } catch (err) {
    showError(err);
  } finally {
    setDriverBusy(false, '');
  }
};
$('vjoy-open-gui').onclick = () => api?.openVJoyConf?.().catch(showError);

// Gate actions
$('gate-autofix').onclick = () => handleResetVJoyDefault();
$('gate-overwrite').onclick = () => {
  const id = driverInfo?.gate?.driver || 'vjoy';
  handleInstallDriver(id, true);
};
$('gate-open-conf').onclick = () => api?.openVJoyConf?.().catch(showError);
$('gate-recheck').onclick = () => refreshDrivers();
$('gate-switch-xinput').onclick = () => {
  const gId = $('game').value || 'generic';
  const target = current?.runtime?.profiles?.[gId] || current?.runtime?.profile || {};
  api?.setProfile({
    selection: $('selection').value || 'manual',
    gameId: gId,
    profile: { ...target, backend: 'xinput' }
  }).then(() => {
    showMessage('Đã chuyển đầu ra sang XInput (ViGEmBus).');
    refreshDrivers();
  }).catch(showError);
};
function closeDriverGate() {
  gateDismissed = true;
  $('driver-gate').hidden = true;
  if (driverInfo?.gate?.required) {
    $('driver-warn-bar').hidden = false;
  }
}

$('gate-dismiss').onclick = closeDriverGate;
$('gate-close').onclick = closeDriverGate;
$('driver-warn-reopen').onclick = () => {
  gateDismissed = false;
  if (driverInfo) renderDrivers(driverInfo);
};
$('driver-warn-tab').onclick = () => switchTab('drivers');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('driver-gate').hidden && !driverBusy) {
    closeDriverGate();
  }
});

// --- Existing Receiver Actions ---
$('pause').onclick = () => api?.pause().catch(showError);
if ($('mini-pause')) $('mini-pause').onclick = () => api?.pause().catch(showError);

function renderDesktopPrefs(prefs = {}) {
  const compact = Boolean(prefs.compactMode);
  document.body.classList.toggle('compact-mode', compact);
  if ($('mini-hud')) $('mini-hud').hidden = !compact;
  const ws = document.querySelector('.workspace');
  if (ws) ws.hidden = compact;
  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.hidden = compact;
  if ($('toggle-compact')) $('toggle-compact').textContent = compact ? 'Mở rộng' : 'Thu gọn';
  if ($('pref-minimize-tray') && typeof prefs.minimizeToTray === 'boolean') $('pref-minimize-tray').checked = prefs.minimizeToTray;
  if ($('pref-always-on-top') && typeof prefs.alwaysOnTop === 'boolean') $('pref-always-on-top').checked = prefs.alwaysOnTop;
  if ($('mini-pin')) {
    $('mini-pin').classList.toggle('primary', Boolean(prefs.alwaysOnTop));
    $('mini-pin').textContent = prefs.alwaysOnTop ? 'Đã ghim' : 'Ghim';
  }
}

$('toggle-compact')?.addEventListener('click', () => api?.setCompactMode?.(!document.body.classList.contains('compact-mode')).then(renderDesktopPrefs).catch(showError));
$('mini-expand')?.addEventListener('click', () => api?.setCompactMode?.(false).then(renderDesktopPrefs).catch(showError));
$('sys-compact-btn')?.addEventListener('click', () => api?.setCompactMode?.(true).then(renderDesktopPrefs).catch(showError));
$('hide-tray')?.addEventListener('click', () => api?.hideToTray?.().catch(showError));
$('mini-tray')?.addEventListener('click', () => api?.hideToTray?.().catch(showError));
$('sys-tray-btn')?.addEventListener('click', () => api?.hideToTray?.().catch(showError));
$('mini-pin')?.addEventListener('click', () => {
  const next = !$('pref-always-on-top')?.checked;
  api?.setDesktopPrefs?.({ alwaysOnTop: next }).then(renderDesktopPrefs).catch(showError);
});
$('pref-minimize-tray')?.addEventListener('change', e => {
  api?.setDesktopPrefs?.({ minimizeToTray: Boolean(e.target.checked) }).then(renderDesktopPrefs).catch(showError);
});
$('pref-always-on-top')?.addEventListener('change', e => {
  api?.setDesktopPrefs?.({ alwaysOnTop: Boolean(e.target.checked) }).then(renderDesktopPrefs).catch(showError);
});
$('mini-game')?.addEventListener('change', () => {
  const gId = $('mini-game').value;
  const target = current?.runtime?.profiles?.[gId];
  api?.setProfile({ selection: 'manual', gameId: gId, profile: target || undefined }).then(runtime => {
    if (runtime) update({ runtime });
  }).catch(showError);
});

$('apply').onclick = () => {
  const gId = $('game').value;
  const target = current?.runtime?.profiles?.[gId] || (current?.runtime?.profile?.gameId === gId ? current?.runtime?.profile : null);
  const rangeVal = Number(desktopSettings.steeringRangeDeg || target?.range || CONTROL_SETTING_SCHEMA.steeringRangeDeg.defaultValue);
  api?.setProfile({
    selection: $('selection').value,
    gameId: gId,
    profile: { ...(target || {}), mode: $('mode').value, backend: $('backend').value, range: rangeVal }
  }).then(runtime => {
    if (runtime) update({ runtime });
    showMessage('Đã áp dụng hồ sơ game thành công!');
  }).catch(showError);
};
$('ds-reset-all')?.addEventListener('click', () => {
  desktopSettings = { ...DEFAULT_CONTROL_SETTINGS };
  syncDesktopSettingsUI();
  pushDesktopSettingsNow({ reset: true }).then(() => showMessage('Đã đặt lại cài đặt vô-lăng mặc định cho cả máy tính & điện thoại!'));
});
$('pending').onclick = () => api?.applyProfile().catch(showError);
$('game').onchange = () => {
  const gId = $('game').value;
  populateModesForGame(gId);
  const p = current?.runtime?.profiles?.[gId] || (current?.runtime?.profile?.gameId === gId ? current?.runtime?.profile : null);
  const resolved = p || createProfile(gId);
  $('mode').value = resolved.mode;
  $('backend').value = resolved.backend;
  desktopSettings = validateControlSettings({ steeringRangeDeg: resolved.range }, desktopSettings);
  syncRangePresetUI(resolved.range);
  syncDesktopSettingsUI();
};
$('backend')?.addEventListener('change', () => syncDesktopSettingsUI());
$('mode')?.addEventListener('change', () => syncDesktopSettingsUI());
$('refresh').onclick = () => api?.refreshPin().then(update).catch(showError);
$('refresh-network').onclick = () => api?.refreshNetworks().then(update).catch(showError);
$('open-controller').onclick = () => api?.openController().catch(showError);
$('network').onchange = () => api?.selectNetwork($('network').value).then(update).catch(showError);
$('restart').onclick = () => api?.restartBridge().catch(showError);
$('firewall').onclick = () => api?.firewallHelp().then(showMessage).catch(showError);
$('url').onclick = () => navigator.clipboard.writeText(current?.url || '').then(() => showMessage('Đã sao chép địa chỉ kết nối.')).catch(showError);

// --- Software Auto-Update & Forced Update Gate ---
function formatSpeed(bps = 0) {
  const n = Number(bps) || 0;
  if (n <= 0) return '';
  if (n < 1024 * 1024) return ` · ${(n / 1024).toFixed(0)} KB/s`;
  return ` · ${(n / (1024 * 1024)).toFixed(1)} MB/s`;
}

function renderUpdateState(st) {
  if (!st) return;
  updateInfo = st;

  if ($('app-version-label')) {
    $('app-version-label').textContent = `Phiên bản v${st.currentVersion || '1.0.0'}`;
  }

  const badge = $('update-status-badge');
  const text = $('update-status-text');
  const checkBtn = $('check-update');
  const openBtn = $('open-update-gate');

  const statusMap = {
    idle: ['Sẵn sàng', 'state-tag'],
    unconfigured: ['Chưa kết nối máy chủ', 'state-tag'],
    checking: ['Đang kiểm tra…', 'state-tag'],
    'up-to-date': ['Mới nhất', 'state-tag ok'],
    available: [`Có bản v${st.latestVersion}`, 'state-tag warn'],
    downloading: [`Đang tải ${st.percent || 0}%`, 'state-tag accent'],
    downloaded: ['Sẵn sàng cài đặt', 'state-tag ok'],
    installing: ['Đang cập nhật…', 'state-tag accent'],
    offline: ['Ngoại tuyến', 'state-tag'],
    error: ['Chưa thành công', 'state-tag err']
  };
  const [label, cls] = statusMap[st.status] || ['Sẵn sàng', 'state-tag'];
  if (badge) { badge.textContent = label; badge.className = cls; }
  if (text) text.textContent = st.error || st.message || '';
  if (checkBtn) checkBtn.disabled = ['checking', 'downloading', 'installing'].includes(st.status);

  const hasPendingUpdate = ['available', 'downloading', 'downloaded', 'installing'].includes(st.status)
    || (st.status === 'error' && st.mandatory && st.latestVersion);
  if (openBtn) openBtn.hidden = !hasPendingUpdate;

  // Forced Update Gate (cannot be closed when mandatory === true!)
  const showGate = hasPendingUpdate && (st.mandatory || !optionalUpdateDismissed);
  const gateEl = $('update-gate');
  if (!gateEl) return;
  gateEl.hidden = !showGate;
  if (!showGate) return;

  const mandatory = Boolean(st.mandatory);
  $('update-gate-tag').textContent = mandatory ? 'CẬP NHẬT PHẦN MỀM BẮT BUỘC' : 'CÓ BẢN CẬP NHẬT MỚI';
  $('update-gate-title').textContent = st.status === 'downloaded'
    ? `Phiên bản v${st.latestVersion} đã sẵn sàng cài đặt`
    : `Có phiên bản Wheel Receiver mới (v${st.latestVersion || ''})`;
  $('update-gate-versions').textContent = `Phiên bản hiện tại: v${st.currentVersion}  →  Phiên bản mới: v${st.latestVersion || ''}`;
  $('update-gate-desc').textContent = mandatory
    ? 'Bạn cần cập nhật lên phiên bản mới nhất để tiếp tục sử dụng. Ứng dụng sẽ tự cài đặt và mở lại, giữ nguyên toàn bộ hồ sơ game.'
    : 'Đã có bản cập nhật mới cải thiện độ ổn định và sửa lỗi. Bạn có thể cập nhật ngay để có trải nghiệm tốt nhất.';

  const notesEl = $('update-gate-notes');
  notesEl.replaceChildren();
  if (st.releaseNotes?.length) {
    notesEl.hidden = false;
    for (const line of st.releaseNotes) {
      const li = document.createElement('li');
      li.textContent = line;
      notesEl.append(li);
    }
  } else {
    notesEl.hidden = true;
  }

  const progWrap = $('update-progress-wrap');
  const showProg = st.status === 'downloading' || st.status === 'downloaded' || st.status === 'installing';
  progWrap.hidden = !showProg;
  if (showProg) {
    const pct = st.status === 'downloaded' || st.status === 'installing' ? 100 : (st.percent || 0);
    $('update-progress-pct').textContent = `${pct}%`;
    $('update-progress-bar').style.width = `${pct}%`;
    $('update-progress-text').textContent = (st.message || 'Đang tải bản cập nhật…') + (st.status === 'downloading' ? formatSpeed(st.bytesPerSecond) : '');
  }

  const errEl = $('update-gate-error');
  errEl.textContent = st.error || '';
  errEl.hidden = !st.error;

  $('update-download-btn').hidden = st.status !== 'available';
  $('update-download-btn').disabled = st.status === 'downloading' || st.status === 'installing';
  $('update-install-btn').hidden = st.status !== 'downloaded';
  $('update-install-btn').disabled = st.status === 'installing';
  $('update-retry-btn').hidden = st.status !== 'error';
  $('update-gate-close').hidden = mandatory;
  $('update-later-btn').hidden = mandatory;
  $('update-quit-btn').hidden = !mandatory;
}

$('check-update').onclick = () => {
  optionalUpdateDismissed = false;
  api?.checkForUpdates?.().then(renderUpdateState).catch(showError);
};
$('open-update-gate').onclick = () => {
  optionalUpdateDismissed = false;
  if (updateInfo) renderUpdateState(updateInfo);
};
$('update-download-btn').onclick = () => {
  api?.downloadUpdate?.().then(renderUpdateState).catch(err => {
    const msg = formatError(err);
    $('update-gate-error').textContent = msg;
    $('update-gate-error').hidden = false;
  });
};
$('update-install-btn').onclick = () => {
  api?.installUpdate?.().catch(err => {
    const msg = formatError(err);
    $('update-gate-error').textContent = msg;
    $('update-gate-error').hidden = false;
  });
};
$('update-retry-btn').onclick = () => {
  api?.checkForUpdates?.().then(renderUpdateState).catch(showError);
};
$('update-later-btn').onclick = () => {
  if (updateInfo?.mandatory) return;
  optionalUpdateDismissed = true;
  $('update-gate').hidden = true;
};
$('update-gate-close').onclick = () => {
  if (updateInfo?.mandatory) return;
  optionalUpdateDismissed = true;
  $('update-gate').hidden = true;
};
$('update-quit-btn').onclick = () => api?.quitApp?.();

if (api) {
  api.onState(update);
  if (api.onInputState) api.onInputState(input => { lastLiveInputAt = Date.now(); renderInputTest(input); });
  if (api.onDriverProgress) api.onDriverProgress(p => setDriverBusy(p.stage !== 'done', p.stage === 'done' ? '' : p.message));
  if (api.onUpdateState) api.onUpdateState(renderUpdateState);
  if (api.onDesktopPrefs) api.onDesktopPrefs(renderDesktopPrefs);
  api.onServerReady(update);
  api.onServerError(showError);
  api.getServerInfo().then(update).catch(showError);
  api.getControllerSettings?.().then(res => {
    if (res?.controllerSettings) {
      desktopSettings = validateControlSettings(res.controllerSettings);
      settingsRevision = res.settingsRevision ?? settingsRevision;
      syncDesktopSettingsUI();
    }
  }).catch(() => {});
  api.getUpdateState?.().then(renderUpdateState).catch(() => {});
  api.getDesktopPrefs?.().then(renderDesktopPrefs).catch(() => {});
  refreshWifi();
  setTimeout(refreshDrivers, 600);
}
