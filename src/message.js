/**
 * OasisMessage — messaging UI popup widget
 * Usage: const w = new OasisMessage({ recipientId: '...', recipientName: 'Alice' }); w.open();
 */
class OasisMessage {
  constructor({ container, recipientId = '', recipientName = 'Avatar', apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) {
    this._recipientId = recipientId; this._recipientName = recipientName; this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:480px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-input{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;transition:border-color .2s;width:100%;box-sizing:border-box}.oasis-input:focus{border-color:rgba(0,200,255,.5)}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s}.oasis-btn:hover{opacity:.85}.oasis-btn:disabled{opacity:.5;cursor:not-allowed}.oasis-chat-area{background:rgba(0,0,0,.2);border:1px solid rgba(0,200,255,.1);border-radius:10px;height:240px;overflow-y:auto;padding:12px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px}.oasis-chat-bubble{border-radius:10px;padding:8px 12px;font-size:13px;color:#fff;max-width:75%;background:rgba(0,200,255,.1)}.oasis-chat-bubble.mine{background:rgba(0,128,255,.2);align-self:flex-end;margin-left:auto}.oasis-chat-meta{font-size:10px;color:#7a9bbf;margin-top:3px}.oasis-chat-input-row{display:flex;gap:8px}.oasis-chat-input-row .oasis-input{flex:1}.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:12px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Message: ${oasisEscapeHtml(this._recipientName)}</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._attachEvents();
  }
  _buildBody() {
    return `<div id="oasis-msg-err"></div>
    <div class="oasis-chat-area" id="oasis-chat-area">
      <div style="color:#7a9bbf;font-size:12px;text-align:center;padding:8px">Start of your conversation with ${oasisEscapeHtml(this._recipientName)}</div>
    </div>
    <div class="oasis-chat-input-row">
      <input class="oasis-input" id="oasis-msg-input" type="text" placeholder="Type a message…" />
      <button class="oasis-btn" id="oasis-msg-send" style="width:auto;padding:10px 16px">Send</button>
    </div>`;
  }
  _attachEvents() {
    const send = () => {
      const input = this._overlay.querySelector('#oasis-msg-input');
      const area = this._overlay.querySelector('#oasis-chat-area');
      const text = input.value.trim();
      if (!text) return;
      const bubble = document.createElement('div');
      bubble.innerHTML = `<div class="oasis-chat-bubble mine">${oasisEscapeHtml(text)}<div class="oasis-chat-meta">${oasisEscapeHtml(new Date().toLocaleTimeString())}</div></div>`;
      area.appendChild(bubble);
      area.scrollTop = area.scrollHeight;
      input.value = '';
      fetch(`${this._apiUrl}/api/message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ recipientId: this._recipientId, message: text }) }).catch(() => {});
    };
    this._overlay.querySelector('#oasis-msg-send').addEventListener('click', send);
    this._overlay.querySelector('#oasis-msg-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; this._overlay = { querySelector: (s) => c.querySelector(s) }; this._attachEvents(); }
  destroy() { this.close(); }
}
window.OasisMessage = OasisMessage;
