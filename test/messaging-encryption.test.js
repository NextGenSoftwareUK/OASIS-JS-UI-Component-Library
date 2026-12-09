// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@oasisomniverse/web4-api/messaging', () => ({
  messagingFromClient: vi.fn(() => ({
    start: vi.fn(),
    dispose: vi.fn(),
    subscribe: vi.fn(() => () => {}),
    getState: () => ({ conversations: [] })
  })),
  createMessagingView: vi.fn(() => ({ destroy: vi.fn() }))
}));

import { messagingFromClient } from '@oasisomniverse/web4-api/messaging';
import '../src/messaging-widgets.js';

const client = {
  http: { baseUrl: 'https://api.example.test' },
  tokenStore: { getToken: () => 'jwt' },
  auth: { getSession: () => ({ avatarId: 'avatar-1' }) }
};

function mount(tag, attributes = {}) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  el.client = client;
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  document.body.textContent = '';
  vi.mocked(messagingFromClient).mockClear();
});

describe('messaging widgets: end-to-end encryption', () => {
  for (const tag of ['oasis-messaging', 'oasis-chat-widget']) {
    it(`<${tag}> creates its controller with encryption 'required' by default`, () => {
      mount(tag);
      expect(messagingFromClient).toHaveBeenCalledTimes(1);
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'required' });
    });

    it(`<${tag}> passes an explicit opt-out through`, () => {
      mount(tag, { encryption: 'off' });
      expect(messagingFromClient).toHaveBeenCalledWith(client, 'avatar-1', { encryption: 'off' });
      document.body.textContent = '';
      mount(tag, { encryption: 'whenAvailable' });
      expect(messagingFromClient).toHaveBeenLastCalledWith(client, 'avatar-1', { encryption: 'whenAvailable' });
    });
  }

  it('<oasis-messaging> re-creates its controller when the encryption attribute changes', () => {
    const el = mount('oasis-messaging');
    el.setAttribute('encryption', 'off');
    expect(messagingFromClient).toHaveBeenLastCalledWith(client, 'avatar-1', { encryption: 'off' });
  });
});
