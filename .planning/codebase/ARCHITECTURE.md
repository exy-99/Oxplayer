# Architecture

**Analysis Date:** 2026-12-15

## Pattern Overview

**Overall:** layered architecture with strict feature/UI separation. Business logic (`features/`) never imports from UI (`ui/`). UI variants (`ui/variants/`) are swappable and must not require changes to `features/`.

**Key Characteristics:**

- Single-codebase, multi-variant UI architecture
- Feature hooks and services are platform-agnostic
- Platform-specific code lives in `android/` / `ios/` directories only
- Runtime: Hermes ON, New Architecture OFF (RN 0.74.5 pinned)
- Audio: `react-native-track-player` v4.1.2 exact (v5 commercial, API-incompatible)
- Persistence: WatermelonDB (SQLite) + MMKV (key-value)
- No telemetry, no analytics by default (MIT-licensed open source)
- npm only (no yarn)

## Layers

**Core Layer (`src/core/`):**

- Purpose: Platform-agnostic foundation shared across all UI variants
- Contains:
  - `theme/` — Theme tokens, ThemeContext, primitives (ThemedText, ThemedButton, ThemedCard, ThemedIcon), 3 built-in themes (light/dark/AMOLED)
  - `platform/` — Platform abstraction (`isAndroid`, `isIOS`, constants, unified permission API)
  - `storage/` — MMKV wrapper + typed preference helpers
  - `database/` — WatermelonDB schema, migrations, database instance
  - `hooks/` — Shared hooks: `useAppLifecycle`, `useMediaControls`
- Depends on: Nothing outside `src/core/`
- Used by: `src/features/` and `src/ui/`

**Features Layer (`src/features/`):**

- Purpose: Business logic — pure hooks, services, types. ZERO UI imports.
- Contains:
  - `library/` — Scanning, metadata (jsmediatags), search (Fuse.js), auto-tagger (MusicBrainz), artwork (MusicBrainz/Last.fm cache)
  - `playback/` — RNTP wrapper, queue, EQ hooks (usePlayer, useQueue, useEqualizer), background service config, notifications
  - `playlists/` — Smart playlists, import/export (M3U/PLS/JSON), Magic Mix rule engine
  - `lyrics/` — LRC parse + fetch (LrcLib, Genius, local), synced highlight
  - `stats/` — Local stats (play count, skip count, total time), Last.fm scrobbling offline queue
  - `monetization/` — IAP + entitlements (deferred to post-v1)
- Depends on: `src/core/` only
- Used by: `src/ui/` only (via feature hooks)

**UI Layer (`src/ui/variants/default/`):**

- Purpose: Presentation layer — components, screens, navigation. Imports features, never the reverse.
- Contains:
  - `screens/` — LibraryScreen, ArtistDetailScreen, NowPlayingScreen, EqualizerScreen, LyricsScreen, SearchScreen, SettingsScreen, CarModeScreen
  - `components/` — SongRow, AlbumGrid, ArtistAvatar, QueueDrawer, MiniPlayer, Scrubber
  - `navigation/` — RootNavigator, tabs.ts, variant prop system
  - `shared/` — ErrorBoundary
- Depends on: `src/features/` (hooks and services); optionally other UI variants
- Used by: `App.tsx` → RootNavigator

## Data Flow

**Import → Scan → Play → Background → Resume:**

1. **User imports files** via `react-native-document-picker` → `src/features/library/services/importer.ts` → `jsmediatags` reads ID3 → WatermelonDB bulk insert → `src/core/storage/mmkv.ts` saves queue position + volume
2. **Playback start** → `src/features/playback/services/trackPlayer.ts` → `react-native-track-player` v4.1.2 → background service → notification → lock screen → headset buttons
3. **Queue management** → Zustand store + MMKV persistence → `useQueue` hook → UI updates via `QueueDrawer`
4. **App background/foreground** → AppState listener → RNTP event handlers → playback state survives home button, lock screen, headset disconnect
5. **Search** → Fuse.js fuzzy match against `search_text` virtual column in WatermelonDB → FlatList renders results
6. **Theme switch** → MMKV persists choice → `ThemeContext` re-renders with new tokens → UI variant swaps without feature changes

**State Management:**

- Primary: Zustand (lightweight, no boilerplate, synchronous reads)
- Secondary: MMKV (synchronous key-value, persistence across app restarts)
- Tertiary: WatermelonDB (observable queries, lazy loading, 50k+ rows)
- Data flow is unidirectional: actions → store → UI re-render

## Key Abstractions

**`usePlayer` hook** (`src/features/playback/hooks/usePlayer.ts`):

- Purpose: RNTP player control (play/pause/seek/rate), event handlers, queue management
- Pattern: Custom React hook exposing player controls and state
- Depends on: `react-native-track-player` v4.1.2 API

**`useQueue` hook** (`src/features/playback/hooks/useQueue.ts`):

- Purpose: Queue state (track list, position, shuffle/repeat), MMKV persistence
- Pattern: Zustand store wrapped as React hook
- Depends on: `src/core/storage/mmkv.ts`, `zustand`

**`ThemeContext`** (`src/core/theme/ThemeContext.tsx`):

- Purpose: Theme tokens (colors, spacing, radii, typography) + 3 built-in themes + AMOLED variant
- Pattern: React Context with MMKV-persisted preference
- Depends on: Theme tokens in `src/core/theme/tokens/`

**`useArtists` / `useAlbums` / `useSongs` hooks** (`src/features/library/hooks/`):

- Purpose: Data fetching and state for library lists (FlatList with virtualization)
- Pattern: Custom hooks returning typed data + loading/error states
- Depends on: WatermelonDB queries, Fuse.js search, `jsmediatags` results

## Entry Points

**`index.js`** (`index.js`):

- Location: project root
- Triggers: React Native bootstrap; `AppRegistry.registerComponent('Oxplayer', () => App)`
- Responsibilities: Register root component with name from `app.json`

**`App.tsx`** (`App.tsx`):

- Location: project root
- Triggers: RN entry after `index.js`
- Responsibilities: `ThemeProvider` + `RootNavigator`; reads persisted theme choice from MMKV

**`MainActivity.kt`** (`android/app/src/main/java/com/oxplayer/MainActivity.kt`):

- Location: Android only
- Triggers: Android app launch
- Responsibilities: `getMainComponentName()` → `"Oxplayer"`; `createReactActivityDelegate()` with `fabricEnabled=false`

**`AppDelegate.mm`** (`ios/Oxplayer/AppDelegate.mm`):

- Location: iOS only
- Triggers: iOS app launch
- Responsibilities: `moduleName` → `"Oxplayer"`; bridges React Native setup

## Error Handling

**Strategy:** Throw descriptive Errors; catch at boundary (command handler / React error boundary); log to console; exit(1) for CLI, show fallback UI for app.

**Patterns:**

- `ErrorBoundary.tsx` catches React render errors; shows minimal fallback
- Services throw Errors with descriptive messages; command handlers catch, log to stderr, exit(1) for CLI workflow
- Validation errors shown before execution (fail fast)
- `usePlayer` errors (track not found, service unavailable) handled gracefully: disable feature, suggest fallback

## Cross-Cutting Concerns

**Logging:**

- `console.log` for normal output (development)
- `console.error` for errors with stack traces
- Chalk for colored terminal output (CLI workflows only; not committed to app)
- No logger library in v1 — keep dependencies minimal

**Validation:**

- Zod or Yup not yet introduced (keep it simple)
- Manual validation in service layers
- Fail fast on invalid input (e.g., null file path, invalid format)

**File Operations:**

- `react-native-fs` for all filesystem needs (Android SAF, MediaStore)
- All paths validated before operations
- No direct `require()` for large assets (defer to `React.lazy`)

**Platform Abstraction:**

- `src/core/platform/platform.ts` exports `isAndroid`, `isIOS`, constants
- All platform-specific code gated behind these checks
- iOS contributions only touch `ios/`; Android-only code in `android/`

---

_Architecture analysis: 2026-12-15_
_Update when major patterns change_
