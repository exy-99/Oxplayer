# Oxplayer — Open Source Offline Music Player

## Master Project Document

> **Status:** Pre-Development / Open Source Bootstrap  
> **Platform:** Android-first (API 24+), iOS deferred  
> **License:** MIT (maximum adoption, commercial-friendly)  
> **Framework:** React Native CLI (Bare) + TypeScript (strict), RN 0.74.x pinned  
> **Target:** Solo dev → community-maintained  
> **Timeline:** ~24 weeks to Android v1.0 on Play Store + GitHub Release  
> **Last Updated:** November 5, 2026

---

## 1. Vision & Core Objectives

### The Product

A premium-feeling **offline-only music player** for users who own their music files. No streaming, no accounts required, no internet needed for core playback. The app makes local files feel like a curated, intelligent library — not a file browser.

**Open Source Mission:** Build a reference-grade, MIT-licensed offline music player that demonstrates React Native best practices, welcomes contributors, and competes with proprietary apps (Poweramp, BlackPlayer, Stellio).

### Target Users

| Persona          | Library Size               | Pain Point                                     | Will Contribute / Pay For                                      |
| ---------------- | -------------------------- | ---------------------------------------------- | -------------------------------------------------------------- |
| **Audiophile**   | 5,000–50,000+ FLAC/DSD     | Stock players can't handle Hi-Res, gapless, EQ | 10-band parametric EQ, ReplayGain, bit-perfect output          |
| **Curator**      | 2,000–10,000 mixed formats | Messy tags, missing art, duplicate tracks      | Auto-tagging, artwork fetch, duplicate finder, smart playlists |
| **Aesthetic**    | 500–3,000                  | Ugly UI, no theming, feels like 2010           | AMOLED themes, dynamic art colors, beautiful Now Playing       |
| **Minimalist**   | 1,000+                     | Feature bloat, ads, tracking                   | Clean UI, zero telemetry, one-time unlock                      |
| **Contributors** | —                          | No good RN music player to learn from / extend | Clean architecture, theme variants, plugin hooks               |

### Success Metrics (Non-Negotiable)

| Metric                       | Target                 | Why                                                   |
| ---------------------------- | ---------------------- | ----------------------------------------------------- |
| App Store Rating             | ≥ 4.6                  | Below 4.5 = algorithmic death for utility apps        |
| Large Library Performance    | 60fps at 10,000 tracks | Power users have big libraries; they pay & contribute |
| Free → Premium Conversion    | ≥ 8%                   | Industry benchmark for utility apps                   |
| Day 30 Retention             | ≥ 35%                  | Music players are habit apps; no habit = no revenue   |
| GitHub Stars (Year 1)        | ≥ 500                  | Signals project health, attracts contributors         |
| External PRs Merged (Year 1) | ≥ 10                   | Proves contributor-friendly architecture              |

### Freemium Gate (Decided)

| Free                          | Premium (One-Time Unlock, MIT-Licensed Code) |
| ----------------------------- | -------------------------------------------- |
| MP3/AAC playback              | FLAC, ALAC, WAV, DSD, OGG, Opus              |
| 3-band EQ presets             | 10-band parametric EQ + custom presets       |
| Manual tag editing            | Auto-tagging + artwork fetch (MusicBrainz)   |
| 2 smart playlists             | Unlimited smart playlists + custom rules     |
| Static LRC lyrics             | Synced lyrics + auto-fetch (LrcLib)          |
| Fixed sleep timer             | Custom timer + volume fade-out               |
| Light/Dark themes             | AMOLED black + dynamic art colors            |
| Basic queue                   | Drag-reorder, save queue, persistent state   |
| Banner ads (optional, opt-in) | No ads                                       |

> **Note:** Premium features are **not** license-gated. The MIT license permits commercial forks. Revenue funds maintenance; code stays free.

---

## 2. Technical Architecture

### Stack Decisions (Permissive Runtime Dependencies — No GPL or Commercial Runtime Licenses)

| Layer               | Choice                                                               | License                  | Rationale                                                                                                                                                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Framework**       | React Native CLI (Bare) + TypeScript (strict) + **RN 0.74.x pinned** | MIT                      | Background audio requires native modules; Expo Go blocks RNTP. Pin RN 0.74.x and keep `newArchEnabled=false` — New Architecture became the default in RN 0.76, and RNTP v4 predates it                                                                                                                                                     |
| **Audio Engine**    | `react-native-track-player` **v4.1.2** (final v4 release)            | Apache-2.0               | v5 ships as a separate package (`@rntp/player`) under a dual license: **free only for personal/academic use; €999/yr for any revenue-generating app** — which this project is, and which every commercial fork would also owe. v5 also requires RN 0.76+ New Architecture. v4 handles background, notifications, headset, Media3/ExoPlayer |
| **State**           | Zustand + MMKV persistence                                           | MIT                      | Lightweight, no boilerplate, synchronous reads                                                                                                                                                                                                                                                                                             |
| **Database**        | WatermelonDB (SQLite)                                                | MIT                      | Handles 50k+ rows with lazy loading, observable queries                                                                                                                                                                                                                                                                                    |
| **File System**     | `react-native-fs` + `react-native-document-picker`                   | MIT                      | Cross-platform, supports scoped storage                                                                                                                                                                                                                                                                                                    |
| **Metadata**        | `jsmediatags` (pure JS) + MusicBrainz API                            | BSD-3-Clause / API terms | No native module; good enough for MVP                                                                                                                                                                                                                                                                                                      |
| **Search**          | Fuse.js (fuzzy) + WatermelonDB indexes                               | Apache-2.0 / MIT         | Fast local search without server                                                                                                                                                                                                                                                                                                           |
| **Animations**      | Reanimated 3 + Gesture Handler                                       | MIT                      | 60fps gestures on UI thread                                                                                                                                                                                                                                                                                                                |
| **Theming**         | Custom ThemeContext + `react-native-image-colors`                    | Yours / MIT              | Dynamic art colors, multiple UI variants later                                                                                                                                                                                                                                                                                             |
| **IAP**             | `react-native-iap` + RevenueCat (optional)                           | MIT                      | Cross-platform receipt validation                                                                                                                                                                                                                                                                                                          |
| **Crash Reporting** | Firebase Crashlytics                                                 | Free tier                | Free, reliable, Play Console integration                                                                                                                                                                                                                                                                                                   |
| **Icons**           | `react-native-vector-icons`                                          | MIT                      | Material/Ionicons/FontAwesome                                                                                                                                                                                                                                                                                                              |
| **Blur/Gradient**   | `react-native-blur` + `react-native-linear-gradient`                 | MIT                      | Premium feel                                                                                                                                                                                                                                                                                                                               |
| **Lyrics**          | `react-native-lyric` + LrcLib API                                    | MIT / API terms          | Synced lyrics display + fetch                                                                                                                                                                                                                                                                                                              |

### Folder Structure (Designed for Contributors)

```
oxplayer/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── feature_request.yml
│   │   └── question.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CONTRIBUTING.md
│   ├── CODE_OF_CONDUCT.md
│   ├── SECURITY.md
│   └── workflows/
│       ├── ci.yml          # Lint, typecheck, test
│       ├── android.yml     # Build APK/AAB
│       └── release.yml     # Auto-release on tag
├── docs/
│   ├── architecture.md
│   ├── ATTRIBUTION.md       # Exact source revisions, files consulted, reuse method
│   ├── contributing.md
│   ├── theming.md
│   └── audio-engine.md
├── src/
│   ├── core/                    # Platform-agnostic foundation
│   │   ├── theme/               # Multi-theme system (contributor-friendly)
│   │   │   ├── tokens/          # ThemeToken types, dark.ts, light.ts, amoled.ts
│   │   │   ├── ThemeContext.tsx
│   │   │   ├── useTheme.ts
│   │   │   └── primitives/      # ThemedText, ThemedButton, ThemedCard, ThemedIcon
│   │   ├── platform/            # Platform abstraction (iOS contributors only touch ios/)
│   │   │   ├── platform.ts      # isAndroid, isIOS, constants
│   │   │   └── permissions.ts   # Unified permission API
│   │   ├── database/            # WatermelonDB setup
│   │   │   ├── schema.ts        # Models + indexes
│   │   │   ├── migrations/      # Versioned migrations
│   │   │   └── database.ts      # Database instance
│   │   ├── storage/             # MMKV wrapper
│   │   │   ├── mmkv.ts          # MMKV instance + keys
│   │   │   └── prefs.ts         # Typed preference helpers
│   │   └── hooks/               # Shared hooks: useAppLifecycle, useMediaControls
│   │
│   ├── features/                # Business logic — NEVER imports from ui/
│   │   ├── library/             # Scanning, metadata, search
│   │   │   ├── hooks/
│   │   │   │   ├── useLibrary.ts
│   │   │   │   ├── useArtists.ts
│   │   │   │   ├── useAlbums.ts
│   │   │   │   ├── useSongs.ts
│   │   │   │   └── useSearch.ts
│   │   │   ├── services/
│   │   │   │   ├── scanner.ts      # Android: recursive scan; iOS: document picker
│   │   │   │   ├── metadata.ts     # jsmediatags wrapper
│   │   │   │   ├── autoTagger.ts   # MusicBrainz matching (pluggable)
│   │   │   │   └── artwork.ts      # Fetch + cache + resize
│   │   │   └── types.ts
│   │   │
│   │   ├── playback/            # RNTP wrapper, queue, EQ
│   │   │   ├── hooks/
│   │   │   │   ├── usePlayer.ts
│   │   │   │   ├── useQueue.ts
│   │   │   │   └── useEqualizer.ts
│   │   │   ├── services/
│   │   │   │   ├── trackPlayer.ts  # RNTP wrapper + event handlers
│   │   │   │   ├── background.ts   # Foreground service config
│   │   │   │   └── notifications.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── playlists/           # Smart playlists, import/export
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   │   ├── smartPlaylists.ts    # Rule DSL + built-in rules
│   │   │   │   ├── importExport.ts      # M3U, PLS, JSON
│   │   │   │   └── magicMix.ts          # Rule-based endless queue
│   │   │   └── types.ts
│   │   │
│   │   ├── lyrics/              # LRC parse + fetch
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   │   ├── lrcParser.ts
│   │   │   │   └── lyricsFetcher.ts     # Pluggable: LrcLib, Genius, local
│   │   │   └── types.ts
│   │   │
│   │   ├── stats/               # Local stats + Last.fm
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   │   ├── scrobbler.ts         # Offline queue + batch submit
│   │   │   │   └── analytics.ts         # Local stats only
│   │   │   └── types.ts
│   │   │
│   │   └── monetization/        # IAP + entitlements
│   │       ├── hooks/
│   │       ├── services/
│   │       │   ├── iap.ts
│   │       │   └── entitlements.ts
│   │       └── types.ts
│   │
│   ├── ui/                      # Presentation layer — SWAPPABLE
│   │   ├── variants/
│   │   │   └── default/         # MVP UI variant (Material-inspired)
│   │   │       ├── screens/
│   │   │       │   ├── LibraryScreen.tsx
│   │   │       │   ├── ArtistDetailScreen.tsx
│   │   │       │   ├── AlbumDetailScreen.tsx
│   │   │       │   ├── NowPlayingScreen.tsx
│   │   │       │   ├── EqualizerScreen.tsx
│   │   │       │   ├── LyricsScreen.tsx
│   │   │       │   ├── SearchScreen.tsx
│   │   │       │   ├── SettingsScreen.tsx
│   │   │       │   └── CarModeScreen.tsx
│   │   │       ├── components/
│   │   │       │   ├── SongRow.tsx
│   │   │       │   ├── AlbumGrid.tsx
│   │   │       │   ├── ArtistAvatar.tsx
│   │   │       │   ├── QueueDrawer.tsx
│   │   │       │   ├── MiniPlayer.tsx
│   │   │       │   └── Scrubber.tsx
│   │   │       ├── navigation/
│   │   │       │   ├── RootNavigator.tsx
│   │   │       │   └── tabs.ts
│   │   │       └── index.ts      # Export all screens for this variant
│   │   │
│   │   │   # Future variants (contributors add these):
│   │   │   # minimal/
│   │   │   # classical/
│   │   │   # dj/
│   │   │
│   │   └── shared/               # Truly shared components (rare)
│   │       └── ErrorBoundary.tsx
│   │
│   ├── App.tsx                   # Entry: ThemeProvider + RootNavigator
│   └── main.tsx                  # React Native entry point
│
├── android/                     # Bare workflow (Gradle)
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
│
├── package.json
├── tsconfig.json (strict)
├── .eslintrc.js
├── .prettierrc
├── LICENSE (MIT)
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md
└── CHANGELOG.md
```

### Data Model (WatermelonDB Schema)

```typescript
// src/core/database/schema.ts

// Song — Core entity
table('songs')
  .columns([
    {name: 'title', type: 'string'},
    {name: 'artist_id', type: 'string', isIndexed: true},
    {name: 'album_id', type: 'string', isIndexed: true},
    {name: 'genre', type: 'string', isIndexed: true},
    {name: 'year', type: 'number', isIndexed: true},
    {name: 'track_number', type: 'number'},
    {name: 'disc_number', type: 'number'},
    {name: 'duration', type: 'number'},
    {name: 'file_path', type: 'string', isIndexed: true},
    {name: 'file_size', type: 'number'},
    {name: 'format', type: 'string'}, // mp3, flac, wav, etc.
    {name: 'sample_rate', type: 'number'},
    {name: 'bit_depth', type: 'number'},
    {name: 'bitrate', type: 'number'},
    {name: 'artwork_path', type: 'string'},
    {name: 'lyrics_path', type: 'string'},
    {name: 'replaygain_track', type: 'number'},
    {name: 'replaygain_album', type: 'number'},
    {name: 'play_count', type: 'number', default: 0},
    {name: 'skip_count', type: 'number', default: 0},
    {name: 'last_played_at', type: 'number'},
    {name: 'date_added', type: 'number', isIndexed: true},
    {name: 'custom_tags', type: 'string'}, // JSON: ["workout", "chill"]
    {name: 'is_favorite', type: 'boolean', default: false},
  ])
  .withColumns([
    // Virtual columns for search
    {name: 'search_text', type: 'string'}, // title + artist + album (lowercase)
  ]);

// Artist
table('artists').columns([
  {name: 'name', type: 'string', isIndexed: true},
  {name: 'artwork_path', type: 'string'},
  {name: 'song_count', type: 'number'},
  {name: 'album_count', type: 'number'},
]);

// Album
table('albums').columns([
  {name: 'title', type: 'string', isIndexed: true},
  {name: 'artist_id', type: 'string', isIndexed: true},
  {name: 'year', type: 'number'},
  {name: 'artwork_path', type: 'string'},
  {name: 'song_count', type: 'number'},
  {name: 'total_duration', type: 'number'},
]);

// Playlist
table('playlists').columns([
  {name: 'name', type: 'string', isIndexed: true},
  {name: 'type', type: 'string'}, // 'user' | 'smart' | 'queue'
  {name: 'smart_rule', type: 'string'}, // JSON for smart playlists
  {name: 'artwork_path', type: 'string'},
  {name: 'song_count', type: 'number'},
  {name: 'created_at', type: 'number'},
  {name: 'updated_at', type: 'number'},
]);

// Playlist ↔ Song (many-to-many with order)
table('playlist_songs').columns([
  {name: 'playlist_id', type: 'string', isIndexed: true},
  {name: 'song_id', type: 'string', isIndexed: true},
  {name: 'position', type: 'number'},
]);

// Settings (key-value, but typed via MMKV)
```

---

## 3. Open Source Strategy: "Best-of" Clean Build (Not Forking)

### Why Not Fork?

| Project                           | License             | Blocker                                                                         |
| --------------------------------- | ------------------- | ------------------------------------------------------------------------------- |
| **Jellify**                       | MIT                 | 6+ months stripping Jellyfin code; Tamagui lock-in; massive codebase            |
| **m-inan/react-native-music-app** | **No license file** | Source-available but not legally reusable; outdated deps; no active maintenance |
| **CodeWithGionatha**              | MIT                 | expo-av unsuitable for background audio; Expo managed workflow                  |
| **Auxio**                         | **GPL-3.0**         | **Copyleft forces your project to GPL-3.0** — limits commercial adoption        |
| **musicont**                      | MIT                 | UI mockup only; expo-av; no real playback                                       |

### Reference Boundaries for Each Project

| Project              | Architecture Patterns to Study                                                                                                                                                           | What to Reimplement                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Jellify**          | Zustand store structure, MMKV usage, playback-service patterns, Reanimated gesture patterns, Tamagui-inspired theming, OTA updates                                                       | Feature-local stores, `src/features/playback/services/trackPlayer.ts`, `src/features/playback/hooks/usePlayer.ts`, theme system       |
| **m-inan**           | Observable behavior only: shuffle/repeat, queue persistence, offline-first flow. **Do not copy or translate its source code because the repository has no license.**                     | Independently design `src/features/playback/hooks/usePlayer.ts`, `useQueue.ts`, and persistence behavior from RNTP/MMKV documentation |
| **CodeWithGionatha** | Apple Music-inspired UI layouts, Now Playing screen design, mini-player pattern, tab navigation                                                                                          | Design inspiration only — rebuild in your theme system                                                                                |
| **Auxio**            | **Concepts only (no code):** Media3-style playback state machine, ReplayGain handling, folder scanning strategy, artist/album unification, gapless playback approach, SD card management | Reimplement from scratch using Auxio's _ideas_, not code                                                                              |

### Contribution-Friendly Features (Built In From Day 1)

| Feature                         | Why It Attracts Contributors                                           |
| ------------------------------- | ---------------------------------------------------------------------- |
| **Theme Variants**              | Designers add new UIs without touching logic (`ui/variants/my-theme/`) |
| **Smart Playlist DSL**          | Developers add rules via JSON, no code changes                         |
| **Pluggable Metadata Fetchers** | MusicBrainz, Discogs, Last.fm as swappable modules                     |
| **Pluggable Lyric Sources**     | LrcLib, Genius, local LRC files                                        |
| **Platform Abstraction**        | iOS contributors only touch `core/platform/ios/`                       |
| **Typed Feature Hooks**         | `useLibrary()`, `usePlayer()`, `usePlaylists()` — easy to consume      |
| **Strict TypeScript**           | Catches errors before CI; self-documenting APIs                        |

---

## 4. Feature Specification (Phased for Open Source)

### Phase 0: Open Source Foundation (Weeks 1–2) — "First Commit = Contributor Ready"

| Feature           | Scope                                                                     | Open Source Value                                 |
| ----------------- | ------------------------------------------------------------------------- | ------------------------------------------------- |
| Repo Scaffold     | MIT license, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue/PR templates  | **Immediate contributor onboarding**              |
| CI/CD             | ESLint, TypeScript strict, Prettier, Android build, auto-release on tag   | **Zero-friction PR validation**                   |
| Theme Engine      | Tokens, Context, primitives (Text, Button, Card, Icon), 3 built-in themes | **Designers can contribute variants immediately** |
| Project Structure | `features/` + `ui/variants/` separation, platform abstraction             | **Clear contribution boundaries**                 |
| Docs              | ARCHITECTURE.md, THEMING.md, CONTRIBUTING.md                              | **Self-serve onboarding**                         |

**Deliverable:** `git clone → npm install → npx react-native run-android` shows themed black screen. CI passes. First contributor can add a theme variant in 30 minutes.

---

### Phase 1: Audio Core + First User Interaction (Weeks 3–4) — "Runnable Music Player"

| Feature                              | Scope                                                       | Reuse Strategy                             |
| ------------------------------------ | ----------------------------------------------------------- | ------------------------------------------ |
| RNTP v4 Setup                        | Android foreground service, notification, MediaSession      | **Reuse** — RNTP handles 90%               |
| Single Track Playback                | Play/pause, seek, duration, error handling                  | **Reuse** — RNTP API                       |
| Background Audio                     | Survives home button, lock screen controls, headset buttons | **Reuse** — RNTP built-in                  |
| Queue Persistence                    | MMKV saves queue, position, volume, shuffle, repeat         | **Reuse** — MMKV                           |
| Audio Focus                          | Ducking, call interruption, resume                          | **Build** — Platform service               |
| **Document Picker + Manual Import**  | User picks folder/files, runtime permission request         | **Reuse** — `react-native-document-picker` |
| **Headset/Bluetooth Custom Actions** | Double/triple-tap mapping (play/pause, next, previous)      | **Build** — RNTP event handlers            |

**Deliverable:** Pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work.

---

### Phase 2: Library Pipeline (Weeks 5–7) — "Usable Offline Player"

| Feature           | Scope                                                         | Reuse Strategy                           |
| ----------------- | ------------------------------------------------------------- | ---------------------------------------- |
| Recursive Scanner | Android: `react-native-fs` + `MediaStore` hybrid; progress UI | **Build** — Inspired by Auxio's strategy |
| Metadata Parse    | jsmediatags reads ID3/FLAC/MP4, extracts artwork as base64    | **Reuse** — jsmediatags                  |
| Batch DB Insert   | WatermelonDB bulk insert 100 songs/sec, progress UI           | **Build** — WatermelonDB patterns        |
| Library Lists     | FlatList with `getItemLayout`, artist/album/genre/year views  | **Build** — Custom virtualized lists     |
| Search            | Debounced Fuse.js + DB index, highlights matches              | **Hybrid** — Fuse.js + custom ranking    |
| Folder View       | Raw filesystem browser (power users)                          | **Build**                                |

**Deliverable:** Pick folder → scan → metadata → DB → browse artists/albums/songs → search works.

---

### Phase 3: Now Playing UX (Weeks 8–9) — "Feels Like a Real App"

| Feature              | Scope                                                            | Reuse Strategy                                                                                       |
| -------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Now Playing Screen   | Full-screen art, scrubber, queue drawer, gestures                | **Build** — Reanimated 3 gestures; Jellify architecture reference and m-inan behavior reference only |
| Mini Player          | Persistent bottom bar, swipe up to expand                        | **Build** — Apple Music pattern (CodeWithGionatha)                                                   |
| Queue Management     | Play next / add to end / clear / save as playlist / drag reorder | **Build** — Zustand + Reanimated                                                                     |
| Sleep Timer          | Configurable duration, optional fade-out                         | **Build**                                                                                            |
| Playback Speed/Pitch | 0.5x–2.0x, pitch correction toggle                               | **Reuse** — RNTP                                                                                     |

---

### Phase 4: Premium Features (Weeks 10–13) — "Competes with Paid Apps"

| Feature               | Scope                                                                   | Reuse Strategy                                                                                            |
| --------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 10-Band Parametric EQ | Android native EQ bridge, custom presets                                | **Build** — Android `audiofx.Equalizer`; RNTP v4 has no `setEqualizer` API                                |
| Gapless Playback      | Queue/preload next track, minimize transition gap                       | **Prototype** — RNTP queue behavior + Auxio concepts; verify by codec/device                              |
| Crossfade             | Configurable 0–12s, genre-aware presets                                 | **Build / feasibility spike** — RNTP v4 has no crossfade API; may require a native audio-engine extension |
| ReplayGain            | Parse tags, apply via RNTP volume                                       | **Build** — Tag parsing + RNTP (Auxio concepts)                                                           |
| Auto-Tagging          | MusicBrainz search by fingerprint/hash, apply fixes                     | **Hybrid** — MusicBrainz API + custom matcher (pluggable)                                                 |
| Artwork Fetch         | MusicBrainz Cover Art Archive/Last.fm, resize to 400px, cache           | **Hybrid** — APIs + custom cache (pluggable fetchers)                                                     |
| Synced Lyrics         | LRC parse + auto-fetch (LrcLib), highlight current line                 | **Reuse** — `react-native-lyric` + LrcLib API                                                             |
| Smart Playlists       | "Never Played", "Most Played", "Forgotten (90d)", "Recent" + custom DSL | **Build** — Pure SQL + rule DSL (extensible)                                                              |
| Dynamic Theming       | `react-native-image-colors` extracts accent from art                    | **Reuse** — image-colors                                                                                  |
| AMOLED Theme          | Pure black `#000000`, true black surfaces                               | **Build** — Token variant                                                                                 |

---

### Phase 5: Power Tools (Weeks 14–16) — "Power-User Ready"

| Feature                  | Scope                                                      | Reuse Strategy                               |
| ------------------------ | ---------------------------------------------------------- | -------------------------------------------- |
| Background Auto-Scan     | Service, recursive, progress notification, MediaStore sync | **Build** — Android `MediaScannerConnection` |
| Duplicate Finder         | Match by hash + duration + tags, merge UI                  | **Build**                                    |
| Missing Metadata Scanner | Lists tracks with gaps, batch fix                          | **Build**                                    |
| Custom Tags              | User-defined: mood, vibe, season, workout                  | **Build** — JSON column                      |
| Playlist Import/Export   | M3U, PLS, JSON                                             | **Build**                                    |
| Listening Stats          | Play count, skip count, total time, heatmap                | **Build**                                    |
| Last.fm Scrobbling       | Offline queue, batch submit on WiFi                        | **Reuse** — Last.fm API                      |
| Car Mode                 | Large targets, voice intent, auto-launch on BT             | **Build**                                    |
| Data Backup              | Export DB + settings to Google Drive / local               | **Hybrid** — Google Drive API                |

---

### Phase 6: Differentiators + v1.0 (Weeks 17–20) — "Wins"

| Feature                | Scope                                            | Reuse Strategy                               |
| ---------------------- | ------------------------------------------------ | -------------------------------------------- |
| Magic Mix              | Rule-based endless queue: genre → energy → tempo | **Build** — Pure logic (extensible rules)    |
| Collaborative Queue    | Local network (WiFi Direct) or share link        | **Build** — WebRTC later                     |
| Folder Watch           | `FileObserver` auto-imports new downloads        | **Build** — Android API                      |
| Wear OS Support        | Offline sync + playback controls                 | **Build** — Separate module **(Post-v1.0)**  |
| iOS/Android Widgets    | Home screen mini-player                          | Requires native Swift/Kotlin **(Post-v1.0)** |
| CarPlay / Android Auto | Full dashboard integration                       | Complex native bridging **(Post-v1.0)**      |
| Beta + Polish          | 20 testers, 500–5000 song libraries, bug fixes   | —                                            |
| Play Store Release     | Internal → Closed → Open testing                 | —                                            |
| GitHub Release         | v1.0 tag, changelog, APK/AAB artifacts           | —                                            |

---

## 5. Open Source Reuse Matrix

| Category            | Library                        | License      | Use For                                                                            | Do Not Use For                               |
| ------------------- | ------------------------------ | ------------ | ---------------------------------------------------------------------------------- | -------------------------------------------- |
| **Audio**           | `react-native-track-player v4` | Apache-2.0   | Playback, queue, background audio, notifications, remote controls, rate and volume | Equalizer and crossfade (not provided by v4) |
| **Database**        | `watermelondb`                 | MIT          | Library, playlists, stats                                                          | Settings (use MMKV)                          |
| **Key-Value**       | `react-native-mmkv`            | MIT          | Settings, queue, playback position, prefs                                          | Large structured data                        |
| **Animations**      | `react-native-reanimated v3`   | MIT          | Now Playing gestures, scrubber, transitions                                        | Simple opacity (use `Animated`)              |
| **Gestures**        | `react-native-gesture-handler` | MIT          | Pan, tap, long-press on player                                                     | Button presses (use `Pressable`)             |
| **File System**     | `react-native-fs`              | MIT          | Read dir, stat, copy, move, hash                                                   | Scoped storage picker (use document-picker)  |
| **Document Picker** | `react-native-document-picker` | MIT          | User selects folders/files                                                         | Auto-scan (use RNFS)                         |
| **Metadata**        | `jsmediatags`                  | BSD-3-Clause | Read ID3/FLAC/MP4 tags in JS                                                       | Writing tags (read-only)                     |
| **Search**          | `fuse.js`                      | Apache-2.0   | Fuzzy search across title/artist/album                                             | Exact match (use DB index)                   |
| **Image Colors**    | `react-native-image-colors`    | MIT          | Dynamic accent from artwork                                                        | Dominant color only (fast path)              |
| **Lyrics**          | `react-native-lyric`           | MIT          | Synced LRC display + scroll                                                        | Fetching (use LrcLib API)                    |
| **IAP**             | `react-native-iap`             | MIT          | Play Store purchases                                                               | Receipt validation (use RevenueCat)          |
| **Icons**           | `react-native-vector-icons`    | MIT          | Material/Ionicons/FontAwesome                                                      | Custom icons (use SVG)                       |
| **Blur**            | `react-native-blur`            | MIT          | Frosted glass mini-player                                                          | Opaque backgrounds                           |
| **Gradients**       | `react-native-linear-gradient` | MIT          | Artwork-based backgrounds                                                          | Solid colors                                 |
| **Haptics**         | `react-native-haptic-feedback` | MIT          | Button feedback, scrubber ticks                                                    | System haptics (use `Haptics` from Expo)     |

### Feature → Source Attribution Matrix

This is the authoritative provenance map for planned features. A source listed here is either a runtime dependency, a design/architecture reference, or a concept reference; it does **not** automatically authorize copying its code or assets. If another section conflicts with this matrix, use the more restrictive rule here until the source license is verified again.

#### Reference Project Registry (Verified November 5, 2026)

| ID         | Project                       | Canonical Repository                                                                        | License Status                                 | Oxplayer Use Boundary                                                                                                                                                                                                 |
| ---------- | ----------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JELLIFY`  | Jellify                       | [Jellify-Music/App](https://github.com/Jellify-Music/App)                                   | MIT                                            | Study architecture and interaction patterns; reimplement in Oxplayer. If code is copied or adapted, preserve the MIT notice and record the exact source revision.                                                     |
| `GIONATHA` | CodeWithGionatha Music Player | [CodeWithGionatha-Labs/music-player](https://github.com/CodeWithGionatha-Labs/music-player) | MIT                                            | UI/interaction reference only under the current plan. Create original components and assets; do not copy Apple artwork or branding.                                                                                   |
| `AUXIO`    | Auxio                         | [OxygenCobalt/Auxio](https://github.com/OxygenCobalt/Auxio)                                 | GPL-3.0-or-later                               | **Concepts and observable behavior only.** Do not copy, translate, port, or derive from source code, layouts, tests, strings, assets, or constants unless Oxplayer intentionally changes to a GPL-compatible license. |
| `MINAN`    | m-inan React Native Music App | [m-inan/react-native-music-app](https://github.com/m-inan/react-native-music-app)           | **No license file; not open source for reuse** | Public behavior/README may identify requirements. Do not copy, adapt, translate, or use its source or assets. Implement from RNTP/MMKV documentation instead.                                                         |
| `MUSICONT` | musicont                      | [nhuxhr/musicont](https://github.com/nhuxhr/musicont)                                       | MIT                                            | Evaluated but not selected as a feature source; UI mockup only. Any future use must be added to this matrix first.                                                                                                    |

#### Reuse Modes

- **Dependency API:** Install and call the published package; retain its license and notices. Do not vendor internals without separately recording provenance.
- **Study + reimplement:** Learn the high-level architecture or interaction, then author an Oxplayer-specific implementation. Record any code that is actually adapted.
- **Concept only:** Turn public requirements or observable behavior into an independent design. Do not consult or reproduce source implementation details while writing the feature.
- **Original build:** No external app implementation is selected. Use platform/API documentation and Oxplayer's own design.

#### Planned Feature Provenance

| Phase         | Feature / Capability                                                                         | Primary Source or Dependency                                                 | License / Status                                 | Reuse Method                                                 | Planned Oxplayer Target                                                              |
| ------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| 0             | Feature/UI separation and theme engine                                                       | `JELLIFY` + original Oxplayer architecture                                   | MIT                                              | Study + reimplement                                          | `src/core/theme/**`, `src/ui/variants/**`                                            |
| 0             | Zustand state and typed playback hooks                                                       | `JELLIFY` + Zustand                                                          | MIT                                              | Dependency API + reimplement app-specific stores/hooks       | `src/features/playback/hooks/**`, feature-local stores                               |
| Post-v1       | OTA update workflow                                                                          | `JELLIFY`                                                                    | MIT                                              | Architecture reference only; provider not selected           | Release workflow and a future `src/core/updates/**`                                  |
| 1             | Playback, seeking, queue primitives, background audio, notification and lock-screen controls | React Native Track Player **v4**                                             | Apache-2.0                                       | Dependency API; pin to the v4 line                           | `src/features/playback/services/trackPlayer.ts`, `background.ts`, `notifications.ts` |
| 1             | Shuffle/repeat behavior and playback-state flow                                              | RNTP v4 + `JELLIFY`; `MINAN` behavior only                                   | Apache-2.0 / MIT / no license                    | Dependency API + independent implementation; no `MINAN` code | `src/features/playback/hooks/usePlayer.ts`, `useQueue.ts`                            |
| 1             | Queue and playback-position persistence                                                      | MMKV + `JELLIFY` pattern                                                     | MIT                                              | Dependency API + reimplement schema                          | `src/core/storage/mmkv.ts`, `prefs.ts`, `src/features/playback/hooks/useQueue.ts`    |
| 1             | Audio focus, interruption and ducking                                                        | RNTP v4 events + Android media APIs                                          | Apache-2.0 / platform API                        | Dependency API + original policy                             | `src/features/playback/services/background.ts`                                       |
| 1             | Manual file/folder import                                                                    | React Native document picker + Android Storage Access Framework              | MIT / platform API                               | Dependency API                                               | `src/features/library/services/importer.ts`, `src/core/platform/permissions.ts`      |
| 1             | Headset/Bluetooth actions                                                                    | RNTP v4 remote events                                                        | Apache-2.0                                       | Dependency API + original mappings                           | `src/features/playback/services/background.ts`                                       |
| 2             | Recursive scanning, folder view and SD-card handling                                         | `AUXIO` concepts + `react-native-fs` + Android MediaStore/SAF                | GPL concept boundary / MIT / platform API        | Clean independent build; **no Auxio code**                   | `src/features/library/services/scanner.ts`, Android platform adapter                 |
| 2             | Metadata reading and embedded artwork extraction                                             | `jsmediatags`                                                                | BSD-3-Clause                                     | Dependency API                                               | `src/features/library/services/metadata.ts`                                          |
| 2             | Library database, migrations and bulk writes                                                 | WatermelonDB                                                                 | MIT                                              | Dependency API + original schema                             | `src/core/database/schema.ts`, `migrations/**`, `database.ts`                        |
| 2             | Artist/album unification                                                                     | `AUXIO` concept                                                              | GPL concept boundary                             | Requirements only; independently design rules and tests      | Library models, `metadata.ts`, database migrations                                   |
| 2             | Artist, album, song and folder lists                                                         | React Native `FlatList` + original Oxplayer UI                               | MIT                                              | Original build using framework API                           | `src/ui/variants/default/screens/LibraryScreen.tsx` and detail screens               |
| 2             | Fuzzy and indexed search                                                                     | Fuse.js + WatermelonDB indexes                                               | Apache-2.0 / MIT                                 | Dependency API + original ranking                            | `src/features/library/hooks/useSearch.ts`                                            |
| 3             | Now Playing layout, scrubber and gestures                                                    | `JELLIFY` + Reanimated; `MINAN` behavior only                                | MIT / no license for `MINAN`                     | Study + reimplement; no `MINAN` source                       | `NowPlayingScreen.tsx`, `Scrubber.tsx`                                               |
| 3             | Mini Player and tab interaction                                                              | `GIONATHA` + Reanimated                                                      | MIT                                              | Design reference + original implementation/assets            | `MiniPlayer.tsx`, `navigation/RootNavigator.tsx`, `tabs.ts`                          |
| 3             | Queue drawer, play-next and drag reorder                                                     | `JELLIFY` / `GIONATHA` interaction patterns + Zustand/Reanimated             | MIT                                              | Study + reimplement                                          | `QueueDrawer.tsx`, `useQueue.ts`                                                     |
| 3             | Sleep timer and fade-out                                                                     | Original Oxplayer behavior + RNTP volume API                                 | Project MIT / Apache-2.0                         | Original build                                               | `src/features/playback/services/sleepTimer.ts`                                       |
| 3             | Playback speed and pitch options                                                             | RNTP v4 rate API                                                             | Apache-2.0                                       | Dependency API; verify platform/codec behavior               | `trackPlayer.ts`, `usePlayer.ts`                                                     |
| 4             | 10-band equalizer and presets                                                                | Android `audiofx.Equalizer`; RNTP only for playback/session integration      | Platform API / Apache-2.0                        | Original native bridge; RNTP v4 has no `setEqualizer` API    | `useEqualizer.ts`, `android/app/src/main/java/com/oxplayer/audio/**`                 |
| 4             | Gapless playback                                                                             | RNTP v4 queue behavior + `AUXIO` concepts                                    | Apache-2.0 / GPL concept boundary                | Prototype independently; verify each codec/device            | `trackPlayer.ts`, playback integration tests                                         |
| 4             | Crossfade                                                                                    | No source project selected; native playback primitives                       | Original build                                   | Feasibility spike; RNTP v4 has no crossfade API              | `trackPlayer.ts` plus a native engine extension if required                          |
| 4             | ReplayGain                                                                                   | `AUXIO` concepts + metadata parser + RNTP volume                             | GPL concept boundary / BSD-3-Clause / Apache-2.0 | Independent algorithm and tests; no Auxio code               | `metadata.ts`, `trackPlayer.ts`                                                      |
| 4             | Auto-tagging                                                                                 | MusicBrainz API + original matching logic                                    | API/data terms                                   | API integration + original matcher                           | `src/features/library/services/autoTagger.ts`                                        |
| 4             | Artwork lookup, resize and cache                                                             | MusicBrainz Cover Art Archive + Last.fm API + original cache                 | API/data terms                                   | API integration + original cache policy                      | `src/features/library/services/artwork.ts`                                           |
| 4             | Synced lyrics                                                                                | `react-native-lyric` + LrcLib API + original LRC parser                      | MIT / API and content terms                      | Dependency/API use + original parser/fallbacks               | `src/features/lyrics/services/lrcParser.ts`, `lyricsFetcher.ts`, `LyricsScreen.tsx`  |
| 4             | Smart playlists and custom rule DSL                                                          | Original Oxplayer design + WatermelonDB queries                              | Project MIT / MIT                                | Original build                                               | `src/features/playlists/services/smartPlaylists.ts`                                  |
| 4             | Dynamic colors and AMOLED theme                                                              | `react-native-image-colors` + original theme tokens                          | MIT / project MIT                                | Dependency API + original token variants                     | `src/core/theme/**`                                                                  |
| 5             | Background auto-scan                                                                         | Android MediaStore/MediaScanner APIs + original worker                       | Platform API                                     | Original build                                               | `scanner.ts`, Android background worker/service                                      |
| 5             | Duplicate finder                                                                             | Original hash + duration + metadata rules                                    | Project MIT                                      | Original build                                               | `src/features/library/services/duplicateFinder.ts`                                   |
| 5             | Missing-metadata scanner and custom tags                                                     | Original Oxplayer design                                                     | Project MIT                                      | Original build                                               | `metadata.ts`, library types, DB migration, settings/UI screens                      |
| 5             | Playlist import/export                                                                       | M3U/PLS format specifications + original JSON format                         | Specifications / project MIT                     | Original parser/writer with fixtures                         | `src/features/playlists/services/importExport.ts`                                    |
| 5             | Listening statistics                                                                         | Original Oxplayer data model                                                 | Project MIT                                      | Original build                                               | `src/features/stats/services/analytics.ts`                                           |
| 5             | Last.fm scrobbling                                                                           | Last.fm API                                                                  | API terms                                        | API integration + original offline queue                     | `src/features/stats/services/scrobbler.ts`                                           |
| 5             | Car Mode                                                                                     | Android media/voice intent APIs + original accessible UI                     | Platform API                                     | Original build                                               | `CarModeScreen.tsx`, Android intent adapter                                          |
| 5             | Data backup                                                                                  | Google Drive API + local export                                              | API terms / project MIT                          | API integration + original export format                     | Future `src/features/backup/**`                                                      |
| 6             | Magic Mix                                                                                    | Original Oxplayer rule engine                                                | Project MIT                                      | Original build                                               | `src/features/playlists/services/magicMix.ts`                                        |
| 6             | Collaborative queue                                                                          | No implementation selected; WebRTC is only a candidate                       | TBD                                              | Original protocol/design after threat-model review           | Future `src/features/playlists/services/collaboration.ts`                            |
| 6             | Folder watch                                                                                 | Android `FileObserver`                                                       | Platform API                                     | Original native integration                                  | `scanner.ts`, Android file-observer adapter                                          |
| Post-v1       | Wear OS, widgets, Android Auto and CarPlay                                                   | Platform SDKs; `JELLIFY` may be studied for high-level integration structure | Platform terms / Jellify MIT                     | Platform APIs + study/reimplement; no copied UI/assets       | Native `android/**` and future `ios/**` modules                                      |
| Cross-cutting | Purchases and entitlements                                                                   | `react-native-iap` + optional RevenueCat SDK                                 | MIT; service terms apply                         | Dependency API + original entitlement model                  | `src/features/monetization/services/iap.ts`, `entitlements.ts`                       |

#### Attribution and License Checklist

Before implementation starts for any row above:

1. Record the exact package version or source commit/tag, repository URL, license-file URL, date checked, and files consulted in `docs/ATTRIBUTION.md`.
2. Put runtime dependency notices in `THIRD_PARTY_NOTICES.md`; preserve MIT/BSD copyright notices and Apache-2.0 `LICENSE`/`NOTICE` obligations when code is copied or distributed.
3. Do not copy code, tests, assets, strings, or layouts from `AUXIO` or `MINAN` under the current MIT licensing plan.
4. Treat design inspiration as inspiration only: create original icons, artwork, spacing, motion, and screen composition; do not reproduce Apple Music trade dress.
5. Verify API terms, quotas, attribution, content rights, privacy requirements, and offline-cache permissions separately from the client library's software license.
6. Re-run a dependency license audit before each release. If a license is missing, changed, or incompatible, stop integration until it is resolved and update this matrix.

### What You MUST Build (No Library Exists — Contribution Opportunities)

1. **Theme Engine + Multi-UI Architecture** — Your unique differentiator
2. **Smart Playlist Engine** — SQL queries + rule DSL (JSON-based)
3. **Auto-Tagging Matcher** — MusicBrainz → local track matching logic (pluggable)
4. **Magic Mix Algorithm** — Rule-based queue generation (extensible)
5. **Folder Scanner (Android)** — Recursive + MediaStore hybrid
6. **Duplicate Finder** — Hash + metadata matching + merge UI
7. **Custom Tag System** — UI + JSON column + filtering
8. **Car Mode UI** — Large targets, voice, auto-launch
9. **Settings + Entitlements Sync** — MMKV + IAP + feature flags
10. **Pluggable Metadata/Lyric Fetchers** — Interface + MusicBrainz/LrcLib implementations
11. **Android Equalizer Bridge** — `audiofx.Equalizer` session integration + React Native API
12. **Crossfade Engine** — Feasibility spike, native playback overlap, transition policy

---

## 6. Performance Guidelines (Non-Negotiable)

### Startup (< 2s Cold Start)

- [ ] Enable Hermes (default in RN 0.73+)
- [ ] Lazy-load heavy screens: `React.lazy(() => import('./NowPlayingScreen'))`
- [ ] Defer DB init until after first paint
- [ ] No sync `require()` for large assets

### List Scrolling (60fps at 10k items)

```typescript
// Required FlatList props
<FlatList
  data={songs}
  getItemLayout={(_, index) => ({length: 72, offset: 72 * index, index})}
  windowSize={7}
  initialNumToRender={12}
  maxToRenderPerBatch={8}
  removeClippedSubviews={true}
  keyExtractor={song => song.id}
/>
```

- [ ] Fixed row height (no `measure`)
- [ ] `React.memo` on row component
- [ ] Images: `resizeMode="cover"`, max 400px width

### Memory (Album Art)

- [ ] Resize artwork to 400px on import (canvas or native)
- [ ] LRU cache: max 200 images in memory
- [ ] Clear cache on `AppState` background > 5min

### Database

- [ ] Batch inserts: `database.action(() => { songs.forEach(s => Song.create(s)) })`
- [ ] Indexes on: `artist_id`, `album_id`, `genre`, `year`, `date_added`, `file_path`
- [ ] Lazy queries: `song.album` not `song.albums[0]`

### Battery

- [ ] Progress polling: 1000ms interval (not 16ms)
- [ ] Batch play-count writes: queue in MMKV, flush every 30s
- [ ] Wake lock only during active playback
- [ ] No location, no sensors, no background fetch

### JS Thread

- [ ] `useMemo` / `useCallback` on all list render props
- [ ] Move heavy parsing (LRC, tags) to background via `react-native-worker` (optional)
- [ ] Profile with Flipper + React DevTools before shipping

---

## 7. Multi-UI / Theme Architecture (Contributor-Ready)

### Philosophy

**Business logic never imports from UI. UI imports from business logic.**

```
features/          →  Pure hooks, services, types (ZERO UI imports)
    └── library/useArtists.ts

ui/variants/default/  →  Components, screens, navigation (imports features)
    └── screens/LibraryScreen.tsx  ← imports useArtists()
```

### Adding a New UI Variant (Designer Contribution)

1. Create `ui/variants/my-theme/` mirroring `default/` structure
2. Write new screens/components using SAME feature hooks
3. Update `RootNavigator` to accept `variant` prop
4. Add variant selector in Settings → MMKV persists choice
5. **Zero changes to `features/`** — PR merges without maintainer logic review

### Theme Tokens (Extensible)

```typescript
// src/core/theme/tokens/types.ts
export interface ThemeTokens {
  name: string;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    primary: string;
    primaryVariant: string;
    onPrimary: string;
    textPrimary: string;
    textSecondary: string;
    textDisabled: string;
    border: string;
    divider: string;
    error: string;
    warning: string;
    success: string;
  };
  spacing: {xs: number; sm: number; md: number; lg: number; xl: number};
  radii: {sm: number; md: number; lg: number; full: number};
  typography: {
    fontFamily: string;
    fontFamilyMono: string;
    h1: TextStyle;
    h2: TextStyle;
    h3: TextStyle;
    body1: TextStyle;
    body2: TextStyle;
    caption: TextStyle;
  };
  shadows: {sm: Shadow; md: Shadow; lg: Shadow};
}
```

---

## 8. Android-Specific Implementation Notes

### Permissions (Android 13+)

```xml
<!-- AndroidManifest.xml -->
<uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<!-- For full scan (optional, requires user grant in settings) -->
<uses-permission android:name="android.permission.MANAGE_EXTERNAL_STORAGE"
    tools:ignore="ScopedStorage" />
```

### Scoped Storage Strategy

| Android Version | Approach                                               |
| --------------- | ------------------------------------------------------ |
| API 29 (10)     | `requestLegacyExternalStorage="true"` in manifest      |
| API 30 (11)     | `MediaStore` queries + `READ_MEDIA_AUDIO`              |
| API 33 (13+)    | `READ_MEDIA_AUDIO` + `DocumentPicker` for user folders |
| All             | Fallback: User picks root music folder via SAF         |

### Foreground Service (RNTP v4)

```java
// android/app/src/main/java/com/oxplayer/PlaybackService.java
// Extends TrackPlayerService — minimal override needed
// RNTP handles: notification, media session, headset, assistant
```

### Equalizer (Android Only for MVP)

RNTP v4 does **not** expose a `TrackPlayer.setEqualizer()` API. Treat EQ as a native feasibility milestone, not a library reuse task:

1. Prototype access to the active Android audio-session ID used by RNTP/ExoPlayer.
2. If the session is accessible, attach `android.media.audiofx.Equalizer` through an Oxplayer native module.
3. If RNTP cannot expose a stable session, evaluate a narrowly maintained RNTP v4 patch or a separate native playback engine before building the EQ UI.
4. Query the device's supported band count/ranges at runtime; do not assume every device supports exactly 10 bands or the same frequencies.
5. Keep presets and persistence in TypeScript, but apply gains through the native module.

Planned targets: `src/features/playback/hooks/useEqualizer.ts` and `android/app/src/main/java/com/oxplayer/audio/**`.

---

## 9. iOS Port Preparation (Do Now, Implement Later)

### Code You Write Today That Helps iOS Later

| Practice                      | Example                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| Centralized platform checks   | `src/utils/platform.ts` exports `isIOS`, `STORAGE_PERMISSION` |
| File service abstraction      | `scanMusicDirectory()` has iOS stub                           |
| No Android-only UI patterns   | Bottom tabs, not FAB; Pressable not TouchableNativeFeedback   |
| Cross-platform libraries only | Every `npm install` passes "iOS supported?" test              |
| Settings in MMKV              | Same keys work on iOS                                         |
| WatermelonDB schema           | Identical on both platforms                                   |

### What Changes for iOS (Future Contributor)

| Area             | Android (Now)                             | iOS (Later)                            | Effort                                                         |
| ---------------- | ----------------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| Storage          | Full scan + SAF                           | Document picker only (sandbox)         | Rewrite `scanner.ts`                                           |
| Permissions      | Manifest + runtime                        | Info.plist + runtime prompts           | Config only                                                    |
| Equalizer        | Custom Android `audiofx.Equalizer` bridge | Custom Swift → `AVAudioUnitEQ`         | Separate native implementation per platform; feasibility first |
| Background Audio | Foreground service                        | `UIBackgroundModes` + `AVAudioSession` | RNTP handles both                                              |
| Build            | Gradle                                    | Xcode + CocoaPods                      | Learn Xcode basics                                             |
| Auto-Scan        | Possible                                  | Impossible — manual import only        | UX redesign for iOS                                            |
| Notifications    | MediaStyle                                | `MPNowPlayingInfoCenter`               | RNTP handles both                                              |

---

## 10. Weekly Execution Plan (24 Weeks to Android v1.0 + Open Source)

| Week | Focus                     | Deliverable                                                                                         | Open Source Milestone                          |
| ---- | ------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1    | Repo Scaffold             | MIT license, CI/CD, governance docs, theme engine, black screen                                     | **First commit = contributor ready**           |
| 2    | Project Structure         | `features/` + `ui/variants/` + platform abstraction, CI passing                                     | **Architecture documented, PRs welcome**       |
| 3    | Audio Engine + Import     | RNTP v4 config, document picker, one MP3 plays, background works, lock screen                       | **Runnable player + file input**               |
| 4    | Audio Polish              | Headset buttons (incl. custom double/triple-tap), notification actions, error states, queue persist | **Production-grade audio**                     |
| 5    | Recursive Scanner         | Folder scan → progress UI, MediaStore hybrid                                                        | **Real file scanning**                         |
| 6    | Metadata + DB             | jsmediatags parses → WatermelonDB batch insert                                                      | **Library backbone**                           |
| 7    | Library UI                | Artist/Album/Song lists, folder view, search                                                        | **Browsable library**                          |
| 8    | Now Playing               | Full-screen art, scrubber, queue drawer, gestures                                                   | **Core UX complete**                           |
| 9    | Mini Player + Queue       | Persistent bar, save queue, drag reorder                                                            | **Polished UX**                                |
| 10   | Sleep Timer + Settings    | Timer with fade-out, MMKV settings screen                                                           | **User preferences**                           |
| 11   | Audio Effects Feasibility | Native EQ spike, gapless verification, ReplayGain, crossfade go/no-go                               | **Audio-engine risks resolved before UI work** |
| 12   | Auto-Tag + Artwork        | MusicBrainz fetch, apply to tags, cache artwork                                                     | **Pluggable fetchers**                         |
| 13   | Lyrics                    | LRC parse, LrcLib fetch, synced highlight                                                           | **Lyric support**                              |
| 14   | Smart Playlists           | 4 built-in + custom rule builder (DSL)                                                              | **Extensible playlists**                       |
| 15   | Theming System            | Light, Dark, AMOLED, Dynamic (art colors)                                                           | **Theme variants work**                        |
| 16   | Stats + Scrobbling        | Local stats screen, Last.fm queue + submit                                                          | **Data features**                              |
| 17   | Car Mode + Backup         | Large UI, voice intent, Drive export                                                                | **Niche features**                             |
| 18   | Auto-Scan + Duplicates    | Background scan, duplicate finder UI                                                                | **Maintenance features**                       |
| 19   | Magic Mix + Custom Tags   | Endless queue generator, tag editor + filter                                                        | **Unique features**                            |
| 20   | Polish + IAP              | Paywall, premium gates, crash-free                                                                  | **Monetization**                               |
| 21   | Beta Testing              | 20 testers, 500–5000 song libraries                                                                 | **Real-world validation**                      |
| 22   | Bug Fix + Optimize        | Performance pass, memory leaks, battery                                                             | **Release quality**                            |
| 23   | Store Assets              | Screenshots, feature graphic, privacy policy                                                        | **Play Console ready**                         |
| 24   | Launch                    | v1.0 tag, GitHub Release, Play Store, announcement                                                  | **v1.0 SHIPPED**                               |

---

## 11. Risk Register & Mitigations

| Risk                                        | Probability | Impact   | Mitigation                                                                                                                                                                                                                                                                                              |
| ------------------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNTP v4 is frozen upstream (no patches)     | High        | Medium   | v4.1.2 is the last v4 release — all development moved to the commercial v5. Apache-2.0 is perpetual, so vendor the source into `vendor/react-native-track-player/` if a device/OS bug needs a fix. Keep the native surface thin (`trackPlayer.ts`) so a future v5-or-custom-engine swap stays contained |
| Android scoped storage breaks scan          | High        | High     | Document picker fallback; test on API 30, 33, 34                                                                                                                                                                                                                                                        |
| iOS sandbox blocks auto-scan                | Certain     | Medium   | Design UX for manual import from day one                                                                                                                                                                                                                                                                |
| WatermelonDB migration pain                 | Medium      | High     | Write migrations for every schema change; test upgrade path                                                                                                                                                                                                                                             |
| 10k songs = memory crash                    | Medium      | High     | Profile early; resize art; batch inserts; `removeClippedSubviews`                                                                                                                                                                                                                                       |
| EQ doesn't work on some devices             | Medium      | Medium   | Detect native EQ/session support, disable the feature gracefully, and test on Samsung, Pixel, Xiaomi                                                                                                                                                                                                    |
| Play Store rejects IAP                      | Low         | High     | Use the currently Play-supported Billing Library version; test with license testers                                                                                                                                                                                                                     |
| Burnout / scope creep                       | High        | High     | **Strict phase gates** — no Phase N+1 code before Phase N ships                                                                                                                                                                                                                                         |
| MusicBrainz rate limits                     | Medium      | Low      | Cache aggressively; exponential backoff; local fallback                                                                                                                                                                                                                                                 |
| Background audio killed by OS               | Medium      | High     | Foreground service + wake lock + `START_STICKY`; test Doze mode                                                                                                                                                                                                                                         |
| No contributors materialize                 | Medium      | Medium   | Build contributor-friendly first; document everything; good first issues                                                                                                                                                                                                                                |
| GPL/unlicensed contamination via copy-paste | Low         | Critical | **Audit all external code**; use compatible permissive dependencies; never copy Auxio or m-inan source under the MIT plan                                                                                                                                                                               |

---

## 12. Key Decisions Log (Why We Chose This)

| Decision                             | Alternatives Considered                         | Why This Won                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MIT License                          | GPL-3.0, AGPL, proprietary                      | Maximum adoption; commercial forks welcome; no license friction                                                                                                                                                                                                                                                                                                                                                                                               |
| RN CLI over Expo                     | Expo managed, Expo dev builds                   | RNTP requires native; Expo Go blocks; dev builds = bare with extra steps                                                                                                                                                                                                                                                                                                                                                                                      |
| RNTP v4 (Apache-2.0) over v5         | v5 (`@rntp/player`), `expo-av`, custom native   | v5's license is free for **personal/academic use only**; anything revenue-generating (paid unlock, ads, Play Store IAP) needs **€999/yr**, and every MIT fork shipping commercially would owe the same. v5 also needs RN 0.76+ New Architecture, and its gains (sync API, caching, preloading, Android Auto) are all post-v1.0 scope. v4's gaps (EQ, crossfade) need a native bridge either way. `expo-av` = no background service; custom engine = ~3 months |
| WatermelonDB over Realm/SQLite       | Realm, raw SQLite, AsyncStorage                 | Observable queries + lazy loading + React integration = 10k songs                                                                                                                                                                                                                                                                                                                                                                                             |
| Zustand over Redux/Recoil            | Redux Toolkit, Recoil, Jotai                    | 200 lines vs 2000; MMKV persistence built-in; no providers                                                                                                                                                                                                                                                                                                                                                                                                    |
| jsmediatags over native              | `react-native-music-metadata`, `media-metadata` | Pure JS = no native build issues; fast enough for import-time                                                                                                                                                                                                                                                                                                                                                                                                 |
| One-time purchase over subscription  | Subscription, freemium + ads, donations only    | Offline tool = ownership mental model; subscription fatigue real; funds maintenance                                                                                                                                                                                                                                                                                                                                                                           |
| Android-first over cross-platform    | Both simultaneously, iOS-first                  | Storage access + build speed + solo dev = Android first                                                                                                                                                                                                                                                                                                                                                                                                       |
| Multi-UI architecture from day 1     | Add later                                       | Refactoring UI layer later = rewrite; architecture cost = near zero now                                                                                                                                                                                                                                                                                                                                                                                       |
| AMOLED theme as premium              | All themes free                                 | Visible, battery-saving differentiator; easy to gate                                                                                                                                                                                                                                                                                                                                                                                                          |
| No telemetry by default              | Opt-out analytics, Firebase Analytics           | Privacy-first; attracts privacy-conscious users/contributors                                                                                                                                                                                                                                                                                                                                                                                                  |
| Pluggable fetchers (metadata/lyrics) | Hardcoded MusicBrainz/LrcLib                    | Contributors can add Discogs, Genius, local sources without core changes                                                                                                                                                                                                                                                                                                                                                                                      |

---

## 13. Definition of Done (Per Feature — Open Source Standard)

A feature is **DONE** only when:

- [ ] Works on API 24 (Android 7.0) through API 34 (Android 14)
- [ ] Survives: home button, recent apps kill, phone call, bluetooth disconnect, Doze mode
- [ ] No memory leak after 1 hour playback (profile in Flipper)
- [ ] 60fps on 10,000-item list (test with generated data)
- [ ] Unit tests for pure logic (matcher, parser, playlist rules) — **≥ 80% coverage**
- [ ] Integration test for critical path (import → play → background → resume)
- [ ] Accessibility: TalkBack labels, content descriptions, scalable text
- [ ] Offline-first: zero network calls for core playback
- [ ] Documented in `FEATURES.md` with config options
- [ ] **Contributor guide updated** if new extension point added (e.g., new fetcher interface)
- [ ] **No hardcoded strings** — all user-facing text in i18n-ready format (future)
- [ ] Source revision and reuse method recorded in `docs/ATTRIBUTION.md`; required notices added to `THIRD_PARTY_NOTICES.md`
- [ ] Dependency/API license and terms rechecked; no code or assets copied from GPL or unlicensed references

---

## 14. Commands Reference

```bash
# Development
npx react-native start --reset-cache
npx react-native run-android
npx react-native log-android

# Audio engine (v4 is pinned — do not float this version)
npm install --save-exact react-native-track-player@4.1.2
npm ls react-native-track-player          # expect exactly 4.1.2, not @rntp/player
npx react-native info                     # confirm RN 0.74.x + newArchEnabled=false

# Database
npx watermelondb-cli migrate
# (Add to package.json scripts)

# Build
cd android && ./gradlew assembleRelease
cd android && ./gradlew bundleRelease

# Debug
adb logcat *:S ReactNative:V ReactNativeJS:V
adb shell dumpsys media_session
adb shell dumpsys activity services com.oxplayer

# Permissions Test
adb shell pm revoke com.oxplayer android.permission.READ_MEDIA_AUDIO
adb shell pm grant com.oxplayer android.permission.READ_MEDIA_AUDIO

# CI Simulation (local)
npx eslint src --ext .ts,.tsx
npx tsc --noEmit
npx prettier --check .
```

---

## 15. Next Immediate Action (Week 1–4)

> **Week 1 (2 hours): Repo Scaffold + Theme Engine**
>
> 1. `git init oxplayer && cd oxplayer`
> 2. Create governance files: `LICENSE (MIT)`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`
> 3. Create `.github/` with issue/PR templates + CI workflow (lint + typecheck + Android build)
> 4. `npx @react-native-community/cli@latest init Oxplayer --version 0.74.5 --skip-git-init` > _(TypeScript is the default template since RN 0.71 — the old `--template react-native-template-typescript` flag no longer exists. RN is deliberately pinned to 0.74.x for RNTP v4; see §2.)_
> 5. `npm install zustand react-native-reanimated react-native-gesture-handler react-native-mmkv react-native-vector-icons`
> 6. Create 3 theme files + `App.tsx` → black screen with themed "Oxplayer"
> 7. `npx react-native run-android` → verify
> 8. Push to GitHub → CI passes → **First contributor can clone and run**

> **Week 2: Project Structure**
>
> - Scaffold `features/` + `ui/variants/` + `core/platform/` + `core/database/`
> - Add WatermelonDB schema, MMKV setup, platform abstraction
> - CI passes with full structure

> **Week 3: Audio Engine + Document Picker**
>
> - Add `react-native-track-player` **pinned to 4.1.2** (`npm install --save-exact react-native-track-player@4.1.2`) + `react-native-document-picker` > _(Never install `@rntp/player` — that is v5: commercially licensed and API-incompatible. Record the pinned version + license in `docs/ATTRIBUTION.md`.)_
> - Configure Android foreground service, notification, MediaSession
> - Implement document picker → pick test MP3 → play
> - Verify: background playback, lock screen controls, headset buttons

> **Week 4: Audio Polish + Headset Custom Actions**
>
> - Add custom double/triple-tap handling (play/pause, next, previous)
> - Notification actions, error states, queue persistence (MMKV)
> - Verify: all headset controls work, queue survives app kill

---

## 16. Resources Bookmark

| Topic                                | Link                                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| RNTP v4 Docs                         | `https://github.com/doublesymmetry/react-native-track-player/tree/v4`                                            |
| RNTP v4 API reference (frozen)       | `https://rntp.dev/docs/api/functions/player` (site now documents v5 — use the `v4` git branch for v4 signatures) |
| RNTP v5 pricing (why it is not used) | `https://rntp.dev/pricing`                                                                                       |
| WatermelonDB Docs                    | `https://nozbe.github.io/WatermelonDB/`                                                                          |
| Reanimated 3                         | `https://docs.swmansion.com/react-native-reanimated/`                                                            |
| Android Scoped Storage               | `https://developer.android.com/training/data-storage`                                                            |
| MusicBrainz API                      | `https://musicbrainz.org/doc/Development/XML_Web_Service/Version_2`                                              |
| Cover Art Archive API                | `https://musicbrainz.org/doc/Cover_Art_Archive/API`                                                              |
| LrcLib API                           | `https://lrclib.net/api`                                                                                         |
| Last.fm API                          | `https://www.last.fm/api`                                                                                        |
| Android Audio Effects                | `https://developer.android.com/reference/android/media/audiofx/Equalizer`                                        |
| Jellify Reference                    | `https://github.com/Jellify-Music/App`                                                                           |
| CodeWithGionatha Reference           | `https://github.com/CodeWithGionatha-Labs/music-player`                                                          |
| Auxio Concepts Only                  | `https://github.com/OxygenCobalt/Auxio`                                                                          |
| m-inan Behavior Only (No License)    | `https://github.com/m-inan/react-native-music-app`                                                               |
| Play Console IAP                     | `https://developer.android.com/google/play/billing`                                                              |
| React Native Performance             | `https://reactnative.dev/docs/performance`                                                                       |
| MIT License                          | `https://choosealicense.com/licenses/mit/`                                                                       |
| Contributor Covenant                 | `https://www.contributor-covenant.org/`                                                                          |

---

_This document is the single source of truth for Oxplayer. Update it when decisions change. If it's not in here, it's not decided. All architecture decisions should enable contributors, not block them._
