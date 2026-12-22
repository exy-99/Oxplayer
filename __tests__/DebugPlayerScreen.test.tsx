/**
 * @format
 */

import 'react-native';
import React from 'react';
import {ThemeProvider} from '../src/core/theme/ThemeContext';
import type {ThemeMode} from '../src/core/theme/ThemeContext';
import {resetPlaybackServiceForTests} from '../src/features/audio/player';
import {usePlaybackStore} from '../src/features/audio/store';
import {DebugPlayerScreen} from '../src/ui/variants/default/screens/DebugPlayerScreen';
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
const TrackPlayer = rntpMock.default;

type ScreenRenderer = ReturnType<typeof renderer.create>;
type PlaybackStatePatch = Partial<ReturnType<typeof usePlaybackStore.getState>>;

const setProgress = (position: number, duration: number): void => {
  TrackPlayer.getProgress.mockResolvedValue({
    position,
    duration,
    buffered: 0,
  });
};

const flushPromises = async (): Promise<void> => {
  for (let i = 0; i < 12; i += 1) {
    await Promise.resolve();
  }
};

const flush = async (): Promise<void> => {
  await act(async () => {
    await flushPromises();
  });
};

const seedStore = (patch: PlaybackStatePatch): void => {
  act(() => {
    usePlaybackStore.setState(patch);
  });
};

const mountedTrees: ScreenRenderer[] = [];

const renderScreen = async (
  initialMode: ThemeMode = 'dark',
): Promise<ScreenRenderer> => {
  let tree: ScreenRenderer | undefined;
  act(() => {
    tree = renderer.create(
      <ThemeProvider initialMode={initialMode}>
        <DebugPlayerScreen />
      </ThemeProvider>,
    );
  });
  if (!tree) {
    throw new Error('DebugPlayerScreen did not render');
  }
  mountedTrees.push(tree);
  await flush();
  await flush();
  return tree;
};

const pressButton = async (
  tree: ScreenRenderer,
  testID: string,
): Promise<void> => {
  act(() => {
    tree.root.findByProps({testID}).props.onPress();
  });
  await flush();
  await flush();
  await flush();
};

const screenText = (tree: ScreenRenderer): string =>
  JSON.stringify(tree.toJSON());

beforeEach(() => {
  rntpMock.__resetMock();
  usePlaybackStore.getState().reset();
  resetPlaybackServiceForTests();
});

afterEach(() => {
  while (mountedTrees.length > 0) {
    const tree = mountedTrees.pop();
    if (tree) {
      act(() => {
        tree.unmount();
      });
    }
  }
});

describe('DebugPlayerScreen', () => {
  it('shows the loading state with disabled controls while initializing', async () => {
    seedStore({setupState: 'initializing'});
    const tree = await renderScreen();

    const text = screenText(tree);
    expect(text).toContain('Audio debug player');
    expect(text).toContain('Loading sample…');
    expect(text).toContain('Preparing the bundled sample for playback.');
    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-back'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-mp3'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-aac'}).props.disabled,
    ).toBe(true);
  });

  it('auto-loads the default MP3 sample without auto-playing', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    expect(TrackPlayer.add).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.any(Number),
        title: 'Oxplayer Sample (MP3)',
      }),
    );
    expect(TrackPlayer.play).not.toHaveBeenCalled();

    const text = screenText(tree);
    expect(text).toContain('Oxplayer Sample (MP3)');
    expect(text).toContain('0:00 / 0:30');
    expect(text).toContain('Play sample');
    expect(text).toContain('✓');

    const mp3Button = tree.root.findByProps({
      testID: 'debug-player-format-mp3',
    });
    const aacButton = tree.root.findByProps({
      testID: 'debug-player-format-aac',
    });
    expect(mp3Button.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(aacButton.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });
    expect(mp3Button.props.accessibilityLabel).toBe('Load MP3 sample');
    expect(aacButton.props.accessibilityLabel).toBe('Load AAC sample');
  });

  it('toggles play and pause through TrackPlayer and updates the label', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    const playPause = () =>
      tree.root.findByProps({testID: 'debug-player-play-pause'});
    expect(playPause().props.accessibilityLabel).toBe('Play sample');

    await pressButton(tree, 'debug-player-play-pause');
    expect(TrackPlayer.play).toHaveBeenCalledTimes(1);
    expect(playPause().props.accessibilityLabel).toBe('Pause sample');
    expect(screenText(tree)).toContain('Pause sample');

    await pressButton(tree, 'debug-player-play-pause');
    expect(TrackPlayer.pause).toHaveBeenCalledTimes(1);
    expect(playPause().props.accessibilityLabel).toBe('Play sample');
    expect(screenText(tree)).toContain('Play sample');
  });

  it('seeks by ±10 seconds with clamped bounds and accessible time readout', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({status: 'paused', position: 5, duration: 30});
    const timeReadout = tree.root.findByProps({testID: 'debug-player-time'});
    expect(timeReadout.props.accessibilityLabel).toBe('0:05 elapsed of 0:30');
    expect(timeReadout.props.accessibilityLiveRegion).toBeUndefined();
    expect(timeReadout.props.style.fontVariant).toEqual(['tabular-nums']);

    await pressButton(tree, 'debug-player-seek-forward');
    expect(TrackPlayer.seekTo).toHaveBeenNthCalledWith(1, 15);

    seedStore({position: 5, duration: 30});
    await pressButton(tree, 'debug-player-seek-back');
    expect(TrackPlayer.seekTo).toHaveBeenNthCalledWith(2, 0);
  });

  it('switches between MP3 and AAC samples without auto-playing', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({status: 'paused', position: 5, duration: 30});
    expect(screenText(tree)).toContain('0:05 / 0:30');

    await pressButton(tree, 'debug-player-format-aac');

    expect(TrackPlayer.add).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.any(Number),
        title: 'Oxplayer Sample (AAC)',
      }),
    );
    expect(TrackPlayer.play).not.toHaveBeenCalled();
    expect(screenText(tree)).toContain('Oxplayer Sample (AAC)');
    expect(screenText(tree)).toContain('0:00 / 0:30');

    const mp3Button = tree.root.findByProps({
      testID: 'debug-player-format-mp3',
    });
    const aacButton = tree.root.findByProps({
      testID: 'debug-player-format-aac',
    });
    expect(aacButton.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });
    expect(mp3Button.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });
  });

  it('shows a setup error, disables all controls, and retries setup', async () => {
    const tree = await renderScreen();
    seedStore({
      setupState: 'error',
      status: 'idle',
      error: {code: 'setup_failed'},
    });

    const text = screenText(tree);
    expect(text).toContain("Playback couldn't start");
    expect(text).toContain(
      'The audio player failed to initialize. Retry to set up playback again.',
    );
    expect(text).toContain('Retry setup');

    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-back'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-mp3'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-aac'}).props.disabled,
    ).toBe(true);

    const recovery = tree.root.findByProps({testID: 'debug-player-recovery'});
    expect(recovery.props.variant).toBe('primary');
    expect(recovery.props.accessibilityLabel).toBe('Retry setup');

    await pressButton(tree, 'debug-player-recovery');
    expect(TrackPlayer.setupPlayer).toHaveBeenCalledTimes(1);
  });

  it('shows a track load error with format switcher enabled and reloads the sample', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    expect(TrackPlayer.reset).toHaveBeenCalledTimes(1);
    expect(TrackPlayer.add).toHaveBeenCalledTimes(1);

    seedStore({
      setupState: 'ready',
      status: 'error',
      currentFormat: 'mp3',
      currentTrack: {format: 'mp3', title: 'Oxplayer Sample (MP3)'},
      error: {code: 'track_load_failed', format: 'mp3'},
    });

    const text = screenText(tree);
    expect(text).toContain("Couldn't load sample track");
    expect(text).toContain('MP3');
    expect(text).toContain('Reload sample');

    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-back'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-mp3'}).props.disabled,
    ).toBe(false);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-aac'}).props.disabled,
    ).toBe(false);

    const recovery = tree.root.findByProps({testID: 'debug-player-recovery'});
    expect(recovery.props.variant).toBe('primary');
    expect(recovery.props.accessibilityLabel).toBe('Reload sample');

    await pressButton(tree, 'debug-player-recovery');
    expect(TrackPlayer.reset).toHaveBeenCalledTimes(2);
    expect(TrackPlayer.add).toHaveBeenCalledTimes(2);
  });

  it('shows a playback error with transport disabled and format enabled', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({
      status: 'error',
      error: {code: 'playback_failed'},
    });

    const text = screenText(tree);
    expect(text).toContain('Playback stopped');
    expect(text).toContain('Reload sample');
    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-mp3'}).props.disabled,
    ).toBe(false);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-aac'}).props.disabled,
    ).toBe(false);
  });

  it('shows a non-blocking seek error and retries the last seek', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({
      status: 'paused',
      position: 5,
      duration: 30,
      error: {code: 'seek_failed', lastSeekPosition: 10},
    });

    const text = screenText(tree);
    expect(text).toContain("Couldn't seek");
    expect(text).toContain('Retry seek');
    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(false);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-back'}).props.disabled,
    ).toBe(false);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(false);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-mp3'}).props.disabled,
    ).toBe(false);

    const recovery = tree.root.findByProps({testID: 'debug-player-recovery'});
    expect(recovery.props.variant).toBe('secondary');
    expect(recovery.props.accessibilityLabel).toBe('Retry seek');

    await pressButton(tree, 'debug-player-recovery');
    expect(TrackPlayer.seekTo).toHaveBeenCalledWith(10);
  });

  it('shows an unknown error with transport disabled and format enabled', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({error: {code: 'unknown'}});

    const text = screenText(tree);
    expect(text).toContain('Playback hit a problem');
    expect(text).toContain('Reload sample');
    expect(
      tree.root.findByProps({testID: 'debug-player-play-pause'}).props.disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-seek-forward'}).props
        .disabled,
    ).toBe(true);
    expect(
      tree.root.findByProps({testID: 'debug-player-format-aac'}).props.disabled,
    ).toBe(false);
  });

  it('exposes accessible error announcements, decorative icons, and renders in all themes', async () => {
    setProgress(0, 30);
    seedStore({setupState: 'ready'});
    const tree = await renderScreen();

    seedStore({
      status: 'error',
      error: {code: 'playback_failed'},
    });

    const errorHeading = tree.root.findByProps({
      accessibilityLiveRegion: 'polite',
    });
    expect(errorHeading.props.accessibilityLiveRegion).toBe('polite');
    expect(errorHeading.props.children).toBe('Playback stopped');

    const errorIcon = tree.root.findByProps({name: '!'});
    expect(errorIcon.props.accessible).toBe(false);
    expect(errorIcon.props.importantForAccessibility).toBe('no');

    const checkIcon = tree.root.findByProps({name: '✓'});
    expect(checkIcon.props.accessible).toBe(false);
    expect(checkIcon.props.importantForAccessibility).toBe('no');

    const aacButton = tree.root.findByProps({
      testID: 'debug-player-format-aac',
    });
    expect(aacButton.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    for (const mode of ['light', 'amoled'] as ThemeMode[]) {
      const themedTree = await renderScreen(mode);
      expect(screenText(themedTree)).toContain('Audio debug player');
    }
  });
});
