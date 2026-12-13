/**
 * OasisViewAvatarKarma — view a specific avatar's karma breakdown popup widget
 * Usage: const w = new OasisViewAvatarKarma({ avatarId: '...' }); w.open();
 */
class OasisViewAvatarKarma {
  constructor({ container, avatarId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) {
    this._avatarId = avatarId; this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:560px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:12px}.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}.oasis-info-value{color:#fff;font-size:14px;font-weight:500}.oasis-stat-row{display:flex;gap:12px;margin-bottom:20px}.oasis-stat{flex:1;background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:14px;text-align:center}.oasis-stat-val{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;color:#00c8ff}.oasis-stat-lbl{font-size:10px;color:#7a9bbf;margin-top:4px}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}.oasis-section-title{font-size:11px;font-weight:700;color:#7a9bbf;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Avatar Karma</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-vak-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading karma…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-vak-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/karma/avatar/${oasisPathSegment(this._avatarId)}`);
      const data = await r.json();
      const k = data.result || data;
      body.innerHTML = `<div class="oasis-stat-row">
        <div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(k.total??0)}</div><div class="oasis-stat-lbl">Total ⚡</div></div>
        <div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(k.thisWeek??0)}</div><div class="oasis-stat-lbl">This Week</div></div>
        <div class="oasis-stat"><div class="oasis-stat-val">${oasisEscapeHtml(k.rank??'—')}</div><div class="oasis-stat-lbl">Rank</div></div>
      </div>
      <p class="oasis-section-title">Karma Breakdown</p>
      <div class="oasis-info-block"><div class="oasis-info-label">Health</div><div class="oasis-info-value">${oasisEscapeHtml(k.health??0)}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Food</div><div class="oasis-info-value">${oasisEscapeHtml(k.food??0)}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Environment</div><div class="oasis-info-value">${oasisEscapeHtml(k.environment??0)}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Community</div><div class="oasis-info-value">${oasisEscapeHtml(k.community??0)}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Other</div><div class="oasis-info-value">${oasisEscapeHtml(k.other??0)}</div></div>`;
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load karma data.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = '<div class="oasis-popup-body"><p style="color:#7a9bbf">Loading…</p></div>'; }
  destroy() { this.close(); }
}
window.OasisViewAvatarKarma = OasisViewAvatarKarma;
