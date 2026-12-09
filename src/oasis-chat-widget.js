import { messagingFromClient } from '@oasisomniverse/web4-api/messaging';
import './oasis-messaging.js';
import { messagingEncryption } from './messaging-encryption.js';

/**
 * <oasis-chat-widget position="bottom-right" theme="oasis"></oasis-chat-widget>
 * Set `el.client = oasis` (signed-in OASISClient) and optionally `el.resolveName`.
 * End-to-end encryption is 'required' by default; opt out with encryption="whenAvailable" or encryption="off"
 * (local tests only).
 */
export class OasisChatWidgetElement extends HTMLElement {
  connectedCallback() {
    const avatarId = this.getAttribute('avatar-id') || this.client?.auth?.getSession?.()?.avatarId;
    if (!this.client || !avatarId) return;
    this._controller = messagingFromClient(this.client, avatarId, { encryption: messagingEncryption(this.getAttribute('encryption')) });
    this._controller.start();

    const left = this.getAttribute('position') === 'bottom-left';
    const box = document.createElement('div');
    box.style.cssText = `position:fixed;bottom:16px;z-index:1000;${left ? 'left' : 'right'}:16px`;
    this._panel = document.createElement('div');
    this._panel.style.cssText = 'width:min(380px,calc(100vw - 32px));height:min(520px,70vh);margin-bottom:8px';
    this._panel.hidden = !this.hasAttribute('open');
    const messaging = document.createElement('oasis-messaging');
    messaging.controller = this._controller;
    messaging.resolveName = this.resolveName;
    messaging.setAttribute('theme', this.getAttribute('theme') || 'oasis');
    this._panel.appendChild(messaging);

    this._button = document.createElement('button');
    this._button.type = 'button';
    this._button.textContent = '💬';
    this._button.style.cssText = 'width:52px;height:52px;border-radius:26px;border:0;background:#00c8ff;color:#04121f;font-size:22px;cursor:pointer;position:relative';
    this._badge = document.createElement('span');
    this._badge.style.cssText = 'position:absolute;top:-4px;right:-4px;background:#ff4d6d;color:#fff;border-radius:10px;font-size:12px;padding:0 6px';
    this._button.appendChild(this._badge);
    this._button.addEventListener('click', () => { this._panel.hidden = !this._panel.hidden; this._refresh(); });
    box.append(this._panel, this._button);
    this.appendChild(box);

    this._unsubscribe = this._controller.subscribe((s) => {
      this._unread = s.conversations.reduce((n, c) => n + c.unreadCount, 0);
      this._refresh();
    });
  }

  _refresh() {
    const unread = this._unread || 0;
    this._badge.textContent = String(unread);
    this._badge.hidden = unread === 0 || !this._panel.hidden;
    this._button.setAttribute('aria-label', this._panel.hidden ? `Open chat${unread ? `, ${unread} unread` : ''}` : 'Close chat');
  }

  disconnectedCallback() {
    this._unsubscribe?.();
    this._controller?.dispose();
    this.textContent = '';
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('oasis-chat-widget')) {
  customElements.define('oasis-chat-widget', OasisChatWidgetElement);
}
