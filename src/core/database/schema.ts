/** @format */
/**
 * WatermelonDB schema for the Oxplayer music library.
 *
 * Models/tables:
 * - songs (52 columns): file metadata, tags, audio properties, stats, search
 * - artists, albums, genres: normalized library entities
 * - playlists, playlist_songs: user playlists and track ordering
 *
 * Indexes on songs: artist_id, album_id, genre, year, date_added, file_path
 * (plus title lookup) so library browsing and queries stay fast at 50k+ rows.
 *
 * Virtual column: search_text is the lowercase composite
 * `${title} ${artist} ${album}` used by Fuse.js fuzzy search. Populate it via
 * `buildSongSearchText` on every create/update.
 *
 * Lazy query pattern: access relationships directly with `song.album` or
 * `song.artist` (lazy, observable single relations) — never `song.albums[0]`.
 *
 * Batch inserts: wrap bulk writes in a single WatermelonDB action:
 *   database.action(() => { songs.forEach(s => Song.create(s)) })
 *
 * Playback state persisted across restarts (lastSongId, lastPosition, volume,
 * shuffle, repeat, themeChoice, sleepTimerDuration) lives in the MMKV store at
 * `src/core/storage/mmkv.ts` rather than in the database.
 */

import {appSchema, tableSchema} from '@nozbe/watermelondb';

/** Schema version; bump together with a migration on any schema change. */
export const SCHEMA_VERSION = 1;

/**
 * Build the lowercase composite search value stored in `song.search_text`.
 * Used for Fuse.js fuzzy search across title, artist, and album.
 */
export const buildSongSearchText = (
  title: string,
  artist: string,
  album: string,
): string => `${title} ${artist} ${album}`.trim().toLowerCase();

/**
 * Songs table (52 columns). WatermelonDB provides `id` (primary key),
 * `_status`, and `_changed` automatically; `id` is not listed in columns.
 *
 * Relationship columns `artist_id` and `album_id` are indexed for lazy
 * queries (`song.artist`, `song.album`) and fast joins.
 */
export const Song = tableSchema({
  name: 'songs',
  columns: [
    {name: 'title', type: 'string', isIndexed: true},
    {name: 'artist', type: 'string'},
    {name: 'album', type: 'string'},
    {name: 'album_artist', type: 'string'},
    {name: 'artist_id', type: 'string', isIndexed: true},
    {name: 'album_id', type: 'string', isIndexed: true},
    {name: 'genre', type: 'string', isIndexed: true},
    {name: 'year', type: 'number', isIndexed: true},
    {name: 'duration', type: 'number'},
    {name: 'track_number', type: 'number'},
    {name: 'track_total', type: 'number'},
    {name: 'disc_number', type: 'number'},
    {name: 'disc_total', type: 'number'},
    {name: 'file_path', type: 'string', isIndexed: true},
    {name: 'file_size', type: 'number'},
    {name: 'format', type: 'string'},
    {name: 'mime_type', type: 'string'},
    {name: 'bitrate', type: 'number'},
    {name: 'sample_rate', type: 'number'},
    {name: 'bit_depth', type: 'number'},
    {name: 'channels', type: 'number'},
    {name: 'artwork_path', type: 'string'},
    {name: 'lyrics_path', type: 'string'},
    {name: 'composer', type: 'string'},
    {name: 'conductor', type: 'string'},
    {name: 'lyricist', type: 'string'},
    {name: 'publisher', type: 'string'},
    {name: 'copyright', type: 'string'},
    {name: 'encoded_by', type: 'string'},
    {name: 'comments', type: 'string'},
    {name: 'grouping', type: 'string'},
    {name: 'bpm', type: 'number'},
    {name: 'musical_key', type: 'string'},
    {name: 'isrc', type: 'string'},
    {name: 'musicbrainz_track_id', type: 'string'},
    {name: 'musicbrainz_album_id', type: 'string'},
    {name: 'musicbrainz_artist_id', type: 'string'},
    {name: 'replaygain_track', type: 'number'},
    {name: 'replaygain_album', type: 'number'},
    {name: 'replaygain_peak', type: 'number'},
    {name: 'date_added', type: 'number', isIndexed: true},
    {name: 'date_modified', type: 'number'},
    {name: 'last_played', type: 'number'},
    {name: 'play_count', type: 'number', default: 0},
    {name: 'skip_count', type: 'number', default: 0},
    {name: 'favorite', type: 'boolean', default: false},
    {name: 'explicit', type: 'boolean', default: false},
    {name: 'rating', type: 'number', default: 0},
    {name: 'color', type: 'string'},
    {name: 'loudness', type: 'number'},
    {name: 'custom_tags', type: 'string'},
    {name: 'search_text', type: 'string', isIndexed: true},
  ],
});

/**
 * Artists table. `name` is indexed for artist browsing/search.
 */
export const Artist = tableSchema({
  name: 'artists',
  columns: [
    {name: 'name', type: 'string', isIndexed: true},
    {name: 'sort_name', type: 'string'},
    {name: 'artwork_path', type: 'string'},
    {name: 'biography', type: 'string'},
    {name: 'genre', type: 'string'},
    {name: 'song_count', type: 'number'},
    {name: 'album_count', type: 'number'},
    {name: 'date_added', type: 'number'},
    {name: 'musicbrainz_artist_id', type: 'string'},
  ],
});

/**
 * Albums table. `title` and `artist_id` are indexed for album browsing.
 */
export const Album = tableSchema({
  name: 'albums',
  columns: [
    {name: 'title', type: 'string', isIndexed: true},
    {name: 'artist', type: 'string'},
    {name: 'artist_id', type: 'string', isIndexed: true},
    {name: 'genre', type: 'string'},
    {name: 'year', type: 'number', isIndexed: true},
    {name: 'artwork_path', type: 'string'},
    {name: 'compilation', type: 'boolean', default: false},
    {name: 'disc_count', type: 'number'},
    {name: 'song_count', type: 'number'},
    {name: 'date_added', type: 'number'},
    {name: 'musicbrainz_album_id', type: 'string'},
    {name: 'album_type', type: 'string'},
  ],
});

/**
 * Genres table for the genre browsing surface.
 */
export const Genre = tableSchema({
  name: 'genres',
  columns: [
    {name: 'name', type: 'string', isIndexed: true},
    {name: 'slug', type: 'string'},
    {name: 'artwork_path', type: 'string'},
    {name: 'song_count', type: 'number'},
    {name: 'album_count', type: 'number'},
    {name: 'date_added', type: 'number'},
  ],
});

/**
 * User playlists (manual or smart rule based).
 */
export const Playlist = tableSchema({
  name: 'playlists',
  columns: [
    {name: 'name', type: 'string', isIndexed: true},
    {name: 'description', type: 'string'},
    {name: 'type', type: 'string'},
    {name: 'smart_rule', type: 'string'},
    {name: 'artwork_path', type: 'string'},
    {name: 'song_count', type: 'number'},
    {name: 'created_at', type: 'number'},
    {name: 'updated_at', type: 'number'},
    {name: 'date_added', type: 'number'},
  ],
});

/**
 * Playlist membership with explicit ordering.
 */
export const PlaylistSong = tableSchema({
  name: 'playlist_songs',
  columns: [
    {name: 'playlist_id', type: 'string', isIndexed: true},
    {name: 'song_id', type: 'string', isIndexed: true},
    {name: 'position', type: 'number'},
    {name: 'added_at', type: 'number'},
  ],
});

/**
 * App schema v1: 50+ columns across normalized library tables.
 */
export const databaseSchema = appSchema({
  version: SCHEMA_VERSION,
  tables: [Song, Artist, Album, Genre, Playlist, PlaylistSong],
});

/** Convenience alias for the default schema export. */
export const schema = databaseSchema;

export default databaseSchema;

/** Table schema type aliases exported for barrel consumers. */
export type SongModel = typeof Song;
export type ArtistModel = typeof Artist;
export type AlbumModel = typeof Album;
export type GenreModel = typeof Genre;
export type PlaylistModel = typeof Playlist;
export type PlaylistSongModel = typeof PlaylistSong;
