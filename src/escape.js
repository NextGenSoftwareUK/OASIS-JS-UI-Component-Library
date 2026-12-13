// @oasisomniverse/js - shared escape helpers.
// Every widget that builds markup from API data (names, emails, descriptions, NFT names ...) wraps each
// interpolated value in oasisEscapeHtml(...) so the value is shown as text and never parsed as HTML.
// Every id placed into a request path goes through oasisPathSegment(...) (see below).
// Load this file before any widget (src/index.js imports it first; with individual files, add it first).
(function (root) {
  if (typeof root.oasisEscapeHtml !== 'function') {
    var MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
    root.oasisEscapeHtml = function oasisEscapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"'`]/g, function (c) { return MAP[c]; });
    };
  }

  // Encodes one id for a request path, the same rule as the WEB4-WEB10 SDKs: a value that is empty, "." or "..",
  // or that contains "/" or "\" once decoded (also when encoded more than once), throws instead of letting the
  // URL parser move the request to another route with the user's session.
  if (typeof root.oasisPathSegment !== 'function') {
    root.oasisPathSegment = function oasisPathSegment(value) {
      var raw = String(value == null ? '' : value);
      var decoded = raw;
      for (var i = 0; i < 5; i++) {
        var next;
        try { next = decodeURIComponent(decoded); } catch (e) { break; }
        if (next === decoded) break;
        decoded = next;
      }
      if (decoded === '' || decoded === '.' || decoded === '..' || /[\/\\]/.test(decoded)) {
        throw new Error('Invalid id for a request path: it must not be empty, "." or "..", or contain "/" or "\\"');
      }
      return encodeURIComponent(raw);
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
