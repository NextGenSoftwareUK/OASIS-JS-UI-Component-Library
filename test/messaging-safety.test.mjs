import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

// A real DOM and WebCrypto for the custom element; the SDK is the real @oasisomniverse/web4-api messaging engine.
const dom = new JSDOM('<!doctype html><body></body>');
Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, customElements: dom.window.customElements });
if (!globalThis.crypto) globalThis.crypto = webcrypto;
const { MessagingController, MemoryStorage, generateDeviceIdentity } = await import('@oasisomniverse/web4-api/messaging');
await import('../src/oasis-messaging.js');

function fakeApi(keys) {
  return {
    keys,
    async publishDeviceKey(deviceId, publicKey) { keys.me = [{ deviceId, publicKey }]; },
    async deviceKeys(avatarId) { return keys[avatarId] ?? []; },
    async sync() { return { messages: [], nextCursor: null, hasMore: false }; },
    async conversations() { return []; },
    async send(m) { return { ...m, receivedAt: new Date().toISOString() }; },
    async markDelivered() {}, async markRead() {}
  };
}

async function waitFor(done) {
  const deadline = Date.now() + 5000;
  while (!done()) {
    assert.ok(Date.now() < deadline, 'timed out');
    await new Promise(r => setTimeout(r, 5));
  }
}

test('<oasis-messaging> shows the safety-number screen for an encrypted direct chat', async () => {
  const bob = await generateDeviceIdentity('11111111-1111-4111-8111-111111111111');
  const controller = new MessagingController({
    api: fakeApi({ bob: [{ deviceId: bob.deviceId, publicKey: bob.publicKey }] }), avatarId: 'alice',
    realtime: false, encryption: 'required', storage: new MemoryStorage()
  });
  const el = document.createElement('oasis-messaging');
  el.controller = controller;
  el.setAttribute('conversation-id', 'direct:bob');
  document.body.appendChild(el);

  const verify = el.querySelector('.oasis-chat__verify');
  assert.equal(verify.hidden, false);
  verify.click();
  await waitFor(() => el.querySelector('.oasis-chat__safety-device'));
  const expected = (await controller.getSafetyNumbers('bob')).devices[0].safetyNumber;
  assert.equal(el.querySelector('.oasis-chat__digits').textContent.replace(/\s+/g, ''), expected.replace(/\s+/g, ''));
  el.remove();
});

test('safety-numbers="off" hides the Verify control', async () => {
  const controller = new MessagingController({ api: fakeApi({}), avatarId: 'alice', realtime: false, encryption: 'required' });
  const el = document.createElement('oasis-messaging');
  el.controller = controller;
  el.setAttribute('safety-numbers', 'off');
  el.setAttribute('conversation-id', 'direct:bob');
  document.body.appendChild(el);
  assert.equal(el.querySelector('.oasis-chat__verify').hidden, true);
  el.remove();
});
