import { describe, expect, it } from 'vitest';
import { messagingEncryption } from '../src/messaging-encryption.js';

describe('messagingEncryption', () => {
  it("defaults to 'required' when the host sets nothing", () => {
    expect(messagingEncryption(undefined)).toBe('required');
    expect(messagingEncryption(null)).toBe('required');
  });

  it('keeps an explicit choice', () => {
    for (const mode of ['required', 'whenAvailable', 'off']) expect(messagingEncryption(mode)).toBe(mode);
  });

  it('refuses an unknown value instead of downgrading it', () => {
    expect(() => messagingEncryption('none')).toThrow(/Unknown messaging encryption/);
    expect(() => messagingEncryption('')).toThrow(/Unknown messaging encryption/);
    expect(() => messagingEncryption(true)).toThrow(/Unknown messaging encryption/);
  });
});
