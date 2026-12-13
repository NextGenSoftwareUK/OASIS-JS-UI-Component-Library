/**
 * OasisLoadData — load data from OASIS providers popup widget
 * Usage: const w = new OasisLoadData({ onLoad: (data) => {} }); w.open();
 */
class OasisLoadData {
  constructor({ container, apiUrl = 'https://api.web4.oasisomniverse.one', onLoad = null, onClose = null } = {}) {
    this._apiUrl = apiUrl; this._onLoad = onLoad; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:560px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}.oasis-label{font-size:11px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase}.oasis-input,.oasis-select,.oasis-textarea{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;transition:border-color .2s;width:100%;box-sizing:border-box}.oasis-input:focus,.oasis-select:focus{border-color:rgba(0,200,255,.5)}.oasis-select option{background:#0a1628}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s}.oasis-btn:hover{opacity:.85}.oasis-btn:disabled{opacity:.5;cursor:not-allowed}.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:16px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}.oasis-msg-success{background:rgba(0,200,100,.12);border:1px solid rgba(0,200,100,.3);color:#00c864}.oasis-cs{text-align:center;padding:32px 16px}.oasis-cs-icon{font-size:48px;margin-bottom:12px}.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Load Data</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._overlay.querySelector('#oasis-ld-btn').addEventListener('click', () => this._doLoad());
  }
  _buildBody() {
    return `<div id="oasis-ld-msg"></div>
    <div class="oasis-field"><label class="oasis-label">Data Key</label><input class="oasis-input" id="oasis-ld-key" type="text" placeholder="my.data.key" /></div>
    <div class="oasis-field"><label class="oasis-label">Provider</label><select class="oasis-select" id="oasis-ld-prov"><option value="">Auto (fastest)</option><option value="holochain">Holochain</option><option value="ethereum">Ethereum</option><option value="ipfs">IPFS</option><option value="mongodb">MongoDB</option></select></div>
    <div class="oasis-field"><label class="oasis-label">Decrypt</label><select class="oasis-select" id="oasis-ld-dec"><option value="true">Yes (if encrypted)</option><option value="false">No</option></select></div>
    <button class="oasis-btn" id="oasis-ld-btn" style="width:100%">Load Data</button>
    <div id="oasis-ld-output" style="margin-top:16px"></div>`;
  }
  async _doLoad() {
    const key = this._overlay.querySelector('#oasis-ld-key').value.trim();
    const msgEl = this._overlay.querySelector('#oasis-ld-msg');
    const btn = this._overlay.querySelector('#oasis-ld-btn');
    const out = this._overlay.querySelector('#oasis-ld-output');
    if (!key) { msgEl.innerHTML = '<div class="oasis-msg oasis-msg-error">Key is required.</div>'; return; }
    btn.textContent = 'Loading…'; btn.disabled = true;
    try {
      const prov = this._overlay.querySelector('#oasis-ld-prov').value;
      const r = await fetch(`${this._apiUrl}/api/data/${oasisPathSegment(key)}${prov ? '?provider=' + encodeURIComponent(prov) : ''}`);
      const data = await r.json();
      if (!r.ok || data.isError) throw new Error(data.message || 'Load failed');
      out.innerHTML = `<div class="oasis-msg oasis-msg-success">Data loaded.</div><pre style="background:rgba(255,255,255,.04);border:1px solid rgba(0,200,255,.1);border-radius:8px;padding:12px;color:#fff;font-size:12px;overflow-x:auto;white-space:pre-wrap">${oasisEscapeHtml(JSON.stringify(data.result ?? data, null, 2))}</pre>`;
      if (this._onLoad) this._onLoad(data.result ?? data);
    } catch (e) { msgEl.innerHTML = `<div class="oasis-msg oasis-msg-error">${oasisEscapeHtml(e.message)}</div>`; }
    btn.textContent = 'Load Data'; btn.disabled = false;
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}
window.OasisLoadData = OasisLoadData;
