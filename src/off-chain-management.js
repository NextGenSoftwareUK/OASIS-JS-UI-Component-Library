/**
 * OasisOffChainManagement — manage off-chain data providers popup widget
 * Usage: const w = new OasisOffChainManagement({}); w.open();
 */
class OasisOffChainManagement {
  constructor({ container, onClose = null } = {}) {
    this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:680px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:12px}.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}.oasis-info-value{color:#fff;font-size:14px;font-weight:500}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-red{background:rgba(255,80,80,.15);color:#ff6b6b}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s}.oasis-btn:hover{opacity:.85}.oasis-section-title{font-size:11px;font-weight:700;color:#7a9bbf;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Off-Chain Management</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
  }
  _buildBody() {
    const providers = [{ name: 'MongoDB', type: 'Document DB', status: 'connected', records: 1243 }, { name: 'Neo4j', type: 'Graph DB', status: 'connected', records: 892 }, { name: 'SQLite', type: 'Relational DB', status: 'disconnected', records: 0 }, { name: 'IPFS', type: 'Distributed FS', status: 'connected', records: 56 }];
    return `<p class="oasis-section-title">Off-Chain Providers</p>
    ${providers.map(p => `<div class="oasis-info-block" style="display:flex;align-items:center;justify-content:space-between"><div><div class="oasis-info-label">${oasisEscapeHtml(p.name)} — ${oasisEscapeHtml(p.type)}</div><div class="oasis-info-value">${oasisEscapeHtml(p.records.toLocaleString())} records</div></div><span class="oasis-badge ${oasisEscapeHtml(p.status === 'connected' ? 'oasis-badge-green' : 'oasis-badge-red')}">${oasisEscapeHtml(p.status)}</span></div>`).join('')}
    <div style="text-align:right;margin-top:16px"><button class="oasis-btn" onclick="this.textContent='Refreshing…';setTimeout(()=>this.textContent='Refresh All',1500)">Refresh All</button></div>`;
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}
window.OasisOffChainManagement = OasisOffChainManagement;
