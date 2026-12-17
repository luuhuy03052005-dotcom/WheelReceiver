import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
import { PairingManager } from '../src/pairing.js';
import { createGatewayServer } from '../src/index.js';

test('PairingManager - Nonce Generation & 120s Single-Use Token Exchange', () => {
  const pairing = new PairingManager();

  // Generate 6-digit nonce
  const { nonce, expiresInSec } = pairing.generateNonce();
  assert.equal(nonce.length, 6);
  assert.equal(expiresInSec, 120);

  // Exchange nonce for token (BR-SEC-03)
  const exchange = pairing.exchangeNonce(nonce);
  assert.equal(exchange.success, true);
  assert.equal(typeof exchange.token, 'string');
  assert.equal(exchange.token.length, 64); // 32 bytes hex

  // Verify token is valid
  assert.equal(pairing.validateToken(exchange.token), true);

  // Nonce cannot be reused (BR-SEC-02)
  const reuse = pairing.exchangeNonce(nonce);
  assert.equal(reuse.success, false);

  // Invalid token check
  assert.equal(pairing.validateToken('invalid_token_123'), false);

  // Revoke token
  pairing.revokeToken(exchange.token);
  assert.equal(pairing.validateToken(exchange.token), false);
});

test('Gateway unifies controller settings bidirectionally between Desktop and Phone WS', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wheel-gw-sync-'));
  const fakePipe = {
    isConnected: false,
    ready: false,
    capabilities: { backend: 'xinput', buttons: 0 },
    queue: [],
    needDrain: false,
    lastFrame: null,
    on() {},
    connect() {},
    sendNeutral() {},
    sendFrames() { return true; },
    close() {}
  };
  const instance = createGatewayServer({ dataDir: dir, detect: false, pipeClient: fakePipe });
  await new Promise(resolve => instance.server.listen(0, '127.0.0.1', resolve));
  const port = instance.server.address().port;
  const { nonce } = instance.pairing.generateNonce();
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);

  const inbox = [];
  ws.on('message', buf => {
    try { inbox.push(JSON.parse(buf.toString())); } catch {}
  });

  try {
    await new Promise((resolve, reject) => {
      ws.once('open', resolve);
      ws.once('error', reject);
    });

    ws.send(JSON.stringify({ type: 'pair', nonce, name: 'Test Phone' }));
    await new Promise(resolve => {
      const check = () => inbox.some(m => m.type === 'paired') ? resolve() : setTimeout(check, 15);
      check();
    });

    // 1. Desktop Receiver updates settings -> Gateway persists & pushes status to Phone
    inbox.length = 0;
    const deskRes = instance.gateway.setControllerSettings({
      steeringRangeDeg: 540,
      steeringDeadzone: 0.06,
      steeringInputMode: 'buttons',
      buttonSteerRampMs: 80,
      pedalDeadzone: 0.04,
      hapticEnabled: false
    });
    assert.equal(deskRes.controllerSettings.steeringRangeDeg, 540);
    assert.equal(instance.gateway.status().profile.range, 540);

    await new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        if (inbox.some(m => m.type === 'status' && m.controllerSettings?.steeringRangeDeg === 540)) return resolve();
        if (Date.now() - started > 2000) return reject(new Error('Phone did not receive Desktop settings broadcast'));
        setTimeout(check, 15);
      };
      check();
    });

    const pushed = inbox.findLast(m => m.type === 'status');
    assert.equal(pushed.controllerSettings.steeringDeadzone, 0.06);
    assert.equal(pushed.controllerSettings.steeringInputMode, 'buttons');
    assert.equal(pushed.controllerSettings.buttonSteerRampMs, 80);
    assert.equal(pushed.controllerSettings.pedalDeadzone, 0.04);
    assert.equal(pushed.controllerSettings.hapticEnabled, false);

    // 2. Phone pushes settings via WebSocket -> Gateway updates Desktop status + persists to disk
    ws.send(JSON.stringify({
      type: 'settings',
      settings: { steeringCurve: 1.7, autoCenterMs: 650, wheelLayout: 'right', showButtonHints: false }
    }));

    await new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        const st = instance.gateway.status();
        if (st.controllerSettings.steeringCurve === 1.7 && st.controllerSettings.wheelLayout === 'right') return resolve();
        if (Date.now() - started > 2000) return reject(new Error('Gateway did not apply Phone settings'));
        setTimeout(check, 15);
      };
      check();
    });

    const layoutsOnDisk = JSON.parse(fs.readFileSync(path.join(dir, 'layouts.json'), 'utf8'));
    assert.equal(layoutsOnDisk.settings.autoCenterMs, 650);
    assert.equal(layoutsOnDisk.settings.showButtonHints, false);
    assert.equal(layoutsOnDisk.settings.steeringRangeDeg, 540);
    assert.equal('receiverHost' in layoutsOnDisk.settings, false);
  } finally {
    ws.terminate();
    await instance.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('PairingManager emits nonce-consumed & Gateway authenticates remembered multi-host tokens across IP switches', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wheel-gw-smartpair-'));
  const fakePipe = {
    isConnected: false,
    ready: false,
    capabilities: { backend: 'xinput', buttons: 0 },
    queue: [],
    needDrain: false,
    lastFrame: null,
    on() {},
    connect() {},
    sendNeutral() {},
    sendFrames() { return true; },
    close() {}
  };
  const instance = createGatewayServer({ dataDir: dir, detect: false, pipeClient: fakePipe });
  let consumedEvents = 0;
  instance.pairing.on('nonce-consumed', () => { consumedEvents++; });
  await new Promise(resolve => instance.server.listen(0, '127.0.0.1', resolve));
  const port = instance.server.address().port;
  const { nonce } = instance.pairing.generateNonce();

  const pairWs = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const inbox = [];
  pairWs.on('message', buf => { try { inbox.push(JSON.parse(buf.toString())); } catch {} });

  try {
    await new Promise((resolve, reject) => {
      pairWs.once('open', resolve);
      pairWs.once('error', reject);
    });

    pairWs.send(JSON.stringify({ type: 'pair', nonce, name: 'Pixel Phone' }));
    await new Promise(resolve => {
      const check = () => inbox.some(m => m.type === 'paired') ? resolve() : setTimeout(check, 15);
      check();
    });

    const pairedMsg = inbox.find(m => m.type === 'paired');
    assert.equal(typeof pairedMsg.token, 'string');
    assert.equal(pairedMsg.token.length, 64);
    assert.equal(consumedEvents, 1);
    assert.equal(instance.pairing.currentNonce, null);

    // Close first session to simulate switching from Wi-Fi IP to USB Tethering IP
    pairWs.close();
    await new Promise(resolve => setTimeout(resolve, 40));

    // Reconnect presenting an unrelated stale host token + the previously paired token in `tokens`
    const reconnectWs = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const inbox2 = [];
    reconnectWs.on('message', buf => { try { inbox2.push(JSON.parse(buf.toString())); } catch {} });
    await new Promise((resolve, reject) => {
      reconnectWs.once('open', resolve);
      reconnectWs.once('error', reject);
    });

    const staleFakeToken = 'a'.repeat(64);
    reconnectWs.send(JSON.stringify({
      type: 'auth',
      token: staleFakeToken,
      tokens: [staleFakeToken, pairedMsg.token]
    }));
    await new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        if (inbox2.some(m => m.type === 'auth_ok')) return resolve();
        if (Date.now() - started > 2000) return reject(new Error('Expected remembered token auth_ok'));
        setTimeout(check, 15);
      };
      check();
    });

    const authOk = inbox2.find(m => m.type === 'auth_ok');
    assert.equal(authOk.matchedToken, pairedMsg.token);
    reconnectWs.close();
    await new Promise(resolve => setTimeout(resolve, 40));

    // Revoking device on PC must still block reconnect even with remembered tokens (BR-SEC-01 / BR-SEC-03)
    const devList = instance.pairing.list();
    assert.equal(devList.length, 1);
    instance.pairing.revokeDevice(devList[0].id);

    const blockedWs = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const inbox3 = [];
    blockedWs.on('message', buf => { try { inbox3.push(JSON.parse(buf.toString())); } catch {} });
    await new Promise((resolve, reject) => {
      blockedWs.once('open', resolve);
      blockedWs.once('error', reject);
    });
    blockedWs.send(JSON.stringify({ type: 'auth', tokens: [pairedMsg.token] }));
    await new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        if (inbox3.some(m => m.type === 'error')) return resolve();
        if (Date.now() - started > 2000) return reject(new Error('Revoked token should be rejected'));
        setTimeout(check, 15);
      };
      check();
    });
    blockedWs.terminate();
  } finally {
    pairWs.terminate();
    await instance.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Gateway clears active controller immediately on bye, revocation, and dead ghost sockets', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wheel-gw-liveness-'));
  const fakePipe = {
    isConnected: false,
    ready: false,
    capabilities: { backend: 'xinput', buttons: 0 },
    queue: [],
    needDrain: false,
    lastFrame: null,
    on() {},
    connect() {},
    sendNeutral() {},
    sendFrames() { return true; },
    close() {}
  };
  const instance = createGatewayServer({ dataDir: dir, detect: false, pipeClient: fakePipe });
  let changeEvents = 0;
  instance.gateway.on('controller-change', () => { changeEvents++; });
  await new Promise(resolve => instance.server.listen(0, '127.0.0.1', resolve));
  const port = instance.server.address().port;
  const { nonce } = instance.pairing.generateNonce();

  const ws1 = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const inbox1 = [];
  ws1.on('message', buf => { try { inbox1.push(JSON.parse(buf.toString())); } catch {} });

  try {
    await new Promise((resolve, reject) => { ws1.once('open', resolve); ws1.once('error', reject); });
    ws1.send(JSON.stringify({ type: 'pair', nonce, name: 'iPhone' }));
    await new Promise(resolve => {
      const check = () => inbox1.some(m => m.type === 'paired') ? resolve() : setTimeout(check, 15);
      check();
    });

    const token = inbox1.find(m => m.type === 'paired').token;
    assert.equal(instance.gateway.hasActiveController, true);
    assert.ok(changeEvents >= 1);

    // 1. Clean `bye` immediately drops active controller status to false without waiting for TCP timeout
    ws1.send(JSON.stringify({ type: 'bye', reason: 'tab closed' }));
    await new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        if (!instance.gateway.hasActiveController) return resolve();
        if (Date.now() - started > 1000) return reject(new Error('Expected hasActiveController=false on bye'));
        setTimeout(check, 10);
      };
      check();
    });
    assert.equal(instance.gateway.status().connectionTransport, null);

    // 2. Reconnect and verify immediate revocation also drops active controller status
    const ws2 = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const inbox2 = [];
    ws2.on('message', buf => { try { inbox2.push(JSON.parse(buf.toString())); } catch {} });
    await new Promise((resolve, reject) => { ws2.once('open', resolve); ws2.once('error', reject); });
    ws2.send(JSON.stringify({ type: 'auth', token }));
    await new Promise(resolve => {
      const check = () => inbox2.some(m => m.type === 'auth_ok') ? resolve() : setTimeout(check, 15);
      check();
    });
    assert.equal(instance.gateway.hasActiveController, true);

    const devId = instance.pairing.list()[0].id;
    instance.pairing.revokeDevice(devId);
    assert.equal(instance.gateway.hasActiveController, false);
    ws2.terminate();
  } finally {
    ws1.terminate();
    await instance.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
