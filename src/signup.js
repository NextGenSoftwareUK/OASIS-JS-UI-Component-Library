/**
 * OasisSignup — new avatar registration popup widget
 * Usage: const w = new OasisSignup({ onSuccess: (data) => {} }); w.open();
 */
class OasisSignup {
  constructor({ container, apiUrl = 'https://api.web4.oasisomniverse.one', onSuccess = null, onClose = null } = {}) {
    this._apiUrl = apiUrl;
    this._onSuccess = onSuccess;
    this._onClose = onClose;
    this._overlay = null;
    this._injectStyles();
    if (container) this._render(container);
  }

  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `
.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}
.oasis-popup-overlay.is-open{opacity:1}
.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:480px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}
.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}
.oasis-popup-modal.lg{max-width:900px}
.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}
.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}
.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1;transition:color .2s}
.oasis-popup-close:hover{color:#fff}
.oasis-popup-body{padding:24px}
.oasis-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
.oasis-label{font-size:11px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase}
.oasis-input,.oasis-select,.oasis-textarea{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;transition:border-color .2s;width:100%;box-sizing:border-box}
.oasis-input:focus,.oasis-select:focus,.oasis-textarea:focus{border-color:rgba(0,200,255,.5)}
.oasis-textarea{resize:vertical;min-height:80px}
.oasis-select option{background:#0a1628}
.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s;width:100%}
.oasis-btn:hover{opacity:.85}
.oasis-btn:disabled{opacity:.5;cursor:not-allowed}
.oasis-btn-ghost{background:rgba(0,200,255,.1);border:1px solid rgba(0,200,255,.3);color:#00c8ff;border-radius:8px;font-size:12px;font-weight:600;padding:9px 16px;cursor:pointer;transition:background .2s}
.oasis-btn-ghost:hover{background:rgba(0,200,255,.2)}
.oasis-btn-row{display:flex;gap:10px;justify-content:flex-end;margin-top:20px}
.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:16px}
.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}
.oasis-msg-success{background:rgba(0,200,100,.12);border:1px solid rgba(0,200,100,.3);color:#00c864}
.oasis-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.oasis-info-block{background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:16px;margin-bottom:12px}
.oasis-info-label{font-size:10px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;margin-bottom:4px}
.oasis-info-value{color:#fff;font-size:14px;font-weight:500}
.oasis-cs{text-align:center;padding:32px 16px}
.oasis-cs-icon{font-size:48px;margin-bottom:12px}
.oasis-cs h3{font-family:'Orbitron',sans-serif;font-size:15px;color:#00c8ff;margin:0 0 8px}
.oasis-cs p{color:#7a9bbf;font-size:13px;margin:0}
.oasis-table{width:100%;border-collapse:collapse;font-size:13px}
.oasis-table th{text-align:left;padding:10px 12px;font-size:10px;font-weight:700;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase;border-bottom:1px solid rgba(0,200,255,.1)}
.oasis-table td{padding:10px 12px;color:#fff;border-bottom:1px solid rgba(255,255,255,.05)}
.oasis-table tr:hover td{background:rgba(0,200,255,.04)}
.oasis-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}
.oasis-badge-blue{background:rgba(0,200,255,.15);color:#00c8ff}
.oasis-badge-green{background:rgba(0,200,100,.15);color:#00c864}
.oasis-badge-red{background:rgba(255,80,80,.15);color:#ff6b6b}
.oasis-badge-yellow{background:rgba(255,200,0,.15);color:#ffc800}
.oasis-search-row{display:flex;gap:10px;margin-bottom:16px}
.oasis-search-row .oasis-input{flex:1}
.oasis-stat-row{display:flex;gap:12px;margin-bottom:20px}
.oasis-stat{flex:1;background:rgba(0,200,255,.05);border:1px solid rgba(0,200,255,.1);border-radius:10px;padding:14px;text-align:center}
.oasis-stat-val{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;color:#00c8ff}
.oasis-stat-lbl{font-size:10px;color:#7a9bbf;margin-top:4px;letter-spacing:.04em}
.oasis-divider{border:none;border-top:1px solid rgba(0,200,255,.1);margin:16px 0}
.oasis-section-title{font-size:11px;font-weight:700;color:#7a9bbf;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px}
.oasis-radio-group{display:flex;gap:16px;margin-bottom:16px}
.oasis-radio-label{display:flex;align-items:center;gap:8px;font-size:13px;color:#fff;cursor:pointer}
.oasis-radio-label input[type=radio]{accent-color:#00c8ff}
.oasis-link{background:none;border:none;color:#00c8ff;font-size:13px;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:2px}
.oasis-chat-area{background:rgba(0,0,0,.2);border:1px solid rgba(0,200,255,.1);border-radius:10px;height:220px;overflow-y:auto;padding:12px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px}
.oasis-chat-bubble{background:rgba(0,200,255,.1);border-radius:10px;padding:8px 12px;font-size:13px;color:#fff;max-width:75%}
.oasis-chat-bubble.mine{background:rgba(0,128,255,.2);align-self:flex-end}
.oasis-chat-input-row{display:flex;gap:8px}
.oasis-chat-input-row .oasis-input{flex:1}
`;
    document.head.appendChild(s);
  }

  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal">
      <div class="oasis-popup-header"><span class="oasis-popup-title">Create Avatar</span><button class="oasis-popup-close">×</button></div>
      <div class="oasis-popup-body">${this._buildBody()}</div>
    </div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._attachEvents();
  }

  _buildBody() {
    return `
      <div id="oasis-signup-msg"></div>
      <div class="oasis-grid-2">
        <div class="oasis-field"><label class="oasis-label">First Name</label><input class="oasis-input" id="oasis-su-first" type="text" placeholder="Ada" /></div>
        <div class="oasis-field"><label class="oasis-label">Last Name</label><input class="oasis-input" id="oasis-su-last" type="text" placeholder="Lovelace" /></div>
      </div>
      <div class="oasis-field"><label class="oasis-label">Username</label><input class="oasis-input" id="oasis-su-user" type="text" placeholder="ada_lovelace" autocomplete="username" /></div>
      <div class="oasis-field"><label class="oasis-label">Email</label><input class="oasis-input" id="oasis-su-email" type="email" placeholder="ada@example.com" /></div>
      <div class="oasis-field"><label class="oasis-label">Password</label><input class="oasis-input" id="oasis-su-pass" type="password" placeholder="••••••••" /></div>
      <div class="oasis-field"><label class="oasis-label">Confirm Password</label><input class="oasis-input" id="oasis-su-pass2" type="password" placeholder="••••••••" /></div>
      <button class="oasis-btn" id="oasis-su-submit" style="margin-top:4px">Create Avatar</button>
    `;
  }

  _attachEvents() {
    this._overlay.querySelector('#oasis-su-submit').addEventListener('click', () => this._doSignup());
  }

  async _doSignup() {
    const f = (id) => this._overlay.querySelector(id).value.trim();
    const msgEl = this._overlay.querySelector('#oasis-signup-msg');
    const btn = this._overlay.querySelector('#oasis-su-submit');
    if (!f('#oasis-su-user') || !f('#oasis-su-email') || !f('#oasis-su-pass')) {
      msgEl.innerHTML = '<div class="oasis-msg oasis-msg-error">Please fill in all required fields.</div>'; return;
    }
    if (this._overlay.querySelector('#oasis-su-pass').value !== this._overlay.querySelector('#oasis-su-pass2').value) {
      msgEl.innerHTML = '<div class="oasis-msg oasis-msg-error">Passwords do not match.</div>'; return;
    }
    btn.textContent = 'Creating…'; btn.disabled = true; msgEl.innerHTML = '';
    try {
      const res = await fetch(`${this._apiUrl}/api/avatar/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName: f('#oasis-su-first'), lastName: f('#oasis-su-last'), username: f('#oasis-su-user'), email: f('#oasis-su-email'), password: this._overlay.querySelector('#oasis-su-pass').value })
      });
      const data = await res.json();
      if (!res.ok || data.isError) throw new Error(data.message || 'Registration failed');
      msgEl.innerHTML = '<div class="oasis-msg oasis-msg-success">Avatar created! Check your email to verify.</div>';
      if (this._onSuccess) this._onSuccess(data);
    } catch (e) {
      msgEl.innerHTML = `<div class="oasis-msg oasis-msg-error">${oasisEscapeHtml(e.message)}</div>`;
      btn.textContent = 'Create Avatar'; btn.disabled = false;
    }
  }

  close() {
    if (!this._overlay) return;
    const el = this._overlay; this._overlay = null;
    el.classList.remove('is-open');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
    if (this._onClose) this._onClose();
  }

  _render(container) { container.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}

window.OasisSignup = OasisSignup;
