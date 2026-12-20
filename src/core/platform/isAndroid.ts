/**
 * @format
 * Platform check — is the current environment Android?
 * Uses user agent for detection (fallback when react-native Platform is unavailable).
 */

export const isAndroid =
  typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
export const isIOS =
  typeof navigator !== 'undefined' &&
  /iPhone|iPad|iPod/i.test(navigator.userAgent);
