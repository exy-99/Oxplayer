# Stack Research

**Domain:** Offline-first React Native music player  
**Researched:** 2026-12-15  
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology                       | Version         | Purpose                                                          | Why Recommended                                                                                                                                                                                                                                                                             |
| -------------------------------- | --------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React Native**                 | 0.74.5 (pinned) | UI framework, native bridging                                    | Stable v4 track-player compatibility; New Architecture off for Hermes + v4 API stability; Expo Go blocks RNTP v4 → bare CLI required                                                                                                                                                        |
| **React**                        | 18.2.0          | UI rendering layer                                               | Matches RN 0.74.5; strict TypeScript workflow                                                                                                                                                                                                                                               |
| **Zustand**                      | 4.x (latest)    | State management                                                 | Lightweight, no boilerplate, synchronous reads; MMKV persistence built-in; 200 lines vs Redux 2000; global store across app lifecycle                                                                                                                                                       |
| **WatermelonDB**                 | latest SQLite   | Library database, playlists, stats                               | 50k+ rows with lazy loading, observable queries, batch inserts 100 songs/sec; migrations via `watermelondb-cli migrate`; reactive SQL over SQLite; indexes on artist_id, album_id, genre, year, date_added, file_path                                                                       |
| **MMKV**                         | latest          | Settings, queue position, playback position                      | Synchronous reads; no native modules; persists across app restarts; complements WatermelonDB for small data (play count, skip count, last_played_at, custom_tags, is_favorite)                                                                                                              |
| **react-native-track-player**    | 4.1.2 exact     | Background audio, queue, notifications, headset, remote controls | Apache-2.0 perpetual free for commercial use; v5 changed package to `@rntp/player` with €999/yr commercial licensing; v4 handles background, notifications, headset, Media3/ExoPlayer; pinned to 4.1.2 to avoid commercial trap; gaps (EQ, crossfade) need native Android bridge either way |
| **jsmediatags**                  | latest          | Read ID3/FLAC/MP4 metadata in JS                                 | Pure JS, no native modules; good enough for import-time metadata; read-only (no tag writing); fast enough for import-time; pluggable: can swap for Discogs, Genius later                                                                                                                    |
| **Fuse.js**                      | latest          | Fuzzy search across title/artist/album                           | Fast local search without server; complement WatermelonDB indexes for full-text search; debounced search input; highlights matches                                                                                                                                                          |
| **react-native-reanimated**      | 3.x             | Now Playing gestures, scrubber, transitions                      | 60fps gestures on UI thread; Jellify architecture reference; m-inan behavior reference only (no source copied)                                                                                                                                                                              |
| **react-native-gesture-handler** | latest          | Pan, tap, long-press on player                                   | Button presses use Pressable; gestures use Gesture Handler; complement Reanimated 3                                                                                                                                                                                                         |
| **react-native-vector-icons**    | latest          | Material/Ionicons/FontAwesome                                    | MIT-licensed; icons for UI; never copy Auxio or m-inan asset constants                                                                                                                                                                                                                      |
| **react-native-image-colors**    | latest          | Dynamic accent from album art                                    | Extract accent colors from artwork; AMOLED theme variant (#000000 pure black); token system integration                                                                                                                                                                                     |
| **react-native-fs**              | latest          | Read dir, stat, copy, move, hash                                 | Android: recursive scan + MediaStore hybrid; iOS: Document picker fallback; scoped storage; RNFS API                                                                                                                                                                                        |
| **react-native-document-picker** | latest          | User selects folders/files                                       | iOS sandbox: manual import only; Android: SAF + READ_MEDIA_AUDIO; fallback for all levels; never auto-scan on iOS                                                                                                                                                                           |
| **MusicBrainz API**              | web service     | Auto-tagging, artwork fetch, disc ID lookup                      | Public API, attribution required per MusicBrainz guidelines; cache aggressively; exponential backoff; local fallback; pluggable fetchers; CDN: https://musicbrainz.org/doc/Cover_Art_Archive/API                                                                                            |
| **Last.fm API**                  | web service     | Scrobbling played tracks when online                             | Offline queue + batch submit on WiFi (Phase 5 feature); HTTP POST/GET via custom client; rate limits; batch submit                                                                                                                                                                          |

### Supporting Libraries

| Library                             | Version       | Purpose                                   | When to Use                                                                                                                                                           |
| ----------------------------------- | ------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **react-native-mmkv**               | latest        | Key-value store, typed prefs              | Settings, queue position, playback position; synchronous; no native modules                                                                                           |
| **@react-native-community/cli**     | latest        | RN CLI commands, bare workflow tooling    | `npx react-native run-android`, `start`, info; pin RN version in package.json                                                                                         |
| **@react-native/babel-preset**      | 0.74.87       | Metro babel transpilation                 | RN 0.74.5 pinned; configured in `babel.config.js`                                                                                                                     |
| **@react-native/typescript-config** | 0.74.87       | TypeScript strict config                  | Extends `@react-native/typescript-config/tsconfig.json`; `strict: true` in `tsconfig.json`                                                                            |
| **@react-native/eslint-config**     | 0.74.87       | ESLint config                             | Extends `@react-native/eslint-config`; `.eslintrc.js: extends: ['@react-native']`                                                                                     |
| **eslint**                          | 8.19.0        | Linting                                   | `npm run lint`; root: true; extends `@react-native`                                                                                                                   |
| **prettier**                        | 2.8.8         | Formatting                                | `singleQuote, bracketSpacing: false, arrowParens: 'avoid', bracketSameLine: true, trailingComma: 'all'`; `/** @format */` every source file; `npx prettier --check .` |
| **typescript**                      | 5.0.4         | Type checking                             | `npx tsc --noEmit`; verification order: lint → tsc → test                                                                                                             |
| **jest**                            | 29.6.3        | Test runner                               | `npm test`; preset `react-native`; `import 'react-native'` must load first; `renderer from 'react-test-renderer'`; test import order-sensitive                        |
| **cocoapods**                       | >=1.13, <1.15 | iOS dependency management                 | Load-bearing for RN 0.74.5; `activesupport <7.1.0`; `gem 'cocoapods', '>= 1.13', '< 1.15'`; `gem 'activesupport', '>= 6.1.7.5', '< 7.1.0'`; iOS only                  |
| **fastlane**                        | latest        | Android/iOS release automation            | Future: auto-release on tag; not in v1 (AGENTS.md: "No CI, no pre-commit hooks")                                                                                      |
| **Firebase Crashlytics**            | latest        | Crash reporting, Play Console integration | Free tier; `react-native-firebase/crashlytics`; Play Console integration; deferred to post-v1 if needed                                                               |

### Development Tools

| Tool                         | Purpose             | Notes                                                                                                                                                                     |
| ---------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Hermes**                   | JS engine (enabled) | On by default in RN 0.73+; `hermesEnabled=true` in `android/gradle.properties`; JSC international variant +6MiB per architecture; keep for now; evaluate JSC swap post-v1 |
| **Flipper**                  | Debugging profile   | Profile memory, CPU, network; `useMemo`/`useCallback` on all list render props; profile 10k songs before shipping                                                         |
| **React DevTools**           | UI inspection       | Profile with Flipper before shipping; Flipper + React DevTools combo                                                                                                      |
| **avdmanager / emulator**    | Android testing     | Test on API 29, 30, 33, 34; minSdk is 23 (Android 6.0) but READ_MEDIA_AUDIO differs across API levels; test all targeted levels                                           |
| **xidebugd**                 | iOS debugging       | iOS only; never exercised on this Linux build host; iPhone storage sandbox makes auto-scan impossible                                                                     |
| **stetho**                   | Debugging (Android) | Optional; not in v1 keeps dependencies minimal                                                                                                                            |
| **redux-devtools-extension** | Not used            | Deliberately not used; Zustand + MMKV reduce need; keeps bundle size down                                                                                                 |

### Installation

```bash
# Core
npm install react react-native@0.74.5 react-native-track-player@4.1.2 exact
npm install zustand watermelondb react-native-mmkv jsmediatags fuse.js
npm install @react-native-community/cli @react-native/babel-preset @react-native/typescript-config @react-native/eslint-config

# Dev / formatting
npm install --save-dev eslint prettier typescript @react-native/cli

# iOS only (never run on Linux for v1 dev)
# cd ios && bundle exec pod install
# Requires: macOS, CocoaPods >=1.13, <1.15, activesupport <7.1.0

# Android only
# Android SDK 34 (compile/target), minSdk 23
# Kotlin 1.9.22 in android/build.gradle ext
# newArchEnabled=false, hermesEnabled=true in android/gradle.properties

# Supporting
npm install react-native-reanimated react-native-gesture-handler react-native-vector-icons
npm install react-native-image-colors react-native-fs react-native-document-picker

# iOS pods (after npm install)
# cd ios && bundle exec pod install --repo-update
```

### Alternatives Considered

| Recommended                  | Alternative                                      | When to Use Alternative                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **RNTP v4.1.2 (Apache-2.0)** | RNTP v5 (`@rntp/player`)                         | v5 free only for personal/academic use; €999/yr for any revenue-generating app; this project may ship commercially (one-time unlock); v5 requires RN 0.76+ New Architecture                | If/when project becomes fully non-revenue and upgrades to RN 0.76+ are acceptable                          |
| **WatermelonDB (MIT)**       | Realm / raw SQLite / AsyncStorage                | Realm: commercial license questions; raw SQLite: no Observable queries, no lazy loading, no React integration; AsyncStorage: no 50k+ row performance, no batch inserts 100 songs/sec       | If WatermelonDB licensing changes or project needs simple KV only                                          |
| **Zustand (MIT)**            | Redux Toolkit / Recoil / Jotai                   | Redux Toolkit: 2000 lines boilerplate; Recoil: newer, less battle-tested; Jotai: fewer examples in RN context                                                                              | If team prefers Redux paradigm and accepts 5-10x more code                                                 |
| **Fuse.js (APS/MIST)**       | native Baidu search / custom tokenizers          | Fuse.js: JS-only, no native acceleration; custom tokenizers: domain-specific but less flexible                                                                                             | If search performance at 50k+ becomes bottleneck and native solution is acceptable                         |
| **jsmediatags (BSD-3)**      | `react-native-music-metadata` / `media-metadata` | jsmediatags: pure JS, no native build issues; fast enough for import-time; read-only; `react-native-music-metadata`: native, potentially more features; `media-metadata`: unknown maturity | If tag parsing needs extend beyond ID3/FLAC/MP4 or native module is acceptable                             |
| **MusicBrainz API (public)** | Discogs API / Genius API                         | MusicBrainz: public, attribution required; Cover Art Archive; Discogs: commercial licensing for high-volume; Genius: requires OAuth, different data model                                  | If needing more exhaustive metadata or different art sources; pluggable fetchers interface allows swapping |
| **Last.fm API (scrobbling)** | no analytics / internal tracking                 | Last.fm: established scrobbling protocol, offline queue; none: no telemetry by default per AGENTS.md invariants                                                                            | If scrobbling is desired vs. privacy-first no-analytics stance                                             |

### What NOT to Use

| Avoid                                                      | Why                                                                                                                                                                                                                           | Use Instead                                                                                                                               |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **react-native-track-player v5 (`@rntp/player`)**          | Commercial licensing: free only for personal/academic use; €999/yr for revenue-generating apps; this project may ship commercially (one-time unlock); API-incompatible with v4 (rate limiting, sync API, caching, preloading) | Pin to 4.1.2; if/when project becomes fully non-revenue and €999/yr is acceptable, migrate                                                |
| **Expo Go**                                                | Blocks RNTP v4 native require; Expo managed workflow cannot support bare workflow native modules (foreground service, headset, MediaSession); must use React Native CLI bare                                                  | Use `npx react-native@0.74.5 init Oxplayer --skip-git-init` → bare CLI                                                                    |
| **Auxio source code (GPL-3.0)**                            | Copyleft: forces project GPL-3.0, limits commercial adoption per `build_plan.md` §4; never copy, translate, port, or derive from source code, layouts, tests, strings, assets, or constants                                   | Concepts only (observable behavior); reimplement from RNTP/MMKV documentation                                                             |
| **m-inan/react-native-music-app source code (no license)** | No license file: legal reuse unclear; AGENTS.md: "Do not copy, adapt, translate, or use its source or assets"; implement from RNTP/MMKV documentation instead                                                                 | Concepts only (shuffle/repeat, queue persistence, offline flow); independently design `usePlayer.ts`, `useQueue.ts`, persistence behavior |
| **Expo AV**                                                | No background service; unsuitable for background audio; Expo managed workflow                                                                                                                                                 | `react-native-track-player` v4 for background, notifications, headset, Media3/ExoPlayer                                                   |
| **GPL-3.0-or-later dependencies**                          | Copyleft contamination: `build_plan.md` §5 explicitly limits; never copy Auxio or m-inan source under the MIT plan                                                                                                            | All dependencies checked in `build_plan.md` §12 Attribution and License Checklist; audit before each release                              |
| **Hardcoded strings (user-facing text)**                   | Definition of Done: "No hardcoded strings — all user-facing text in i18n-ready format (future)"                                                                                                                               | All strings should be ready for i18n; even though v1 is English-only, set up pattern early                                                |

### Version Compatibility

| Package A                             | Compatible With                                              | Notes                                                                                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `react-native-track-player` 4.1.2     | `react-native` 0.74.x, Hermes enabled, New Architecture off  | Pin exact version; v4 is EOL upstream; vendor source into `vendor/react-native-track-player/` if device/OS bug needs fix; keep native surface thin (`trackPlayer.ts`) |
| `WatermelonDB` latest                 | `react-native` 0.74.x, TypeScript 5.x                        | Migrations via `watermelondb-cli migrate`; test upgrade path; batch inserts 100 songs/sec; lazy queries: `song.album` not `song.albums[0]`                            |
| `jsmediatags` latest                  | Any RN version                                               | Read-only; no tag writing; fast enough for import-time; CDN: Cover Art Archive API                                                                                    |
| **Fuse.js** latest                    | Any RN version                                               | Depends on `rlod`; no native deps; fuzzy search; highlights matches; complement WatermelonDB indexes                                                                  |
| **cocoapods** >=1.13, <1.15           | iOS, RN 0.74.5                                               | Load-bound; `activesupport <7.1.0`; don't bump casually; iOS only                                                                                                     |
| `react-native-reanimated` 3.x         | `react-native` 0.74.x, `react-native-gesture-handler` latest | 60fps gestures; Jellify reference only; no MINAN source copied                                                                                                        |
| `react-native-gesture-handler` latest | Any RN version                                               | Button presses use Pressable; gestures use Gesture Handler; complement Reanimated 3                                                                                   |

### Sources

- `Context7` library IDs — versions fetched from package registry at research time
- `https://rntp.dev/docs/api/functions/player` — RNTP v4 API signatures (v4 git branch; site now documents v5)
- `https://rntp.dev/pricing` — v5 pricing (why v4 is selected)
- `https://musicbrainz.org/doc/Development/XML_Web_Service/Version_2` — MusicBrainz API terms
- `https://musicbrainz.org/doc/Cover_Art_Archive/API` — Cover Art Archive API
- `https://lrclib.net/api` — LrcLib API
- `https://developer.android.com/training/data-storage` — Android Scoped Storage
- `https://choosalicense.com/licenses/mit/` — MIT License terms
- `https://reactnative.dev/docs/performance` — RN performance guidelines
- `https://github.com/doublesymmetry/react-native-track-player/tree/v4` — RNTP v4 source (frozen)

---

_Stack research for: Offline-first React Native music player_  
_Researched: 2026-12-15_
