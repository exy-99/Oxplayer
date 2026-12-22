/** @format */

import {jest} from '@jest/globals';

export enum State {
  None = 'none',
  Ready = 'ready',
  Playing = 'playing',
  Paused = 'paused',
  Stopped = 'stopped',
  Loading = 'loading',
  Connecting = 'loading',
  Buffering = 'buffering',
  Error = 'error',
  Ended = 'ended',
}

export enum Event {
  PlayerError = 'player-error',
  PlaybackState = 'playback-state',
  PlaybackError = 'playback-error',
  PlaybackQueueEnded = 'playback-queue-ended',
  PlaybackTrackChanged = 'playback-track-changed',
  PlaybackActiveTrackChanged = 'playback-active-track-changed',
  PlaybackMetadataReceived = 'playback-metadata-received',
  PlaybackPlayWhenReadyChanged = 'playback-play-when-ready-changed',
  PlaybackProgressUpdated = 'playback-progress-updated',
  RemotePlay = 'remote-play',
  RemotePause = 'remote-pause',
  RemoteStop = 'remote-stop',
  RemoteNext = 'remote-next',
  RemotePrevious = 'remote-previous',
  RemoteJumpForward = 'remote-jump-forward',
  RemoteJumpBackward = 'remote-jump-backward',
  RemoteSeek = 'remote-seek',
  RemoteSetRating = 'remote-set-rating',
  RemoteDuck = 'remote-duck',
  RemoteLike = 'remote-like',
  RemoteDislike = 'remote-dislike',
  RemoteBookmark = 'remote-bookmark',
  RemotePlayId = 'remote-play-id',
  RemotePlaySearch = 'remote-play-search',
  RemoteSkip = 'remote-skip',
  MetadataChapterReceived = 'metadata-chapter-received',
  MetadataTimedReceived = 'metadata-timed-received',
  MetadataCommonReceived = 'metadata-common-received',
}

export enum RepeatMode {
  Off,
  Track,
  Queue,
}

type Listener = (payload?: unknown) => void;

const listeners = new Map<string, Listener[]>();

const defaultAddEventListener = (event: string, listener: Listener) => {
  const existing = listeners.get(event) ?? [];
  existing.push(listener);
  listeners.set(event, existing);
  return {remove: jest.fn()};
};

const TrackPlayer = {
  setupPlayer: jest.fn(() => Promise.resolve(undefined)),
  updateOptions: jest.fn(() => Promise.resolve(undefined)),
  reset: jest.fn(() => Promise.resolve(undefined)),
  add: jest.fn(() => Promise.resolve(0)),
  load: jest.fn(() => Promise.resolve(undefined)),
  setQueue: jest.fn(() => Promise.resolve(undefined)),
  play: jest.fn(() => Promise.resolve(undefined)),
  pause: jest.fn(() => Promise.resolve(undefined)),
  seekTo: jest.fn(() => Promise.resolve(undefined)),
  seekBy: jest.fn(() => Promise.resolve(undefined)),
  getProgress: jest.fn(() =>
    Promise.resolve({position: 0, duration: 0, buffered: 0}),
  ),
  getPlaybackState: jest.fn(() => Promise.resolve({state: State.Ready})),
  getActiveTrackIndex: jest.fn(() => Promise.resolve(0)),
  getActiveTrack: jest.fn(() => Promise.resolve(undefined)),
  addEventListener: jest.fn(defaultAddEventListener),
  setRepeatMode: jest.fn(() => Promise.resolve(RepeatMode.Off)),
};

export const __emit = (event: string, payload?: unknown): void => {
  const eventListeners = listeners.get(event);
  if (!eventListeners) {
    return;
  }
  [...eventListeners].forEach(listener => listener(payload));
};

export const __resetMock = (): void => {
  listeners.clear();

  TrackPlayer.setupPlayer.mockReset();
  TrackPlayer.setupPlayer.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.updateOptions.mockReset();
  TrackPlayer.updateOptions.mockImplementation(() =>
    Promise.resolve(undefined),
  );
  TrackPlayer.reset.mockReset();
  TrackPlayer.reset.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.add.mockReset();
  TrackPlayer.add.mockImplementation(() => Promise.resolve(0));
  TrackPlayer.load.mockReset();
  TrackPlayer.load.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.setQueue.mockReset();
  TrackPlayer.setQueue.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.play.mockReset();
  TrackPlayer.play.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.pause.mockReset();
  TrackPlayer.pause.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.seekTo.mockReset();
  TrackPlayer.seekTo.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.seekBy.mockReset();
  TrackPlayer.seekBy.mockImplementation(() => Promise.resolve(undefined));
  TrackPlayer.getProgress.mockReset();
  TrackPlayer.getProgress.mockImplementation(() =>
    Promise.resolve({position: 0, duration: 0, buffered: 0}),
  );
  TrackPlayer.getPlaybackState.mockReset();
  TrackPlayer.getPlaybackState.mockImplementation(() =>
    Promise.resolve({state: State.Ready}),
  );
  TrackPlayer.getActiveTrackIndex.mockReset();
  TrackPlayer.getActiveTrackIndex.mockImplementation(() => Promise.resolve(0));
  TrackPlayer.getActiveTrack.mockReset();
  TrackPlayer.getActiveTrack.mockImplementation(() =>
    Promise.resolve(undefined),
  );
  TrackPlayer.addEventListener.mockReset();
  TrackPlayer.addEventListener.mockImplementation(defaultAddEventListener);
  TrackPlayer.setRepeatMode.mockReset();
  TrackPlayer.setRepeatMode.mockImplementation(() =>
    Promise.resolve(RepeatMode.Off),
  );
};

export default TrackPlayer;
