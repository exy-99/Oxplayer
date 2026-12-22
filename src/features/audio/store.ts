/** @format */

import {create} from 'zustand';
import {DEFAULT_SAMPLE_FORMAT, SAMPLE_TRACKS} from './samples';
import type {
  PlaybackError,
  PlaybackStatus,
  PlaybackTrack,
  SampleFormat,
  SetupState,
} from './types';

export interface PlaybackStateData {
  setupState: SetupState;
  status: PlaybackStatus;
  currentFormat: SampleFormat;
  currentTrack: PlaybackTrack | null;
  position: number;
  duration: number;
  error: PlaybackError | null;
  lastSeekPosition: number | null;
}

export interface PlaybackStoreState extends PlaybackStateData {
  setSetupState: (setupState: SetupState) => void;
  setStatus: (status: PlaybackStatus) => void;
  setCurrentFormat: (format: SampleFormat) => void;
  setCurrentTrack: (track: PlaybackTrack | null) => void;
  setProgress: (position: number, duration: number) => void;
  setDuration: (duration: number) => void;
  setError: (error: PlaybackError | null) => void;
  setLastSeekPosition: (position: number | null) => void;
  resetForLoad: (format: SampleFormat) => void;
  reset: () => void;
}

export const initialPlaybackState: PlaybackStateData = {
  setupState: 'idle',
  status: 'idle',
  currentFormat: DEFAULT_SAMPLE_FORMAT,
  currentTrack: null,
  position: 0,
  duration: 0,
  error: null,
  lastSeekPosition: null,
};

export const usePlaybackStore = create<PlaybackStoreState>()(set => ({
  ...initialPlaybackState,

  setSetupState: setupState => set({setupState}),

  setStatus: status => set({status}),

  setCurrentFormat: currentFormat => set({currentFormat}),

  setCurrentTrack: currentTrack => set({currentTrack}),

  setProgress: (position, duration) =>
    set(state => {
      const nextDuration = Number.isFinite(duration)
        ? Math.max(0, duration)
        : state.duration;
      let nextPosition = Number.isFinite(position)
        ? Math.max(0, position)
        : state.position;
      if (nextDuration > 0) {
        nextPosition = Math.min(nextPosition, nextDuration);
      }
      return {position: nextPosition, duration: nextDuration};
    }),

  setDuration: duration => {
    if (!Number.isFinite(duration) || duration < 0) {
      return;
    }
    set({duration});
  },

  setError: error => set({error}),

  setLastSeekPosition: lastSeekPosition => set({lastSeekPosition}),

  resetForLoad: format =>
    set({
      currentFormat: format,
      currentTrack: {format, title: SAMPLE_TRACKS[format].title},
      status: 'loading',
      position: 0,
      duration: 0,
      error: null,
      lastSeekPosition: null,
    }),

  reset: () => set({...initialPlaybackState}),
}));

export const selectIsPlaying = (state: PlaybackStoreState): boolean =>
  state.status === 'playing';

export const selectIsBlockingError = (state: PlaybackStoreState): boolean =>
  state.error !== null && state.error.code !== 'seek_failed';
