import { messagingFromClient, createMessagingView } from '@oasisomniverse/web4-api/messaging';
import { messagingEncryption } from './messaging-encryption.js';

/**
 * <oasis-messaging theme="oasis" conversation-id="direct:<avatarId>"></oasis-messaging>
 * Provide the signed-in OASISClient:  el.client = oasis;   (or share an engine: el.controller = controller)
 * Resolve display names with:         el.resolveName = (avatarId) => names[avatarId] ?? avatarId.slice(0, 8);
 * Theme with CSS variables: --oasis-chat-bg, -fg, -accent, -muted, -bubble-own, -bubble-other, -border.
 * End-to-end encryption is 'required' by default; opt out with encryption="whenAvailable" or encryption="off"
 * (local tests only). Ignored when a shared `controller` is passed: that engine keeps its own mode.
 */
export class OasisMessagingElement extends HTMLElement {
  static get observedAttributes() { return ['theme', 'avatar-id', 'conversation-id', 'encryption']; }

  connectedCallback() {
    if (!this.style.display) this.style.display = 'block';
    if (!this.style.height) this.style.height = '100%';
    if (!this.style.minHeight) this.style.minHeight = '360px';
    this._mount();
  }

  disconnectedCallback() {
    this._view?.destroy();
    this._owned?.dispose();
    this._view = this._owned = null;
  }

  attributeChangedCallback() { if (this.isConnected) this._mount(); }

  _mount() {
    this._view?.destroy();
    let controller = this.controller;
    if (!controller) {
      this._owned?.dispose();
      this._owned = null;
      const avatarId = this.getAttribute('avatar-id') || this.client?.auth?.getSession?.()?.avatarId;
      if (!this.client || !avatarId) return;
      this._owned = messagingFromClient(this.client, avatarId, { encryption: messagingEncryption(this.getAttribute('encryption')) });
      this._owned.start();
      controller = this._owned;
    }
    this._view = createMessagingView(this, controller, {
      theme: this.getAttribute('theme') || 'oasis',
      resolveName: this.resolveName,
      initialConversationId: this.getAttribute('conversation-id') || undefined
    });
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('oasis-messaging')) {
  customElements.define('oasis-messaging', OasisMessagingElement);
}
