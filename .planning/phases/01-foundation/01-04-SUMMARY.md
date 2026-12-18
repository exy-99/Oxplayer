---
phase: 01-foundation
plan: 04
subsystem: persistence
tags: [watermelondb, schema, mmkv, storage, preferences, indexes, search-text]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Project structure, database barrel exports, and typed preference helper contract (plan 01-02)
provides:
  - WatermelonDB v1 app schema with 92 columns across Song (52), Artist, Album, Genre, Playlist, PlaylistSong
  - Song indexes on artist_id, album_id, genre, year, date_added, file_path (plus title and search_text)
  - Lowercase composite search_text helper (buildSongSearchText) for Fuse.js fuzzy search
  - Documented lazy relationship pattern (song.album not song.albums[0]) and batch insert pattern
  - App-wide MMKV singleton initialized with all seven required keys and primitive-only storage
  - Typed preference getters/setters for playback state and settings with defaults and sanitization
affects: [02-audio-core-import, 03-library-pipeline, 04-now-playing-ux]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'WatermelonDB schema uses canonical appSchema/tableSchema with indexed columns'
    - 'search_text is a lowercase composite of title + artist + album populated via buildSongSearchText'
    - 'Lazy queries use song.album / song.artist, never song.albums[0]'
    - 'Bulk inserts use database.action(() => { songs.forEach(s => Song.create(s)) })'
    - 'MMKV singleton stores only primitive values and initializes defaults at module load'
    - 'Typed prefs wrap MMKV with defaults, volume clamping, non-negative positions, and theme validation'

key-files:
  created:
    - src/core/database/schema.ts
    - src/core/database/watermelondb.d.ts
    - src/core/storage/mmkv.ts
    - src/core/storage/prefs.ts
  modified: []

key-decisions:
  - 'Used canonical @nozbe/watermelondb appSchema/tableSchema API with ambient declarations; Phase 2 installs @nozbe/watermelondb@0.27.1'
  - 'Defined Song with 52 columns and 92 total across six tables to satisfy the 50+ column schema requirement'
  - 'Added ambient watermelondb.d.ts with task 1 so the schema typechecks before the package is installed in Phase 2'
  - 'Implemented MMKV as a primitive-only in-memory singleton with MMKV-compatible accessors because react-native-mmkv is installed in Phase 2; kept legacy string accessors for existing callers'
  - 'Unified prefs.ts and mmkv.ts on one shared store so theme persistence and playback persistence observe the same values'
  - 'Typed prefs return number for lastPosition/volume/sleepTimerDuration, boolean for shuffle/repeat, and ThemeMode for themeChoice'

patterns-established:
  - 'MMKV key registry and defaults are centralized in MMKV_KEYS / MMKV_DEFAULTS in src/core/storage/mmkv.ts'
  - 'Read/write persisted settings through typed helpers in src/core/storage/prefs.ts rather than touching the raw store'
  - 'Schema changes require bumping SCHEMA_VERSION with a WatermelonDB migration (v1 schema frozen for now)'

requirements-completed: [FOUND-04]

# Metrics
duration: 12min
completed: 2026-12-18
---

# Phase 1 Plan 4: WatermelonDB Schema and MMKV Persistence Summary

**WatermelonDB v1 schema with 92 columns across six tables and indexed Song lookups, plus an MMKV singleton and typed preference helpers for playback state and settings**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-18T16:49:00Z
- **Completed:** 2026-12-18T17:01:00Z
- **Tasks:** 3/3 completed
- **Files modified:** 4 (all created)

## Accomplishments

- Replaced the pre-existing 44-column draft schema with a canonical WatermelonDB v1 app schema: Song has 52 columns and 92 columns exist in total across Song, Artist, Album, Genre, Playlist, and PlaylistSong
- Added all required Song indexes (`artist_id`, `album_id`, `genre`, `year`, `date_added`, `file_path`) plus title and `search_text` lookup indexes
- Documented and exported the lowercase composite `buildSongSearchText(title, artist, album)` helper for the `search_text` virtual column used by Fuse.js, and documented the lazy `song.album` (never `song.albums[0]`) and batch-insert patterns
- Added a primitive-only MMKV singleton (`MmkvStorage`, `mmkv`) initialized with `lastSongId`, `lastPosition`, `volume`, `shuffle`, `repeat`, `themeChoice`, and `sleepTimerDuration`
- Added typed preference helpers in `prefs.ts` for every key with defaults, input sanitization, and validation, backed by the shared MMKV singleton

## Task Commits

Each task was committed atomically:

1. **task 1: write WatermelonDB schema with 50+ column models and indexes** - `1286993` (feat)
2. **task 2: write MMKV instance with initialized keys** - `d52249e` (feat)
3. **task 3: write typed preference helpers** - `da6537f` (feat)

**Plan metadata:** committed separately (docs: complete WatermelonDB schema and MMKV plan)

## Files Created/Modified

- `src/core/database/schema.ts` — WatermelonDB v1 app schema with six tables (92 columns), indexes, `search_text` helper, and lazy/batch query documentation
- `src/core/database/watermelondb.d.ts` — Ambient declarations for `@nozbe/watermelondb` `appSchema`/`tableSchema` until the package is installed
- `src/core/storage/mmkv.ts` — App-wide MMKV singleton initialized with all seven keys, primitive-only storage, key registry/defaults, and legacy string accessors
- `src/core/storage/prefs.ts` — Typed getters/setters for playback state and settings with documented defaults and validation

## Decisions Made

- Chose canonical `@nozbe/watermelondb` `appSchema`/`tableSchema` APIs over the draft `table()`/`.withColumns()` mock; Phase 2 installs `@nozbe/watermelondb@0.27.1`.
- Preserved the pre-existing exported table/model names (`Song`, `Artist`, `Album`, `Playlist`, `PlaylistSong`, `*Model`) used by the plan 01-02 barrel and `scanner.ts`, and added `Genre`.
- Kept the `themeChoice` default `'light'` to preserve plan 01-03's ThemeContext behavior and avoided editing theme files.
- Kept string-based helper signatures in `mmkv.ts` (`getLastPosition`, `setVolume`, etc.) so out-of-scope `src/features/audio/background.ts` continues to typecheck; `prefs.ts` exposes the strict typed API.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Rewrote pre-existing draft schema to satisfy 50+ columns, required indexes, and canonical WatermelonDB API**
- **Found during:** task 1 (write WatermelonDB schema with 50+ column models and indexes)
- **Issue:** Pre-existing `schema.ts` used a non-WatermelonDB `table()` builder, defined only 44 columns total, had no Genre model, lacked required Song columns (`artist`, `album`, `disc_total`, `track_total`, `last_played`, `favorite`, `explicit`) and needed indexes, and used `.withColumns` instead of a real app schema.
- **Fix:** Rewrote `schema.ts` with `appSchema`/`tableSchema`, 52 Song columns (92 total), required indexes, `buildSongSearchText`, `search_text` column, and lazy/batch insert documentation.
- **Files modified:** `src/core/database/schema.ts`
- **Verification:** Task 1 acceptance greps pass; ESLint/Prettier pass; `npx tsc --noEmit` reports no errors in schema.ts.
- **Committed in:** `1286993` (task 1 commit)

**2. [Rule 3 - Blocking] Updated and committed ambient WatermelonDB declarations with task 1**
- **Found during:** task 1 (write WatermelonDB schema with 50+ column models and indexes)
- **Issue:** Pre-existing untracked `watermelondb.d.ts` declared only the draft `table()` builder; schema.ts imports `appSchema`/`tableSchema` from `@nozbe/watermelondb` (the package installed in Phase 2).
- **Fix:** Rewrote `watermelondb.d.ts` to declare `appSchema`, `tableSchema`, `ColumnSchema`, `TableSchema`, and `AppSchema`, and committed it with schema.ts so the module is resolvable.
- **Files modified:** `src/core/database/watermelondb.d.ts`
- **Verification:** `npx tsc --noEmit` passes for schema.ts and d.ts; ESLint/Prettier pass.
- **Committed in:** `1286993` (task 1 commit)

**3. [Rule 1 - Bug] Unified split MMKV/prefs storage into one singleton**
- **Found during:** task 2/3 (MMKV instance and typed preference helpers)
- **Issue:** Pre-existing `mmkv.ts` and `prefs.ts` each owned a separate module-level `Record<string,string>` mock, so writes through `mmkv.ts` (used by background playback) and `prefs.ts` (used by ThemeContext) were not shared, and values were always stringified rather than stored as primitives.
- **Fix:** Made `MMKV_KEYS`/`MMKV_DEFAULTS` and a primitive `MmkvStorage` singleton in `mmkv.ts`, rewrote `prefs.ts` to wrap that singleton, kept legacy string accessors for existing callers, and added defaults/validation (volume clamped 0..1, non-negative positions, validated ThemeMode).
- **Files modified:** `src/core/storage/mmkv.ts`, `src/core/storage/prefs.ts`
- **Verification:** Task 2/3 acceptance greps pass; ESLint/Prettier pass; `npx tsc --noEmit` reports no errors in storage files.
- **Committed in:** `d52249e` (task 2 commit), `da6537f` (task 3 commit)

---

**Total deviations:** 3 auto-fixed (2 blocking, 1 bug)
**Impact on plan:** All fixes were required to satisfy the plan's schema/index/column and shared-storage requirements and to keep existing consumers typechecking. No dependencies, package files, or out-of-scope files were changed.

## Issues Encountered

- Full `npm run lint` still fails only on the pre-existing out-of-scope `src/features/library/scanner.ts` (15 errors, 1 warning, unchanged from baseline). All four plan files pass ESLint and Prettier individually.
- Full `npx tsc --noEmit` still reports only the pre-existing missing declaration for `jsmediatags` in `src/features/library/scanner.ts`; none of the plan files have type errors.
- `npm test` passes: 1 suite, 1 test.

## Known Stubs

- `src/core/storage/mmkv.ts` uses an in-memory `Map`-backed store with an MMKV-compatible interface because `react-native-mmkv` is not installed yet (Phase 2 plan 02-04 rewrites it to `new MMKV({id: 'oxplayer'})` and adds `queueIds`). All keys/defaults and the singleton contract are in place for that wiring.
- `src/core/database/schema.ts` relies on ambient declarations for `@nozbe/watermelondb`; the real package is installed in Phase 2 plan 02-01 (`@nozbe/watermelondb@0.27.1`). The schema itself is complete and frozen at version 1.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Schema, MMKV singleton, and typed preferences are committed and type-safe; FOUND-04 is complete.
- Phase 2 can install `@nozbe/watermelondb`/`react-native-mmkv` and swap the in-memory MMKV backend in `mmkv.ts` without changing the prefs API.
- Schema version is v1; any schema change from here must add a WatermelonDB migration.

---

*Phase: 01-foundation*
*Completed: 2026-12-18*

## Self-Check: PASSED

- All four plan files exist on disk: `src/core/database/schema.ts`, `src/core/database/watermelondb.d.ts`, `src/core/storage/mmkv.ts`, `src/core/storage/prefs.ts`
- Task commits `1286993`, `d52249e`, `da6537f` exist in git history
- All task acceptance criteria greps passed
- Schema has 92 columns (Song 52) with required indexes; all seven MMKV keys initialized
- Plan files pass Prettier, ESLint, and `npx tsc --noEmit` (remaining lint/tsc errors are only in out-of-scope `src/features/library/scanner.ts`)
- `npm test` passed (1 suite, 1 test)
