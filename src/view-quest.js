class OasisViewQuest {
  constructor({ questId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) { this._questId = questId; this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null; this._injectStyles(); }
  _injectStyles() { if (document.getElementById('oasis-popup-styles')) return; const s = document.createElement('style'); s.id = 'oasis-popup-styles'; s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:560px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-table{width:100%;border-collapse:collapse;font-size:13px}.oasis-table td{padding:10px 12px;color:#fff;border-bottom:1px solid rgba(255,255,255,.05)}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}`; document.head.appendChild(s); }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">View Quest</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-vq-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading quest…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-vq-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/quests/${oasisPathSegment(this._questId)}`);
      const q = await r.json();
      body.innerHTML = `<h2 style="font-family:'Orbitron',sans-serif;font-size:16px;color:#fff;margin:0 0 8px">${oasisEscapeHtml(q.name||'Quest')}</h2><p style="color:#7a9bbf;font-size:13px;margin:0 0 16px">${oasisEscapeHtml(q.description||'No description.')}</p><table class="oasis-table"><tbody><tr><td style="color:#7a9bbf;width:120px">Difficulty</td><td>${oasisEscapeHtml(q.difficulty||'—')}</td></tr><tr><td style="color:#7a9bbf">Reward</td><td>${oasisEscapeHtml(q.reward||'—')}</td></tr><tr><td style="color:#7a9bbf">Status</td><td>${oasisEscapeHtml(q.status||'—')}</td></tr><tr><td style="color:#7a9bbf">Location</td><td>${oasisEscapeHtml(q.location||'—')}</td></tr></tbody></table>`;
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load quest.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  destroy() { this.close(); }
}
window.OasisViewQuest = OasisViewQuest;
