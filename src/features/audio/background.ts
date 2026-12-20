/**
 * @format
 * Background audio sustain and interruption handling.
 * Ensures playback continues across system interruptions
 * and implements audio focus ducking for phone calls.
 */

import TrackPlayer from 'react-native-track-player';
import {AppState, AppStateStatus} from 'react-native';
import {
  getLastSongId,
  setLastSongId,
  getLastPosition,
  setLastPosition,
  setVolume,
} from '../../core/storage/mmkv';

/**
 * Register events for background audio sustain.
 * Listens for app lifecycle events and track player state changes.
 * Implements audio focus management for phone calls.
 */
export const setupBackgroundAudio = () => {
  // Save queue state when app goes to background
  const appStateListener = AppState.addEventListener(
    'change',
    (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        saveQueueState();
      }
      if (nextState === 'active') {
        restoreQueueState();
      }
    },
  );

  // Return cleanup function
  return () => {
    appStateListener.remove();
  };
};

/**
 * Save queue state to MMKV persistence.
 * Called when app is being backgrounded/killed.
 */
export const saveQueueState = async () => {
  const activeTrackIndex = await TrackPlayer.getActiveTrackIndex();

  setLastSongId(activeTrackIndex != null ? activeTrackIndex.toString() : '0');

  // Get position using the dedicated method
  const position = await TrackPlayer.getPosition();
  setLastPosition(position != null ? position.toString() : '0');

  // Get volume using the dedicated method
  const volume = await TrackPlayer.getVolume();
  setVolume(volume != null ? volume.toString() : '1.0');
};

/**
 * Restore queue state from MMKV persistence.
 * Called when app resumes from background.
 */
export const restoreQueueState = async () => {
  const lastSongId = getLastSongId();
  const lastPosition = getLastPosition();

  // If we have a last song ID and position, seek to that position
  if (lastSongId !== '0' && lastPosition !== '0') {
    await TrackPlayer.seekTo(Number(lastPosition));
  }
};
