/** @format */

import TrackPlayer, {Event, State} from 'react-native-track-player';
import {SAMPLE_TRACKS} from './samples';
import {usePlaybackStore} from './store';
import type {SampleFormat} from './types';

let setupPromise: Promise<void> | null = null;
let listenersAttached = false;

const toErrorDetail = (cause: unknown): string =>
  cause instanceof Error ? cause.message : String(cause);

const attachEventListeners = (): void => {
  if (listenersAttached) {
    return;
  }
  listenersAttached = true;

  TrackPlayer.addEventListener(Event.PlaybackState, payload => {
    if (!payload) {
      return;
    }
    const store = usePlaybackStore.getState();
    switch (payload.state) {
      case State.Playing:
        store.setStatus('playing');
        if (store.error?.code === 'seek_failed') {
          store.setError(null);
          store.setLastSeekPosition(null);
        }
        break;
      case State.Paused:
        store.setStatus('paused');
        break;
      case State.Ready:
        store.setStatus('ready');
        break;
      case State.Stopped:
        store.setStatus(store.currentTrack ? 'paused' : 'idle');
        break;
      case State.Loading:
        store.setStatus('loading');
        break;
      case State.Buffering:
        break;
      case State.Ended:
        store.setStatus('ended');
        break;
      case State.None:
        store.setStatus('idle');
        break;
      case State.Error: {
        store.setStatus('error');
        if (store.error?.code !== 'track_load_failed') {
          const detail =
            'error' in payload && payload.error?.message
              ? payload.error.message
              : 'playback state error';
          store.setError({code: 'playback_failed', detail});
        }
        break;
      }
      default:
        break;
    }
  });

  TrackPlayer.addEventListener(Event.PlaybackError, payload => {
    if (!payload) {
      return;
    }
    const store = usePlaybackStore.getState();
    store.setStatus('error');
    if (store.error?.code !== 'track_load_failed') {
      store.setError({
        code: 'playback_failed',
        detail:
          typeof payload.message === 'string'
            ? payload.message
            : 'playback failed',
      });
    }
  });

  TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, payload => {
    if (!payload) {
      return;
    }
    if (
      Number.isFinite(payload.position) &&
      Number.isFinite(payload.duration)
    ) {
      usePlaybackStore
        .getState()
        .setProgress(payload.position, payload.duration);
    }
  });
};

/**
 * Initialize the track player once. Failures are captured in the store as a
 * typed setup error so the app never crashes or fails fast at startup.
 */
export const setupPlayback = async (): Promise<void> => {
  const current = usePlaybackStore.getState();
  if (current.setupState === 'ready') {
    return;
  }
  if (current.setupState === 'initializing' && setupPromise) {
    return setupPromise;
  }

  current.setSetupState('initializing');

  const attempt = (async () => {
    try {
      await TrackPlayer.setupPlayer();
      await TrackPlayer.updateOptions({progressUpdateEventInterval: 0.5});
      attachEventListeners();
      const store = usePlaybackStore.getState();
      store.setSetupState('ready');
      if (store.error?.code === 'setup_failed') {
        store.setError(null);
      }
    } catch (cause) {
      const store = usePlaybackStore.getState();
      store.setSetupState('error');
      store.setError({code: 'setup_failed', detail: toErrorDetail(cause)});
    } finally {
      setupPromise = null;
    }
  })();

  setupPromise = attempt;
  await attempt;
};

/**
 * Load a bundled sample format without starting playback.
 */
export const loadSample = async (format: SampleFormat): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (store.setupState !== 'ready') {
    store.setCurrentFormat(format);
    return;
  }

  store.resetForLoad(format);

  try {
    await TrackPlayer.reset();
    const sample = SAMPLE_TRACKS[format];
    // RNTP v4 types Track.url as string while accepting a Metro asset number.
    await TrackPlayer.add({
      url: sample.source as unknown as string,
      title: sample.title,
    });
    const progress = await TrackPlayer.getProgress();
    const duration = Number.isFinite(progress.duration) ? progress.duration : 0;
    const current = usePlaybackStore.getState();
    current.setProgress(0, duration);
    current.setStatus('ready');
    current.setError(null);
  } catch (cause) {
    const current = usePlaybackStore.getState();
    current.setStatus('error');
    current.setError({
      code: 'track_load_failed',
      format,
      detail: toErrorDetail(cause),
    });
  }
};

export const selectFormat = loadSample;

const refreshProgress = async (): Promise<void> => {
  try {
    const progress = await TrackPlayer.getProgress();
    if (
      Number.isFinite(progress.position) &&
      Number.isFinite(progress.duration)
    ) {
      usePlaybackStore
        .getState()
        .setProgress(progress.position, progress.duration);
    }
  } catch {
    // Progress refresh is best-effort; keep the current playback state.
  }
};

/**
 * Start or resume the loaded sample.
 */
export const play = async (): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (store.setupState !== 'ready' || !store.currentTrack) {
    return;
  }

  try {
    if (store.status === 'ended') {
      await TrackPlayer.seekTo(0);
      const beforePlay = usePlaybackStore.getState();
      beforePlay.setProgress(0, beforePlay.duration);
    }
    await TrackPlayer.play();
    const current = usePlaybackStore.getState();
    current.setStatus('playing');
    if (current.error?.code === 'seek_failed') {
      current.setError(null);
      current.setLastSeekPosition(null);
    }
    await refreshProgress();
  } catch (cause) {
    const current = usePlaybackStore.getState();
    current.setStatus('error');
    current.setError({code: 'playback_failed', detail: toErrorDetail(cause)});
  }
};

/**
 * Pause the loaded sample.
 */
export const pause = async (): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (store.setupState !== 'ready' || !store.currentTrack) {
    return;
  }

  try {
    await TrackPlayer.pause();
    usePlaybackStore.getState().setStatus('paused');
    await refreshProgress();
  } catch (cause) {
    const current = usePlaybackStore.getState();
    current.setStatus('error');
    current.setError({code: 'playback_failed', detail: toErrorDetail(cause)});
  }
};

export const togglePlayPause = async (): Promise<void> => {
  if (usePlaybackStore.getState().status === 'playing') {
    await pause();
  } else {
    await play();
  }
};

/**
 * Seek within the loaded sample duration. Failures are non-blocking: playback
 * state stays intact and the seek can be retried.
 */
export const seekTo = async (position: number): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (
    store.setupState !== 'ready' ||
    !store.currentTrack ||
    store.duration <= 0 ||
    !Number.isFinite(position)
  ) {
    return;
  }

  const clamped = Math.min(Math.max(position, 0), store.duration);
  try {
    await TrackPlayer.seekTo(clamped);
    const current = usePlaybackStore.getState();
    current.setProgress(clamped, current.duration);
    if (current.error?.code === 'seek_failed') {
      current.setError(null);
    }
    current.setLastSeekPosition(null);
  } catch (cause) {
    const current = usePlaybackStore.getState();
    current.setLastSeekPosition(clamped);
    current.setError({
      code: 'seek_failed',
      lastSeekPosition: clamped,
      detail: toErrorDetail(cause),
    });
  }
};

export const seekBy = async (deltaSeconds: number): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (store.duration <= 0 || !Number.isFinite(deltaSeconds)) {
    return;
  }
  await seekTo(store.position + deltaSeconds);
};

export const retrySeek = async (): Promise<void> => {
  const store = usePlaybackStore.getState();
  if (store.error?.code !== 'seek_failed') {
    return;
  }
  const target = store.lastSeekPosition ?? store.error.lastSeekPosition;
  if (typeof target === 'number' && Number.isFinite(target)) {
    await seekTo(target);
  }
};

export const retrySetup = async (): Promise<void> => {
  await setupPlayback();
};

export const reloadSample = async (): Promise<void> => {
  await loadSample(usePlaybackStore.getState().currentFormat);
};

export const resetPlaybackServiceForTests = (): void => {
  setupPromise = null;
  listenersAttached = false;
};
