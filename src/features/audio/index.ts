/**
 * @format
 * Barrel export for audio module.
 * Re-exports public API from core/platform, playback store, player service,
 * and the usePlayer hook.
 */

import {isAndroidAudio, isIOSAudio} from '../../core/platform';
export {isAndroidAudio, isIOSAudio};

export {usePlayer} from './usePlayer';
export type {UsePlayerResult} from './usePlayer';

export {
  setupPlayback,
  loadSample,
  selectFormat,
  play,
  pause,
  togglePlayPause,
  seekTo,
  seekBy,
  retrySeek,
  retrySetup,
  reloadSample,
} from './player';

export {
  usePlaybackStore,
  initialPlaybackState,
  selectIsPlaying,
  selectIsBlockingError,
} from './store';
export type {PlaybackStoreState} from './store';

export {SAMPLE_TRACKS, DEFAULT_SAMPLE_FORMAT} from './samples';

export {
  audioMessages,
  getMessage,
  errorMessageKeys,
  formatLabelKeys,
  formatAccessibilityLabelKeys,
} from './messages';
export type {AudioMessageKey} from './messages';

export {formatTime} from './formatTime';

export type {
  SampleFormat,
  PlaybackStatus,
  SetupState,
  PlaybackErrorCode,
  PlaybackError,
  SampleTrack,
  PlaybackTrack,
} from './types';
