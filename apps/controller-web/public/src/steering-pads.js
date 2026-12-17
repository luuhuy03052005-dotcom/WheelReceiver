import { AutoCenterSpring, ScalarTouchStabilizer } from './control-math.js';

export class JoystickSteerControl {
  constructor(stageEl, options = {}) {
    this.stage = stageEl;
    this.knob = stageEl?.querySelector('#joystick-knob') || null;
    this.fill = stageEl?.querySelector('#joystick-fill') || null;
    this.currentAngle = 0;
    this.maxHalfAngle = (options.steeringRangeDeg || 360) / 2;
    this.spring = new AutoCenterSpring({ durationMs: options.autoCenterMs || 160 });
    this.touchStabilizer = new ScalarTouchStabilizer({ deadbandPx: 1.5, fastPx: 6.0 });
    this.pointerId = null;
    this.isDragging = false;
    this.enabled = false;
    this.rect = null;
    this.lastNorm = null;

    if (this.stage) {
      this.bindEvents();
      this.draw(true);
    }
  }

  bindEvents() {
    this.stage.addEventListener('pointerdown', e => {
      if (!this.enabled || !window.app?.armed) return;
      if (window.app?.layoutEditor?.editing) return;
      if (this.pointerId !== null) return;
      e.preventDefault?.();
      this.pointerId = e.pointerId;
      this.isDragging = true;
      this.spring.stop();
      this.rect = this.stage.getBoundingClientRect();
      this.touchStabilizer.reset(e.clientX);
      this.stage.classList.add('active');
      try { this.stage.setPointerCapture(e.pointerId); } catch {}
      this.updateFromPointer(e);
    }, { passive: false });

    this.stage.addEventListener('pointermove', e => {
      if (e.pointerId !== this.pointerId || !this.isDragging) return;
      e.preventDefault?.();
      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const pt = samples && samples.length > 0 ? samples[samples.length - 1] : e;
      this.updateFromPointer(pt);
    }, { passive: false });

    this.stage.addEventListener('touchmove', e => {
      if (this.pointerId !== null) e.preventDefault?.();
    }, { passive: false });

    const release = e => {
      if (e.pointerId !== this.pointerId) return;
      const id = this.pointerId;
      this.pointerId = null;
      this.isDragging = false;
      this.rect = null;
      this.touchStabilizer.reset();
      this.stage.classList.remove('active');
      if (id !== null) {
        try {
          if (this.stage.hasPointerCapture?.(id)) this.stage.releasePointerCapture(id);
        } catch {}
      }
      this.spring.start(this.currentAngle);
    };

    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      this.stage.addEventListener(ev, release);
    }
  }

  updateFromPointer(pt) {
    const r = this.rect || this.stage.getBoundingClientRect();
    if (!r || r.width <= 0) return;
    const cx = r.left + r.width / 2;
    const maxRadius = Math.max(24, r.width * 0.42);
    const stableX = this.touchStabilizer.update(pt.clientX, {
      edgeSnapLow: cx - maxRadius,
      edgeSnapHigh: cx + maxRadius
    });
    const dx = stableX - cx;
    const norm = Math.max(-1, Math.min(1, dx / maxRadius));
    this.currentAngle = norm * this.maxHalfAngle;
    this.draw();
  }

  setRange(range) {
    this.maxHalfAngle = (range || 360) / 2;
    this.currentAngle = Math.max(-this.maxHalfAngle, Math.min(this.maxHalfAngle, this.currentAngle));
    this.draw(true);
  }

  setAutoCenterDuration(ms) {
    this.spring.durationMs = Math.max(80, Math.min(400, Number(ms) || 160));
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled && (this.pointerId !== null || this.isDragging)) {
      this.cancelDrag();
    }
  }

  cancelDrag() {
    const id = this.pointerId;
    this.pointerId = null;
    this.isDragging = false;
    this.rect = null;
    this.touchStabilizer.reset();
    this.spring.stop();
    this.currentAngle = 0;
    this.stage?.classList.remove('active');
    if (id !== null) {
      try {
        if (this.stage?.hasPointerCapture?.(id)) this.stage.releasePointerCapture(id);
      } catch {}
    }
    this.draw(true);
  }

  resetToCenter() {
    this.cancelDrag();
  }

  update(now) {
    if (!this.isDragging && this.spring.isActive) {
      this.currentAngle = this.spring.update(now);
      this.draw();
    }
  }

  draw(force = false) {
    const norm = this.maxHalfAngle > 0 ? Math.max(-1, Math.min(1, this.currentAngle / this.maxHalfAngle)) : 0;
    if (!force && this.lastNorm !== null && Math.abs(norm - this.lastNorm) < 0.002) return;
    this.lastNorm = norm;
    if (this.knob) {
      this.knob.style.setProperty('--joy-offset', `${(norm * 50).toFixed(2)}%`);
    }
    if (this.fill) {
      if (norm < 0) {
        this.fill.style.left = `${(50 + norm * 50).toFixed(2)}%`;
        this.fill.style.width = `${(-norm * 50).toFixed(2)}%`;
      } else {
        this.fill.style.left = '50%';
        this.fill.style.width = `${(norm * 50).toFixed(2)}%`;
      }
    }
  }
}

export class ButtonSteerControl {
  constructor(stageEl, options = {}) {
    this.stage = stageEl;
    this.leftBtn = stageEl?.querySelector('#steer-btn-left') || null;
    this.rightBtn = stageEl?.querySelector('#steer-btn-right') || null;
    this.fill = stageEl?.querySelector('#steer-buttons-fill') || null;
    this.currentAngle = 0;
    this.maxHalfAngle = (options.steeringRangeDeg || 360) / 2;
    this.rampMs = Number.isFinite(options.rampMs) ? options.rampMs : 120;
    this.autoCenterMs = Number.isFinite(options.autoCenterMs) ? options.autoCenterMs : 160;
    this.leftPointers = new Set();
    this.rightPointers = new Set();
    this.enabled = false;
    this.isDragging = false;
    this.lastUpdateTs = null;
    this.lastNorm = null;

    if (this.stage) {
      this.bindEvents();
      this.draw(true);
    }
  }

  bindButton(btn, set) {
    if (!btn) return;
    btn.addEventListener('pointerdown', e => {
      if (!this.enabled || !window.app?.armed) return;
      if (window.app?.layoutEditor?.editing) return;
      e.preventDefault?.();
      set.add(e.pointerId);
      try { btn.setPointerCapture(e.pointerId); } catch {}
      this.syncState();
    }, { passive: false });

    const up = e => {
      if (!set.has(e.pointerId)) return;
      set.delete(e.pointerId);
      try {
        if (btn.hasPointerCapture?.(e.pointerId)) btn.releasePointerCapture(e.pointerId);
      } catch {}
      this.syncState();
    };

    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      btn.addEventListener(ev, up);
    }
  }

  bindEvents() {
    this.bindButton(this.leftBtn, this.leftPointers);
    this.bindButton(this.rightBtn, this.rightPointers);
  }

  syncState() {
    const leftHeld = this.leftPointers.size > 0;
    const rightHeld = this.rightPointers.size > 0;
    this.isDragging = leftHeld || rightHeld;
    this.leftBtn?.classList.toggle('active', leftHeld);
    this.rightBtn?.classList.toggle('active', rightHeld);
  }

  targetDirection() {
    const leftHeld = this.leftPointers.size > 0;
    const rightHeld = this.rightPointers.size > 0;
    if (leftHeld && !rightHeld) return -1;
    if (rightHeld && !leftHeld) return 1;
    return 0;
  }

  setRange(range) {
    this.maxHalfAngle = (range || 360) / 2;
    this.currentAngle = Math.max(-this.maxHalfAngle, Math.min(this.maxHalfAngle, this.currentAngle));
    this.draw(true);
  }

  setRampMs(ms) {
    this.rampMs = Math.max(0, Math.min(400, Number.isFinite(ms) ? ms : 120));
  }

  setAutoCenterDuration(ms) {
    this.autoCenterMs = Math.max(60, Math.min(500, Number(ms) || 160));
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      this.cancelDrag();
    }
  }

  cancelDrag() {
    for (const id of this.leftPointers) {
      try { if (this.leftBtn?.hasPointerCapture?.(id)) this.leftBtn.releasePointerCapture(id); } catch {}
    }
    for (const id of this.rightPointers) {
      try { if (this.rightBtn?.hasPointerCapture?.(id)) this.rightBtn.releasePointerCapture(id); } catch {}
    }
    this.leftPointers.clear();
    this.rightPointers.clear();
    this.isDragging = false;
    this.currentAngle = 0;
    this.lastUpdateTs = null;
    this.leftBtn?.classList.remove('active');
    this.rightBtn?.classList.remove('active');
    this.draw(true);
  }

  resetToCenter() {
    this.cancelDrag();
  }

  update(now = performance.now()) {
    const dt = this.lastUpdateTs === null ? 16.67 : Math.max(0, Math.min(60, now - this.lastUpdateTs));
    this.lastUpdateTs = now;
    const dir = this.targetDirection();
    const target = dir * this.maxHalfAngle;

    if (dir !== 0) {
      if (this.rampMs <= 0) {
        this.currentAngle = target;
      } else {
        // Snappy counter-steer if turning back across center
        const crossingCenter = Math.sign(this.currentAngle) !== 0 && Math.sign(this.currentAngle) !== dir;
        const step = (this.maxHalfAngle / this.rampMs) * dt * (crossingCenter ? 2.0 : 1.0);
        if (target > this.currentAngle) this.currentAngle = Math.min(target, this.currentAngle + step);
        else this.currentAngle = Math.max(target, this.currentAngle - step);
      }
    } else if (this.currentAngle !== 0) {
      if (this.rampMs <= 0) {
        this.currentAngle = 0;
      } else {
        const returnStep = (this.maxHalfAngle / Math.max(60, this.autoCenterMs * 0.5)) * dt;
        if (Math.abs(this.currentAngle) <= returnStep) this.currentAngle = 0;
        else this.currentAngle -= Math.sign(this.currentAngle) * returnStep;
      }
    }
    this.draw();
  }

  draw(force = false) {
    const norm = this.maxHalfAngle > 0 ? Math.max(-1, Math.min(1, this.currentAngle / this.maxHalfAngle)) : 0;
    if (!force && this.lastNorm !== null && Math.abs(norm - this.lastNorm) < 0.002) return;
    this.lastNorm = norm;
    if (this.fill) {
      if (norm < 0) {
        this.fill.style.left = `${(50 + norm * 50).toFixed(2)}%`;
        this.fill.style.width = `${(-norm * 50).toFixed(2)}%`;
      } else {
        this.fill.style.left = '50%';
        this.fill.style.width = `${(norm * 50).toFixed(2)}%`;
      }
    }
  }
}
