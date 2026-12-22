/** @format */

import 'react-native';
import React from 'react';
import {usePlayer} from '../../src/features/audio/usePlayer';
import type {UsePlayerResult} from '../../src/features/audio/usePlayer';
import {usePlaybackStore} from '../../src/features/audio/store';
import {resetPlaybackServiceForTests} from '../../src/features/audio/player';
import TrackPlayer from 'react-native-track-player';
import {afterEach, beforeEach, describe, expect, it, jest} from '@jest/globals';
import renderer, {act} from 'react-test-renderer';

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

let latest: UsePlayerResult | null = null;
let tree: ReturnType<typeof renderer.create> | null = null;

const Probe = () => {
  latest = usePlayer();
  return null;
};

const getLatest = (): UsePlayerResult => {
  if (!latest) {
    throw new Error('usePlayer probe has not rendered');
  }
  return latest;
};

const renderProbe = (): void => {
  act(() => {
    tree = renderer.create(<Probe />);
  });
};

const updateStore = (
  patch: Partial<ReturnType<typeof usePlaybackStore.getState>>,
): void => {
  act(() => {
    usePlaybackStore.setState(patch);
  });
};

const runAction = async (action: () => Promise<void>): Promise<void> => {
  await act(async () => {
    await action();
  });
};

beforeEach(() => {
  rntpMock.__resetMock();
  resetPlaybackServiceForTests();
  usePlaybackStore.getState().reset();
  latest = null;
});

afterEach(() => {
  if (tree) {
    act(() => {
      tree?.unmount();
    });
    tree = null;
  }
  latest = null;
});

describe('usePlayer', () => {
  it('exposes initial state, derived flags, and all actions', () => {
    renderProbe();
    const player = getLatest();

    expect(player.setupState).toBe('idle');
    expect(player.status).toBe('idle');
    expect(player.currentFormat).toBe('mp3');
    expect(player.currentTrack).toBeNull();
    expect(player.position).toBe(0);
    expect(player.duration).toBe(0);
    expect(player.error).toBeNull();
    expect(player.isPlaying).toBe(false);
    expect(player.isBlockingError).toBe(false);

    for (const action of [
      player.play,
      player.pause,
      player.togglePlayPause,
      player.seekBy,
      player.seekTo,
      player.retrySeek,
      player.retrySetup,
      player.reloadSample,
      player.selectFormat,
    ]) {
      expect(typeof action).toBe('function');
    }
  });

  it('re-renders derived flags when store state changes', () => {
    renderProbe();

    updateStore({setupState: 'ready', status: 'playing'});
    expect(getLatest().isPlaying).toBe(true);
    expect(getLatest().isBlockingError).toBe(false);

    updateStore({error: {code: 'seek_failed', lastSeekPosition: 10}});
    expect(getLatest().isBlockingError).toBe(false);

    updateStore({error: {code: 'playback_failed'}});
    expect(getLatest().isBlockingError).toBe(true);

    updateStore({status: 'paused'});
    expect(getLatest().isPlaying).toBe(false);
  });

  it('keeps action references stable across store updates', () => {
    renderProbe();
    const first = getLatest();
    const {play, togglePlayPause, selectFormat} = first;

    updateStore({status: 'playing'});
    const second = getLatest();

    expect(second.status).toBe('playing');
    expect(second.play).toBe(play);
    expect(second.togglePlayPause).toBe(togglePlayPause);
    expect(second.selectFormat).toBe(selectFormat);
  });

  it('delegates play, pause, and toggle to the playback service', async () => {
    renderProbe();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
    updateStore({
      setupState: 'ready',
      currentTrack: {format: 'mp3', title: 'Oxplayer Sample (MP3)'},
      status: 'paused',
      position: 0,
      duration: 30,
    });
    const player = getLatest();

    await runAction(() => player.play());
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().status).toBe('playing');

    await runAction(() => player.pause());
    expect(mockedTrackPlayer.pause).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().status).toBe('paused');

    await runAction(() => player.togglePlayPause());
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(2);
    expect(usePlaybackStore.getState().status).toBe('playing');

    await runAction(() => player.togglePlayPause());
    expect(mockedTrackPlayer.pause).toHaveBeenCalledTimes(2);
    expect(usePlaybackStore.getState().status).toBe('paused');
  });

  it('delegates seek actions with clamping', async () => {
    renderProbe();
    updateStore({
      setupState: 'ready',
      currentTrack: {format: 'mp3', title: 'Oxplayer Sample (MP3)'},
      status: 'paused',
      position: 25,
      duration: 30,
    });
    const player = getLatest();

    await runAction(() => player.seekBy(10));
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(1, 30);

    updateStore({position: 0, duration: 30});
    await runAction(() => player.seekTo(-5));
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(2, 0);
  });

  it('delegates selectFormat without auto-playing', async () => {
    renderProbe();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
    updateStore({setupState: 'ready'});
    const player = getLatest();

    await runAction(() => player.selectFormat('aac'));

    expect(mockedTrackPlayer.add).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.any(Number),
        title: 'Oxplayer Sample (AAC)',
      }),
    );
    expect(mockedTrackPlayer.play).not.toHaveBeenCalled();
    expect(usePlaybackStore.getState().currentFormat).toBe('aac');
  });

  it('delegates retrySetup after a setup failure', async () => {
    renderProbe();
    mockedTrackPlayer.setupPlayer.mockRejectedValueOnce(
      new Error('setup boom'),
    );
    const player = getLatest();

    await runAction(() => player.retrySetup());
    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);
    expect(usePlaybackStore.getState().setupState).toBe('error');
    expect(getLatest().setupState).toBe('error');

    await runAction(() => player.retrySetup());
    expect(mockedTrackPlayer.setupPlayer).toHaveBeenCalledTimes(2);
    expect(usePlaybackStore.getState().setupState).toBe('ready');
    expect(getLatest().setupState).toBe('ready');
  });

  it('delegates retrySeek after a seek failure', async () => {
    renderProbe();
    updateStore({
      setupState: 'ready',
      currentTrack: {format: 'mp3', title: 'Oxplayer Sample (MP3)'},
      status: 'paused',
      position: 5,
      duration: 30,
    });
    mockedTrackPlayer.seekTo.mockRejectedValueOnce(new Error('seek boom'));
    const player = getLatest();

    await runAction(() => player.seekBy(5));
    expect(usePlaybackStore.getState().error?.code).toBe('seek_failed');
    expect(usePlaybackStore.getState().error?.lastSeekPosition).toBe(10);

    mockedTrackPlayer.seekTo.mockResolvedValue(undefined);
    await runAction(() => player.retrySeek());

    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(1, 10);
    expect(mockedTrackPlayer.seekTo).toHaveBeenNthCalledWith(2, 10);
    expect(usePlaybackStore.getState().error).toBeNull();
    expect(usePlaybackStore.getState().position).toBe(10);
  });

  it('delegates reloadSample after a load failure', async () => {
    renderProbe();
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
    updateStore({setupState: 'ready', currentFormat: 'mp3'});
    mockedTrackPlayer.add.mockRejectedValueOnce(new Error('load boom'));
    const player = getLatest();

    await runAction(() => player.selectFormat('mp3'));
    expect(usePlaybackStore.getState().status).toBe('error');
    expect(usePlaybackStore.getState().error?.code).toBe('track_load_failed');
    expect(mockedTrackPlayer.reset).toHaveBeenCalledTimes(1);
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(1);

    await runAction(() => player.reloadSample());

    expect(mockedTrackPlayer.reset).toHaveBeenCalledTimes(2);
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(2);
    expect(mockedTrackPlayer.add).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({title: 'Oxplayer Sample (MP3)'}),
    );
    expect(usePlaybackStore.getState().error).toBeNull();
    expect(usePlaybackStore.getState().status).toBe('ready');
    expect(usePlaybackStore.getState().currentFormat).toBe('mp3');
  });

  it('does not automatically retry failed actions', async () => {
    renderProbe();
    updateStore({
      setupState: 'ready',
      currentTrack: {format: 'mp3', title: 'Oxplayer Sample (MP3)'},
      status: 'paused',
      position: 5,
      duration: 30,
    });
    const player = getLatest();

    mockedTrackPlayer.seekTo.mockRejectedValueOnce(new Error('seek boom'));
    await runAction(() => player.seekBy(5));
    expect(mockedTrackPlayer.seekTo).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 5; i += 1) {
      await Promise.resolve();
    }
    expect(mockedTrackPlayer.seekTo).toHaveBeenCalledTimes(1);

    updateStore({status: 'paused', position: 5, duration: 30});
    mockedTrackPlayer.play.mockRejectedValueOnce(new Error('play boom'));
    await runAction(() => player.play());
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 5; i += 1) {
      await Promise.resolve();
    }
    expect(mockedTrackPlayer.play).toHaveBeenCalledTimes(1);

    updateStore({status: 'paused', error: null});
    mockedTrackPlayer.getProgress.mockResolvedValue(progress(0, 30));
    mockedTrackPlayer.add.mockRejectedValueOnce(new Error('load boom'));
    await runAction(() => player.selectFormat('aac'));
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 5; i += 1) {
      await Promise.resolve();
    }
    expect(mockedTrackPlayer.add).toHaveBeenCalledTimes(1);
  });
});
