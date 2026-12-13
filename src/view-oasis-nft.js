/**
 * OasisViewOasisNft — view NFT details popup widget
 * Usage: const w = new OasisViewOasisNft({ nftId: '...' }); w.open();
 */
class OasisViewOasisNft {
  constructor({ container, nftId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onBuy = null, onClose = null } = {}) {
    this._nftId = nftId; this._apiUrl = apiUrl; this._onBuy = onBuy; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:520px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:12px}.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}.oasis-info-value{color:#fff;font-size:14px;font-weight:500}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s;width:100%}.oasis-btn:hover{opacity:.85}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}.oasis-nft-hero{text-align:center;padding:24px;background:rgba(0,200,255,.04);border-radius:12px;margin-bottom:20px;border:1px solid rgba(0,200,255,.1)}.oasis-nft-hero-icon{font-size:64px;margin-bottom:10px}.oasis-nft-hero-name{font-size:20px;font-weight:700;color:#fff}.oasis-price-big{font-family:'Orbitron',sans-serif;font-size:24px;font-weight:700;color:#00c8ff;margin-top:4px}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">NFT Details</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body" id="oasis-vnft-body"><div class="oasis-cs"><div class="oasis-cs-icon">⏳</div><p>Loading NFT…</p></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    const body = this._overlay.querySelector('#oasis-vnft-body');
    try {
      const r = await fetch(`${this._apiUrl}/api/nft/${oasisPathSegment(this._nftId)}`);
      const data = await r.json();
      const n = data.result || data;
      body.innerHTML = `<div class="oasis-nft-hero"><div class="oasis-nft-hero-icon">🖼️</div><div class="oasis-nft-hero-name">${oasisEscapeHtml(n.name||'NFT')}</div>${n.price?`<div class="oasis-price-big">${oasisEscapeHtml(n.price)} ${oasisEscapeHtml(n.currency||'ETH')}</div>`:''}</div>
      <div class="oasis-info-block"><div class="oasis-info-label">Collection</div><div class="oasis-info-value">${oasisEscapeHtml(n.collection||'—')}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Creator</div><div class="oasis-info-value">${oasisEscapeHtml(n.creator||'—')}</div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Blockchain</div><div class="oasis-info-value"><span class="oasis-badge oasis-badge-blue">${oasisEscapeHtml(n.chain||'ETH')}</span></div></div>
      <div class="oasis-info-block"><div class="oasis-info-label">Description</div><div class="oasis-info-value">${oasisEscapeHtml(n.description||'No description.')}</div></div>
      ${n.isListed ? `<button class="oasis-btn" id="oasis-vnft-buy">Purchase NFT</button>` : ''}`;
      if (n.isListed) this._overlay.querySelector('#oasis-vnft-buy').addEventListener('click', () => { if (this._onBuy) this._onBuy(n); this.close(); });
    } catch { body.innerHTML = '<div class="oasis-msg-error">Failed to load NFT.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = '<div class="oasis-popup-body"><p style="color:#7a9bbf">Loading…</p></div>'; }
  destroy() { this.close(); }
}
window.OasisViewOasisNft = OasisViewOasisNft;
