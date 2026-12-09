# Changelog

## Unreleased

### Changed (security)
- Messaging: `<oasis-messaging>` and `<oasis-chat-widget>` now create their engine with end-to-end encryption
  `'required'` by default (before, they used the engine default, plain text). A message to a recipient who has not
  published a device key is not sent: it is marked failed with an error. Opt out explicitly with
  `encryption="whenAvailable"` or `encryption="off"` (local tests only). An unknown value throws instead of falling back
  to a weaker mode. `messagingEncryption()` is exported from `@oasisomniverse/js/messaging`.
- The `@oasisomniverse/web4-api` peer range is now `>=2.2.0`, the first published version with the `encryption` option.

### Added
- Unit tests for the messaging widgets: `npm test` (vitest and jsdom).
