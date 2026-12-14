'use strict';

// Loads the package the way a consumer does: pack it, install the tarball into a node_modules folder and import
// '@oasisomniverse/js' through its "exports". Also checks that every file package.json points at exists and ships.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

/** Every file path (not a pattern) that package.json points at: main, module and each export target. */
function referencedTargets() {
  const out = [];
  const walk = (key, v) => {
    if (typeof v === 'string') out.push({ key, target: v });
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(`${key}.${k}`, x);
  };
  walk('main', pkg.main);
  walk('module', pkg.module);
  walk('exports', pkg.exports);
  return out;
}

test('every path in main, module and exports exists and is a plain file path', () => {
  const targets = referencedTargets();
  assert.ok(targets.length >= 3);
  for (const { key, target } of targets) {
    assert.ok(!target.includes('*'), `${key}: pattern ${target} (a subpath pattern needs a real folder behind it)`);
    assert.ok(fs.existsSync(path.join(ROOT, target)), `${key} points at ${target}, which does not exist`);
  }
});

test('the package is ES-module only: no require condition, and every entry is an ES module', () => {
  const walkKeys = (v, keys = []) => {
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { keys.push(k); walkKeys(x, keys); }
    return keys;
  };
  assert.ok(!walkKeys(pkg.exports).includes('require'), 'exports must not offer a require condition');
  for (const { key, target } of referencedTargets().filter((t) => t.target.endsWith('.js'))) {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(path.join(ROOT, target), 'utf8'), encoding: 'utf8' });
    assert.equal(r.status, 0, `${key} (${target}) is not an ES module: ${r.stderr}`);
  }
  const srcPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'package.json'), 'utf8'));
  assert.equal(srcPkg.type, 'module', 'src/package.json must mark the entry files as ES modules');
});

test('the packed tarball contains every referenced file and escape.js, and importing it by name works', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oasis-js-pack-'));
  try {
    const pack = spawnSync('npm', ['pack', '--json', '--pack-destination', tmp], { cwd: ROOT, encoding: 'utf8', shell: true });
    assert.equal(pack.status, 0, pack.stderr);
    const info = JSON.parse(pack.stdout)[0];
    const shipped = new Set(info.files.map((f) => f.path));
    for (const { key, target } of referencedTargets()) {
      assert.ok(shipped.has(target.replace(/^\.\//, '')), `${key} points at ${target}, which is not in the tarball`);
    }
    for (const f of ['src/escape.js', 'src/index.js', 'src/index.esm.js', 'src/package.json']) assert.ok(shipped.has(f), `${f} is not in the tarball`);

    const dest = path.join(tmp, 'app', 'node_modules', '@oasisomniverse', 'js');
    fs.mkdirSync(dest, { recursive: true });
    const untar = spawnSync('tar', ['-xzf', info.filename, '-C', path.relative(tmp, dest).split(path.sep).join('/'), '--strip-components=1'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(untar.status, 0, untar.stderr);

    const consumer = path.join(tmp, 'app', 'consumer.mjs');
    fs.writeFileSync(consumer, `
import { JSDOM } from ${JSON.stringify(pathToFileURL(require.resolve('jsdom')).href)};
const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://example.test/' });
globalThis.window = globalThis;
for (const k of ['document', 'HTMLElement', 'customElements', 'navigator', 'localStorage', 'sessionStorage', 'requestAnimationFrame', 'getComputedStyle']) {
  if (!(k in globalThis)) globalThis[k] = dom.window[k];
}
const m = await import('@oasisomniverse/js');
const messaging = import.meta.resolve('@oasisomniverse/js/messaging');
process.stdout.write(JSON.stringify({
  hasLogin: typeof m.OasisLogin, escaped: m.oasisEscapeHtml('<b>'), segment: m.oasisPathSegment('a b'), messaging
}));
`);
    const run = spawnSync(process.execPath, [consumer], { cwd: path.join(tmp, 'app'), encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    const out = JSON.parse(run.stdout);
    assert.equal(out.hasLogin, 'function');
    assert.equal(out.escaped, '&lt;b&gt;');
    assert.equal(out.segment, 'a%20b');
    assert.ok(fs.existsSync(new URL(out.messaging)), 'the ./messaging export resolves to a file that exists');

    const widgetPath = spawnSync(process.execPath, ['-e', "import('@oasisomniverse/js/widgets/login').then(()=>process.exit(0),(e)=>{console.log(e.code);process.exit(1)})"], { cwd: path.join(tmp, 'app'), encoding: 'utf8' });
    assert.equal(widgetPath.status, 1, 'there is no ./widgets/* subpath');
    assert.match(widgetPath.stdout, /ERR_PACKAGE_PATH_NOT_EXPORTED/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
