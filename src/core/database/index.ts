/** @format */
/**
 * Barrel export for the database module.
 *
 * Exposes the WatermelonDB schema tables/models, typed MMKV preference
 * accessors, and the batched database action helper used for bulk imports.
 */

/**
 * WatermelonDB schema tables for songs, artists, albums, and playlists.
 * Tables include indexes and a virtual search_text column for fuzzy search.
 */
export {Song, Artist, Album, Playlist, PlaylistSong} from './schema';

/**
 * Typed WatermelonDB model definitions for the library schema.
 */
export type {
  SongModel,
  ArtistModel,
  AlbumModel,
  PlaylistModel,
  PlaylistSongModel,
} from './schema';

/**
 * Minimal database writer contract implementing a batched action method.
 */
export interface BatchWriter {
  action: (callback: () => void) => Promise<void>;
}

/**
 * Execute a batch write inside a single WatermelonDB action.
 *
 * Bulk inserts should run in one action to avoid per-row bridge overhead.
 *
 * @example
 * ```ts
 * database.action(() => { songs.forEach(s => Song.create(s)) })
 * ```
 */
export const runDatabaseAction = async (
  database: BatchWriter,
  action: () => void,
): Promise<void> => {
  await database.action(action);
};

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
} from '../storage/prefs';

/**
 * Theme choice preference type persisted through MMKV.
 */
export type {ThemeMode} from '../storage/prefs';
