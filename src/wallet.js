class OasisWallet {
  constructor({ apiUrl = 'https://api.web4.oasisomniverse.one', onClose = null } = {}) { this._apiUrl = apiUrl; this._onClose = onClose; this._overlay = null; this._injectStyles(); }
  _injectStyles() { if (document.getElementById('oasis-popup-styles')) return; const s = document.createElement('style'); s.id = 'oasis-popup-styles'; s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:560px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-wallet-hero{background:linear-gradient(135deg,rgba(0,102,204,.3),rgba(0,200,255,.15));border:1px solid rgba(0,200,255,.3);border-radius:14px;padding:24px;text-align:center;margin-bottom:20px}.oasis-wallet-bal{font-family:'Orbitron',sans-serif;font-size:32px;font-weight:700;color:#00c8ff}.oasis-wallet-lbl{font-size:11px;color:#7a9bbf;margin-top:4px}.oasis-btn-row{display:flex;gap:10px;margin-bottom:20px}.oasis-btn-primary{flex:1;background:linear-gradient(135deg,#0066cc,#00c8ff);color:#fff;border:none;border-radius:8px;padding:11px;font-size:13px;font-weight:600;cursor:pointer}.oasis-btn-secondary{flex:1;background:rgba(0,200,255,.1);border:1px solid rgba(0,200,255,.3);color:#00c8ff;border-radius:8px;padding:11px;font-size:13px;font-weight:600;cursor:pointer}.oasis-table{width:100%;border-collapse:collapse;font-size:13px}.oasis-table th{text-align:left;padding:10px 12px;font-size:10px;font-weight:700;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-table td{padding:10px 12px;color:#fff;border-bottom:1px solid rgba(255,255,255,.05)}.oasis-cs{text-align:center;padding:20px}.oasis-cs p{color:#7a9bbf;font-size:13px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b;border-radius:8px;padding:10px 14px;font-size:13px}`; document.head.appendChild(s); }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Wallet</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body"><div class="oasis-wallet-hero"><div class="oasis-wallet-bal" id="oasis-wal-bal">—</div><div class="oasis-wallet-lbl">OASIS Balance</div></div><div class="oasis-btn-row"><button class="oasis-btn-primary">Send</button><button class="oasis-btn-secondary">Receive</button><button class="oasis-btn-secondary">History</button></div><div id="oasis-wal-tx"><div class="oasis-cs"><p>Loading transactions…</p></div></div></div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._load();
  }
  async _load() {
    try {
      const r = await fetch(`${this._apiUrl}/api/wallet`);
      const d = await r.json();
      this._overlay.querySelector('#oasis-wal-bal').textContent = d.balance ?? '0';
      const txs = d.transactions || [];
      const tx = this._overlay.querySelector('#oasis-wal-tx');
      tx.innerHTML = txs.length ? `<table class="oasis-table"><thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead><tbody>${txs.map(t=>`<tr><td>${oasisEscapeHtml(t.date||'—')}</td><td>${oasisEscapeHtml(t.desc||'—')}</td><td style="color:${oasisEscapeHtml(t.amount>0?'#00c864':'#ff6b6b')}">${oasisEscapeHtml(t.amount>0?'+':'')}${oasisEscapeHtml(t.amount)}</td></tr>`).join('')}</tbody></table>` : '<div class="oasis-cs"><p>No transactions yet.</p></div>';
    } catch { this._overlay.querySelector('#oasis-wal-bal').textContent = '0'; this._overlay.querySelector('#oasis-wal-tx').innerHTML = '<div class="oasis-msg-error">Could not load wallet data.</div>'; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  destroy() { this.close(); }
}
window.OasisWallet = OasisWallet;
