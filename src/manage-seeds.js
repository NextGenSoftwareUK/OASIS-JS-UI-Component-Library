class OasisManageSeeds {
  constructor({ apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) { this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null; this._injectStyles(); }
  _injectStyles() { if (document.getElementById('oasis-popup-styles')) return; const s = document.createElement('style'); s.id = 'oasis-popup-styles'; s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:540px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-stat-row{display:flex;gap:12px;margin-bottom:20px}.oasis-stat{flex:1;background:rgba(0,200,100,.05);border:1px solid rgba(0,200,100,.2);border-radius:10px;padding:14px;text-align:center}.oasis-stat-val{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;color:#00c864}.oasis-stat-lbl{font-size:10px;color:#7a9bbf;margin-top:4px}.oasis-btn-row{display:flex;gap:8px}.oasis-btn{flex:1;border:none;border-radius:8px;padding:10px;font-size:12px;font-weight:600;cursor:pointer}.oasis-btn-green{background:linear-gradient(135deg,#00a852,#00c864);color:#fff}.oasis-btn-secondary{background:rgba(0,200,255,.1);border:1px solid rgba(0,200,255,.3);color:#00c8ff}.oasis-cs{text-align:center;padding:32px}.oasis-cs p{color:#7a9bbf;font-size:13px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}`; document.head.appendChild(s); }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Manage SEEDS</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-ms-body"><div class="oasis-cs"><p>Loading…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-ms-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/seeds/balance`);
      const d = await r.json();
      body.innerHTML = `<div class="oasis-stat-row"><div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(d.balance||'0')}</div><div class="oasis-stat-lbl">Balance</div></div><div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(d.planted||'0')}</div><div class="oasis-stat-lbl">Planted</div></div><div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(d.harvested||'0')}</div><div class="oasis-stat-lbl">Harvested</div></div></div><div class="oasis-btn-row"><button class="oasis-btn oasis-btn-green">Donate</button><button class="oasis-btn oasis-btn-secondary">Send</button><button class="oasis-btn oasis-btn-secondary">Reward</button></div>`;
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load SEEDS data.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  destroy() { this.close(); }
}
window.OasisManageSeeds = OasisManageSeeds;
