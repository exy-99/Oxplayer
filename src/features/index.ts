/** @format */
/**
 * Barrel export for the features layer.
 *
 * UI variants import feature APIs from this barrel instead of reaching into
 * individual modules. Boundary rule: `features/` never imports from `ui/`.
 * All UI dependencies must go through `core/` first.
 */

/**
 * Theme context API from `src/core/theme/ThemeContext.tsx`.
 * Re-exports ThemeProvider, useTheme, and the ThemeMode type for feature use.
 */
export {ThemeProvider, useTheme} from '../core/theme/ThemeContext';
export type {ThemeMode} from '../core/theme/ThemeContext';

/**
 * Theme token helpers for consuming current token values in feature hooks.
 */
export {useToken, useThemeTokens} from '../core/theme/useTheme';

/**
 * Platform abstraction checks (isAndroid, isIOS) for platform-gated logic.
 */
export {isAndroid, isIOS} from '../core/platform';

/**
 * Typed MMKV preference accessors for persisted playback and settings state.
 */
export {
  getLastSongId,
  setLastSongId,
  getLastPosition,
  setLastPosition,
  getVolume,
  setVolume,
  getShuffle,
  setShuffle,
  getRepeat,
  setRepeat,
  getThemeChoice,
  setThemeChoice,
  getSleepTimerDuration,
  setSleepTimerDuration,
} from '../core/storage/prefs';

/**
 * WatermelonDB schema tables and model types for library features.
 * Table names are type-only re-exports so runtime imports of this barrel do
 * not load the WatermelonDB schema module.
 */
export type {
  Song,
  Artist,
  Album,
  Playlist,
  PlaylistSong,
} from '../core/database';
export type {
  SongModel,
  ArtistModel,
  AlbumModel,
  PlaylistModel,
  PlaylistSongModel,
} from '../core/database';

/**
 * Audio feature public API: playback state, service actions, message keys,
 * sample metadata, time formatting, and the `usePlayer` control hook.
 * `usePlayer` exposes play/pause, seek, format load, retry, and reload actions
 * backed by the shared playback store.
 */
export {usePlayer} from './audio';
export {
  setupPlayback,
  usePlaybackStore,
  selectIsPlaying,
  selectIsBlockingError,
  SAMPLE_TRACKS,
  DEFAULT_SAMPLE_FORMAT,
  audioMessages,
  getMessage,
  errorMessageKeys,
  formatLabelKeys,
  formatAccessibilityLabelKeys,
  formatTime,
} from './audio';
export type {
  UsePlayerResult,
  PlaybackStoreState,
  SampleFormat,
  PlaybackStatus,
  SetupState,
  PlaybackErrorCode,
  PlaybackError,
  SampleTrack,
  PlaybackTrack,
  AudioMessageKey,
} from './audio';

/**
 * useLibrary — library browsing hook exposed by the library feature.
 * Consumers import `useLibrary` from this barrel; the hook implementation is
 * provided by the library feature module once scanning/browsing wiring lands.
 *
 * useLibrary public surface: artists, albums, songs, folders, and search.
 */
