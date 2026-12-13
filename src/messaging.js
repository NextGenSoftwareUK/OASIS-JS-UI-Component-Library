class OasisMessaging {
  constructor({ apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) { this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null; this._injectStyles(); }
  _injectStyles() { if (document.getElementById('oasis-popup-styles')) return; const s = document.createElement('style'); s.id = 'oasis-popup-styles'; s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:600px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-msg-thread{display:flex;flex-direction:column;gap:12px;margin-bottom:16px;max-height:300px;overflow-y:auto}.oasis-msg-bubble{padding:10px 14px;border-radius:12px;font-size:13px;max-width:80%}.oasis-msg-bubble.sent{background:rgba(0,102,204,.3);border:1px solid rgba(0,102,204,.4);color:#e0f0ff;align-self:flex-end}.oasis-msg-bubble.recv{background:rgba(0,200,255,.08);border:1px solid rgba(0,200,255,.2);color:#fff;align-self:flex-start}.oasis-msg-meta{font-size:10px;color:#7a9bbf;margin-bottom:4px}.oasis-send-row{display:flex;gap:8px}.oasis-input{flex:1;background:rgba(0,0,0,.3);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:13px;outline:none}.oasis-input:focus{border-color:#00c8ff}.oasis-btn-primary{background:linear-gradient(135deg,#0066cc,#00c8ff);color:#fff;border:none;border-radius:8px;padding:10px 18px;font-size:13px;font-weight:600;cursor:pointer}.oasis-btn-primary:hover{opacity:.85}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}`; document.head.appendChild(s); }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Messaging</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body"><div class="oasis-msg-thread" id="oasis-msg-thread"><div class="oasis-cs"><div class="oasis-cs-icon">💬</div><p>No messages yet.</p></div></div><div class="oasis-send-row"><input class="oasis-input" id="oasis-msg-input" placeholder="Type a message…"><button class="oasis-btn-primary" id="oasis-msg-send">Send</button></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    this._overlay.querySelector('#oasis-msg-send').addEventListener('click', () => this._send());
    this._overlay.querySelector('#oasis-msg-input').addEventListener('keydown', e => { if (e.key === 'Enter') this._send(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
  }
  _send() {
    const input = this._overlay.querySelector('#oasis-msg-input');
    const text = input.value.trim(); if (!text) return;
    const thread = this._overlay.querySelector('#oasis-msg-thread');
    if (thread.querySelector('.oasis-cs')) thread.innerHTML = '';
    thread.insertAdjacentHTML('beforeend', `<div class="oasis-msg-bubble sent"><div class="oasis-msg-meta">You · just now</div>${oasisEscapeHtml(text)}</div>`);
    input.value = ''; thread.scrollTop = thread.scrollHeight;
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  destroy() { this.close(); }
}
window.OasisMessaging = OasisMessaging;
