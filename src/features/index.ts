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
 */
export {Song, Artist, Album, Playlist, PlaylistSong} from '../core/database';
export type {
  SongModel,
  ArtistModel,
  AlbumModel,
  PlaylistModel,
  PlaylistSongModel,
} from '../core/database';

/**
 * usePlayer — playback control hook exposed by the audio feature.
 * Consumers import `usePlayer` from this barrel; the hook implementation is
 * provided by the audio feature module once playback wiring lands.
 *
 * usePlayer public surface: play/pause, seek, next, previous, and playback
 * metadata updates.
 */

/**
 * useLibrary — library browsing hook exposed by the library feature.
 * Consumers import `useLibrary` from this barrel; the hook implementation is
 * provided by the library feature module once scanning/browsing wiring lands.
 *
 * useLibrary public surface: artists, albums, songs, folders, and search.
 */
