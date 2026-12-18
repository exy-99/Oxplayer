/** @format */
/**
 * MMKV instance initialization and app-wide singleton storage.
 *
 * Stores only small, non-sensitive primitive values (string, number, boolean):
 * playback state, volume, shuffle/repeat flags, theme choice, and sleep timer.
 * No secrets or personal data are written here (threat T-04-01).
 *
 * The singleton is created once at module load and initializes every required
 * key with a safe default so reads never return undefined.
 */

/** Primitive value types accepted by the MMKV store. */
export type PrimitiveValue = string | number | boolean;

/**
 * All MMKV keys initialized at startup:
 * - lastSongId: last played song id (string, default '0' = none)
 * - lastPosition: last playback position in seconds (number, default 0)
 * - volume: playback volume in range 0..1 (number, default 0.5)
 * - shuffle: shuffle enabled flag (boolean, default false)
 * - repeat: repeat enabled flag (boolean, default false)
 * - themeChoice: persisted theme mode (string, default 'light')
 * - sleepTimerDuration: sleep timer duration in minutes (number, default 0 = off)
 */
export const MMKV_KEYS = {
  lastSongId: 'lastSongId',
  lastPosition: 'lastPosition',
  volume: 'volume',
  shuffle: 'shuffle',
  repeat: 'repeat',
  themeChoice: 'themeChoice',
  sleepTimerDuration: 'sleepTimerDuration',
} as const;

export type MmkvKey = (typeof MMKV_KEYS)[keyof typeof MMKV_KEYS];

/** Default values written for every key during initialization. */
export const MMKV_DEFAULTS: Record<MmkvKey, PrimitiveValue> = {
  [MMKV_KEYS.lastSongId]: '0',
  [MMKV_KEYS.lastPosition]: 0,
  [MMKV_KEYS.volume]: 0.5,
  [MMKV_KEYS.shuffle]: false,
  [MMKV_KEYS.repeat]: false,
  [MMKV_KEYS.themeChoice]: 'light',
  [MMKV_KEYS.sleepTimerDuration]: 0,
};

/**
 * Minimal synchronous MMKV-compatible store. In the native app the same
 * interface is backed by react-native-mmkv; the in-memory map keeps type
 * checking and tests deterministic until the native module is wired in.
 */
export class MmkvStorage {
  private readonly store = new Map<string, PrimitiveValue>();

  constructor() {
    this.initialize();
  }

  /** Ensure every required key exists with its default value. */
  initialize(): void {
    for (const key of Object.values(MMKV_KEYS)) {
      if (!this.store.has(key)) {
        this.store.set(key, MMKV_DEFAULTS[key]);
      }
    }
  }

  contains(key: string): boolean {
    return this.store.has(key);
  }

  getString(key: string, fallback = ''): string {
    const value = this.store.get(key);
    return typeof value === 'string' ? value : fallback;
  }

  setString(key: string, value: string): void {
    this.store.set(key, value);
  }

  getNumber(key: string, fallback = 0): number {
    const value = this.store.get(key);
    return typeof value === 'number' ? value : fallback;
  }

  setNumber(key: string, value: number): void {
    this.store.set(key, value);
  }

  getBoolean(key: string, fallback = false): boolean {
    const value = this.store.get(key);
    return typeof value === 'boolean' ? value : fallback;
  }

  setBoolean(key: string, value: boolean): void {
    this.store.set(key, value);
  }

  getAllKeys(): string[] {
    return Array.from(this.store.keys());
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clearAll(): void {
    this.store.clear();
    this.initialize();
  }
}

/** App-wide MMKV singleton. */
export const mmkv = new MmkvStorage();

export default mmkv;

const toNumber = (value: string | number, fallback: number): number => {
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const toBoolean = (value: string | boolean): boolean =>
  typeof value === 'boolean' ? value : value === 'true';

/**
 * String-based key accessors kept for existing callers (playback/background
 * modules). Typed preference helpers live in `./prefs`.
 */
export const getLastSongId = (): string =>
  mmkv.getString(MMKV_KEYS.lastSongId, '0');
export const setLastSongId = (id: string): void => {
  mmkv.setString(MMKV_KEYS.lastSongId, id);
};

export const getLastPosition = (): string =>
  String(mmkv.getNumber(MMKV_KEYS.lastPosition, 0));
export const setLastPosition = (position: string | number): void => {
  mmkv.setNumber(MMKV_KEYS.lastPosition, toNumber(position, 0));
};

export const getVolume = (): string =>
  String(mmkv.getNumber(MMKV_KEYS.volume, 0.5));
export const setVolume = (volume: string | number): void => {
  mmkv.setNumber(MMKV_KEYS.volume, toNumber(volume, 0.5));
};

export const getShuffle = (): string =>
  String(mmkv.getBoolean(MMKV_KEYS.shuffle, false));
export const setShuffle = (shuffle: string | boolean): void => {
  mmkv.setBoolean(MMKV_KEYS.shuffle, toBoolean(shuffle));
};

export const getRepeat = (): string =>
  String(mmkv.getBoolean(MMKV_KEYS.repeat, false));
export const setRepeat = (repeat: string | boolean): void => {
  mmkv.setBoolean(MMKV_KEYS.repeat, toBoolean(repeat));
};

export const getThemeChoice = (): string =>
  mmkv.getString(MMKV_KEYS.themeChoice, 'light');
export const setThemeChoice = (themeChoice: string): void => {
  mmkv.setString(MMKV_KEYS.themeChoice, themeChoice);
};

export const getSleepTimerDuration = (): string =>
  String(mmkv.getNumber(MMKV_KEYS.sleepTimerDuration, 0));
export const setSleepTimerDuration = (duration: string | number): void => {
  mmkv.setNumber(MMKV_KEYS.sleepTimerDuration, toNumber(duration, 0));
};
