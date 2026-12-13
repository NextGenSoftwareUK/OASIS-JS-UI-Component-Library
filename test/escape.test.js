'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { findUnescaped } = require('./helpers/find-unescaped.js');

const SRC = path.join(__dirname, '..', 'src');
const EVIL = '<img src=x onerror="window.__pwned=1">';

function load(...files) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.test/' });
  for (const f of ['escape.js', ...files]) dom.window.eval(fs.readFileSync(path.join(SRC, f), 'utf8'));
  return dom;
}

// Every key a widget reads is set to the hostile string.
const KEYS = ['username', 'name', 'email', 'description', 'collection', 'creator', 'chain', 'category', 'version', 'firstName', 'lastName', 'title', 'type', 'status', 'currency', 'price', 'bio'];
const hostile = () => Object.fromEntries(KEYS.map((k) => [k, EVIL]));

async function settle(dom, ms = 30) { await new Promise((r) => dom.window.setTimeout(r, ms)); }

function assertShownAsText(dom, overlay) {
  assert.equal(overlay.querySelector('img'), null, 'no element may be created from API data');
  assert.equal(dom.window.__pwned, undefined);
  assert.ok(overlay.textContent.includes('<img src=x'), 'the markup is displayed as text');
}

test('oasisEscapeHtml escapes markup, quotes and null', () => {
  const dom = load();
  const esc = dom.window.oasisEscapeHtml;
  assert.equal(esc('<a href="x" b=\'y\'>&`'), '&lt;a href=&quot;x&quot; b=&#39;y&#39;&gt;&amp;&#96;');
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
  assert.equal(esc(0), '0');
  assert.equal(esc('plain text 123'), 'plain text 123');
});

test('search-avatars shows hostile names and emails as text', async () => {
  const dom = load('search-avatars.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: [hostile()] }) });
  const w = new dom.window.OasisSearchAvatars({});
  w.open();
  w._overlay.querySelector('#oasis-sa-q').value = 'x';
  await w._search();
  assertShownAsText(dom, w._overlay);
});

test('search-oasis-nft shows hostile NFT names as text', async () => {
  const dom = load('search-oasis-nft.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: [hostile()] }) });
  const w = new dom.window.OasisSearchOasisNft({});
  w.open();
  w._overlay.querySelector('#oasis-snft-q').value = 'x';
  await w._doSearch();
  assertShownAsText(dom, w._overlay);
});

test('search-oapp shows hostile OAPP data as text', async () => {
  const dom = load('search-oapp.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: [hostile()] }) });
  const w = new dom.window.OasisSearchOAPP({});
  w.open();
  w._overlay.querySelector('#oasis-soapp-q').value = 'x';
  await w._search();
  assertShownAsText(dom, w._overlay);
});

test('view-oasis-nft shows hostile name and description as text', async () => {
  const dom = load('view-oasis-nft.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: hostile() }) });
  const w = new dom.window.OasisViewOasisNft({ nftId: '1' });
  w.open();
  await settle(dom);
  assertShownAsText(dom, w._overlay);
});

test('view-avatar shows hostile username and description as text', async () => {
  const dom = load('view-avatar.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: hostile() }) });
  const w = new dom.window.OasisViewAvatar({ avatarId: '1' });
  w.open();
  await settle(dom);
  assertShownAsText(dom, w._overlay);
});

test('view-karma shows hostile leaderboard usernames as text', async () => {
  const dom = load('view-karma.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: [hostile()] }) });
  const w = new dom.window.OasisViewKarma({});
  w.open();
  await settle(dom);
  assertShownAsText(dom, w._overlay);
});

test('the finder reports an unescaped interpolation (the lint can fail)', () => {
  assert.equal(findUnescaped('el.innerHTML = `<b>${a.name}</b>`;').unescaped.length, 1);
  assert.equal(findUnescaped('el.innerHTML = `<b>${oasisEscapeHtml(a.name)}</b>`;').unescaped.length, 0);
  assert.equal(findUnescaped("el.insertAdjacentHTML('beforeend', `<b>${text}</b>`);").unescaped.length, 1);
});

test('numbers, zero and plain text from the API still render', async () => {
  const dom = load('view-avatar.js');
  dom.window.fetch = async () => ({ json: async () => ({ result: { username: 'bob', firstName: 'Bo', karma: 0, level: 5, xp: 12, description: 'Fish & chips' } }) });
  const w = new dom.window.OasisViewAvatar({ avatarId: '1' });
  w.open();
  await settle(dom);
  const vals = [...w._overlay.querySelectorAll('.oasis-stat-val')].map((e) => e.textContent);
  assert.deepEqual(vals, ['0', '5', '12']);
  assert.match(w._overlay.textContent, /@bob/);
  assert.match(w._overlay.textContent, /Fish & chips/);
});

test('OasisModal renders its content option as markup and escapes the title', () => {
  const dom = load('oasis-modal.js');
  const m = new dom.window.OasisModal({ title: EVIL, content: '<p id="from-integrator">Hello</p>' });
  assert.equal(m._el.querySelector('#from-integrator').textContent, 'Hello');
  assert.equal(m._el.querySelector('.oasis-modal-title img'), null);
  assert.ok(m._el.querySelector('.oasis-modal-title').textContent.includes('<img src=x'));
});

test('avatar-connect opens a working login form in OasisModal', () => {
  const dom = load('oasis-modal.js', 'avatar-connect.js');
  const container = dom.window.document.createElement('div');
  dom.window.document.body.appendChild(container);
  const w = new dom.window.OasisAvatarConnect({ container });
  container.querySelector('.oac-login-btn').click();
  assert.ok(dom.window.document.getElementById('oac-submit'), 'the Beam In button is a real element, not escaped text');
  assert.ok(dom.window.document.getElementById('oac-password'));
  assert.ok(w);
});

test('the finder also reports sinks it cannot see into', () => {
  const n = (src) => findUnescaped(src).unescaped.length;
  assert.equal(n("el.innerHTML = '<b>' + a.name + '</b>';"), 1, 'string concatenation');
  assert.equal(n('el.innerHTML = data.html;'), 1, 'a property');
  assert.equal(n('el.innerHTML = this._render(x);'), 1, 'a call');
  assert.equal(n('function f(h) { el.innerHTML = h; }'), 1, 'a parameter');
  assert.equal(n('let html = ""; html += `<b>${a.name}</b>`; el.innerHTML = html;'), 1, 'a variable extended with +=');
  assert.equal(n("t.insertAdjacentHTML('beforeend', '<b>' + x);"), 1, 'insertAdjacentHTML with concatenation');
  assert.equal(n('m.setContent(`<b>${a.name}</b>`);'), 1, 'OasisModal.setContent');
  assert.equal(n('el.innerHTML = x.length ? `<b>${oasisEscapeHtml(a)}</b>` : "<i>none</i>";'), 0);
  assert.equal(n('let html = `<b>${oasisEscapeHtml(a)}</b>`; el.innerHTML = html;'), 0);
  assert.equal(n('el.innerHTML = html; // oasis-trusted-html: integrator markup'), 0);
});

test('no widget puts an unescaped value into innerHTML, outerHTML, insertAdjacentHTML or setContent', () => {
  const bad = [];
  for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith('.js'))) {
    const { unescaped } = findUnescaped(fs.readFileSync(path.join(SRC, f), 'utf8'));
    for (const u of unescaped) bad.push(`${f}:${u.line} ${u.text}`);
  }
  assert.deepEqual(bad, []);
});
