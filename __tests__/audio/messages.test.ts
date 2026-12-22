/** @format */

import {
  audioMessages,
  errorMessageKeys,
  formatAccessibilityLabelKeys,
  formatLabelKeys,
  getMessage,
} from '../../src/features/audio/messages';
import type {PlaybackErrorCode} from '../../src/features/audio/types';
import {describe, expect, it} from '@jest/globals';

const expectedKeys = [
  'audio.debug.screenTitle',
  'audio.debug.formatLabel',
  'audio.debug.format.mp3',
  'audio.debug.format.aac',
  'audio.debug.format.loadMp3',
  'audio.debug.format.loadAac',
  'audio.debug.loading.title',
  'audio.debug.loading.body',
  'audio.debug.play',
  'audio.debug.pause',
  'audio.debug.seekBack',
  'audio.debug.seekBackLabel',
  'audio.debug.seekForward',
  'audio.debug.seekForwardLabel',
  'audio.debug.timeReadout',
  'audio.debug.timeReadoutLabel',
  'audio.error.setup.title',
  'audio.error.setup.body',
  'audio.error.setup.action',
  'audio.error.load.title',
  'audio.error.load.body',
  'audio.error.load.action',
  'audio.error.playback.title',
  'audio.error.playback.body',
  'audio.error.playback.action',
  'audio.error.seek.title',
  'audio.error.seek.body',
  'audio.error.seek.action',
  'audio.error.unknown.title',
  'audio.error.unknown.body',
  'audio.error.unknown.action',
];

const errorCodes: PlaybackErrorCode[] = [
  'setup_failed',
  'track_load_failed',
  'playback_failed',
  'seek_failed',
  'unknown',
];

describe('audioMessages', () => {
  it('contains exactly the 31 UI-SPEC keys', () => {
    expect(Object.keys(audioMessages).sort()).toEqual([...expectedKeys].sort());
    expect(Object.keys(audioMessages)).toHaveLength(31);
  });

  it('matches the exact UI-SPEC strings for debug copy', () => {
    expect(audioMessages['audio.debug.screenTitle']).toBe('Audio debug player');
    expect(audioMessages['audio.debug.formatLabel']).toBe('Sample format');
    expect(audioMessages['audio.debug.format.mp3']).toBe('MP3');
    expect(audioMessages['audio.debug.format.aac']).toBe('AAC');
    expect(audioMessages['audio.debug.format.loadMp3']).toBe('Load MP3 sample');
    expect(audioMessages['audio.debug.format.loadAac']).toBe('Load AAC sample');
    expect(audioMessages['audio.debug.loading.title']).toBe('Loading sample…');
    expect(audioMessages['audio.debug.loading.body']).toBe(
      'Preparing the bundled sample for playback.',
    );
    expect(audioMessages['audio.debug.play']).toBe('Play sample');
    expect(audioMessages['audio.debug.pause']).toBe('Pause sample');
    expect(audioMessages['audio.debug.seekBack']).toBe('-10s');
    expect(audioMessages['audio.debug.seekBackLabel']).toBe(
      'Seek back 10 seconds',
    );
    expect(audioMessages['audio.debug.seekForward']).toBe('+10s');
    expect(audioMessages['audio.debug.seekForwardLabel']).toBe(
      'Seek forward 10 seconds',
    );
    expect(audioMessages['audio.debug.timeReadout']).toBe(
      '{elapsed} / {total}',
    );
    expect(audioMessages['audio.debug.timeReadoutLabel']).toBe(
      '{elapsed} elapsed of {total}',
    );
  });

  it('matches the exact UI-SPEC strings for every error group', () => {
    expect(audioMessages['audio.error.setup.title']).toBe(
      "Playback couldn't start",
    );
    expect(audioMessages['audio.error.setup.body']).toBe(
      'The audio player failed to initialize. Retry to set up playback again.',
    );
    expect(audioMessages['audio.error.setup.action']).toBe('Retry setup');

    expect(audioMessages['audio.error.load.title']).toBe(
      "Couldn't load sample track",
    );
    expect(audioMessages['audio.error.load.body']).toBe(
      "The bundled {format} sample couldn't be opened. Reload it or switch to the other format.",
    );
    expect(audioMessages['audio.error.load.action']).toBe('Reload sample');

    expect(audioMessages['audio.error.playback.title']).toBe(
      'Playback stopped',
    );
    expect(audioMessages['audio.error.playback.body']).toBe(
      'The sample stopped unexpectedly. Reload the track to try again.',
    );
    expect(audioMessages['audio.error.playback.action']).toBe('Reload sample');

    expect(audioMessages['audio.error.seek.title']).toBe("Couldn't seek");
    expect(audioMessages['audio.error.seek.body']).toBe(
      "The player couldn't move to that position. Try the seek button again.",
    );
    expect(audioMessages['audio.error.seek.action']).toBe('Retry seek');

    expect(audioMessages['audio.error.unknown.title']).toBe(
      'Playback hit a problem',
    );
    expect(audioMessages['audio.error.unknown.body']).toBe(
      "The sample couldn't continue playing. Reload the track to try again.",
    );
    expect(audioMessages['audio.error.unknown.action']).toBe('Reload sample');
  });

  it('interpolates placeholders and leaves missing ones intact', () => {
    expect(
      getMessage('audio.debug.timeReadout', {elapsed: '0:05', total: '0:30'}),
    ).toBe('0:05 / 0:30');

    const loadBody = getMessage('audio.error.load.body', {format: 'MP3'});
    expect(loadBody).toContain('MP3');
    expect(loadBody).not.toContain('{format}');

    expect(getMessage('audio.debug.screenTitle')).toBe('Audio debug player');
    expect(getMessage('audio.debug.timeReadout')).toBe('{elapsed} / {total}');
    expect(getMessage('audio.debug.timeReadout', {elapsed: '0:05'})).toBe(
      '0:05 / {total}',
    );
  });

  it('maps every error code to existing message keys with expected prefixes', () => {
    expect(Object.keys(errorMessageKeys).sort()).toEqual(
      [...errorCodes].sort(),
    );

    for (const code of errorCodes) {
      const keys = errorMessageKeys[code];
      expect(audioMessages[keys.title]).toBeTruthy();
      expect(audioMessages[keys.body]).toBeTruthy();
      expect(audioMessages[keys.action]).toBeTruthy();
      expect(keys.title).toMatch(/^audio\.error\./);
      expect(keys.body).toMatch(/^audio\.error\./);
      expect(keys.action).toMatch(/^audio\.error\./);
    }
  });

  it('exposes format label key maps', () => {
    expect(formatLabelKeys.mp3).toBe('audio.debug.format.mp3');
    expect(formatLabelKeys.aac).toBe('audio.debug.format.aac');
    expect(formatAccessibilityLabelKeys.mp3).toBe('audio.debug.format.loadMp3');
    expect(formatAccessibilityLabelKeys.aac).toBe('audio.debug.format.loadAac');
  });
});
