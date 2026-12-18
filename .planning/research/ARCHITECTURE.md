# Architecture Research

**Domain:** Offline-first React Native music player  
**Researched:** 2026-12-15  
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    src/core/                                  │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌───────┐ │
│  │       Theme         │  │    Platform         │  │  MMKV │ │
│  │  tokens/ + Context  │  │  abstraction (isA/  │  │ storage│ │
│  │  primitives (Themed │  │  isIOS, constants)  │  └───────┘ │
│  │   Text, Button,     │  └─────────────────────┘              │
│   Card, Icon), 3 built-in│                                              │
│   themes (light/dark/AMOLED)│                                          │
│  └─────────────────────┘                                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌───────┐ │
│  │   Database         │  │   Hooks             │  │ Storage│ │
│  │   (WatermelonDB)   │  │  (useArtists,       │  │ (core/ │ │
│  │  50+ columns,      │  │   useAlbums,       │   storage/│ │
│   lazy queries,      │  │   useSongs,        │   mmkv.ts)│ │
│   observable queries)│  │   useSearch)       │         │ │
│  └─────────────────────┘  └─────────────────────┘  └───────┘ │
├─────────────────────────────────────────────────────────────┤
│                         src/features/                          │
│  ──▶ library/ (scanning, metadata, search)                       │
│  ──▶ playback/ (RNTP wrapper, queue, EQ hooks)                   │
│  ──▶ playlists/ (smart playlists, import/export, Magic Mix)       │
│  ──▶ lyrics/ (LRC parse + fetch, LrcLib, Genius, local)          │
│  ──▶ stats/ (local stats + Last.fm offline queue)                │
│  ──▶ monetization/ (IAP + entitlements; post-v1 only)            │
└─────────────────────────────────────────────────────────────┘
               ↓  (ZERO UI imports; business logic never imports ui/)

┌─────────────────────────────────────────────────────────────┐
│                    src/ui/variants/default/                     │
│  ──▶ screens/ (LibraryScreen, ArtistDetailScreen,               │
│    NowPlayingScreen, EqualizerScreen, LyricsScreen,             │
│    SearchScreen, SettingsScreen, CarModeScreen)                │
│  ──▶ components/ (SongRow, AlbumGrid, ArtistAvatar,              │
│    QueueDrawer, MiniPlayer, Scrubber)                          │
│  ──▶ navigation/ (RootNavigator, tabs.ts, variant prop system)   │
│  ──▶ shared/ (ErrorBoundary)                                     │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component            | Responsibility                                                               | Typical Implementation                                                                                                                                                               |
| -------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **useArtists**       | Fetch and state artists from WatermelonDB; typed data + loading/error        | Custom hook returning `artist[]` + `isLoading` + `error`; useSelector-like pattern; memoized results                                                                                 |
| **useAlbums**        | Fetch and state albums from WatermelonDB; artist_id filtered                 | Custom hook; grouped by artist; includes artwork thumbnail                                                                                                                           |
| **useSongs**         | Fetch and state songs; Fuse.js search integration; genre/year/filter         | Custom hook; `search_text` virtual column; debounced input; FlatList ready                                                                                                           |
| **usePlayer**        | RNTP player control (play/pause/seek/rate), event handlers, queue management | Custom React hook exposing `play()`, `pause()`, `seek()`, `setRate()`; event handlers; queue state                                                                                   |
| **useQueue**         | Queue state (track list, position, shuffle/repeat), MMKV persistence         | Zustand store wrapped as React hook; `position`, `shuffle`, `repeat`; MMKV save/load on app State                                                                                    |
| **useEqualizer**     | Android native Equalizer bridge (feasibility spike)                          | Android-only; `audiofx.Equalizer` session integration; detect supported band count at runtime; graceful disable if not available; presets + persistence in TS; _Phase 4 feasibility_ |
| **ErrorBoundary**    | Catch React render errors; show minimal fallback UI                          | `componentDidCatch()` → show error boundary UI; log to console; not a crash; keep app alive                                                                                          |
| **SongRow**          | Individual track in list; display metadata; actions (favorite, queue)        | `React.memo`; `getItemLayout` compatible; favority toggle; queue add press; 72px row height                                                                                          |
| **AlbumGrid**        | Visual album browsing; grid of album art                                     | `FlatList` with `getItemLayout`; `resizeMode="cover"`; max 400px width; onPress → ArtistDetailScreen                                                                                 |
| **NowPlayingScreen** | Full-screen now playing; art, scrubber, queue drawer, gestures               | Reanimated 3 gestures; scrubber thumb; queue drawer slide-up; mini-player toggle; persist MMKV position                                                                              |
| **MiniPlayer**       | Persistent bottom bar; swipe up to expand                                    | sticky Position: absolute bottom; expanded/collapsed toggle;QueueDrawer content in miniature                                                                                         |
| **QueueDrawer**      | Expanded queue view; play-next, drag reorder, clear, save                    | Zustand-managed track list; drag reorder (press-hold + drag); play-next action; clear all; save as playlist                                                                          |
| **SearchScreen**     | Debounced fuzzy search across library                                        | Input field; Fuse.js results; highlights matches; FlatList with virtualization; `search_text` column                                                                                 |
| **SettingsScreen**   | Theme selection, app preferences                                             | Theme picker (light/dark/AMOLED); MMKV persist choice; about section; export/import                                                                                                  |
| **CarModeScreen**    | Large-target simplified UI for driving                                       | Large touch targets; voice intent; auto-launch on BT connect; simplified chrome; Phase 3+                                                                                            |

### Recommended Project Structure

```
src/
├── core/                     # Platform-agnostic foundation (see ARCHITECTURE.md)
│   ├── theme/                # Theme tokens, Context, primitives
│   │   ├── tokens/           # types.ts, dark.ts, light.ts, amoled.ts
│   │   ├── ThemeContext.tsx  # Context + MMKV persist
│   │   └── primitives/       # ThemedText, ThemedButton, ThemedCard, ThemedIcon
│   ├── platform/             # Platform abstraction
│   │   ├── platform.ts       # isAndroid, isIOS, constants
│   │   └── permissions.ts    # Runtime permission request flow
│   ├── storage/              # MMKV wrapper + typed helpers
│   │   ├── mmkv.ts           # MMKV instance + keys
│   │   └── prefs.ts          # Typed preference helpers
│   ├── database/             # WatermelonDB schema + migrations
│   │   ├── schema.ts         # 50+ column models + indexes
│   │   ├── migrations/       # Versioned migration files
│   │   └── database.ts       # Database instance export
│   └── hooks/                # Shared hooks: useAppLifecycle, useMediaControls
│
├── features/                 # Business logic — NEVER imports from ui/
│   ├── library/              # Scanning, metadata, search
│   │   ├── hooks/            # useArtists, useAlbums, useSongs, useSearch
│   │   ├── services/         # scanner.ts, metadata.ts, autoTagger.ts, artwork.ts
│   │   └── types.ts
│   │
│   ├── playback/             # RNTP wrapper, queue, EQ
│   │   ├── hooks/            # usePlayer, useQueue, useEqualizer
│   │   ├── services/         # trackPlayer.ts, background.ts, notifications.ts
│   │   └── types.ts
│   │
│   ├── playlists/            # Smart playlists, import/export, Magic Mix
│   │   ├── hooks/
│   │   ├── services/         # smartPlaylists.ts, importExport.ts, magicMix.ts
│   │   └── types.ts
│   │
│   ├── lyrics/               # LRC parse + fetch
│   │   ├── hooks/
│   │   └── services/         # lrcParser.ts, lyricsFetcher.ts
│   │
│   ├── stats/                # Local stats + Last.fm
│   │   ├── hooks/
│   │   └── services/         # scrobbler.ts, analytics.ts
│   │
│   └── monetization/         # IAP + entitlements (post-v1 only)
│
├── ui/                       # Presentation layer — SWAPPABLE variants
│   ├── variants/
│   │   └── default/          # MVP UI variant (Material-inspired)
│   │       ├── screens/       # All screens (see component responsibilities)
│   │       ├── components/    # All components (see component responsibilities)
│   │       ├── navigation/    # RootNavigator, tabs.ts
│   │       └── index.ts       # Export all screens for this variant
│   │
│   └── shared/               # Truly shared components (rare)
│       └── ErrorBoundary.tsx
│
├── android/                  # Bare Gradle workflow
│   ├── app/
│   │   └── src/
│   │       └── main/
│   │           ├── AndroidManifest.xml  (READ_MEDIA_AUDIO + FOREGROUND_SERVICE)
│   │           ├── java/com/oxplayer/
│   │               ├── MainActivity.kt   (getMainComponentName = "Oxplayer")
│   │               └── MainApplication.kt
│   │           └── res/                  # Android resources
│   │
│   ├── build.gradle          # ext { buildTools, minSdk 23, compile 34, target 34, kotlin 1.9.22 }
│   │   ├── hermesEnabled=true     #
│   │   └── newArchEnabled=false   #
│   └── gradle/               # Gradle wrapper
│
├── assets/                   # Fonts, icons, images
│   ├── fonts/
│   ├── icons/
│   └── images/
│
├── .gitignore                # OS, node, android, ios build outputs
├── app.json                  # name "Oxplayer"; displayName
├── babel.config.js           # RN babel preset @react-native/babel-preset
├── Gemfile                   # Cocoaopods: >=1.13, <1.15; activesupport <7.1.0 (iOS only)
├── index.js                  # RN bootstrap: AppRegistry.registerComponent('Oxplayer', () => App)
├── jest.config.js            # Jest preset: react-native; import order sensitive
├── metro.config.js           # Metro config; merge getDefaultConfig(__dirname)
├── package.json              # scripts, dependencies, engines; npm only
├── package-lock.json         # npm lockfile (npm only; yarn lock not committed)
├── src/core/theme/tokens/types.ts  # ThemeToken interface + color definitions
├── src/core/theme/tokens/dark.ts   # light/dark color tokens
├── src/core/theme/tokens/light.ts  # light mode tokens
├── src/core/theme/tokens/amoled.ts # AMOLED: #000000 pure black + token variants
├── tsconfig.json             # Extends @react-native/tsconfig; strict: true
└── build_plan.md             # Master project document (59 KB; stack decisions, phases, risks)
```

### Structure Rationale

- **`src/core/`**: Platform-agnostic foundation shared across all UI variants; zero UI imports; theme system, platform abstraction, WatermelonDB schema, MMKV storage, shared hooks; singleton-like, imported everywhere
- **`src/features/`**: Business logic: hooks, services, types; strict rule: MUST NOT import from `ui/`; each feature module independently testable and swappable; sub-modules: library, playback, playlists, lyrics, stats, monetization (post-v1); import only from `src/core/`
- **`src/ui/variants/default/`**: Presentation layer: components, screens, navigation; imports features (hooks and services); optionally other UI variants; MVP: `default/` variant only; future: `minimal/`, `classical/`, `dj/`; contributors add new variants without touching `features/`
- **`android/`**: Bare Gradle workflow (no Expo); AndroidManifest.xml with storage permissions; MainActivity.kt with `getMainComponentName()` → `"Oxplayer"`; Gradle properties: minSdk 23, compile/target 34, Kotlin 1.9.22, Hermes on, New Arch off; Application ID: `com.oxplayer`
- **`ios/`**: Xcode project (CocoaPods-managed); present but never exercised on this Linux build host; iOS sandbox makes auto-scan impossible; manual import only; `ios/Podfile` with Cocoaopods bounds; `Gemfile` with Ruby version + Cocoaopods bounds
- **`assets/`**: Fonts, app icons, static images used in UI; all attribution recorded in `docs/ATTRIBUTION.md`

### Architectural Patterns

#### Pattern 1: Feature-First Layered Architecture (Selected)

**What:** Business logic (`features/`) separated from presentation (`ui/`); strict no-import-across boundary; UI variants swappable without feature changes.

**When to use:** Projects where contributor onboarding, UI theming, and feature extensibility are priorities; zero-friction PR validation; clean architecture from day 1.

**Trade-offs:**

- ✅ Pros: Contributors can add new UI variants without touching feature logic; PRs merge without maintainer logic review; zero changes to `features/` when adding new UI; clear contribution boundaries
- ❌ Cons: Initial setup cost ( ThemeContext, platform abstraction, MMKV wrapper); minor overhead shuttling data between layers; not necessary for tiny apps with no contributor goal

**Example:**

```typescript
// ✅ Correct: feature hook imports core only
import {isAndroid, isIOS} from '@oxplayer/platform';
import {useArtists} from '@oxplayer/library';

// ❌ Wrong: UI imports feature (causes coupling)
import {useArtists} from '@oxplayer/features/library'; // anti-pattern
```

#### Pattern 2: Redux-like Global Store (Not Selected)

**What:** Single global state tree; reducers; `useSelector`/`useDispatch` patterns.

**When to use:** Projects already married to Redux ecosystem; complex state relationships across many components.

**Trade-offs:**

- ✅ Pros: Mature ecosystem; devtools; predictable state transitions; time-travel debugging
- ❌ Cons: 2000+ lines boilerplate vs. Zustand's 200; unnecessary indirection for this app; overkill for single-store app; `build_plan.md` §7 explicitly recommends against

**Example:** (not used — documented for contrast only)

#### Pattern 3: EventEmitter Pattern (Not Selected)

**What:** Components communicate via published events; listeners subscribe to events they care about.

**When to use:** Decoupled architectures; pub/sub systems; when avoiding deep import chains.

**Trade-offs:**

- ✅ Pros: Loose coupling; no central store; natural for some domains
- ❌ Cons: Event sprawl; hard to track data flow; debugging "which event fired?"; not compatible with WatermelonDB observable queries; adds complexity for no gain

**Example:** (not used — documented for contrast only)

### Data Flow

#### Request Flow: Import → Scan → Play → Background → Resume

```
[User picks folder via Document Picker]
    ↓
[rn-document-picker returns URI(s)]
    ↓
[jsmediatags.read(file) → ID3 metadata]
    ↓
[Metadata: title, artist, album, format, duration, artwork_path]
    ↓
[WatermelonDB Song.create({title, artist_id, album_id, genre, year, ...})]
    ↓ [batch insert: database.action(() => { songs.forEach(s => Song.create(s)) })]
    ↓
[FlatList renders: Artist → Album → Song + Folder view]
    ↓ [user taps Song]
    ↓
[usePlayer.play(trackId) → RNTP v4 setQueue + start]
    ↓
[react-native-track-player v4.1.2 → foreground service → notification → lock screen → headset]
    ↓
[App goes background / user hits home]
    ↓
[RNTP events survive: home button, recent apps kill, phone call, bluetooth disconnect, Doze mode]
    ↓
[useQueue MMKV saves: last song, position, volume, shuffle, repeat]
    ↓
[App returns to foreground]
    ↓
[MMKV restores: last song + position; RNTP resume from same position]
    ↓
[User resumes playback → continues from same track + position]
```

#### State Management

- **Primary: Zustand** (lightweight, no boilerplate, synchronous reads)

  - Global store; `subscribe` for reactive re-renders; `persist` middleware for MMKV
  - Store shape: `{ tracks: Song[], queue: TrackPosition, theme: Theme, settings: Settings }`
  - Created at App startup; singleton across app lifecycle; survives app restarts via MMKV

- **Secondary: MMKV** (synchronous key-value, persistence across app restarts)

  - Keys: `lastSongId`, `lastPosition`, `volume`, `shuffle`, `repeat`, `themeChoice`, `sleepTimerDuration`
  - Read on App startup; write on app state background + periodic flush (every 30s); sync with Zustand store

- **Tertiary: WatermelonDB** (observable queries, lazy loading, 50k+ rows)
  - Reactive data; `song.album` not `song.albums[0]`; lazy queries; indexes on artist_id, album_id, genre, year, date_added, file_path
  - Not for real-time state; for library data model; migrations via `watermelondb-cli migrate`

#### Key Data Flows

1. **Import flow**: Document Picker → jsmediatags → WatermelonDB bulk insert → FlatList renders → user taps song → usePlayer.play → RNTP v4 → background service → notification → lock screen → headset buttons
2. **Search flow**: Input → Fuse.js against `search_text` virtual column → filtered FlatList results → user taps result → usePlayer.play → same as Import flow track selection
3. **Theme flow**: ThemeContext → MMKV-persisted preference → re-render with new tokens → `react-native-image-colors` extracts accent from current album art → AMOLED token variant `#000000` → UI re-renders with new colors
4. **Queue flow**: useQueue.addTrack → Zustand store → MMKV periodic flush → QueueDrawer renders → user drags reorder → Zustand update → RNTP v4 queue update → background service updates → notification updates
5. **Playback resume flow**: App foreground → MMKV read lastSongId/lastPosition → usePlayer.seek → RNTP v4 resume → continues from same track + position

### Scaling Considerations

| Scale             | Architecture Adjustments                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0–1k users**    | Monolith is fine; single-codebase; no sharding needed; all features in one app                                                                                                                          |
| **1k–100k users** | Optimize first bottleneck: artwork memory (LRU cache: max 200 images in memory); clear cache on AppState background > 5min; batch inserts; `removeClippedSubviews` on FlatList; 60fps at 10k items list |
| **100k+ users**   | Consider: separate scanner service; analytics pipeline; dunning for IAP; _not relevant for v1 — offline-only, solo dev_                                                                                 |

**Scaling Priorities (in order of likelihood to break first):**

1. **First bottleneck**: Artwork memory — 50k album arts at full resolution → OOM; resize to 400px on import; LRU cache max 200 images; clear cache on background > 5min
2. **Second bottleneck**: List scrolling at 10k items — 60fps requires `getItemLayout`, `windowSize`, `initialNumToRender`, `maxToRenderPerBatch`, `removeClippedSubviews`, `React.memo` on row
3. **Third bottleneck**: WatermelonDB migration discipline — missing migrations = data loss on upgrade; write migrations for every schema change; test upgrade path

### Architectural Patterns (Existing in Codebase, Reference Only)

**Jellify Reference** (`build_plan.md` §5): Study architecture and interaction patterns: Zustand store structure, MMKV usage, playback-service patterns, Reanimated gesture patterns, Tamagui-inspired theming, OTA updates. **Do not copy code** — concepts and interaction patterns only.

**CodeWithGionatha Reference** (`build_plan.md` §5): Apple Music-inspired UI layouts, Now Playing screen design, mini-player pattern, tab navigation. **Design inspiration only** — recreate original components and assets; do not copy Apple artwork or branding.

**Auxio Concepts Only** (`build_plan.md` §5): Media3-style playback state machine, ReplayGain handling, folder scanning strategy, artist/album unification, gapless playback approach, SD card management. **Concepts and observable behavior only** — do not copy, translate, port, or derive from source code, layouts, tests, strings, or constants under the current MIT licensing plan.

**m-inan Behavior Only (No License)** (`build_plan.md` §5): Shuffle/repeat behavior, queue persistence, offline flow. **Public behavior/README may identify requirements** — do not copy or translate its source code because the repository has no license. Independently design `usePlayer.ts`, `useQueue.ts`, and persistence behavior from RNTP/MMKV documentation.

### Anti-Patterns

**Anti-Pattern 1: UI imports feature logic**

- **What people do:** `src/ui/screens/NowPlayingScreen.tsx` imports `usePlayer` from `src/features/playback/`
- **Why it's wrong:** Creates tight coupling; UI variant changes require feature changes; breaks swappable architecture; `build_plan.md` §7: "Business logic never imports from UI. UI imports from business logic."
- **Do this instead:** `src/ui/variants/default/screens/NowPlayingScreen.tsx` uses `usePlayer` from `@oxplayer/playback` (which re-exports the hook); feature hooks are framework-agnostic; UI consumes them without knowing feature internals

**Anti-Pattern 2: Direct WatermelonDB queries in UI components**

- **What people do:** `useEffect(() => { const q = song.album; }, [song])` in a screen component
- **Why it's wrong:** WatermelonDB queries are reactive; components should receive pre-processed data from hooks; direct queries in UI break the layer boundary; harder to test; UI should only render props passed down
- **Do this instead:** Use `useSongs` hook in `features/library/hooks/`; screen receives `{ songs, isLoading, error }`; UI only renders the passed data

**Anti-Pattern 3: Hardcoded strings in user-facing text**

- **What people do:** `<Text>Now Playing</Text>` with literal string in screen component
- **Why it's wrong:** Definition of Done: "No hardcoded strings — all user-facing text in i18n-ready format (future)"; even though v1 is English-only, set up pattern early; i18n-ready = keys in code, strings in separate file; i18n.add later
- **Do this instead:** Use `@format` header; keys lookup system (can add i18n later); all new strings use key pattern; even v1 strings use `t('screen.now_playing')` pattern

**Anti-Pattern 4: Skipping MMKV persistence for playback state**

- **What people do:** Zustand store only; app restart → lose position; start from track 1 always
- **Why it's wrong:** Definition of Done: "Survives: home button, recent apps kill, phone call, bluetooth disconnect, Doze mode"; users expect "remember last song + position after app restart"; MMKV is free, synchronous, no native modules
- **Do this instead:** `useQueue` hook writes to MMKV on app background + periodic flush; AppState listener; on app foreground, read MMKV → usePlayer.seek → RNTP resume; test on API 23–34

### Integration Points

#### External Services

| Service                  | Integration Pattern                                                                                                    | Notes                                                                                                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **MusicBrainz API**      | Pluggable fetchers: HTTP GET Cover Art Archive + Metadata; cache aggressively; exponential backoff; local fallback     | Phase 4 auto-tagging; `src/features/library/services/autoTagger.ts`; pluggable interface allows swapping Discogs/Genius later; never hardcode API keys (MIT open source) |
| **Last.fm API**          | Outgoing: offline queue + batch submit on WiFi; HTTP POST/GET via custom client; rate limits; batch submit when online | Phase 5 scrobbling; `src/features/stats/services/scrobbler.ts`; offline queue in MMKV; batch submit; no real-time requirement                                            |
| **Firebase Crashlytics** | Incoming: crash reports; DSN env var (not committed; read from CI secrets if enabled)                                  | Free tier; `react-native-firebase/crashlytics`; deferred post-v1; not in v1 dependency list (keeps bundle minimal)                                                       |
| **Google Play Console**  | IAP receipt validation (optional, post-v1); `react-native-iap` + RevenueCat                                            | Post-v1 freemium gate; not in v1 scope; if needed: RevenueCat SDK; receipt validation per Android Play Billing Library version                                           |

#### Internal Boundaries

| Boundary                                    | Communication                                                              | Notes                                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/core/` ↔ `src/features/`               | Import hooks/services from core only; core never imports features          | Enforced by `/** @format */` + ESLint; core defines primitives; features use primitives; never reverse                   |
| `src/features/` ↔ `src/ui/`                 | UI imports hooks/services from features; features never import from UI     | Zero-import-across boundary; enforced by code review; `build_plan.md` §7; PRs that reverse this are rejected             |
| `src/ui/variants/default/` ↔ other variants | No direct import; share via `ErrorBoundary.tsx` from `src/ui/shared/` only | Swappable architecture; new variants mirror `default/` structure; contributors add variants without touching `features/` |
| WatermelonDB ↔ MMKV                         | MMKV: settings/queue position; WatermelonDB: library data                  | Separation of concerns; MMKV: small key-value, sync across restarts; WatermelonDB: 50k+ rows, lazy queries; no overlap   |

---

_Architecture research for: Offline-first React Native music player_  
_Researched: 2026-12-15_
