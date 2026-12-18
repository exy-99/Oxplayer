/** @format */
/**
 * Barrel export for the platform abstraction layer.
 *
 * Platform checks are re-exported from their platform-specific modules so
 * feature and UI code can gate Android/iOS behavior without importing native
 * modules directly.
 */

import {Platform} from 'react-native';

/**
 * True when the current platform is Android.
 */
export {isAndroid} from './isAndroid';

/**
 * True when the current platform is iOS.
 */
export {isIOS} from './isIOS';

/**
 * Android platform guard for audio workflows.
 */
export const isAndroidAudio = Platform.OS === 'android';

/**
 * iOS platform guard for audio workflows.
 */
export const isIOSAudio = Platform.OS === 'ios';
