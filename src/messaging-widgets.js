// @oasisomniverse/js/messaging — offline-first messaging widgets (registers <oasis-messaging> and <oasis-chat-widget>).
// Separate entry so the main bundle keeps its zero-dependency, drop-in style: only apps that import this
// need @oasisomniverse/web4-api >= 2.2.0 (and an ES module bundler or import map).
export { OasisMessagingElement } from './oasis-messaging.js';
export { OasisChatWidgetElement } from './oasis-chat-widget.js';
export { messagingEncryption } from './messaging-encryption.js';
