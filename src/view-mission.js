/**
 * OasisViewMission — view mission details popup widget
 * Usage: const w = new OasisViewMission({ missionId: '...' }); w.open();
 */
class OasisViewMission {
  constructor({ container, missionId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) {
    this._missionId = missionId; this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:520px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:12px}.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}.oasis-info-value{color:#fff;font-size:14px;font-weight:500}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}.oasis-mission-hero{text-align:center;padding:20px 0 16px;border-bottom:1px solid rgba(0,200,255,.1);margin-bottom:20px}.oasis-mission-icon{font-size:48px}.oasis-mission-name{font-size:18px;font-weight:700;color:#fff;margin-top:8px}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Mission Details</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-vm-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading mission…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-vm-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/mission/${oasisPathSegment(this._missionId)}`);
      const data = await r.json();
      const m = data.result || data;
      body.innerHTML = `<div class="oasis-mission-hero"><div class="oasis-mission-icon">🎯</div><div class="oasis-mission-name">${oasisEscapeHtml(m.name||'Mission')}</div><div style="margin-top:8px"><span class="oasis-badge oasis-badge-blue">${oasisEscapeHtml(m.missionType||'Mission')}</span> <span class="oasis-badge ${oasisEscapeHtml(m.status==='active'?'oasis-badge-green':'oasis-badge-yellow')}">${oasisEscapeHtml(m.status||'—')}</span></div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Description</div><div class="oasis-info-value">${oasisEscapeHtml(m.description||'No description.')}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Karma Reward</div><div class="oasis-info-value">+${oasisEscapeHtml(m.karmaReward??0)} ⚡</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Difficulty</div><div class="oasis-info-value">${oasisEscapeHtml(m.difficulty||'—')}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Deadline</div><div class="oasis-info-value">${oasisEscapeHtml(m.endDate?new Date(m.endDate).toLocaleDateString():'No deadline')}</div></div>`;
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load mission.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = '<div class="oasis-popup-body"><p style="color:#7a9bbf">Loading…</p></div>'; }
  destroy() { this.close(); }
}
window.OasisViewMission = OasisViewMission;
