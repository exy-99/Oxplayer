/** @format */

import {
  initialPlaybackState,
  selectIsBlockingError,
  selectIsPlaying,
  usePlaybackStore,
} from '../../src/features/audio/store';
import {beforeEach, describe, expect, it} from '@jest/globals';

describe('playback store', () => {
  beforeEach(() => {
    usePlaybackStore.getState().reset();
  });

  it('starts from initialPlaybackState', () => {
    const state = usePlaybackStore.getState();

    expect({
      setupState: state.setupState,
      status: state.status,
      currentFormat: state.currentFormat,
      currentTrack: state.currentTrack,
      position: state.position,
      duration: state.duration,
      error: state.error,
      lastSeekPosition: state.lastSeekPosition,
    }).toEqual(initialPlaybackState);

    expect(initialPlaybackState).toEqual({
      setupState: 'idle',
      status: 'idle',
      currentFormat: 'mp3',
      currentTrack: null,
      position: 0,
      duration: 0,
      error: null,
      lastSeekPosition: null,
    });
  });

  it('updates only the targeted field for each mutator', () => {
    const store = usePlaybackStore.getState();

    store.setSetupState('ready');
    expect(usePlaybackStore.getState()).toMatchObject({
      setupState: 'ready',
      status: 'idle',
    });

    store.setStatus('loading');
    expect(usePlaybackStore.getState()).toMatchObject({
      setupState: 'ready',
      status: 'loading',
    });

    store.setCurrentFormat('aac');
    expect(usePlaybackStore.getState()).toMatchObject({
      currentFormat: 'aac',
      status: 'loading',
    });

    const track = {format: 'aac' as const, title: 'Oxplayer Sample (AAC)'};
    store.setCurrentTrack(track);
    expect(usePlaybackStore.getState()).toMatchObject({
      currentTrack: track,
      currentFormat: 'aac',
    });

    const error = {code: 'seek_failed' as const, lastSeekPosition: 10};
    store.setError(error);
    expect(usePlaybackStore.getState().error).toEqual(error);

    store.setLastSeekPosition(10);
    expect(usePlaybackStore.getState().lastSeekPosition).toBe(10);
  });

  it('sets progress and clamps or sanitizes invalid values', () => {
    const store = usePlaybackStore.getState();

    store.setProgress(5, 10);
    expect(usePlaybackStore.getState()).toMatchObject({
      position: 5,
      duration: 10,
    });

    store.setProgress(-5, 10);
    expect(usePlaybackStore.getState()).toMatchObject({
      position: 0,
      duration: 10,
    });

    store.setProgress(20, 10);
    expect(usePlaybackStore.getState()).toMatchObject({
      position: 10,
      duration: 10,
    });

    store.setProgress(5, 0);
    expect(usePlaybackStore.getState()).toMatchObject({
      position: 5,
      duration: 0,
    });

    store.setProgress(3, 10);
    store.setProgress(NaN, Infinity);
    const sanitized = usePlaybackStore.getState();
    expect(Number.isFinite(sanitized.position)).toBe(true);
    expect(Number.isFinite(sanitized.duration)).toBe(true);
    expect(sanitized.position).toBe(3);
    expect(sanitized.duration).toBe(10);
  });

  it('sets duration and ignores negative or non-finite values', () => {
    const store = usePlaybackStore.getState();

    store.setDuration(30);
    expect(usePlaybackStore.getState().duration).toBe(30);

    store.setDuration(-1);
    expect(usePlaybackStore.getState().duration).toBe(30);

    store.setDuration(NaN);
    expect(usePlaybackStore.getState().duration).toBe(30);

    store.setDuration(Infinity);
    expect(usePlaybackStore.getState().duration).toBe(30);
  });

  it('resets load fields while preserving setupState', () => {
    const store = usePlaybackStore.getState();
    store.setSetupState('ready');
    store.setProgress(12, 30);
    store.setError({code: 'track_load_failed', format: 'mp3'});
    store.setLastSeekPosition(12);

    store.resetForLoad('aac');

    const state = usePlaybackStore.getState();
    expect(state.setupState).toBe('ready');
    expect(state.currentFormat).toBe('aac');
    expect(state.currentTrack).toEqual({
      format: 'aac',
      title: 'Oxplayer Sample (AAC)',
    });
    expect(state.status).toBe('loading');
    expect(state.position).toBe(0);
    expect(state.duration).toBe(0);
    expect(state.error).toBeNull();
    expect(state.lastSeekPosition).toBeNull();
  });

  it('restores all data fields on reset and keeps actions callable', () => {
    const store = usePlaybackStore.getState();
    store.setSetupState('ready');
    store.setStatus('playing');
    store.setCurrentFormat('aac');
    store.setCurrentTrack({format: 'aac', title: 'Oxplayer Sample (AAC)'});
    store.setProgress(15, 30);
    store.setError({code: 'playback_failed'});
    store.setLastSeekPosition(15);

    store.reset();

    const state = usePlaybackStore.getState();
    expect({
      setupState: state.setupState,
      status: state.status,
      currentFormat: state.currentFormat,
      currentTrack: state.currentTrack,
      position: state.position,
      duration: state.duration,
      error: state.error,
      lastSeekPosition: state.lastSeekPosition,
    }).toEqual(initialPlaybackState);
    expect(typeof state.setProgress).toBe('function');
    expect(typeof state.resetForLoad).toBe('function');
    expect(typeof state.reset).toBe('function');
  });

  it('derives selectIsPlaying and selectIsBlockingError flags', () => {
    const store = usePlaybackStore.getState();

    store.setStatus('playing');
    expect(selectIsPlaying(usePlaybackStore.getState())).toBe(true);
    store.setStatus('paused');
    expect(selectIsPlaying(usePlaybackStore.getState())).toBe(false);
    store.setStatus('ready');
    expect(selectIsPlaying(usePlaybackStore.getState())).toBe(false);

    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(false);
    store.setError({code: 'seek_failed', lastSeekPosition: 10});
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(false);
    store.setError({code: 'setup_failed'});
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(true);
    store.setError({code: 'track_load_failed'});
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(true);
    store.setError({code: 'playback_failed'});
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(true);
    store.setError({code: 'unknown'});
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(true);
    store.setError(null);
    expect(selectIsBlockingError(usePlaybackStore.getState())).toBe(false);
  });
});
