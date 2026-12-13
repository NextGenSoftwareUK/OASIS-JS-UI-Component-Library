/**
 * OasisVoteKarma — vote karma for an avatar popup widget
 * Usage: const w = new OasisVoteKarma({ targetAvatarId: '...', onVote: (result) => {} }); w.open();
 */
class OasisVoteKarma {
  constructor({ container, targetAvatarId = '', apiUrl = 'https://api.web4.oasisomniverse.one', onVote = null, onClose = null } = {}) {
    this._targetAvatarId = targetAvatarId; this._apiUrl = apiUrl; this._onVote = onVote; this._onClose = onClose; this._overlay = null;
    this._injectStyles(); if (container) this._render(container);
  }
  _injectStyles() {
    if (document.getElementById('oasis-popup-styles')) return;
    const s = document.createElement('style'); s.id = 'oasis-popup-styles';
    s.textContent = `.oasis-popup-overlay{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}.oasis-popup-overlay.is-open{opacity:1}.oasis-popup-modal{background:#0a1628;border:1px solid rgba(0,200,255,.2);border-radius:16px;box-shadow:0 24px 64px rgba(0,0,0,.6);width:90%;max-width:480px;max-height:90vh;overflow-y:auto;transform:translateY(16px);transition:transform .25s}.oasis-popup-overlay.is-open .oasis-popup-modal{transform:none}.oasis-popup-header{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid rgba(0,200,255,.1)}.oasis-popup-title{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;color:#00c8ff;letter-spacing:.08em}.oasis-popup-close{background:none;border:none;color:#7a9bbf;font-size:22px;cursor:pointer;padding:0;line-height:1}.oasis-popup-close:hover{color:#fff}.oasis-popup-body{padding:24px}.oasis-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}.oasis-label{font-size:11px;font-weight:600;letter-spacing:.06em;color:#7a9bbf;text-transform:uppercase}.oasis-input,.oasis-select,.oasis-textarea{background:rgba(255,255,255,.05);border:1px solid rgba(0,200,255,.2);border-radius:8px;padding:10px 14px;color:#fff;font-size:14px;outline:none;transition:border-color .2s;width:100%;box-sizing:border-box}.oasis-input:focus,.oasis-select:focus,.oasis-textarea:focus{border-color:rgba(0,200,255,.5)}.oasis-textarea{resize:vertical;min-height:80px}.oasis-select option{background:#0a1628}.oasis-btn{background:linear-gradient(135deg,#00c8ff,#0080ff);border:none;border-radius:8px;color:#fff;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:.08em;padding:11px 20px;cursor:pointer;transition:opacity .2s;width:100%}.oasis-btn:hover{opacity:.85}.oasis-btn:disabled{opacity:.5;cursor:not-allowed}.oasis-msg{border-radius:8px;padding:10px 14px;font-size:13px;margin-bottom:16px}.oasis-msg-error{background:rgba(255,80,80,.12);border:1px solid rgba(255,80,80,.3);color:#ff6b6b}.oasis-msg-success{background:rgba(0,200,100,.12);border:1px solid rgba(0,200,100,.3);color:#00c864}.oasis-karma-selector{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.oasis-karma-opt{background:rgba(0,200,255,.07);border:1px solid rgba(0,200,255,.15);border-radius:8px;padding:10px 4px;text-align:center;cursor:pointer;transition:all .2s;font-size:11px;color:#7a9bbf}.oasis-karma-opt:hover,.oasis-karma-opt.selected{background:rgba(0,200,255,.18);border-color:rgba(0,200,255,.5);color:#00c8ff}`;
    document.head.appendChild(s);
  }
  open() {
    if (this._overlay) return;
    this._overlay = document.createElement('div');
    this._overlay.className = 'oasis-popup-overlay';
    this._overlay.innerHTML = `<div class="oasis-popup-modal"><div class="oasis-popup-header"><span class="oasis-popup-title">Vote Karma</span><button class="oasis-popup-close">×</button></div><div class="oasis-popup-body">${this._buildBody()}</div></div>`;
    this._overlay.querySelector('.oasis-popup-close').addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', e => { if (e.target === this._overlay) this.close(); });
    document.body.appendChild(this._overlay);
    requestAnimationFrame(() => this._overlay.classList.add('is-open'));
    this._overlay.querySelectorAll('.oasis-karma-opt').forEach(el => el.addEventListener('click', () => { this._overlay.querySelectorAll('.oasis-karma-opt').forEach(o => o.classList.remove('selected')); el.classList.add('selected'); }));
    this._overlay.querySelector('#oasis-vk-submit').addEventListener('click', () => this._doVote());
  }
  _buildBody() {
    const categories = [{ v: 'health', l: '❤️ Health' }, { v: 'food', l: '🌿 Food' }, { v: 'environment', l: '🌍 Env' }, { v: 'community', l: '🤝 Community' }, { v: 'education', l: '📚 Education' }, { v: 'tech', l: '💡 Tech' }, { v: 'arts', l: '🎨 Arts' }, { v: 'other', l: '✨ Other' }];
    return `<div id="oasis-vk-msg"></div>
    ${!this._targetAvatarId ? `<div class="oasis-field"><label class="oasis-label">Avatar Username</label><input class="oasis-input" id="oasis-vk-user" type="text" placeholder="username" /></div>` : `<div style="color:#7a9bbf;font-size:13px;margin-bottom:16px">Voting karma for avatar ID: <strong style="color:#fff">${oasisEscapeHtml(this._targetAvatarId)}</strong></div>`}
    <div class="oasis-label" style="margin-bottom:8px">Karma Category</div>
    <div class="oasis-karma-selector">${categories.map(c=>`<div class="oasis-karma-opt" data-val="${oasisEscapeHtml(c.v)}">${oasisEscapeHtml(c.l)}</div>`).join('')}</div>
    <div class="oasis-field"><label class="oasis-label">Amount</label><input class="oasis-input" id="oasis-vk-amt" type="number" min="1" max="100" value="10" /></div>
    <div class="oasis-field"><label class="oasis-label">Reason (optional)</label><textarea class="oasis-textarea" id="oasis-vk-reason" placeholder="Why are you awarding this karma?"></textarea></div>
    <button class="oasis-btn" id="oasis-vk-submit">Award Karma ⚡</button>`;
  }
  async _doVote() {
    const msgEl = this._overlay.querySelector('#oasis-vk-msg');
    const btn = this._overlay.querySelector('#oasis-vk-submit');
    const selected = this._overlay.querySelector('.oasis-karma-opt.selected');
    const amount = +this._overlay.querySelector('#oasis-vk-amt').value;
    const reason = this._overlay.querySelector('#oasis-vk-reason').value.trim();
    const avatarId = this._targetAvatarId || (this._overlay.querySelector('#oasis-vk-user')?.value.trim());
    if (!selected) { msgEl.innerHTML = '<div class="oasis-msg oasis-msg-error">Please select a karma category.</div>'; return; }
    if (!avatarId) { msgEl.innerHTML = '<div class="oasis-msg oasis-msg-error">Please enter an avatar username.</div>'; return; }
    btn.textContent = 'Submitting…'; btn.disabled = true;
    try {
      const res = await fetch(`${this._apiUrl}/api/karma/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ avatarId, karmaType: selected.dataset.val, karmaAmount: amount, reason }) });
      const data = await res.json();
      if (!res.ok || data.isError) throw new Error(data.message || 'Vote failed');
      msgEl.innerHTML = `<div class="oasis-msg oasis-msg-success">+${oasisEscapeHtml(amount)} karma awarded!</div>`;
      if (this._onVote) this._onVote(data);
      btn.textContent = 'Submitted!';
    } catch (e) { msgEl.innerHTML = `<div class="oasis-msg oasis-msg-error">${oasisEscapeHtml(e.message)}</div>`; btn.textContent = 'Award Karma ⚡'; btn.disabled = false; }
  }
  close() { if (!this._overlay) return; const el = this._overlay; this._overlay = null; el.classList.remove('is-open'); el.addEventListener('transitionend', () => el.remove(), { once: true }); if (this._onClose) this._onClose(); }
  _render(c) { c.innerHTML = `<div class="oasis-popup-body">${this._buildBody()}</div>`; }
  destroy() { this.close(); }
}
window.OasisVoteKarma = OasisVoteKarma;
