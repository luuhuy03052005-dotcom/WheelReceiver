import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSteering,
  normalizePedal,
  AutoCenterSpring,
  TransmissionController,
  TouchPointStabilizer,
  ScalarTouchStabilizer
} from '../src/index.js';
import { BUTTONS } from '@lan-racing-wheel/protocol';

test('Steering Normalization - Deadzone, Limits & NaN Safety', () => {
  // NaN / Infinity returns 0 (BR-INP-06)
  assert.equal(normalizeSteering(NaN), 0);
  assert.equal(normalizeSteering(Infinity), 0);
  assert.equal(normalizeSteering(-Infinity), 0);

  // Center deadzone (default 3% = 5.4 deg out of 180 deg)
  assert.equal(normalizeSteering(0), 0);
  assert.equal(normalizeSteering(4, { maxAngleDeg: 180, deadzone: 0.03 }), 0);
  assert.equal(normalizeSteering(-4, { maxAngleDeg: 180, deadzone: 0.03 }), 0);

  // Full Locks
  assert.equal(normalizeSteering(180, { maxAngleDeg: 180, deadzone: 0.03 }), 32767);
  assert.equal(normalizeSteering(200, { maxAngleDeg: 180, deadzone: 0.03 }), 32767); // Clamped
  assert.equal(normalizeSteering(-180, { maxAngleDeg: 180, deadzone: 0.03 }), -32768);
  assert.equal(normalizeSteering(-200, { maxAngleDeg: 180, deadzone: 0.03 }), -32768); // Clamped

  // Outside deadzone (upperSaturation = 0.7 -> turning 70% reaches full 100% steer)
  assert.equal(normalizeSteering(126, { maxAngleDeg: 180, deadzone: 0, upperSaturation: 0.7 }), 32767);
  assert.equal(normalizeSteering(-126, { maxAngleDeg: 180, deadzone: 0, upperSaturation: 0.7 }), -32768);

  // Invert steering flips sign symmetrically
  assert.equal(normalizeSteering(180, { maxAngleDeg: 180, deadzone: 0, invert: true }), -32768);
  assert.equal(normalizeSteering(-180, { maxAngleDeg: 180, deadzone: 0, invert: true }), 32767);
});

test('Pedal Normalization - Deadzone, Saturation & NaN Safety', () => {
  // NaN / Infinity returns 0 (BR-INP-06)
  assert.equal(normalizePedal(NaN), 0);
  assert.equal(normalizePedal(undefined), 0);

  // Lower deadzone (default 2%)
  assert.equal(normalizePedal(0), 0);
  assert.equal(normalizePedal(0.01), 0);

  // Upper saturation (default 98%)
  assert.equal(normalizePedal(0.99), 255);
  assert.equal(normalizePedal(1.0), 255);
  assert.equal(normalizePedal(1.2), 255); // Clamped

  // Midpoint
  const mid = normalizePedal(0.5, { lowerDeadzone: 0, upperSaturation: 1, curveExponent: 1.0 });
  assert.equal(mid, 128);
});

test('TransmissionController - Mode Switch, Clutch & Shift Pulse Latching', () => {
  const tx = new TransmissionController({ mode: 'MT', clutchThreshold: 0.5 });
  const t0 = 1000;

  // Clutch threshold (BR-CLT-01, BR-CLT-02)
  tx.setClutchTravel(0.4);
  assert.equal(tx.getButtonMask(t0) & BUTTONS.CLUTCH, 0);

  tx.setClutchTravel(0.6);
  assert.equal(tx.getButtonMask(t0) & BUTTONS.CLUTCH, BUTTONS.CLUTCH);

  // Short tap (10ms) pulse hold for at least 50ms (BR-GEAR-02)
  tx.pressShiftUp(t0);
  tx.releaseShiftUp(); // Released immediately after tap

  // Still active at t0 + 20ms
  assert.equal(tx.getButtonMask(t0 + 20) & BUTTONS.SHIFT_UP, BUTTONS.SHIFT_UP);

  // Expired at t0 + 60ms
  assert.equal(tx.getButtonMask(t0 + 60) & BUTTONS.SHIFT_UP, 0);

  // Mode switch to AT releases clutch and shift bits instantly (BR-MODE-03)
  tx.setClutchTravel(0.9);
  tx.pressShiftDown(t0);
  assert.equal(tx.getButtonMask(t0) & (BUTTONS.CLUTCH | BUTTONS.SHIFT_DOWN), BUTTONS.CLUTCH | BUTTONS.SHIFT_DOWN);

  tx.setMode('AT');
  assert.equal(tx.getButtonMask(t0) & (BUTTONS.CLUTCH | BUTTONS.SHIFT_DOWN), 0);
});

test('TouchPointStabilizer & ScalarTouchStabilizer suppress USB electrical jitter while staying 1:1 on fast turns', () => {
  const wheelFilter = new TouchPointStabilizer({ deadbandPx: 1.6, fastPx: 6.5 });
  const init = wheelFilter.update(200, 150);
  assert.deepEqual(init, { x: 200, y: 150, moved: true });

  // Simulate 60 samples of capacitive USB charging buzz (+/- 1.3px oscillation) while holding finger still
  for (let i = 0; i < 60; i++) {
    const jitterX = 200 + (i % 2 === 0 ? 1.1 : -1.1);
    const jitterY = 150 + (i % 3 === 0 ? 0.9 : -0.9);
    const out = wheelFilter.update(jitterX, jitterY);
    assert.equal(out.moved, false);
    assert.equal(out.x, 200);
    assert.equal(out.y, 150);
  }

  // Fast intentional steering move (>= 6.5px) tracks 1:1 immediately
  const fast = wheelFilter.update(218, 154);
  assert.equal(fast.moved, true);
  assert.equal(fast.x, 218);
  assert.equal(fast.y, 154);

  // 1D pedal stabilizer suppresses idle jitter yet snaps cleanly to 0%/100% bounds
  const pedalFilter = new ScalarTouchStabilizer({ deadbandPx: 1.5, fastPx: 6.0 });
  assert.equal(pedalFilter.update(400), 400);
  for (let i = 0; i < 20; i++) {
    assert.equal(pedalFilter.update(400 + (i % 2 === 0 ? 1.2 : -1.2)), 400);
  }
  assert.equal(pedalFilter.update(415), 415);
  assert.equal(pedalFilter.update(500, { edgeSnapHigh: 495 }), 500);
});
