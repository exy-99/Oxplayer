/** @format */

import TrackPlayer, {Event, State} from 'react-native-track-player';
import {
  loadSample,
  pause,
  play,
  reloadSample,
  resetPlaybackServiceForTests,
  retrySeek,
  retrySetup,
  seekBy,
  seekTo,
  selectFormat,
  setupPlayback,
  togglePlayPause,
} from '../../src/features/audio/player';
import {usePlaybackStore} from '../../src/features/audio/store';
import type {SampleFormat} from '../../src/features/audio/types';
import {beforeEach, describe, expect, it, jest} from '@jest/globals';

jest.mock('react-native-track-player');

type Progress = {
  position: number;
  duration: number;
  buffered: number;
};

type TrackPlayerMock = {
  setupPlayer: jest.Mock<() => Promise<void>>;
  updateOptions: jest.Mock<(options: unknown) => Promise<void>>;
  reset: jest.Mock<() => Promise<void>>;
  add: jest.Mock<(track: unknown) => Promise<number>>;
  play: jest.Mock<() => Promise<void>>;
  pause: jest.Mock<() => Promise<void>>;
  seekTo: jest.Mock<(position: number) => Promise<void>>;
  getProgress: jest.Mock<() => Promise<Progress>>;
};

type TrackPlayerMockModule = {
  __resetMock: () => void;
  __emit: (event: string, payload?: unknown) => void;
  default: TrackPlayerMock;
};

const rntpMock = jest.requireMock(
  'react-native-track-player',
) as TrackPlayerMockModule;
const mockedTrackPlayer = TrackPlayer as unknown as TrackPlayerMock;

const progress = (position: number, duration: number): Progress => ({
  position,
  duration,
  buffered: 0,
});

const readyWithTrack = async (format: SampleFormat = 'mp3'): Promise<void> => {
  mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
  await setupPlayback();
  await loadSample(format);
};

beforeEach(() => {
  rntpMock.__resetMock();
  resetPlaybackServiceForTests();
  usePlaybackStore.getState().reset();
});

describe('playback service', () => {
  it('sets up once and is idempotent', async () => {
    await setupPlayback();

    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);
    expect(mockedTrackPlayer.updateOptions).toHaveBeenCalledWith({
      progressUpdateEventInterval: 0.5,
    });
    expect('registerPlaybackService' in mockedTrackPlayer).toBe(false);
    expect(usePlaybackStore.getState().setupState).toBe('ready');
    expect(usePlaybackStore.getState().error).toBeNull();

    await setupPlayback();
    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);
  });

  it('shares one setupPlayer call across concurrent setup calls', async () => {
    await Promise.all([setupPlayback(), setupPlayback()]);

    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().setupState).toBe('ready');
  });

  it('captures setup failure without throwing and retries only on request', async () => {
    mockedTrackPlayer.setupPlayer.mockRejectedValueOnce(
      new Error('setup boom'),
    );

    await expect(setupPlayback()).resolves.toBeUndefined();

    const failed = usePlaybackStore.getState();
    expect(failed.setupState).toBe('error');
    expect(failed.error?.code).toBe('setup_failed');
    expect(failed.error?.detail).toContain('setup boom');
    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);

    await retrySetup();

    const retried = usePlaybackStore.getState();
    expect(retried.setupState).toBe('ready');
    expect(retried.error).toBeNull();
    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(2);
  });

  it('loads a sample via reset and add without auto-playing', async () => {
    await setupPlayback();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));

    await loadSample('mp3');

    expect(mockedTrackPlayer.reset).toHaveBeenCalledTimes(1);
    expect(mockedTrackPlayer.add).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.any(Number),
        title: 'Oxplayer Sample (MP3)',
      }),
    );
    expect(mockedTrackPlayer.play).not.toHaveBeenCalled();

    const state = usePlaybackStore.getState();
    expect(state.status).toBe('ready');
    expect(state.currentFormat).toBe('mp3');
    expect(state.currentTrack?.title).toBe('Oxplayer Sample (MP3)');
    expect(state.position).toBe(0);
    expect(state.duration).toBe(30);
    expect(state.error).toBeNull();
  });

  it('switches sample format without auto-playing', async () => {
    await readyWithTrack('mp3');
    mockedTrackPlayer.add.mockClear();
    mockedTrackPlayer.play.mockClear();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));

    await selectFormat('aac');

    expect(mockedTrackPlayer.add).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.any(Number),
        title: 'Oxplayer Sample (AAC)',
      }),
    );
    expect(mockedTrackPlayer.play).not.toHaveBeenCalled();

    const state = usePlaybackStore.getState();
    expect(state.currentFormat).toBe('aac');
    expect(state.currentTrack?.title).toBe('Oxplayer Sample (AAC)');
    expect(state.position).toBe(0);
    expect(state.duration).toBe(30);
    expect(state.status).toBe('ready');
  });

  it('reports load failure, preserves the track title, and reloads on request', async () => {
    await setupPlayback();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
    mockedTrackPlayer.add.mockRejectedValueOnce(new Error('load boom'));

    await loadSample('aac');

    const failed = usePlaybackStore.getState();
    expect(failed.status).toBe('error');
    expect(failed.error?.code).toBe('track_load_failed');
    expect(failed.error?.format).toBe('aac');
    expect(failed.currentTrack?.title).toBe('Oxplayer Sample (AAC)');
    expect(mockedTrackPlayer.play).not.toHaveBeenCalled();
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(1);

    await reloadSample();

    const reloaded = usePlaybackStore.getState();
    expect(reloaded.status).toBe('ready');
    expect(reloaded.error).toBeNull();
    expect(reloaded.currentFormat).toBe('aac');
    expect(mockedTrackPlayer.reset).toHaveBeenCalledTimes(2);
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(2);
  });

  it('updates format but skips native load before setup is ready', async () => {
    usePlaybackStore.setState({
      setupState: 'error',
      status: 'error',
      error: {code: 'setup_failed', detail: 'setup boom'},
    });

    await loadSample('aac');

    const state = usePlaybackStore.getState();
    expect(state.currentFormat).toBe('aac');
    expect(state.setupState).toBe('error');
    expect(state.status).toBe('error');
    expect(state.error?.code).toBe('setup_failed');
    expect(mockedTrackPlayer.reset).not.toHaveBeenCalled();
    expect(mockedTrackPlayer.add).not.toHaveBeenCalled();
  });

  it('plays, pauses, and toggles playback', async () => {
    await readyWithTrack();

    await play();
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().status).toBe('playing');
    expect(usePlaybackStore.getState().position).toBe(0);
    expect(usePlaybackStore.getState().duration).toBe(30);

    await pause();
    expect(mockedTrackPlayer.pause).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().status).toBe('paused');

    await togglePlayPause();
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(2);
    expect(usePlaybackStore.getState().status).toBe('playing');

    await togglePlayPause();
    expect(mockedTrackPlayer.pause).toHaveBeenCalledTimes(2);
    expect(usePlaybackStore.getState().status).toBe('paused');
  });

  it('reports play and pause failures as playback_failed', async () => {
    await readyWithTrack();
    mockedTrackPlayer.play.mockRejectedValueOnce(new Error('play boom'));

    await play();

    expect(usePlaybackStore.getState().status).toBe('error');
    expect(usePlaybackStore.getState().error?.code).toBe('playback_failed');
    expect(usePlaybackStore.getState().error?.detail).toContain('play boom');

    usePlaybackStore.getState().reset();
    await readyWithTrack();
    mockedTrackPlayer.pause.mockRejectedValueOnce(new Error('pause boom'));

    await pause();

    expect(usePlaybackStore.getState().status).toBe('error');
    expect(usePlaybackStore.getState().error?.code).toBe('playback_failed');
    expect(usePlaybackStore.getState().error?.detail).toContain('pause boom');
  });

  it('restarts from zero when playing from ended', async () => {
    await readyWithTrack();
    usePlaybackStore.setState({status: 'ended', position: 30, duration: 30});

    await play();

    expect(mockedTrackPlayer.seekTo).toHaveBeenCalledWith(0);
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(1);
    expect(mockedTrackPlayer.seekTo.mock.invocationCallOrder[0]).toBeLessThan(
      mockedTrackPlayer.play.mock.invocationCallOrder[0],
    );
    expect(usePlaybackStore.getState().position).toBe(0);
    expect(usePlaybackStore.getState().status).toBe('playing');
  });

  it('seeks with clamping to the loaded duration', async () => {
    await readyWithTrack();
    usePlaybackStore.setState({status: 'paused', position: 5, duration: 30});

    await seekBy(10);
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(1, 15);
    expect(usePlaybackStore.getState().position).toBe(15);

    usePlaybackStore.setState({position: 5, duration: 30});
    await seekBy(-10);
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(2, 0);

    usePlaybackStore.setState({position: 5, duration: 30});
    await seekTo(100);
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(3, 30);

    await seekTo(-5);
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(4, 0);
    expect(usePlaybackStore.getState().position).toBe(0);
  });

  it('does not seek when duration is zero', async () => {
    await readyWithTrack();
    usePlaybackStore.setState({position: 0, duration: 0});
    mockedTrackPlayer.seekTo.mockClear();

    await seekBy(10);
    await seekTo(5);

    expect(mockedTrackPlayer.seekTo).not.toHaveBeenCalled();
  });

  it('keeps seek failures non-blocking and retries the last seek', async () => {
    await readyWithTrack();
    usePlaybackStore.setState({status: 'paused', position: 5, duration: 30});
    mockedTrackPlayer.seekTo.mockRejectedValueOnce(new Error('seek boom'));

    await seekBy(5);

    const failed = usePlaybackStore.getState();
    expect(failed.status).toBe('paused');
    expect(failed.position).toBe(5);
    expect(failed.duration).toBe(30);
    expect(failed.error?.code).toBe('seek_failed');
    expect(failed.error?.lastSeekPosition).toBe(10);
    expect(failed.error?.detail).toContain('seek boom');
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(1, 10);

    mockedTrackPlayer.seekTo.mockResolvedValue(undefined);
    await retrySeek();

    const recovered = usePlaybackStore.getState();
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(2, 10);
    expect(recovered.position).toBe(10);
    expect(recovered.error).toBeNull();
    expect(recovered.lastSeekPosition).toBeNull();
  });

  it('clears a seek_failed error on the next successful play', async () => {
    await readyWithTrack();
    usePlaybackStore.setState({status: 'paused', position: 5, duration: 30});
    mockedTrackPlayer.seekTo.mockRejectedValueOnce(new Error('seek boom'));

    await seekBy(5);
    expect(usePlaybackStore.getState().error?.code).toBe('seek_failed');

    mockedTrackPlayer.seekTo.mockResolvedValue(undefined);
    await play();

    const state = usePlaybackStore.getState();
    expect(state.status).toBe('playing');
    expect(state.error).toBeNull();
    expect(state.lastSeekPosition).toBeNull();
  });

  it('maps RNTP state, error, and progress events into the store', async () => {
    await setupPlayback();

    rntpMock.__emit(Event.PlaybackState, {state: State.Playing});
    expect(usePlaybackStore.getState().status).toBe('playing');

    rntpMock.__emit(Event.PlaybackState, {state: State.Paused});
    expect(usePlaybackStore.getState().status).toBe('paused');

    rntpMock.__emit(Event.PlaybackState, {state: State.Ready});
    expect(usePlaybackStore.getState().status).toBe('ready');

    rntpMock.__emit(Event.PlaybackState, {state: State.Ended});
    expect(usePlaybackStore.getState().status).toBe('ended');

    rntpMock.__emit(Event.PlaybackState, {
      state: State.Error,
      error: {code: 'x', message: 'native failure'},
    });
    expect(usePlaybackStore.getState().status).toBe('error');
    expect(usePlaybackStore.getState().error?.code).toBe('playback_failed');
    expect(usePlaybackStore.getState().error?.detail).toBe('native failure');

    rntpMock.__emit(Event.PlaybackError, {
      code: 'audio',
      message: 'decoder failed',
    });
    expect(usePlaybackStore.getState().status).toBe('error');
    expect(usePlaybackStore.getState().error?.code).toBe('playback_failed');
    expect(usePlaybackStore.getState().error?.detail).toBe('decoder failed');

    rntpMock.__emit(Event.PlaybackProgressUpdated, {
      position: 12,
      duration: 30,
      buffered: 0,
      track: 0,
    });
    expect(usePlaybackStore.getState().position).toBe(12);
    expect(usePlaybackStore.getState().duration).toBe(30);

    rntpMock.__emit(Event.PlaybackProgressUpdated, {
      position: NaN,
      duration: 30,
      buffered: 0,
      track: 0,
    });
    expect(usePlaybackStore.getState().position).toBe(12);
    expect(usePlaybackStore.getState().duration).toBe(30);

    rntpMock.__emit(Event.PlaybackProgressUpdated, {
      position: 20,
      duration: Infinity,
      buffered: 0,
      track: 0,
    });
    const state = usePlaybackStore.getState();
    expect(state.position).toBe(12);
    expect(state.duration).toBe(30);
    expect(Number.isFinite(state.position)).toBe(true);
    expect(Number.isFinite(state.duration)).toBe(true);
  });
});
