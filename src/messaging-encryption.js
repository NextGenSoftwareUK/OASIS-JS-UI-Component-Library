const MODES = ['required', 'whenAvailable', 'off'];

/**
 * End-to-end encryption mode for a controller these widgets create. 'required' (the default) never sends plain text:
 * a message to someone who has not published a device key stays unsent with an error. A host opts out only by
 * asking for it: encryption="whenAvailable" (plain text when a recipient has no key) or encryption="off" (local tests).
 * An unknown value throws instead of being treated as a weaker mode.
 */
export function messagingEncryption(value) {
  if (value === undefined || value === null) return 'required';
  if (!MODES.includes(value)) {
    throw new Error(`Unknown messaging encryption "${value}": use 'required', 'whenAvailable' or 'off'.`);
  }
  return value;
}
