/** @format */
/**
 * Typed preference helpers for MMKV key access.
 *
 * Each helper wraps the app-wide MMKV singleton in `./mmkv` with a typed
 * getter/setter, a documented default value, and input sanitization. Only
 * primitive values are stored (threat T-04-01).
 */

import {MMKV_KEYS, mmkv} from './mmkv';

/** Supported persisted theme choices. */
export type ThemeMode = 'light' | 'dark' | 'amoled';

/** Default preference values used when no valid value is stored. */
export const PREFERENCE_DEFAULTS = {
  lastSongId: '0',
  lastPosition: 0,
  volume: 0.5,
  shuffle: false,
  repeat: false,
  themeChoice: 'light' as ThemeMode,
  sleepTimerDuration: 0,
} as const;

const clamp = (
  value: number,
  min: number,
  max: number,
  fallback: number,
): number => {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
};

const isThemeMode = (value: string): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'amoled';

/**
 * Last played song id; '0' means no song has been played yet.
 * Stored type: string.
 */
export const getLastSongId = (): string =>
  mmkv.getString(MMKV_KEYS.lastSongId, PREFERENCE_DEFAULTS.lastSongId);

export const setLastSongId = (id: string): void => {
  mmkv.setString(MMKV_KEYS.lastSongId, id);
};

/**
 * Last playback position in seconds.
 * Stored type: number (non-negative, default 0).
 */
export const getLastPosition = (): number =>
  mmkv.getNumber(MMKV_KEYS.lastPosition, PREFERENCE_DEFAULTS.lastPosition);

export const setLastPosition = (pos: number): void => {
  mmkv.setNumber(
    MMKV_KEYS.lastPosition,
    Number.isFinite(pos) && pos >= 0 ? pos : PREFERENCE_DEFAULTS.lastPosition,
  );
};

/**
 * Playback volume in the 0..1 range.
 * Stored type: number (clamped to 0..1, default 0.5).
 */
export const getVolume = (): number =>
  mmkv.getNumber(MMKV_KEYS.volume, PREFERENCE_DEFAULTS.volume);

export const setVolume = (val: number): void => {
  mmkv.setNumber(
    MMKV_KEYS.volume,
    clamp(val, 0, 1, PREFERENCE_DEFAULTS.volume),
  );
};

/**
 * Shuffle enabled flag.
 * Stored type: boolean (default false).
 */
export const getShuffle = (): boolean =>
  mmkv.getBoolean(MMKV_KEYS.shuffle, PREFERENCE_DEFAULTS.shuffle);

export const setShuffle = (val: boolean): void => {
  mmkv.setBoolean(MMKV_KEYS.shuffle, val);
};

/**
 * Repeat enabled flag.
 * Stored type: boolean (default false).
 */
export const getRepeat = (): boolean =>
  mmkv.getBoolean(MMKV_KEYS.repeat, PREFERENCE_DEFAULTS.repeat);

export const setRepeat = (val: boolean): void => {
  mmkv.setBoolean(MMKV_KEYS.repeat, val);
};

/**
 * Persisted theme choice.
 * Stored type: string ('light' | 'dark' | 'amoled', default 'light').
 */
export const getThemeChoice = (): ThemeMode => {
  const value = mmkv.getString(
    MMKV_KEYS.themeChoice,
    PREFERENCE_DEFAULTS.themeChoice,
  );
  return isThemeMode(value) ? value : PREFERENCE_DEFAULTS.themeChoice;
};

export const setThemeChoice = (val: ThemeMode): void => {
  mmkv.setString(MMKV_KEYS.themeChoice, val);
};

/**
 * Sleep timer duration in minutes; 0 disables the timer.
 * Stored type: number (non-negative, default 0).
 */
export const getSleepTimerDuration = (): number =>
  mmkv.getNumber(
    MMKV_KEYS.sleepTimerDuration,
    PREFERENCE_DEFAULTS.sleepTimerDuration,
  );

export const setSleepTimerDuration = (val: number): void => {
  mmkv.setNumber(
    MMKV_KEYS.sleepTimerDuration,
    Number.isFinite(val) && val >= 0
      ? val
      : PREFERENCE_DEFAULTS.sleepTimerDuration,
  );
};
