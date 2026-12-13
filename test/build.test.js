'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { widgetFiles, problems } = require('../scripts/build.js');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const ESM_FILES = new Set(['index.js', 'index.esm.js', 'messaging-widgets.js', 'oasis-messaging.js', 'oasis-chat-widget.js']);

test('npm run build output is current and src/index.js loads escape.js and every widget', () => {
  assert.deepEqual(problems(), []);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'build.js'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('every file in src parses (widgets as classic scripts, entry points as ES modules)', () => {
  for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith('.js'))) {
    const file = path.join(SRC, f);
    if (ESM_FILES.has(f)) {
      const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(file, 'utf8'), encoding: 'utf8' });
      assert.equal(r.status, 0, `${f}: ${r.stderr}`);
    } else {
      assert.doesNotThrow(() => new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file }), f);
    }
  }
});

test('the ES module entry exports every widget by name', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'helpers', 'import-esm.mjs')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.undefinedNames, []);
  assert.equal(out.names.length, widgetFiles().length + 2);
  for (const n of ['OasisLogin', 'OasisModal', 'OasisKarmaToast', 'OasisViewAvatar', 'oasisEscapeHtml', 'oasisPathSegment']) assert.ok(out.names.includes(n), n);
  assert.equal(out.escaped, '&lt;b&gt;');
  assert.equal(out.modalContent, 'hello');
});
