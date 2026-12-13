'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const SRC = path.join(__dirname, '..', 'src');

function load(...files) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.test/' });
  for (const f of ['escape.js', ...files]) dom.window.eval(fs.readFileSync(path.join(SRC, f), 'utf8'));
  return dom;
}
const settle = (dom, ms = 30) => new Promise((r) => dom.window.setTimeout(r, ms));

/**
 * Every value interpolated into a request URL built on this._apiUrl must be encoded: oasisPathSegment(...) in the
 * path (encodeURIComponent leaves ".." alone), oasisPathSegment(...) or encodeURIComponent(...) in the query.
 * Returns the offending interpolations as "file:line expr".
 */
function findUnencodedUrlParts(file, s) {
  s = s.replace(/\r\n/g, '\n');
  const out = [];
  const tpl = /`\$\{this\._apiUrl\}((?:[^`\\]|\\.)*)`/g; let m;
  while ((m = tpl.exec(s))) {
    const body = m[1]; let i = 0;
    while ((i = body.indexOf('${', i)) >= 0) {
      let d = 1, j = i + 2;
      while (j < body.length && d > 0) { if (body[j] === '{') d++; else if (body[j] === '}') d--; j++; }
      const expr = body.slice(i + 2, j - 1).trim();
      // Drop encoded calls and string literals; what is left may only be a condition choosing between them.
      let rest = expr;
      const inPath = !body.slice(0, i).includes('?') && !/'\?/.test(expr);
      for (let k = 0; k < 5; k++) rest = rest.replace(/oasisPathSegment\((?:[^()]|\([^()]*\))*\)/g, 'E');
      if (!inPath) for (let k = 0; k < 5; k++) rest = rest.replace(/encodeURIComponent\((?:[^()]|\([^()]*\))*\)/g, 'E');
      rest = rest.replace(/'[^']*'|"[^"]*"/g, "''").replace(/''\s*\+\s*/g, '').replace(/\s+/g, ' ');
      const ok = rest === 'E' || /^[\w$.!]+ \? (E|'') : (E|'')$/.test(rest);
      if (!ok) out.push(`${file}:${s.slice(0, m.index).split('\n').length} ${expr}`);
      i = j;
    }
  }
  return out;
}

test('oasisPathSegment encodes ids and refuses traversal', () => {
  const seg = load().window.oasisPathSegment;
  assert.equal(seg('3f2504e0-4f89-11d3-9a0c-0305e82c3301'), '3f2504e0-4f89-11d3-9a0c-0305e82c3301');
  assert.equal(seg('a b&c'), 'a%20b%26c');
  assert.equal(seg(42), '42');
  assert.equal(seg('eosio.token'), 'eosio.token');
  for (const bad of ['', '.', '..', 'a/b', 'a\\b', '%2e%2e', '%252e%252e', '%2F', '..%2Fadmin', null, undefined]) {
    assert.throws(() => seg(bad), /Invalid id/, JSON.stringify(bad));
  }
});

test('every value in a widget request URL is encoded', () => {
  const bad = [];
  for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith('.js'))) bad.push(...findUnencodedUrlParts(f, fs.readFileSync(path.join(SRC, f), 'utf8')));
  assert.deepEqual(bad, []);
});

test('the URL check catches an unencoded value', () => {
  assert.equal(findUnencodedUrlParts('x', 'fetch(`${this._apiUrl}/api/avatar/${this._id}`)').length, 1);
  assert.equal(findUnencodedUrlParts('x', "fetch(`${this._apiUrl}/api/x?p=${a ? '&q=' + a : ''}`)").length, 1);
  assert.equal(findUnencodedUrlParts('x', 'fetch(`${this._apiUrl}/api/avatar/${encodeURIComponent(this._id)}`)').length, 1, 'encodeURIComponent is not enough in the path');
  assert.equal(findUnencodedUrlParts('x', 'fetch(`${this._apiUrl}/api/avatar/${oasisPathSegment(this._id)}`)').length, 0);
  assert.equal(findUnencodedUrlParts('x', 'fetch(`${this._apiUrl}/api/x?q=${encodeURIComponent(q)}`)').length, 0);
  assert.equal(findUnencodedUrlParts('x', "fetch(`${this._apiUrl}/api/x${a ? '?p=' + encodeURIComponent(a) : ''}`)").length, 0);
});

test('view-avatar with a traversal id sends no request', async () => {
  const dom = load('view-avatar.js');
  const calls = [];
  dom.window.fetch = async (u) => { calls.push(u); return { json: async () => ({ result: {} }) }; };
  const w = new dom.window.OasisViewAvatar({ avatarId: '..' });
  w.open();
  await settle(dom);
  assert.deepEqual(calls, []);
  const ok = new dom.window.OasisViewAvatar({ avatarId: 'a b' });
  ok.open();
  await settle(dom);
  assert.deepEqual(calls, ['https://api.web4.oasisomniverse.one/api/avatar/a%20b']);
});

test('manage-data never deletes through a hostile id from the API', async () => {
  const dom = load('manage-data.js');
  const calls = [];
  dom.window.confirm = () => true;
  dom.window.fetch = async (u, init) => { calls.push(`${(init && init.method) || 'GET'} ${u}`); return { json: async () => ({ result: [{ id: '../avatar/victim', key: 'k' }] }) }; };
  const w = new dom.window.OasisManageData({});
  w.open();
  await settle(dom);
  w._overlay.querySelector('[data-del]').click();
  await settle(dom);
  assert.deepEqual(calls.filter((c) => c.startsWith('DELETE')), []);
  assert.match(w._overlay.textContent, /Failed to delete the entry/);
});
