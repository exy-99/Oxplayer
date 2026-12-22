/** @format */

export type SampleFormat = 'mp3' | 'aac';

export type PlaybackStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'error';

export type SetupState = 'idle' | 'initializing' | 'ready' | 'error';

export type PlaybackErrorCode =
  | 'setup_failed'
  | 'track_load_failed'
  | 'playback_failed'
  | 'seek_failed'
  | 'unknown';

export interface PlaybackError {
  code: PlaybackErrorCode;
  detail?: string;
  format?: SampleFormat;
  lastSeekPosition?: number;
}

export interface SampleTrack {
  format: SampleFormat;
  title: string;
  source: number;
}

export interface PlaybackTrack {
  format: SampleFormat;
  title: string;
}
