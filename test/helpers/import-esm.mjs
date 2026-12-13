// Imports src/index.esm.js the way a bundler-free ES module app would, with jsdom standing in for the browser,
// and prints what it exports. Run in a child process by test/build.test.js so the globals stay out of the test runner.
import { JSDOM } from 'jsdom';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://example.test/', pretendToBeVisual: true });
globalThis.window = globalThis;
for (const k of ['document', 'HTMLElement', 'customElements', 'navigator', 'localStorage', 'sessionStorage', 'requestAnimationFrame', 'getComputedStyle']) {
  if (!(k in globalThis)) globalThis[k] = dom.window[k];
}
const entry = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'index.esm.js');
const m = await import(pathToFileURL(entry).href);
const modal = new m.OasisModal({ title: 'T', content: '<p id="x">hello</p>' });
process.stdout.write(JSON.stringify({
  names: Object.keys(m),
  undefinedNames: Object.keys(m).filter((n) => m[n] === undefined),
  escaped: m.oasisEscapeHtml('<b>'),
  modalContent: modal._el.querySelector('#x') && modal._el.querySelector('#x').textContent
}));
