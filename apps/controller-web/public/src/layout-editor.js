import {ACTION_IMAGE_MAP} from './assets.js';
const STORAGE_KEY = 'lan_wheel_layouts_v6';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const DEFAULT_WIDGETS = {
  'hud-wheel': { x: 20, y: 52, scale: 1.0 },
  'hud-transmission': { x: 50, y: 60, scale: 0.92 },
  'hud-pedals': { x: 82, y: 52, scale: 1.0 }
};

export const PRESETS = {
  truck_simulator: {
    name: '🚛 Euro Truck / Xe Tải',
    widgets: {
      'hud-wheel': { x: 20, y: 54, scale: 0.96 },
      'hud-transmission': { x: 50, y: 68, scale: 0.82 },
      'hud-pedals': { x: 82, y: 54, scale: 0.96 }
    },
    items: [
      { id: 'starter-1', actionId: 'starter', x: 39, y: 12, size: 50, opacity: 1 },
      { id: 'il-1', actionId: 'indicatorLeft', x: 47, y: 12, size: 48, opacity: 1 },
      { id: 'hz-1', actionId: 'hazards', x: 55, y: 12, size: 48, opacity: 1 },
      { id: 'ir-1', actionId: 'indicatorRight', x: 63, y: 12, size: 48, opacity: 1 },
      { id: 'light-1', actionId: 'lowBeam', x: 39, y: 25, size: 48, opacity: 1 },
      { id: 'high-1', actionId: 'highBeam', x: 47, y: 25, size: 48, opacity: 1 },
      { id: 'horn-1', actionId: 'horn', x: 55, y: 25, size: 48, opacity: 1 },
      { id: 'wiper-1', actionId: 'wiperCycle', x: 63, y: 25, size: 48, opacity: 1 },
      { id: 'park-1', actionId: 'parkingBrake', x: 37, y: 40, size: 46, opacity: 1 },
      { id: 'diff-1', actionId: 'diffLock', x: 37, y: 54, size: 46, opacity: 1 },
      { id: 'retdn-1', actionId: 'retarderDown', x: 65, y: 40, size: 46, opacity: 1 },
      { id: 'retup-1', actionId: 'retarderUp', x: 65, y: 54, size: 46, opacity: 1 }
    ]
  },
  default_left: {
    name: '📱 Chuẩn Vô-lăng Trái',
    widgets: {
      'hud-wheel': { x: 20, y: 52, scale: 1.0 },
      'hud-transmission': { x: 51, y: 62, scale: 0.88 },
      'hud-pedals': { x: 82, y: 52, scale: 1.0 }
    },
    items: [
      { id: 'starter-1', actionId: 'starter', x: 39, y: 14, size: 52, opacity: 1 },
      { id: 'light-1', actionId: 'lowBeam', x: 47, y: 14, size: 50, opacity: 1 },
      { id: 'horn-1', actionId: 'horn', x: 55, y: 14, size: 50, opacity: 1 },
      { id: 'cam-1', actionId: 'camera', x: 63, y: 14, size: 50, opacity: 1 }
    ]
  },
  inverted_right: {
    name: '🔄 Đảo Vô-lăng Phải',
    widgets: {
      'hud-pedals': { x: 18, y: 52, scale: 1.0 },
      'hud-transmission': { x: 50, y: 66, scale: 0.86 },
      'hud-wheel': { x: 80, y: 52, scale: 1.0 }
    },
    items: [
      { id: 'beam-1', actionId: 'highBeam', x: 39, y: 13, size: 50, opacity: 1 },
      { id: 'horn-1', actionId: 'horn', x: 47, y: 13, size: 50, opacity: 1 },
      { id: 'nitro-1', actionId: 'nitro', x: 55, y: 13, size: 50, opacity: 1 },
      { id: 'wiper-1', actionId: 'wiperCycle', x: 63, y: 13, size: 50, opacity: 1 },
      { id: 'il-1', actionId: 'indicatorLeft', x: 39, y: 28, size: 48, opacity: 1 },
      { id: 'cam-1', actionId: 'camera', x: 47, y: 28, size: 48, opacity: 1 },
      { id: 'hz-1', actionId: 'hazards', x: 55, y: 28, size: 48, opacity: 1 },
      { id: 'ir-1', actionId: 'indicatorRight', x: 63, y: 28, size: 48, opacity: 1 }
    ]
  },
  arcade_center: {
    name: '🏎️ Arcade Vô-lăng Giữa',
    widgets: {
      'hud-wheel': { x: 50, y: 56, scale: 1.1 },
      'hud-transmission': { x: 16, y: 58, scale: 0.88 },
      'hud-pedals': { x: 84, y: 56, scale: 0.96 }
    },
    items: [
      { id: 'horn-1', actionId: 'horn', x: 12, y: 14, size: 54, opacity: 1 },
      { id: 'nitro-1', actionId: 'nitro', x: 24, y: 14, size: 54, opacity: 1 },
      { id: 'hz-1', actionId: 'hazards', x: 44, y: 14, size: 48, opacity: 1 },
      { id: 'cam-1', actionId: 'camera', x: 56, y: 14, size: 50, opacity: 1 }
    ]
  },
  large_touch: {
    name: '🕹️ Nút Lớn Dễ Bấm',
    widgets: {
      'hud-wheel': { x: 20, y: 54, scale: 1.05 },
      'hud-transmission': { x: 50, y: 66, scale: 0.86 },
      'hud-pedals': { x: 82, y: 54, scale: 1.05 }
    },
    items: [
      { id: 'il-1', actionId: 'indicatorLeft', x: 38, y: 15, size: 62, opacity: 1 },
      { id: 'cam-1', actionId: 'camera', x: 50, y: 15, size: 62, opacity: 1 },
      { id: 'ir-1', actionId: 'indicatorRight', x: 62, y: 15, size: 62, opacity: 1 },
      { id: 'horn-1', actionId: 'horn', x: 38, y: 34, size: 64, opacity: 1 },
      { id: 'beam-1', actionId: 'highBeam', x: 50, y: 34, size: 64, opacity: 1 },
      { id: 'nitro-1', actionId: 'nitro', x: 62, y: 34, size: 64, opacity: 1 }
    ]
  },
  xbox_gamepad: {
    name: '🎮 Tay cầm Xbox (Đua xe)',
    widgets: {
      'hud-wheel': { x: 20, y: 54, scale: 0.96 },
      'hud-transmission': { x: 50, y: 68, scale: 0.78 },
      'hud-pedals': { x: 82, y: 54, scale: 0.96 }
    },
    items: [
      { id: 'xb-back', actionId: 'xboxBack', x: 45, y: 12, size: 42, opacity: 1 },
      { id: 'xb-start', actionId: 'xboxStart', x: 55, y: 12, size: 42, opacity: 1 },
      { id: 'xb-y', actionId: 'xboxY', x: 49, y: 23, size: 46, opacity: 1 },
      { id: 'xb-x', actionId: 'xboxX', x: 41, y: 31, size: 46, opacity: 1 },
      { id: 'xb-b', actionId: 'xboxB', x: 59, y: 31, size: 46, opacity: 1 },
      { id: 'xb-a', actionId: 'xboxA', x: 49, y: 39, size: 46, opacity: 1 }
    ]
  }
};

export class LayoutEditor {
  constructor({ stage, layer, palette, onCreate, onEditingChange, onStatus, onChange }) {
    this.stage = stage;
    this.layer = layer;
    this.palette = palette;
    this.onCreate = onCreate;
    this.onEditingChange = onEditingChange;
    this.onStatus = onStatus;
    this.onChange = onChange;
    this.profileId = 'generic';
    this.backend = null;
    this.layouts = this.load();
    this.hasStoredLocal = Object.keys(this.layouts).length > 0;
    this.editing = false;
    this.selected = null;
    this.drag = null;
    this.paletteActions = [];
    this.paletteGroups = {};
    this.paletteTab = 'all';
    this.paletteQuery = '';

    this.bindAdjusterDOM();
    this.bindCoreDraggables();
    this.stage?.addEventListener?.('pointerdown', e => {
      if (!this.editing || !this.selected) return;
      if (e.target === this.stage || e.target === this.layer) {
        this.selected = null;
        this.renderSelection();
        this.updateAdjuster();
      }
    });
  }

  bindAdjusterDOM() {
    this.adjuster = document.getElementById('layout-adjuster');
    this.adjusterTitle = document.getElementById('adjuster-title');
    this.adjusterSizeVal = document.getElementById('adjuster-size-val');
    this.adjusterSizeSlider = document.getElementById('adjuster-size-slider');
    this.adjusterOpacityVal = document.getElementById('adjuster-opacity-val');
    this.adjusterOpacitySlider = document.getElementById('adjuster-opacity-slider');
    this.paletteContainer = document.getElementById('layout-palette-container');
    this.paletteTabsEl = document.getElementById('palette-tabs');
    this.paletteSearchEl = document.getElementById('palette-search');
    this.paletteActiveCountEl = document.getElementById('palette-active-count');

    if (this.adjusterSizeSlider) {
      this.adjusterSizeSlider.addEventListener('input', e => {
        this.setSize(Number(e.target.value));
      });
    }

    if (this.adjusterOpacitySlider) {
      this.adjusterOpacitySlider.addEventListener('input', e => {
        this.setOpacity(Number(e.target.value) / 100);
      });
    }

    document.querySelectorAll('.preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const size = Number(chip.dataset.size);
        if (size) this.setSize(size);
      });
    });

    const btnDup = document.getElementById('layout-duplicate');
    if (btnDup) {
      btnDup.addEventListener('click', () => this.duplicateSelected());
    }

    const btnRemove = document.getElementById('layout-remove');
    if (btnRemove) {
      btnRemove.addEventListener('click', () => this.removeSelected());
    }

    const btnDeselect = document.getElementById('layout-deselect');
    if (btnDeselect) {
      btnDeselect.addEventListener('click', () => {
        this.selected = null;
        this.renderSelection();
        this.updateAdjuster();
      });
    }

    const btnAdjusterSave = document.getElementById('adjuster-save');
    if (btnAdjusterSave) {
      btnAdjusterSave.addEventListener('click', () => {
        this.markCustomized();
        this.save(true);
        this.selected = null;
        this.renderSelection();
        this.updateAdjuster();
        this.onStatus?.('Đã lưu thay đổi kích thước & vị trí.');
      });
    }

    const openPalette = () => {
      if (this.paletteContainer) {
        this.paletteContainer.hidden = !this.paletteContainer.hidden;
        if (!this.paletteContainer.hidden) {
          this.renderPaletteModal();
        }
      }
    };

    const btnTogglePalette = document.getElementById('layout-toggle-palette');
    if (btnTogglePalette) {
      btnTogglePalette.addEventListener('click', openPalette);
    }

    this.fabAddBtn = document.getElementById('layout-fab-add');
    if (this.fabAddBtn) {
      this.fabAddBtn.addEventListener('click', openPalette);
    }

    const btnClosePalette = document.getElementById('layout-close-palette');
    if (btnClosePalette) {
      btnClosePalette.addEventListener('click', () => {
        if (this.paletteContainer) this.paletteContainer.hidden = true;
      });
    }

    if (this.paletteSearchEl) {
      this.paletteSearchEl.addEventListener('input', e => {
        this.paletteQuery = String(e.target.value || '').trim().toLowerCase();
        this.renderPaletteModal();
      });
    }

    const presetSelect = document.getElementById('layout-preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', e => {
        if (e.target.value && PRESETS[e.target.value]) {
          this.applyPreset(e.target.value);
          e.target.value = '';
        }
      });
    }

    const btnResetPreset = document.getElementById('layout-reset-preset');
    if (btnResetPreset) {
      btnResetPreset.addEventListener('click', () => this.resetToDefault());
    }
  }

  bindCoreDraggables() {
    const coreIds = ['hud-wheel', 'hud-transmission', 'hud-pedals'];
    for (const id of coreIds) {
      const el = document.getElementById(id);
      if (!el) continue;

      el.addEventListener('pointerdown', event => {
        if (!this.editing) return;
        if (this.drag !== null) return;
        event.preventDefault();
        event.stopPropagation();

        const currentProfile = this.current();
        if (!currentProfile.widgets) currentProfile.widgets = JSON.parse(JSON.stringify(DEFAULT_WIDGETS));
        if (!currentProfile.widgets[id]) currentProfile.widgets[id] = { x: 50, y: 50, scale: 1.0 };
        const w = currentProfile.widgets[id];

        this.selected = id;
        try { el.setPointerCapture(event.pointerId); } catch {}
        const startPoint = this.toPoint(event.clientX, event.clientY);

        const onMove = moveEvent => {
          if (!this.drag || this.drag.type !== 'core' || this.drag.id !== id) return;
          if (moveEvent.pointerId !== this.drag.pointer) return;
          moveEvent.preventDefault();
          const point = this.toPoint(moveEvent.clientX, moveEvent.clientY);
          if (!point || !this.drag.startPoint) return;
          const dx = point.x - this.drag.startPoint.x;
          const dy = point.y - this.drag.startPoint.y;
          w.x = clamp(Math.round((this.drag.origX + dx) * 10) / 10, 2, 98);
          w.y = clamp(Math.round((this.drag.origY + dy) * 10) / 10, 5, 95);
          this.applyWidgetStyle(id, w);
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          try { if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId); } catch {}
        };

        const onUp = upEvent => {
          if (!this.drag || upEvent.pointerId !== this.drag.pointer) return;
          cleanup();
          this.drag = null;
          this.markCustomized();
          this.save(true);
          this.renderSelection();
          this.updateAdjuster();
          this.onStatus?.(`Đã lưu vị trí ${id === 'hud-wheel' ? 'Vô-lăng' : id === 'hud-pedals' ? 'Bàn đạp' : 'Hộp số'}.`);
        };

        const onCancel = cancelEvent => {
          if (!this.drag || cancelEvent.pointerId !== this.drag.pointer) return;
          const origX = this.drag.origX, origY = this.drag.origY;
          cleanup();
          w.x = origX;
          w.y = origY;
          this.applyWidgetStyle(id, w);
          this.drag = null;
          this.renderSelection();
          this.updateAdjuster();
        };

        this.drag = {
          type: 'core',
          id,
          pointer: event.pointerId,
          widget: w,
          startPoint,
          origX: w.x,
          origY: w.y,
          cleanup
        };
        this.renderSelection();
        this.updateAdjuster();

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp, { passive: false });
        window.addEventListener('pointercancel', onCancel, { passive: false });
      }, true);
    }
  }

  load() {
    try {
      const v5 = localStorage.getItem(STORAGE_KEY);
      if (v5) {
        const parsed = JSON.parse(v5);
        if (parsed && typeof parsed === 'object') {
          for (const key of Object.keys(parsed)) {
            if (Array.isArray(parsed[key]?.items)) {
              parsed[key].items = parsed[key].items
                .filter(it => it && typeof it.actionId === 'string' && Number.isFinite(it.x) && Number.isFinite(it.y))
                .map(it => ({
                  ...it,
                  x: clamp(it.x, 2, 98),
                  y: clamp(it.y, 5, 95)
                }));
            }
          }
          return parsed;
        }
      }
      return {};
    } catch {
      return {};
    }
  }

  markCustomized() {
    const cur = this.current();
    cur.customized = true;
    cur.updatedAt = Date.now();
  }

  save(notifyRemote = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.layouts));
      this.hasStoredLocal = true;
    } catch (e) {
      console.warn('[LayoutEditor] Failed to save layouts to localStorage:', e);
    }
    if (notifyRemote) {
      this.onChange?.(this.layouts);
    }
  }

  activeKey() {
    if (!this.backend) return this.profileId;
    return `${this.profileId}:${this.backend}`;
  }

  current() {
    const key = this.activeKey();
    const existing = this.layouts[key];
    const needsPresetRefresh = !existing || !Array.isArray(existing.items) || (!existing.customized && (existing.version || 0) < 6);
    if (needsPresetRefresh) {
      const legacy = this.backend ? this.layouts[this.profileId] : null;
      const customizedSameBackend = Object.entries(this.layouts).find(
        ([k, l]) => l && l.customized && Array.isArray(l.items) && (!this.backend || k.endsWith(`:${this.backend}`))
      )?.[1];
      if (legacy && legacy.customized && Array.isArray(legacy.items) && this.backend === 'vjoy') {
        this.layouts[key] = { ...JSON.parse(JSON.stringify(legacy)), customized: true };
      } else if (customizedSameBackend) {
        this.layouts[key] = {
          ...JSON.parse(JSON.stringify(customizedSameBackend)),
          customized: false
        };
      } else if (this.backend === 'xinput') {
        this.layouts[key] = {
          version: 6,
          customized: false,
          widgets: JSON.parse(JSON.stringify(PRESETS.xbox_gamepad.widgets)),
          items: JSON.parse(JSON.stringify(PRESETS.xbox_gamepad.items))
        };
      } else if (['ets2', 'ats'].includes(this.profileId)) {
        this.layouts[key] = {
          version: 6,
          customized: false,
          widgets: JSON.parse(JSON.stringify(PRESETS.truck_simulator.widgets)),
          items: JSON.parse(JSON.stringify(PRESETS.truck_simulator.items))
        };
      } else {
        const genericKey = this.backend ? `generic:${this.backend}` : 'generic';
        const generic = this.layouts[genericKey] || (!this.backend ? this.layouts['generic'] : null);
        if (key !== genericKey && generic && Array.isArray(generic.items) && (generic.customized || (generic.version || 0) >= 6)) {
          this.layouts[key] = JSON.parse(JSON.stringify(generic));
        } else {
          this.layouts[key] = {
            version: 6,
            customized: false,
            widgets: JSON.parse(JSON.stringify(DEFAULT_WIDGETS)),
            items: JSON.parse(JSON.stringify(PRESETS.default_left.items))
          };
        }
      }
    }
    if (!this.layouts[key].widgets || !this.layouts[key].widgets['hud-wheel']) {
      this.layouts[key].widgets = JSON.parse(JSON.stringify(DEFAULT_WIDGETS));
    }
    return this.layouts[key];
  }

  items() {
    return this.current().items || [];
  }

  widgets() {
    return this.current().widgets || DEFAULT_WIDGETS;
  }

  useProfile(profileId, backend = null) {
    const nextId = profileId || 'generic';
    const nextBackend = backend ?? this.backend;
    const nextKey = nextBackend ? `${nextId}:${nextBackend}` : nextId;
    if (this.profileId === nextId && this.backend === nextBackend && this.layouts[nextKey]) {
      return;
    }
    this.save();
    this.profileId = nextId;
    this.backend = nextBackend;
    this.selected = null;
    this.render();
  }

  applyPreset(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    this.layouts[this.activeKey()] = {
      version: 5,
      customized: true,
      updatedAt: Date.now(),
      widgets: JSON.parse(JSON.stringify(preset.widgets)),
      items: JSON.parse(JSON.stringify(preset.items))
    };
    this.selected = null;
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.(`Đã áp dụng mẫu bố cục: ${preset.name}`);
  }

  resetToDefault() {
    this.applyPreset('default_left');
  }

  setWheelSide(side) {
    const cur = this.current();
    const srcWidgets = side === 'right' ? PRESETS.inverted_right.widgets : PRESETS.default_left.widgets;
    cur.widgets = {
      'hud-wheel': { ...(cur.widgets?.['hud-wheel'] || {}), x: srcWidgets['hud-wheel'].x, y: srcWidgets['hud-wheel'].y },
      'hud-transmission': { ...(cur.widgets?.['hud-transmission'] || {}), x: srcWidgets['hud-transmission'].x, y: srcWidgets['hud-transmission'].y },
      'hud-pedals': { ...(cur.widgets?.['hud-pedals'] || {}), x: srcWidgets['hud-pedals'].x, y: srcWidgets['hud-pedals'].y }
    };
    this.markCustomized();
    this.save(true);
    this.render();
  }

  setEditing(value) {
    const next = !!value;
    if (next === this.editing) return;
    if (this.editing && !next) {
      this.cancelDrag();
    }
    this.editing = next;
    this.stage.classList.toggle('layout-editing', this.editing);
    this.selected = null;
    this.save();
    this.render();
    this.updateAdjuster();
    if (!this.editing && this.paletteContainer) {
      this.paletteContainer.hidden = true;
    }
    this.onEditingChange?.(this.editing);
    this.onStatus?.(
      this.editing
        ? 'Chế độ chỉnh bố cục: Chạm vô-lăng, bàn đạp, hộp số hoặc nút bất kỳ để kéo đổi vị trí & chỉnh kích thước.'
        : 'Bố cục đã lưu thành công trên thiết bị.'
    );
  }

  setPalette(actions, groups) {
    this.paletteActions = Array.isArray(actions) ? actions : [];
    this.paletteGroups = groups && typeof groups === 'object' ? groups : {};
    if (this.paletteTab !== 'all' && this.paletteTab !== 'active' && !this.paletteGroups[this.paletteTab]) {
      this.paletteTab = 'all';
    }
    this.renderPaletteModal();
  }

  renderPaletteTabs() {
    if (!this.paletteTabsEl || typeof document?.createElement !== 'function') return;
    this.paletteTabsEl.replaceChildren();
    const activeCount = this.items().length;
    const tabs = [
      ['all', 'Tất cả'],
      ['active', `✓ Đang bật (${activeCount})`],
      ...Object.entries(this.paletteGroups)
    ];
    for (const [id, label] of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-tab' + (this.paletteTab === id ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this.paletteTab = id;
        this.renderPaletteModal();
      });
      this.paletteTabsEl.append(btn);
    }
  }

  renderPaletteModal() {
    if (!this.palette) return;
    if (this.paletteActiveCountEl) {
      this.paletteActiveCountEl.textContent = `${this.items().length} nút đang bật`;
    }
    this.renderPaletteTabs();
    this.palette.replaceChildren();
    if (typeof document?.createElement !== 'function') return;

    const currentItems = this.items();
    const counts = new Map();
    for (const it of currentItems) {
      counts.set(it.actionId, (counts.get(it.actionId) || 0) + 1);
    }

    const query = this.paletteQuery;
    const matchesQuery = action => {
      if (!query) return true;
      const hay = `${action.id} ${action.label || ''} ${this.shortLabel(action)}`.toLowerCase();
      return hay.includes(query);
    };

    const groupEntries =
      this.paletteTab !== 'all' && this.paletteTab !== 'active'
        ? [[this.paletteTab, this.paletteGroups[this.paletteTab] || this.paletteTab]]
        : Object.entries(this.paletteGroups);

    for (const [group, label] of groupEntries) {
      const filtered = this.paletteActions.filter(action => {
        if (action.group !== group) return false;
        if (this.paletteTab === 'active' && !counts.get(action.id)) return false;
        return matchesQuery(action);
      });
      if (!filtered.length) continue;

      const section = document.createElement('section');
      const title = document.createElement('h3');
      const row = document.createElement('div');
      section.className = 'palette-group';
      title.textContent = label;
      row.className = 'palette-row';
      section.append(title, row);

      for (const action of filtered) {
        const count = counts.get(action.id) || 0;
        const card = document.createElement('div');
        card.className = 'palette-card' + (count > 0 ? ' in-use' : '');
        card.dataset.action = action.id;

        const imgSrc = ACTION_IMAGE_MAP[action.id];
        const iconEl = document.createElement('div');
        iconEl.className = 'palette-card-icon';
        if (imgSrc) {
          const img = document.createElement('img');
          img.src = imgSrc;
          img.className = 'palette-icon-img';
          img.alt = '';
          iconEl.append(img);
        } else {
          iconEl.textContent = count > 0 ? `×${count}` : '+';
        }

        const info = document.createElement('div');
        info.className = 'palette-card-info';
        const strong = document.createElement('strong');
        strong.textContent = this.shortLabel(action);
        const small = document.createElement('small');
        small.textContent = count > 0 ? `Đang dùng: ${count} nút` : 'Chưa thêm';
        info.append(strong, small);

        const top = document.createElement('div');
        top.className = 'palette-card-top';
        top.append(iconEl, info);
        top.addEventListener('click', () => {
          this.add(action.id, 50, 45);
          this.renderPaletteModal();
        });

        const actionsRow = document.createElement('div');
        actionsRow.className = 'palette-card-actions';
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = count > 0 ? 'micro' : 'micro primary-soft';
        addBtn.textContent = count > 0 ? '+ Thêm nữa' : '+ Thêm nút';
        addBtn.addEventListener('click', e => {
          e.stopPropagation();
          this.add(action.id, 50, 45);
          this.renderPaletteModal();
        });
        actionsRow.append(addBtn);

        if (count > 0) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'micro danger';
          delBtn.textContent = 'Xóa';
          delBtn.addEventListener('click', e => {
            e.stopPropagation();
            this.removeByAction(action.id);
            this.renderPaletteModal();
          });
          actionsRow.append(delBtn);
        }

        card.append(top, actionsRow);
        row.append(card);
      }
      this.palette.append(section);
    }

    if (!this.palette.children.length) {
      const empty = document.createElement('p');
      empty.className = 'tiny';
      empty.style.padding = '16px';
      empty.textContent = 'Không tìm thấy nút nào phù hợp.';
      this.palette.append(empty);
    }
  }

  shortLabel(action) {
    const aliases = {
      indicatorLeft: '← Xi-nhan',
      indicatorRight: 'Xi-nhan →',
      lowBeam: 'Đèn cos',
      highBeam: 'Đèn pha',
      flash: 'Đá pha',
      hazards: '⚠ Khẩn cấp',
      horn: '📢 Còi',
      wiperCycle: '🌧️ Gạt mưa',
      parkingBrake: '🅿️ Phanh đỗ',
      cruise: 'Cruise',
      camera: '🎥 Camera',
      lookBack: '👁️ Nhìn sau',
      resetVehicle: '🔄 Reset xe',
      shiftUp: '🔼 Lên số',
      shiftDown: '🔽 Xuống số',
      handbrake: '⚠️ Phanh tay',
      xboxA: '🅰️ Nút A',
      xboxB: '🅱️ Nút B',
      xboxX: '❎ Nút X',
      xboxY: '🟡 Nút Y',
      xboxLB: 'LB',
      xboxRB: 'RB',
      xboxStart: '☰ Start',
      xboxBack: '⧉ Back',
      xboxL3: 'L3',
      xboxR3: 'R3',
      dpadUp: '▲ D-Pad',
      dpadDown: '▼ D-Pad',
      dpadLeft: '◀ D-Pad',
      dpadRight: '▶ D-Pad'
    };
    return aliases[action.id] || action.label;
  }

  bindPaletteDrag(button, action) {
    button.addEventListener('pointerdown', event => {
      if (!this.editing) return;
      if (this.drag !== null) return;
      event.preventDefault();
      try { button.setPointerCapture(event.pointerId); } catch {}
      const ghost = button.cloneNode(true);
      ghost.className = 'layout-ghost';
      document.body.append(ghost);
      this.drag = {
        type: 'new',
        pointer: event.pointerId,
        button,
        action,
        ghost,
        moved: false,
        startX: event.clientX,
        startY: event.clientY
      };
      this.moveGhost(event.clientX, event.clientY);
    });

    button.addEventListener('pointermove', event => {
      if (this.drag?.pointer !== event.pointerId || this.drag.type !== 'new') return;
      this.drag.moved ||= Math.hypot(event.clientX - this.drag.startX, event.clientY - this.drag.startY) > 6;
      this.moveGhost(event.clientX, event.clientY);
    });

    const onUp = event => {
      if (this.drag?.pointer !== event.pointerId || this.drag.type !== 'new') return;
      const drag = this.drag;
      this.drag = null;
      try { if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId); } catch {}
      drag.ghost?.remove();
      const point = this.toPoint(event.clientX, event.clientY);
      if (!drag.moved) this.add(action.id, 50, 45);
      else if (point) this.add(action.id, point.x, point.y);
    };

    const onCancel = event => {
      if (this.drag?.pointer !== event.pointerId || this.drag.type !== 'new') return;
      const drag = this.drag;
      this.drag = null;
      try { if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId); } catch {}
      drag.ghost?.remove();
    };

    button.addEventListener('pointerup', onUp);
    button.addEventListener('pointercancel', onCancel);
    button.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== this.drag?.pointer) return;
      onCancel(event);
    });
  }

  moveGhost(x, y) {
    if (this.drag?.ghost) {
      this.drag.ghost.style.left = x + 'px';
      this.drag.ghost.style.top = y + 'px';
    }
  }

  toPoint(clientX, clientY) {
    const rect = this.stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: clamp(Math.round(((clientX - rect.left) / rect.width) * 1000) / 10, 6, 94),
      y: clamp(Math.round(((clientY - rect.top) / rect.height) * 1000) / 10, 8, 92)
    };
  }

  add(actionId, x = 50, y = 45) {
    const items = this.items();
    let finalX = Number.isFinite(x) ? x : 50;
    let finalY = Number.isFinite(y) ? y : 45;
    if (finalX === 50 && finalY === 45) {
      const offset = (items.length % 6) * 6;
      finalX = clamp(42 + offset, 15, 85);
      finalY = clamp(36 + (Math.floor(items.length / 6) * 10), 16, 75);
    }
    const item = {
      id: 'btn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      actionId,
      x: clamp(Math.round(finalX * 10) / 10, 4, 96),
      y: clamp(Math.round(finalY * 10) / 10, 6, 94),
      size: 60,
      opacity: 1
    };
    items.push(item);
    this.selected = item.id;
    this.markCustomized();
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.('Đã thêm nút mới. Kéo để đổi vị trí hoặc chạm nút để chỉnh kích thước.');
  }

  duplicateSelected() {
    if (!this.selected) return;
    const current = this.items().find(item => item.id === this.selected);
    if (!current) return;

    const newItem = {
      ...current,
      id: 'btn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      x: clamp(current.x + 5, 5, 95),
      y: clamp(current.y + 5, 8, 92)
    };

    this.items().push(newItem);
    this.selected = newItem.id;
    this.markCustomized();
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.('📋 Đã nhân bản nút dự phòng! Bạn có thể kéo nút này sang tay còn lại.');
  }

  removeByAction(actionId) {
    const before = this.items().length;
    this.current().items = this.items().filter(item => item.actionId !== actionId);
    if (this.items().length === before) return;
    if (this.selected && !this.items().some(i => i.id === this.selected)) {
      this.selected = null;
    }
    this.markCustomized();
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.('Đã gỡ nút khỏi màn hình.');
  }

  removeById(id) {
    const before = this.items().length;
    this.current().items = this.items().filter(item => item.id !== id);
    if (this.items().length === before) return;
    if (this.selected === id) this.selected = null;
    this.markCustomized();
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.('Đã xóa nút.');
  }

  removeSelected() {
    if (!this.selected) return;
    if (['hud-wheel', 'hud-transmission', 'hud-pedals'].includes(this.selected)) {
      this.onStatus?.('Không thể xóa module điều khiển chính.');
      return;
    }
    this.removeById(this.selected);
  }

  setSize(size) {
    if (!this.selected) return;
    if (['hud-wheel', 'hud-transmission', 'hud-pedals'].includes(this.selected)) {
      const w = this.widgets()[this.selected];
      if (!w) return;
      w.scale = clamp(Math.round(size) / 100, 0.5, 1.8);
      this.markCustomized();
      this.save(true);
      this.applyWidgetStyle(this.selected, w);
      this.updateAdjuster();
      return;
    }

    const item = this.items().find(v => v.id === this.selected);
    if (!item) return;
    item.size = clamp(Math.round(size), 36, 140);
    this.markCustomized();
    this.save(true);
    this.applyItemStyle(item);
    this.updateAdjuster();
  }

  resizeSelected(delta) {
    if (!this.selected) return;
    if (['hud-wheel', 'hud-transmission', 'hud-pedals'].includes(this.selected)) {
      const w = this.widgets()[this.selected];
      if (!w) return;
      this.setSize(Math.round((w.scale || 1.0) * 100) + delta);
      return;
    }
    const item = this.items().find(v => v.id === this.selected);
    if (!item) return;
    this.setSize((item.size || 60) + delta);
  }

  setOpacity(opacity) {
    const item = this.items().find(v => v.id === this.selected);
    if (!item) return;
    item.opacity = clamp(Math.round(opacity * 100) / 100, 0.3, 1.0);
    this.markCustomized();
    this.save(true);
    this.applyItemStyle(item);
    this.updateAdjuster();
  }

  clear() {
    this.current().items = [];
    this.selected = null;
    this.markCustomized();
    this.save(true);
    this.render();
    this.updateAdjuster();
    this.onStatus?.('Đã xóa toàn bộ nút tùy chỉnh của profile này.');
  }

  updateAdjuster() {
    if (this.fabAddBtn) {
      this.fabAddBtn.hidden = !this.editing || Boolean(this.selected);
    }
    if (!this.adjuster) return;
    if (!this.editing || !this.selected) {
      this.adjuster.hidden = true;
      return;
    }

    const isCore = ['hud-wheel', 'hud-transmission', 'hud-pedals'].includes(this.selected);
    const btnDup = document.getElementById('layout-duplicate');
    const btnRemove = document.getElementById('layout-remove');
    const opacityGroup = this.adjuster.querySelector('.opacity-group');
    const chipRow = this.adjuster.querySelector('.size-presets');

    if (btnDup) btnDup.hidden = isCore;
    if (btnRemove) btnRemove.hidden = isCore;
    if (opacityGroup) opacityGroup.hidden = isCore;

    if (isCore) {
      const w = this.widgets()[this.selected] || { scale: 1.0 };
      const scalePct = Math.round((w.scale || 1.0) * 100);
      const names = {
        'hud-wheel': '🏎️ VÔ-LĂNG',
        'hud-pedals': '🛑 BÀN ĐẠP (GA / PHANH / CÔN)',
        'hud-transmission': '🕹️ HỘP SỐ & CẦN SỐ'
      };
      if (this.adjusterTitle) this.adjusterTitle.textContent = `⚙️ Đang chỉnh: ${names[this.selected]}`;
      if (this.adjusterSizeVal) this.adjusterSizeVal.textContent = `${scalePct}% (Tỉ lệ)`;
      if (this.adjusterSizeSlider) {
        this.adjusterSizeSlider.min = '50';
        this.adjusterSizeSlider.max = '180';
        this.adjusterSizeSlider.step = '2';
        this.adjusterSizeSlider.value = String(scalePct);
      }
      if (chipRow) {
        chipRow.innerHTML = `
          <button type="button" class="preset-chip ${scalePct===75?'active':''}" data-size="75">Nhỏ 75%</button>
          <button type="button" class="preset-chip ${scalePct===100?'active':''}" data-size="100">Chuẩn 100%</button>
          <button type="button" class="preset-chip ${scalePct===125?'active':''}" data-size="125">Lớn 125%</button>
          <button type="button" class="preset-chip ${scalePct===150?'active':''}" data-size="150">Cực lớn 150%</button>
        `;
        chipRow.querySelectorAll('.preset-chip').forEach(chip => {
          chip.onclick = () => this.setSize(Number(chip.dataset.size));
        });
      }
      this.adjuster.hidden = false;
      return;
    }

    const item = this.items().find(v => v.id === this.selected);
    if (!item) {
      this.adjuster.hidden = true;
      return;
    }

    this.adjuster.hidden = false;
    const actionLabel = this.shortLabel({ id: item.actionId, label: item.actionId });
    if (this.adjusterTitle) {
      this.adjusterTitle.textContent = `⚙️ Đang chọn nút: ${actionLabel}`;
    }

    const size = item.size || 60;
    if (this.adjusterSizeVal) {
      this.adjusterSizeVal.textContent = `${size}px`;
    }
    if (this.adjusterSizeSlider) {
      this.adjusterSizeSlider.min = '36';
      this.adjusterSizeSlider.max = '130';
      this.adjusterSizeSlider.step = '2';
      this.adjusterSizeSlider.value = String(size);
    }

    const opacity = item.opacity !== undefined ? Math.round(item.opacity * 100) : 100;
    if (this.adjusterOpacityVal) {
      this.adjusterOpacityVal.textContent = `${opacity}%`;
    }
    if (this.adjusterOpacitySlider) {
      this.adjusterOpacitySlider.value = String(opacity);
    }

    if (chipRow) {
      chipRow.innerHTML = `
        <button type="button" class="preset-chip ${size===48?'active':''}" data-size="48">Nhỏ 48px</button>
        <button type="button" class="preset-chip ${size===64?'active':''}" data-size="64">Vừa 64px</button>
        <button type="button" class="preset-chip ${size===80?'active':''}" data-size="80">Lớn 80px</button>
        <button type="button" class="preset-chip ${size===100?'active':''}" data-size="100">Cực lớn 100px</button>
      `;
      chipRow.querySelectorAll('.preset-chip').forEach(chip => {
        chip.onclick = () => this.setSize(Number(chip.dataset.size));
      });
    }
  }

  applyWidgetStyle(id, w) {
    const el = document.getElementById(id);
    if (!el || !w) return;
    el.style.setProperty('--x', w.x + '%');
    el.style.setProperty('--y', w.y + '%');
    el.style.setProperty('--widget-scale', String(w.scale !== undefined ? w.scale : 1.0));
  }

  applyItemStyle(item, targetBtn = null) {
    const button = targetBtn || this.layer.querySelector(`[data-layout-id="${item.id}"]`);
    if (!button) return;
    const x = Number.isFinite(item.x) ? item.x : 50;
    const y = Number.isFinite(item.y) ? item.y : 45;
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.style.setProperty('--control-size', (item.size || 60) + 'px');
    button.style.setProperty('--control-opacity', String(item.opacity !== undefined ? item.opacity : 1));
  }

  render() {
    const widgets = this.widgets();
    for (const [id, w] of Object.entries(widgets)) {
      this.applyWidgetStyle(id, w);
    }

    this.layer.replaceChildren();
    for (const item of this.items()) {
      const button = this.onCreate(item.actionId);
      if (!button) continue;
      const unavailable = button.disabled;
      if (this.editing) button.disabled = false;
      button.classList.add('layout-action');
      button.dataset.layoutId = item.id;
      button.classList.toggle('layout-unavailable', unavailable);
      this.bindExistingDrag(button, item);
      this.layer.append(button);
      this.applyItemStyle(item, button);
      button.classList.toggle('layout-selected', this.editing && item.id === this.selected);
    }
    this.renderSelection();
    if (this.paletteActiveCountEl) {
      this.paletteActiveCountEl.textContent = `${this.items().length} nút đang bật`;
    }
  }

  bindExistingDrag(button, item) {
    button.addEventListener(
      'pointerdown',
      event => {
        if (!this.editing) return;
        if (this.drag !== null) return;
        event.preventDefault();
        event.stopPropagation();
        this.selected = item.id;
        try { button.setPointerCapture(event.pointerId); } catch {}
        const startPoint = this.toPoint(event.clientX, event.clientY);

        const onMove = moveEvent => {
          if (!this.drag || this.drag.type !== 'existing' || this.drag.item !== item) return;
          if (moveEvent.pointerId !== this.drag.pointer) return;
          moveEvent.preventDefault();
          const point = this.toPoint(moveEvent.clientX, moveEvent.clientY);
          if (!point || !this.drag.startPoint) return;
          const dx = point.x - this.drag.startPoint.x;
          const dy = point.y - this.drag.startPoint.y;
          item.x = clamp(Math.round((this.drag.origX + dx) * 10) / 10, 2, 98);
          item.y = clamp(Math.round((this.drag.origY + dy) * 10) / 10, 5, 95);
          button.style.left = item.x + '%';
          button.style.top = item.y + '%';
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          try { if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId); } catch {}
        };

        const onUp = upEvent => {
          if (!this.drag || upEvent.pointerId !== this.drag.pointer) return;
          cleanup();
          this.drag = null;
          this.markCustomized();
          this.save(true);
          this.renderSelection();
          this.updateAdjuster();
          this.onStatus?.('Đã lưu vị trí nút.');
        };

        const onCancel = cancelEvent => {
          if (!this.drag || cancelEvent.pointerId !== this.drag.pointer) return;
          const origX = this.drag.origX, origY = this.drag.origY;
          cleanup();
          item.x = origX;
          item.y = origY;
          button.style.left = item.x + '%';
          button.style.top = item.y + '%';
          this.drag = null;
          this.renderSelection();
          this.updateAdjuster();
        };

        this.drag = {
          type: 'existing',
          pointer: event.pointerId,
          item,
          button,
          startPoint,
          origX: item.x,
          origY: item.y,
          cleanup
        };
        this.renderSelection();
        this.updateAdjuster();

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp, { passive: false });
        window.addEventListener('pointercancel', onCancel, { passive: false });
      },
      true
    );
  }

  cancelDrag() {
    if (!this.drag) return;
    const drag = this.drag;
    this.drag = null;
    if (drag.ghost) {
      try { drag.ghost.remove(); } catch {}
    }
    if (typeof drag.cleanup === 'function') {
      try { drag.cleanup(); } catch {}
    }
    if (drag.button && drag.pointer !== undefined) {
      try {
        if (drag.button.hasPointerCapture?.(drag.pointer)) {
          drag.button.releasePointerCapture(drag.pointer);
        }
      } catch {}
    }
    if (drag.type === 'core' && drag.widget) {
      drag.widget.x = drag.origX;
      drag.widget.y = drag.origY;
      this.applyWidgetStyle(drag.id, drag.widget);
    } else if (drag.type === 'existing' && drag.item && drag.button) {
      drag.item.x = drag.origX;
      drag.item.y = drag.origY;
      drag.button.style.left = drag.item.x + '%';
      drag.button.style.top = drag.item.y + '%';
    }
    this.renderSelection();
    this.updateAdjuster();
  }

  renderSelection() {
    const coreIds = ['hud-wheel', 'hud-transmission', 'hud-pedals'];
    for (const id of coreIds) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('layout-selected', this.editing && id === this.selected);
    }
    for (const button of this.layer.children) {
      const isSelected = this.editing && button.dataset.layoutId === this.selected;
      button.classList.toggle('layout-selected', isSelected);
      if (typeof button.querySelector === 'function') {
        const existingBadge = button.querySelector('.layout-inline-delete');
        if (existingBadge) existingBadge.remove();
        if (isSelected && typeof document?.createElement === 'function') {
          const del = document.createElement('div');
          del.setAttribute('role', 'button');
          del.setAttribute('aria-label', 'Xóa nút này');
          del.className = 'layout-inline-delete';
          del.textContent = '✕';
          del.title = 'Xóa nút này';
          del.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            ev.stopPropagation();
            this.removeById(button.dataset.layoutId);
          });
          button.append(del);
        }
      }
    }
  }
}

