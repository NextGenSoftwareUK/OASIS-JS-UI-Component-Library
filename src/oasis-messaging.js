import { messagingFromClient, createMessagingView } from '@oasisomniverse/web4-api/messaging';

/**
 * <oasis-messaging theme="oasis" conversation-id="direct:<avatarId>"></oasis-messaging>
 * Provide the signed-in OASISClient:  el.client = oasis;   (or share an engine: el.controller = controller)
 * Resolve display names with:         el.resolveName = (avatarId) => names[avatarId] ?? avatarId.slice(0, 8);
 * Encrypt content:                  <oasis-messaging encryption="required">  (off | whenAvailable | required)
 * Hide the safety-number Verify screen: <oasis-messaging safety-numbers="off">
 * Theme with CSS variables: --oasis-chat-bg, -fg, -accent, -muted, -bubble-own, -bubble-other, -border.
 */
export class OasisMessagingElement extends HTMLElement {
  static get observedAttributes() { return ['theme', 'avatar-id', 'conversation-id', 'encryption', 'safety-numbers']; }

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
      this._owned = messagingFromClient(this.client, avatarId, { encryption: this.getAttribute('encryption') || undefined });
      this._owned.start();
      controller = this._owned;
    }
    this._view = createMessagingView(this, controller, {
      theme: this.getAttribute('theme') || 'oasis',
      resolveName: this.resolveName,
      initialConversationId: this.getAttribute('conversation-id') || undefined,
      showSafetyNumbers: this.getAttribute('safety-numbers') !== 'off'
    });
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('oasis-messaging')) {
  customElements.define('oasis-messaging', OasisMessagingElement);
}
