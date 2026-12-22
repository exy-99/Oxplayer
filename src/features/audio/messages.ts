/** @format */

import type {PlaybackErrorCode, SampleFormat} from './types';

export const audioMessages = {
  'audio.debug.screenTitle': 'Audio debug player',
  'audio.debug.formatLabel': 'Sample format',
  'audio.debug.format.mp3': 'MP3',
  'audio.debug.format.aac': 'AAC',
  'audio.debug.format.loadMp3': 'Load MP3 sample',
  'audio.debug.format.loadAac': 'Load AAC sample',
  'audio.debug.loading.title': 'Loading sample…',
  'audio.debug.loading.body': 'Preparing the bundled sample for playback.',
  'audio.debug.play': 'Play sample',
  'audio.debug.pause': 'Pause sample',
  'audio.debug.seekBack': '-10s',
  'audio.debug.seekBackLabel': 'Seek back 10 seconds',
  'audio.debug.seekForward': '+10s',
  'audio.debug.seekForwardLabel': 'Seek forward 10 seconds',
  'audio.debug.timeReadout': '{elapsed} / {total}',
  'audio.debug.timeReadoutLabel': '{elapsed} elapsed of {total}',
  'audio.error.setup.title': "Playback couldn't start",
  'audio.error.setup.body':
    'The audio player failed to initialize. Retry to set up playback again.',
  'audio.error.setup.action': 'Retry setup',
  'audio.error.load.title': "Couldn't load sample track",
  'audio.error.load.body':
    "The bundled {format} sample couldn't be opened. Reload it or switch to the other format.",
  'audio.error.load.action': 'Reload sample',
  'audio.error.playback.title': 'Playback stopped',
  'audio.error.playback.body':
    'The sample stopped unexpectedly. Reload the track to try again.',
  'audio.error.playback.action': 'Reload sample',
  'audio.error.seek.title': "Couldn't seek",
  'audio.error.seek.body':
    "The player couldn't move to that position. Try the seek button again.",
  'audio.error.seek.action': 'Retry seek',
  'audio.error.unknown.title': 'Playback hit a problem',
  'audio.error.unknown.body':
    "The sample couldn't continue playing. Reload the track to try again.",
  'audio.error.unknown.action': 'Reload sample',
} as const;

export type AudioMessageKey = keyof typeof audioMessages;

export type AudioMessageParams = Record<string, string | number>;

export const getMessage = (
  key: AudioMessageKey,
  params?: AudioMessageParams,
): string => {
  const template = audioMessages[key];
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    if (!Object.prototype.hasOwnProperty.call(params, name)) {
      return match;
    }
    return String(params[name]);
  });
};

export const errorMessageKeys: Record<
  PlaybackErrorCode,
  {title: AudioMessageKey; body: AudioMessageKey; action: AudioMessageKey}
> = {
  setup_failed: {
    title: 'audio.error.setup.title',
    body: 'audio.error.setup.body',
    action: 'audio.error.setup.action',
  },
  track_load_failed: {
    title: 'audio.error.load.title',
    body: 'audio.error.load.body',
    action: 'audio.error.load.action',
  },
  playback_failed: {
    title: 'audio.error.playback.title',
    body: 'audio.error.playback.body',
    action: 'audio.error.playback.action',
  },
  seek_failed: {
    title: 'audio.error.seek.title',
    body: 'audio.error.seek.body',
    action: 'audio.error.seek.action',
  },
  unknown: {
    title: 'audio.error.unknown.title',
    body: 'audio.error.unknown.body',
    action: 'audio.error.unknown.action',
  },
};

export const formatLabelKeys: Record<SampleFormat, AudioMessageKey> = {
  mp3: 'audio.debug.format.mp3',
  aac: 'audio.debug.format.aac',
};

export const formatAccessibilityLabelKeys: Record<
  SampleFormat,
  AudioMessageKey
> = {
  mp3: 'audio.debug.format.loadMp3',
  aac: 'audio.debug.format.loadAac',
};
