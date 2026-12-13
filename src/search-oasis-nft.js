/**
 * OasisSearchOasisNft — search OASIS NFTs popup widget
 * Usage: const w = new OasisSearchOasisNft({ onSelect: (nft) => {} }); w.open();
 */
class OasisSearchOasisNft {
  constructor({ container, apiUrl = 'https://api.web4.oasisomniverse.one', onSelect = null, onClose = null } = {}) {
    this._apiUrl = apiUrl; this._onSelect = onSelect; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:640px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-input,.oasis-select{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;transition:border-color .2s;width:100%;box-sizing:border-box}.oasis-input:focus,.oasis-select:focus{border-color:rgba(0,200,255,.5)}.oasis-select option{background:#0a1628}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s}.oasis-btn:hover{opacity:.85}.oasis-btn:disabled{opacity:.5;cursor:not-allowed}.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700;cursor:pointer}.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}.oasis-nft-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;margin-top:16px}.oasis-nft-card{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;text-align:center;cursor:pointer;transition:border-color .2s}.oasis-nft-card:hover{border-color:rgba(0,200,255,.4)}.oasis-nft-thumb{font-size:36px;margin-bottom:8px}.oasis-nft-card-name{font-size:12px;font-weight:700;color:#fff;margin-bottom:4px}.oasis-nft-price{font-size:11px;color:#00c8ff}.oasis-search-row{display:flex;gap:10px;margin-bottom:16px}.oasis-search-row .oasis-input{flex:1}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Search NFTs</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._overlay.querySelector('#oasis-snft-btn').addEventListener('click', () => this._doSearch());
    this._overlay.querySelector('#oasis-snft-q').addEventListener('keydown', e => { if (e.key === 'Enter') this._doSearch(); });
  }
  _buildBody() {
    return `<div class="oasis-search-row"><input class="oasis-input" id="oasis-snft-q" type="text" placeholder="Search by name, collection, or creator…" /><button class="oasis-btn" id="oasis-snft-btn">Search</button></div><div id="oasis-snft-results"><p style="color:#7a9bbf;font-size:13px;text-align:center;margin:24px 0">Search the OASIS NFT marketplace.</p></div>`;
  }
  async _doSearch() {
    const q = this._overlay.querySelector('#oasis-snft-q').value.trim();
    const res = this._overlay.querySelector('#oasis-snft-results');
    const btn = this._overlay.querySelector('#oasis-snft-btn');
    btn.textContent = '…'; btn.disabled = true;
    try {
      const r = await fetch(`${this._apiUrl}/api/nft/search?query=${encodeURIComponent(q)}`);
      const data = await r.json();
      const nfts = Array.isArray(data) ? data : (data.result || []);
      if (!nfts.length) res.innerHTML = '<div class="oasis-cs"><div class="oasis-cs-icon">🖼️</div><p>No NFTs found.</p></div>';
      else { res.innerHTML = `<div class="oasis-nft-grid">${nfts.map((n,i)=>`<div class="oasis-nft-card" data-i="${oasisEscapeHtml(i)}"><div class="oasis-nft-thumb">🖼️</div><div class="oasis-nft-card-name">${oasisEscapeHtml(n.name||'NFT')}</div><div class="oasis-nft-price">${oasisEscapeHtml(n.price||'—')} ${oasisEscapeHtml(n.currency||'ETH')}</div></div>`).join('')}</div>`; res.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{if(this._onSelect)this._onSelect(nfts[+b.dataset.i]);this.close();})); }
    } catch { res.innerHTML = '<p style="color:#ff6b6b;font-size:13px;text-align:center;margin:24px 0">Search failed.</p>'; }
    btn.textContent = 'Search'; btn.disabled = false;
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}
window.OasisSearchOasisNft = OasisSearchOasisNft;
