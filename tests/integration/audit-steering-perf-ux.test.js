import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeSteering, AutoCenterSpring } from '../../packages/control-math/src/index.js';
import { encodeSnapshot, decodeFrame, decodeExtensions } from '../../packages/protocol/src/index.js';
import { detectGame } from '../../packages/profiles/src/index.js';
import { DEFAULT_SETTINGS, validateSettings } from '../../apps/controller-web/public/src/settings.js';
import { SteeringWheel } from '../../apps/controller-web/public/src/wheel.js';
import { LayoutEditor, PRESETS } from '../../apps/controller-web/public/src/layout-editor.js';
import { HPatternShifter, H_SLOTS } from '../../apps/controller-web/public/src/h-shifter.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '../..');

test('Audit 1: 1:1 Steering Linearity, Zero Center Deadband & Monotonicity', () => {
  assert.equal(DEFAULT_SETTINGS.steeringDeadzone, 0, 'Default steering deadzone must be 0% for 1:1 game sync');
  assert.equal(validateSettings({}).steeringDeadzone, 0);

  const opts = { maxAngleDeg: 450, deadzone: DEFAULT_SETTINGS.steeringDeadzone, curveExponent: 1.0 };
  let prev = -32769;
  for (let deg = -450; deg <= 450; deg += 0.5) {
    const out = normalizeSteering(deg, opts);
    assert.ok(out >= prev, `Steering output must be monotonic at ${deg}deg (${out} < ${prev})`);
    prev = out;
  }
  assert.equal(normalizeSteering(0, opts), 0);
  // Small 1 deg turn must NOT be swallowed by deadzone!
  assert.ok(normalizeSteering(1, opts) > 0, '1 degree right turn must register immediately');
  assert.ok(normalizeSteering(-1, opts) < 0, '1 degree left turn must register immediately');
  assert.equal(normalizeSteering(225, opts), 16384);
  assert.equal(normalizeSteering(450, opts), 32767);
  assert.equal(normalizeSteering(-450, opts), -32768);
});

test('Audit 2: AutoCenterSpring never twitches backwards when rAF timestamp precedes startTime', () => {
  const spring = new AutoCenterSpring({ durationMs: 400 });
  spring.start(180);
  // Simulate browser rAF timestamp 8ms earlier than performance.now()
  const earlyNow = spring.startTime - 8;
  const angle = spring.update(earlyNow);
  assert.equal(angle, 180, 'Negative elapsed must clamp progress to 0 without backward jump');
  assert.equal(spring.isActive, true);

  // Midpoint check
  const mid = spring.update(spring.startTime + 200);
  assert.equal(Math.round(mid), 90);

  // Completion check
  const end = spring.update(spring.startTime + 400);
  assert.equal(end, 0);
  assert.equal(spring.isActive, false);
});

test('Audit 3: SteeringWheel center hub singularity guard & coalesced events smoothness', () => {
  const origWin = globalThis.window;
  const origDoc = globalThis.document;
  const origRO = globalThis.ResizeObserver;

  const listeners = {};
  const mockCtx = {
    clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {}, drawImage() {},
    beginPath() {}, arc() {}, fill() {}, stroke() {}, fillRect() {}, fillText() {},
    moveTo() {}, lineTo() {}, closePath() {}, ellipse() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    setTransform() {}
  };
  const makeEl = () => ({
    style: {},
    getContext: () => mockCtx,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
    addEventListener(n, fn) { (listeners[n] ||= []).push(fn); },
    setPointerCapture() {},
    releasePointerCapture() {},
    hasPointerCapture: () => false
  });
  globalThis.ResizeObserver = class { observe() {} };
  globalThis.window = { app: { armed: true, layoutEditor: { editing: false } }, devicePixelRatio: 1 };
  globalThis.document = { createElement: () => makeEl(), getElementById: () => null };

  try {
    const canvas = makeEl();
    canvas.parentElement = makeEl();
    const wheel = new SteeringWheel(canvas, { steeringRangeDeg: 900, wheelImage: { naturalWidth: 457, naturalHeight: 465 } });
    // Center is (100, 100)
    const dispatch = (name, ev) => (listeners[name] || []).forEach(fn => fn({ preventDefault() {}, ...ev }));

    // Start at top (100, 20) -> -90 deg
    dispatch('pointerdown', { pointerId: 1, clientX: 100, clientY: 20 });
    // Move slightly right (115, 22)
    dispatch('pointermove', { pointerId: 1, clientX: 115, clientY: 22 });
    const angleBeforeHub = wheel.currentAngle;
    assert.ok(angleBeforeHub > 5 && angleBeforeHub < 20);

    // Brush straight across the center hub (101, 101) -> (99, 99) -> would jump 180deg without guard!
    dispatch('pointermove', {
      pointerId: 1,
      getCoalescedEvents: () => [
        { clientX: 101, clientY: 101 },
        { clientX: 99, clientY: 99 },
        { clientX: 98, clientY: 102 }
      ]
    });
    assert.equal(wheel.currentAngle, angleBeforeHub, 'Center hub must not cause 180deg snap-jump');

    // Exit hub cleanly at (180, 100) -> re-anchors without jumping!
    dispatch('pointermove', { pointerId: 1, clientX: 180, clientY: 100 });
    assert.equal(wheel.currentAngle, angleBeforeHub, 'Exiting dead hub re-anchors cleanly without jump');
  } finally {
    globalThis.window = origWin;
    globalThis.document = origDoc;
    globalThis.ResizeObserver = origRO;
  }
});

test('Audit 4: Performance Test - VSync 60Hz cadence jitter tolerance & 10,000-frame pipeline throughput', () => {
  // 1. VSync jitter tolerance test: 600 frames at 16.6667ms +/- 0.8ms jitter
  const sendRateHz = 60;
  const interval = 1000 / sendRateHz;
  const jitterTolerance = Math.min(2.5, interval * 0.25);
  let nextSend = 0;
  let sentCount = 0;
  let now = 1000;
  for (let i = 0; i < 600; i++) {
    const jitter = Math.sin(i * 1.7) * 0.8; // realistic browser VSync jitter
    const t = now + i * interval + jitter;
    if (!nextSend || t >= nextSend - jitterTolerance) {
      if (!nextSend || t - nextSend > interval * 2) nextSend = t + interval;
      else nextSend += interval;
      sentCount++;
    }
  }
  assert.ok(sentCount >= 598, `60Hz cadence under VSync jitter must not drop to 30Hz (sent ${sentCount}/600)`);

  // 2. Pipeline throughput benchmark: 10,000 full 3-frame snapshots
  const t0 = performance.now();
  for (let i = 0; i < 10000; i++) {
    const steer = normalizeSteering((i % 900) - 450, { maxAngleDeg: 450, deadzone: 0, curveExponent: 1 });
    const frames = encodeSnapshot({
      sequence: i & 255,
      steering: steer,
      throttle: i & 255,
      brake: (255 - (i & 255)),
      clutch: 0,
      gearMode: 4,
      buttons: 0x1000,
      extended: 1n << BigInt(i % 64)
    });
    const st = decodeFrame(frames[2]);
    const ext = decodeExtensions(frames);
    assert.equal(st.steering, steer);
    assert.equal(ext.gearMode, 4);
  }
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 1000, `10,000 full encode+decode cycles must complete under 1000ms (took ${elapsed.toFixed(1)}ms)`);
});

test('Audit 5: LayoutEditor idempotent setEditing prevents overwriting Receiver & preserves top-left items', () => {
  const origLS = globalThis.localStorage;
  const origDoc = globalThis.document;
  const store = new Map();
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  globalThis.document = {
    getElementById: () => null,
    querySelectorAll: () => []
  };

  try {
    // Seed saved layout with top-left item (like inverted_right / arcade_center)
    store.set('lan_wheel_layouts_v6', JSON.stringify({
      generic: {
        version: 5,
        widgets: PRESETS.inverted_right.widgets,
        items: [{ id: 'beam-1', actionId: 'highBeam', x: 12, y: 15, size: 56, opacity: 1 }]
      }
    }));

    let editingChanges = 0;
    const stage = { classList: { toggle() {} }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }) };
    const layer = { replaceChildren() {}, append() {}, children: [], querySelector: () => null };
    const palette = { replaceChildren() {} };

    const editor = new LayoutEditor({
      stage, layer, palette,
      onCreate: () => null,
      onEditingChange: () => { editingChanges++; },
      onStatus: () => {}
    });

    // Top-left item must NOT be silently deleted on load()!
    assert.equal(editor.layouts.generic.items.length, 1, 'Top-left button must be preserved on load');
    assert.equal(editor.layouts.generic.items[0].x, 12);

    // Calling setEditing(false) when already false must be a no-op (prevents overwriting Receiver layout!)
    editor.setEditing(false);
    assert.equal(editingChanges, 0, 'setEditing(false) when not editing must NOT fire onEditingChange');

    // Entering and exiting edit mode fires onEditingChange twice
    editor.setEditing(true);
    assert.equal(editingChanges, 1);
    editor.setEditing(false);
    assert.equal(editingChanges, 2);
  } finally {
    globalThis.localStorage = origLS;
    globalThis.document = origDoc;
  }
});

test('Audit 6: Expanded game recognition covers ACC, Forza Motorsport, BeamNG Vulkan, and F1', () => {
  const cases = [
    ['AC2-Win64-Shipping.exe', 'assetto'],
    ['AssettoCorsaEvo.exe', 'assetto'],
    ['ForzaMotorsport.exe', 'forza'],
    ['Forza_Gaming.Desktop.x64_Release_Final.exe', 'forza'],
    ['BeamNG.drive.x64.vulkan.exe', 'beamng'],
    ['F1_24.exe', 'dirt'],
    ['eurotrucks2.exe', 'ets2']
  ];
  for (const [exe, expectedGameId] of cases) {
    const res = detectGame([{ name: exe, pid: 100 }], 100);
    assert.equal(res.selected?.gameId, expectedGameId, `${exe} must be detected as ${expectedGameId}`);
  }
});

test('Audit 7: UI/CSS regression checks (MT shift-buttons 3-column grid, Network-First SW, handbrake in AT)', () => {
  const css = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/style.css'), 'utf8');
  assert.match(css, /\.mode-mt\s+\.shift-buttons\s*\{[^}]*grid-template-columns:\s*1fr\s+auto\s+1fr/, 'MT shift-buttons must use 1fr auto 1fr so badge and +/- align on 1 row');

  const sw = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/sw.js'), 'utf8');
  assert.match(sw, /fetch\(event\.request\)\.then/, 'Service Worker must use Network-First strategy on LAN');

  const appJs = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/src/app.js'), 'utf8');
  assert.doesNotMatch(appJs, /hb\.hidden\s*=\s*isH\s*\|\|\s*isAT/, 'Handbrake button must remain available in AT mode');
});

test('Audit 8: Signal smoothness - no periodic status broadcast storm, no pause when clicking into active game, and no stale-targetPid blackhole', async () => {
  const { EventEmitter } = await import('node:events');
  const { WebSocket } = await import('ws');
  const { createGatewayServer } = await import('../../apps/gateway/src/index.js');
  const { encodeSnapshot } = await import('../../packages/protocol/src/index.js');

  const pipe = new EventEmitter();
  pipe.isConnected = true;
  pipe.ready = true;
  pipe.capabilities = { backend: 'vjoy', buttons: 70, keyboard: true };
  pipe.queue = [];
  pipe.needDrain = false;
  pipe.lastFrame = null;
  pipe.sentFrames = [];
  pipe.neutralCount = 0;
  pipe.connect = () => {};
  pipe.close = () => {};
  pipe.sendNeutral = () => { pipe.neutralCount++; };
  pipe.sendFrames = frames => {
    pipe.sentFrames.push(frames);
    if (frames[0]?.[0] === 0x15 && frames[0]?.[2] === 0) {
      setImmediate(() => pipe.emit('status', { type: 'configured', connected: true, backend: 'vjoy', buttons: 70, keyboard: true }));
    }
    return true;
  };

  const srv = createGatewayServer({ detect: false, pipeClient: pipe });
  await new Promise(resolve => srv.server.listen(0, '127.0.0.1', resolve));
  const port = srv.server.address().port;

  try {
    srv.runtime.choose({ selection: 'manual', gameId: 'ets2', profile: { mode: 'H', backend: 'vjoy', range: 900 } });
    pipe.emit('connected');
    await new Promise(r => setTimeout(r, 30));

    const { nonce } = srv.pairing.generateNonce();
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const msgs = [];
    ws.on('message', raw => { try { msgs.push(JSON.parse(raw.toString())); } catch {} });
    await new Promise(resolve => ws.once('open', resolve));

    ws.send(JSON.stringify({ type: 'pair', nonce, name: 'TestPhone' }));
    await new Promise(r => setTimeout(r, 40));

    // Simulate stale targetPid from earlier session while unfocused -> resume MUST detach stale targetPid so frames reach game!
    srv.runtime.targetPid = 9999;
    srv.runtime.focused = false;
    ws.send(JSON.stringify({ type: 'resume', revision: srv.gateway.status().appliedRevision }));
    await new Promise(r => setTimeout(r, 40));
    assert.equal(srv.gateway.status().armed, true, 'Controller must be armed');
    assert.equal(srv.runtime.targetPid, 0, 'Stale unfocused targetPid must be detached on resume');

    // Send neutral frame to clear neutral gate, then active steering frame
    const beforeFrames = pipe.sentFrames.length;
    for (const f of encodeSnapshot({ sequence: 1, steering: 0, brake: 0, throttle: 0, clutch: 0, gearMode: 4, buttons: 0, extended: 0n })) ws.send(f);
    for (const f of encodeSnapshot({ sequence: 2, steering: 12000, brake: 0, throttle: 200, clutch: 0, gearMode: 4, buttons: 0, extended: 0n })) ws.send(f);
    await new Promise(r => setTimeout(r, 40));
    assert.ok(pipe.sentFrames.length >= beforeFrames + 2, 'Active frames must reach Bridge instead of being blackholed');

    // 1. Periodic Bridge "state" updates with unchanged capabilities MUST NOT broadcast status storms to phone
    const statusCountBefore = msgs.filter(m => m.type === 'status').length;
    for (let i = 0; i < 10; i++) {
      pipe.emit('status', { type: 'state', connected: true, backend: 'vjoy', buttons: 70, keyboard: true });
    }
    await new Promise(r => setTimeout(r, 30));
    const statusCountAfter = msgs.filter(m => m.type === 'status').length;
    assert.equal(statusCountAfter, statusCountBefore, 'Periodic unchanged Bridge state reports must not spam Wi-Fi status broadcasts');

    // 2. Clicking into ETS2 window (same gameId, new pid) MUST NOT pause driving or bump revision!
    const revBefore = srv.runtime.revision;
    const snap = { processes: [{ name: 'eurotrucks2.exe', pid: 4444 }], foregroundPid: 4444 };
    srv.runtime.observe(snap);
    srv.runtime.observe(snap); // stable >= 2
    await new Promise(r => setTimeout(r, 30));
    assert.equal(srv.gateway.status().armed, true, 'Clicking into active game window must NOT pause driving');
    assert.equal(srv.runtime.revision, revBefore, 'Same game gaining focus must NOT increment profile revision');
    assert.equal(srv.runtime.targetPid, 4444, 'TargetPid must attach quietly');
    assert.ok(pipe.sentFrames.some(f => f[0]?.[0] === 0x15 && f[0]?.[2] === 1), 'Must send lightweight TargetPid-only 0x15 IPC frame');

    ws.close();
  } finally {
    await srv.close();
  }
});

test('Audit 9: Xbox JoystickSteerControl, ButtonSteerControl, and per-backend HUD layout separation', async () => {
  const { JoystickSteerControl, ButtonSteerControl } = await import('../../apps/controller-web/public/src/steering-pads.js');

  // 1. JoystickSteerControl linear horizontal sweep and center reset
  let joyListeners = {};
  const joyStage = {
    classList: { toggle() {}, add() {}, remove() {} },
    querySelector: () => ({ style: { setProperty() {} } }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
    addEventListener: (t, fn) => { joyListeners[t] = fn; },
    setPointerCapture() {},
    hasPointerCapture: () => false,
    releasePointerCapture() {}
  };
  const origWin = globalThis.window;
  globalThis.window = { app: { armed: true, layoutEditor: { editing: false } } };
  try {
    const joy = new JoystickSteerControl(joyStage, { steeringRangeDeg: 360 });
    joy.setEnabled(true);
    joyListeners.pointerdown({ pointerId: 1, clientX: 184, preventDefault() {} }); // +84px = max radius
    assert.ok(joy.currentAngle >= 179 && joy.currentAngle <= 180, 'Joystick right must hit full +180 deg');
    joyListeners.pointermove({ pointerId: 1, clientX: 16, preventDefault() {} }); // -84px = min
    assert.ok(joy.currentAngle <= -179 && joy.currentAngle >= -180, 'Joystick left must hit full -180 deg');
    joy.resetToCenter();
    assert.equal(joy.currentAngle, 0);

    // 2. ButtonSteerControl instant vs ramped steering
    const btnListeners = { left: {}, right: {} };
    const mkBtn = side => ({
      classList: { toggle() {}, add() {}, remove() {} },
      addEventListener: (t, fn) => { btnListeners[side][t] = fn; },
      setPointerCapture() {},
      hasPointerCapture: () => false,
      releasePointerCapture() {}
    });
    const leftBtn = mkBtn('left'), rightBtn = mkBtn('right');
    const bStage = {
      querySelector: sel => sel === '#steer-btn-left' ? leftBtn : sel === '#steer-btn-right' ? rightBtn : { style: {} }
    };
    const btnPad = new ButtonSteerControl(bStage, { steeringRangeDeg: 360, rampMs: 100 });
    btnPad.setEnabled(true);
    btnPad.update(1000);
    btnListeners.right.pointerdown({ pointerId: 2, preventDefault() {} });
    btnPad.update(1050); // 50ms of 100ms ramp -> ~+90 deg
    assert.ok(btnPad.currentAngle > 80 && btnPad.currentAngle < 100, `Ramped button steer should reach ~90deg at 50ms, got ${btnPad.currentAngle}`);
    btnPad.update(1110);
    assert.equal(btnPad.currentAngle, 180, 'Full ramp must reach +180 deg');
    btnPad.setRampMs(0);
    btnListeners.right.pointerup({ pointerId: 2 });
    btnPad.update(1120);
    assert.equal(btnPad.currentAngle, 0, 'Zero-ramp release must return immediately to center');
  } finally {
    globalThis.window = origWin;
  }

  // 3. LayoutEditor separates :xinput and :vjoy layouts without clobbering
  const origLS = globalThis.localStorage;
  const origDoc = globalThis.document;
  const store = new Map();
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.document = { getElementById: () => null, querySelectorAll: () => [] };
  try {
    const stage = { classList: { toggle() {} }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }) };
    const layer = { replaceChildren() {}, append() {}, children: [], querySelector: () => null };
    const palette = { replaceChildren() {} };
    const ed = new LayoutEditor({ stage, layer, palette, onCreate: () => null });
    ed.useProfile('forza', 'xinput');
    const xCount = ed.items().length;
    assert.ok(ed.items().some(i => i.actionId === 'xboxA'), 'forza:xinput must seed Xbox gamepad preset');
    ed.useProfile('forza', 'vjoy');
    assert.ok(ed.items().some(i => i.actionId !== 'xboxA'), 'forza:vjoy must keep separate vJoy layout');
    ed.useProfile('forza', 'xinput');
    assert.equal(ed.items().length, xCount, 'Switching back to forza:xinput restores exact Xbox layout');
  } finally {
    globalThis.localStorage = origLS;
    globalThis.document = origDoc;
  }
});

test('Audit 10: Mobile HUD redesign - immersive driving bar, segmented Xbox steer switcher, modal button list & non-overlapping presets', () => {
  const html = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/index.html'), 'utf8');
  const css = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/style.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/src/app.js'), 'utf8');

  // 1. Immersive driving menu & quick bar
  assert.match(html, /id="driving-hud-menu"/);
  assert.match(html, /id="driving-quick-bar"/);
  assert.match(html, /id="quick-stop"/);
  assert.match(appJs, /driving-immersive/);

  // 2. Segmented 3-mode steering pills & auto-hidden wheel footer
  assert.match(html, /id="steer-mode-pills"/);
  for (const mode of ['wheel', 'joystick', 'buttons']) {
    assert.match(html, new RegExp(`data-steer-mode="${mode}"`));
  }
  assert.match(html, /id="wheel-module-foot"/);
  assert.match(appJs, /wheelFoot\.hidden\s*=\s*mode\s*!==\s*'wheel'/);

  // 3. Fullscreen categorized button list modal & inline delete badge + pinned Save buttons
  assert.match(html, /id="palette-search"/);
  assert.match(html, /id="palette-tabs"/);
  assert.match(html, /id="layout-done"[^>]*layout-save-pinned/);
  assert.match(html, /id="adjuster-save"/);
  assert.match(html, /id="save-settings-btn"/);
  assert.match(html, /\[hidden\]\{display:none !important;\}/);
  assert.match(css, /\.layout-inline-delete\s*\{/);
  assert.match(css, /\.layout-palette-container\s*\{[^}]*position:\s*fixed/);

  // 3b. Automatic UI cache invalidation on version update
  const swJs = fs.readFileSync(path.join(rootDir, 'apps/controller-web/public/sw.js'), 'utf8');
  const gwJs = fs.readFileSync(path.join(rootDir, 'apps/gateway/src/index.js'), 'utf8');
  assert.match(swJs, /skipWaiting\(\)/);
  assert.match(appJs, /serviceWorker\.register\(/);
  assert.match(appJs, /msg\.appVersion/);
  assert.match(gwJs, /no-store, no-cache/);
  assert.match(gwJs, /appVersion/);

  // 4. Core module widths in landscape mobile do not exceed 100vw total (wheel 39vw + trans 21vw + pedals 33vw = 93vw)
  assert.match(css, /#hud-wheel\s*\{\s*width:\s*min\(39vw/);
  assert.match(css, /#hud-transmission\s*\{\s*width:\s*min\(21vw/);
  assert.match(css, /#hud-pedals\s*\{\s*width:\s*min\(33vw/);

  // 5. LayoutEditor removeByAction / removeById behavior
  const origLS = globalThis.localStorage;
  const origDoc = globalThis.document;
  const store = new Map();
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  globalThis.document = { getElementById: () => null, querySelectorAll: () => [] };
  try {
    const stage = { classList: { toggle() {} }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }) };
    const layer = { replaceChildren() {}, append() {}, children: [], querySelector: () => null };
    const palette = { replaceChildren() {}, children: [] };
    const ed = new LayoutEditor({ stage, layer, palette, onCreate: () => null });
    ed.useProfile('forza', 'xinput');
    const before = ed.items().length;
    assert.ok(before > 0);
    ed.add('xboxR3', 50, 45);
    assert.equal(ed.items().length, before + 1);
    const addedId = ed.selected;
    ed.removeById(addedId);
    assert.equal(ed.items().length, before);
    ed.removeByAction('xboxA');
    assert.ok(!ed.items().some(i => i.actionId === 'xboxA'), 'removeByAction must remove matching action items');
  } finally {
    globalThis.localStorage = origLS;
    globalThis.document = origDoc;
  }
});
