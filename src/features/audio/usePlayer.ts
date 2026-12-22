/** @format */

import {useCallback} from 'react';
import {
  loadSample,
  pause as pausePlayback,
  play as playPlayback,
  reloadSample as reloadSampleAction,
  retrySeek as retrySeekAction,
  retrySetup as retrySetupAction,
  seekBy as seekByAction,
  seekTo as seekToAction,
} from './player';
import {usePlaybackStore} from './store';
import type {
  PlaybackError,
  PlaybackStatus,
  PlaybackTrack,
  SampleFormat,
  SetupState,
} from './types';

export interface UsePlayerResult {
  setupState: SetupState;
  status: PlaybackStatus;
  currentFormat: SampleFormat;
  currentTrack: PlaybackTrack | null;
  position: number;
  duration: number;
  error: PlaybackError | null;
  isPlaying: boolean;
  isBlockingError: boolean;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekBy: (deltaSeconds: number) => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  retrySeek: () => Promise<void>;
  retrySetup: () => Promise<void>;
  reloadSample: () => Promise<void>;
  selectFormat: (format: SampleFormat) => Promise<void>;
}

/**
 * UI-facing playback hook exposing store state, derived flags, and stable
 * action wrappers.
 */
export const usePlayer = (): UsePlayerResult => {
  const setupState = usePlaybackStore(state => state.setupState);
  const status = usePlaybackStore(state => state.status);
  const currentFormat = usePlaybackStore(state => state.currentFormat);
  const currentTrack = usePlaybackStore(state => state.currentTrack);
  const position = usePlaybackStore(state => state.position);
  const duration = usePlaybackStore(state => state.duration);
  const error = usePlaybackStore(state => state.error);

  const isPlaying = status === 'playing';
  const isBlockingError = error !== null && error.code !== 'seek_failed';

  const play = useCallback(() => playPlayback(), []);
  const pause = useCallback(() => pausePlayback(), []);
  const togglePlayPause = useCallback(async () => {
    if (usePlaybackStore.getState().status === 'playing') {
      await pausePlayback();
    } else {
      await playPlayback();
    }
  }, []);
  const seekBy = useCallback(
    (deltaSeconds: number) => seekByAction(deltaSeconds),
    [],
  );
  const seekTo = useCallback(
    (positionSeconds: number) => seekToAction(positionSeconds),
    [],
  );
  const retrySeek = useCallback(() => retrySeekAction(), []);
  const retrySetup = useCallback(() => retrySetupAction(), []);
  const reloadSample = useCallback(() => reloadSampleAction(), []);
  const selectFormat = useCallback(
    (format: SampleFormat) => loadSample(format),
    [],
  );

  return {
    setupState,
    status,
    currentFormat,
    currentTrack,
    position,
    duration,
    error,
    isPlaying,
    isBlockingError,
    play,
    pause,
    togglePlayPause,
    seekBy,
    seekTo,
    retrySeek,
    retrySetup,
    reloadSample,
    selectFormat,
  };
};
