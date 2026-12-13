// @oasisomniverse/js - shared HTML escape helper.
// Every widget that builds markup from API data (names, emails, descriptions, NFT names ...) wraps each
// interpolated value in oasisEscapeHtml(...) so the value is shown as text and never parsed as HTML.
// Load this file before any widget (src/index.js imports it first; with individual files, add it first).
(function (root) {
  if (typeof root.oasisEscapeHtml === 'function') return;
  var MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
  root.oasisEscapeHtml = function oasisEscapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"'`]/g, function (c) { return MAP[c]; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
