/**
 * OasisViewAchievements — view avatar achievements popup widget
 * Usage: const w = new OasisViewAchievements({ avatarId: '...' }); w.open();
 */
class OasisViewAchievements {
  constructor({ container, avatarId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) {
    this._avatarId = avatarId; this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:600px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}.oasis-stat-row{display:flex;gap:12px;margin-bottom:20px}.oasis-stat{flex:1;background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:14px;text-align:center}.oasis-stat-val{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;color:#00c8ff}.oasis-stat-lbl{font-size:10px;color:#7a9bbf;margin-top:4px}.oasis-ach-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}.oasis-ach-card{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;text-align:center}.oasis-ach-icon{font-size:32px;margin-bottom:8px}.oasis-ach-name{font-size:12px;font-weight:700;color:#fff;margin-bottom:4px}.oasis-ach-desc{font-size:10px;color:#7a9bbf}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Achievements</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-vach-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-vach-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/game/achievements?avatarId=${encodeURIComponent(this._avatarId)}`);
      const data = await r.json();
      const achs = Array.isArray(data) ? data : (data.result || []);
      const icons = ['🏆','⭐','🎯','🔥','💎','🌟','🎖️','🏅'];
      if (!achs.length) { body.innerHTML = '<div class="oasis-cs"><div class="oasis-cs-icon">🏆</div><h3>No Achievements</h3><p>No achievements unlocked yet.</p></div>'; return; }
      body.innerHTML = `<div class="oasis-stat-row"><div class="oasis-stat"><div class="oasis-stat-val">${achs.length}</div><div class="oasis-stat-lbl">Unlocked</div></div><div class="oasis-stat"><div class="oasis-stat-val">${achs.filter(a=>a.rarity==='rare'||a.rarity==='legendary').length}</div><div class="oasis-stat-lbl">Rare+</div></div></div><div class="oasis-ach-grid">${achs.map((a,i)=>`<div class="oasis-ach-card"><div class="oasis-ach-icon">${oasisEscapeHtml(icons[i%icons.length])}</div><div class="oasis-ach-name">${oasisEscapeHtml(a.name||'Achievement')}</div><div class="oasis-ach-desc">${oasisEscapeHtml(a.description||'')}</div></div>`).join('')}</div>`;
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load achievements.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = '<div class="oasis-popup-body"><p style="color:#7a9bbf">Loading…</p></div>'; }
  destroy() { this.close(); }
}
window.OasisViewAchievements = OasisViewAchievements;
