/**
 * OasisManageEggs — manage OASIS Eggs popup widget
 * Usage: const w = new OasisManageEggs({}); w.open();
 */
class OasisManageEggs {
  constructor({ container, apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) {
    this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:600px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s}.oasis-btn:hover{opacity:.85}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-red{background:rgba(255,80,80,.15);color:#ff6b6b}.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}.oasis-table{width:100%;border-collapse:collapse;font-size:13px}.oasis-table th{text-align:left;padding:10px 12px;font-size:10px;font-weight:700;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-table td{padding:10px 12px;color:#fff;border-bottom:1px solid rgba(255,255,255,.05)}.oasis-table tr:hover td{background:rgba(0,200,255,.04)}.oasis-stat-row{display:flex;gap:12px;margin-bottom:20px}.oasis-stat{flex:1;background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:14px;text-align:center}.oasis-stat-val{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;color:#00c8ff}.oasis-stat-lbl{font-size:10px;color:#7a9bbf;margin-top:4px}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:16px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Manage Eggs</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-me-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading eggs…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-me-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/avatar/eggs`);
      const data = await r.json();
      const eggs = Array.isArray(data) ? data : (data.result || []);
      if (!eggs.length) { body.innerHTML = '<div class="oasis-cs"><div class="oasis-cs-icon">🥚</div><h3>No Eggs</h3><p>No eggs found in your inventory.</p></div>'; return; }
      body.innerHTML = `<div class="oasis-stat-row"><div class="oasis-stat"><div class="oasis-stat-val">${eggs.length}</div><div class="oasis-stat-lbl">Total Eggs</div></div><div class="oasis-stat"><div class="oasis-stat-val">${eggs.filter(e=>e.isHatched).length}</div><div class="oasis-stat-lbl">Hatched</div></div></div><table class="oasis-table"><thead><tr><th>Name</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>${eggs.map(e=>`<tr><td>${oasisEscapeHtml(e.name||'Egg')}</td><td><span class="oasis-badge oasis-badge-blue">${oasisEscapeHtml(e.eggType||'Unknown')}</span></td><td><span class="oasis-badge ${oasisEscapeHtml(e.isHatched?'oasis-badge-green':'oasis-badge-yellow')}">${oasisEscapeHtml(e.isHatched?'Hatched':'Incubating')}</span></td><td>${e.isHatched?'—':`<button class="oasis-badge oasis-badge-blue" onclick="alert('Hatch feature coming soon!')">Hatch</button>`}</td></tr>`).join('')}</tbody></table>`;
    } catch { body.innerHTML = '<div class="oasis-msg oasis-msg-error">Failed to load eggs.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = '<div class="oasis-popup-body"><p style="color:#7a9bbf">Loading…</p></div>'; }
  destroy() { this.close(); }
}
window.OasisManageEggs = OasisManageEggs;
