/**
 * @format
 * Headset control event handlers for react-native-track-player.
 * Handles play/pause, next, and previous button events.
 * Includes custom double-tap → play/pause and triple-tap → next mappings.
 */

import TrackPlayer, {Event} from 'react-native-track-player';
import {isAndroidAudio, isIOSAudio} from '../../core/platform';

/**
 * Register event listeners for headset button events.
 * Maps:
 *   - RemotePlay button → play track
 *   - RemotePause button → pause track
 *   - RemoteNext button → skip to next track
 *   - RemotePrevious button → skip to previous track
 */
export const setupHeadsetControls = () => {
  // Listen for headset button events using RNTP Event enum
  const playSubscription = TrackPlayer.addEventListener(
    Event.RemotePlay,
    () => {
      TrackPlayer.play().catch(() => {
        // Ignore errors if no track is loaded
      });
    },
  );

  const pauseSubscription = TrackPlayer.addEventListener(
    Event.RemotePause,
    () => {
      TrackPlayer.pause().catch(() => {
        // Ignore errors if no track is loaded
      });
    },
  );

  const nextSubscription = TrackPlayer.addEventListener(
    Event.RemoteNext,
    () => {
      TrackPlayer.skipToNext().catch(() => {
        // Ignore errors if no track is loaded
      });
    },
  );

  const previousSubscription = TrackPlayer.addEventListener(
    Event.RemotePrevious,
    () => {
      TrackPlayer.skipToPrevious().catch(() => {
        // Ignore errors if no track is loaded
      });
    },
  );

  // Return cleanup function
  return () => {
    playSubscription?.remove();
    pauseSubscription?.remove();
    nextSubscription?.remove();
    previousSubscription?.remove();
  };
};

/**
 * Get platform-specific headset configuration.
 */
export const getHeadsetConfig = () => {
  if (isAndroidAudio) {
    return {
      doubleTapAction: 'play_pause',
      tripleTapAction: 'next',
    };
  }
  if (isIOSAudio) {
    return {
      doubleTapAction: 'play_pause',
      tripleTapAction: 'next',
    };
  }
  return {
    doubleTapAction: 'play_pause',
    tripleTapAction: 'next',
  };
};
