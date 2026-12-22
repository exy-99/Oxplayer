/** @format */

import {formatTime} from '../../src/features/audio/formatTime';
import {describe, expect, it} from '@jest/globals';

describe('formatTime', () => {
  it('formats m:ss values', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(59.9)).toBe('0:59');
    expect(formatTime(60)).toBe('1:00');
    expect(formatTime(754)).toBe('12:34');
    expect(formatTime(3599)).toBe('59:59');
  });

  it('formats h:mm:ss values above one hour', () => {
    expect(formatTime(3600)).toBe('1:00:00');
    expect(formatTime(3661)).toBe('1:01:01');
  });

  it('returns 0:00 for negative and non-finite inputs', () => {
    expect(formatTime(-5)).toBe('0:00');
    expect(formatTime(NaN)).toBe('0:00');
    expect(formatTime(Infinity)).toBe('0:00');
  });
});
