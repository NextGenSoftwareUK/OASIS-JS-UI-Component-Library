class OasisMenuMessage {
  constructor({ message = '', type = 'info', onClose = null } = {}) { this._message = message; this._type = type; this._onClose = onClose; this._overlay = null; this._injectStyles(); }
  _injectStyles() { if (document.getElementById('oasis-popup-styles')) return; const s = document.createElement('style'); s.id = 'oasis-popup-styles'; s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:480px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-menu-msg{padding:16px;border-radius:10px;font-size:14px;line-height:1.6}.oasis-menu-msg.info{background:rgba(0,200,255,.1);border:1px solid rgba(0,200,255,.3);color:#e0f7ff}.oasis-menu-msg.warn{background:rgba(255,200,0,.1);border:1px solid rgba(255,200,0,.3);color:#fff9e0}.oasis-menu-msg.error{background:rgba(255,80,80,.1);border:1px solid rgba(255,80,80,.3);color:#ffe0e0}.oasis-menu-msg.success{background:rgba(0,200,100,.1);border:1px solid rgba(0,200,100,.3);color:#e0ffe8}`; document.head.appendChild(s); }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    const icons = { info: 'ℹ️', warn: '⚠️', error: '❌', success: '✅' };
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Message</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body"><div class="oasis-menu-msg ${oasisEscapeHtml(this._type)}">${oasisEscapeHtml(icons[this._type]||'ℹ️')} ${oasisEscapeHtml(this._message || 'No message provided.')}</div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  destroy() { this.close(); }
}
window.OasisMenuMessage = OasisMenuMessage;
