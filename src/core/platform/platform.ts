/**
 * @format
 * Platform abstraction constants and utilities.
 * Provides isAndroid and isIOS checks for platform-specific code.
 * All platform-specific code should be gated behind these checks.
 */

export const isAndroid =
  typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
export const isIOS =
  typeof navigator !== 'undefined' &&
  /iPhone|iPad|iPod/i.test(navigator.userAgent);
