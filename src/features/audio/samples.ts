/** @format */

import type {SampleFormat, SampleTrack} from './types';

export const DEFAULT_SAMPLE_FORMAT: SampleFormat = 'mp3';

export const SAMPLE_TRACKS: Record<SampleFormat, SampleTrack> = {
  mp3: {
    format: 'mp3',
    title: 'Oxplayer Sample (MP3)',
    source: require('../../../assets/audio/sample.mp3') as number,
  },
  aac: {
    format: 'aac',
    title: 'Oxplayer Sample (AAC)',
    source: require('../../../assets/audio/sample.m4a') as number,
  },
};
