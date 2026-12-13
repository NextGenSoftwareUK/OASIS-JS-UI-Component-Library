/**
 * OasisPurchaseOasisVirtualLandNft — purchase OASIS virtual land NFT popup widget
 * Usage: const w = new OasisPurchaseOasisVirtualLandNft({ landId: '...' }); w.open();
 */
class OasisPurchaseOasisVirtualLandNft {
  constructor({ container, landId = '', landName = 'Virtual Land', price = '0.00', currency = 'ETH', apiUrl = 'https://api.web4.oasisomniverse.one', onSuccess = null, onClose = null } = {}) {
    this._landId = landId; this._landName = landName; this._price = price; this._currency = currency;
    this._apiUrl = apiUrl; this._onSuccess = onSuccess; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:480px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}.oasis-label{font-size:11px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase}.oasis-select{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;width:100%;box-sizing:border-box}.oasis-select option{background:#0a1628}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s;width:100%}.oasis-btn:hover{opacity:.85}.oasis-btn:disabled{opacity:.5;cursor:not-allowed}.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:16px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}.oasis-msg-success{background:rgba(0,200,100,.12);border:1px solid rgba(0,200,100,.3);color:#00c864}.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:16px}.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}.oasis-info-value{color:#fff;font-size:14px;font-weight:500}.oasis-price-big{font-family:'Orbitron',sans-serif;font-size:28px;font-weight:700;color:#00c8ff}.oasis-land-preview{background:linear-gradient(135deg,rgba(0,200,80,.1),rgba(0,100,200,.1));border:1px solid rgba(0,200,80,.2);border-radius:12px;padding:24px;text-align:center;margin-bottom:20px}.oasis-land-icon{font-size:48px;margin-bottom:8px}.oasis-land-name{font-size:15px;font-weight:700;color:#fff}.oasis-divider{border:none;border-top:1px solid rgba(0,200,255,.1);margin:16px 0}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Purchase Virtual Land</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._overlay.querySelector('#oasis-pvl-confirm').addEventListener('click', () => this._doPurchase());
  }
  _buildBody() {
    return `<div class="oasis-land-preview"><div class="oasis-land-icon">🌍</div><div class="oasis-land-name">${oasisEscapeHtml(this._landName)}</div><div style="color:#7a9bbf;font-size:12px;margin-top:4px">Our World Virtual Land Parcel</div></div>
    <div id="oasis-pvl-msg"></div>
    <div class="oasis-info-block"><div class="oasis-info-label">Price</div><div class="oasis-price-big">${oasisEscapeHtml(this._price)} ${oasisEscapeHtml(this._currency)}</div></div>
    <div class="oasis-field"><label class="oasis-label">Pay with</label><select class="oasis-select" id="oasis-pvl-wallet"><option value="metamask">MetaMask (ETH)</option><option value="solana">Solana Wallet</option><option value="seeds">SEEDS Token</option></select></div>
    <hr class="oasis-divider" />
    <p style="color:#7a9bbf;font-size:12px;margin:0 0 16px">Virtual land NFTs grant you ownership of a parcel in Our World. Transaction fees apply.</p>
    <button class="oasis-btn" id="oasis-pvl-confirm">Purchase Land NFT</button>`;
  }
  async _doPurchase() {
    const msgEl = this._overlay.querySelector('#oasis-pvl-msg');
    const btn = this._overlay.querySelector('#oasis-pvl-confirm');
    btn.textContent = 'Processing…'; btn.disabled = true;
    try {
      const res = await fetch(`${this._apiUrl}/api/nft/land/purchase`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ landId: this._landId, wallet: this._overlay.querySelector('#oasis-pvl-wallet').value }) });
      const data = await res.json();
      if (!res.ok || data.isError) throw new Error(data.message || 'Purchase failed');
      msgEl.innerHTML = '<div class="oasis-msg oasis-msg-success">Land NFT purchased! Welcome to Our World.</div>';
      if (this._onSuccess) this._onSuccess(data);
      btn.textContent = 'Purchased!';
    } catch (e) { msgEl.innerHTML = `<div class="oasis-msg oasis-msg-error">${oasisEscapeHtml(e.message)}</div>`; btn.textContent = 'Purchase Land NFT'; btn.disabled = false; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}
window.OasisPurchaseOasisVirtualLandNft = OasisPurchaseOasisVirtualLandNft;
