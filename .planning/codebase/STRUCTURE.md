# Codebase Structure

**Analysis Date:** 2026-12-15

## Directory Layout

```
oxplayer/
├── .github/                # GitHub workflows and templates
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── feature_request.yml
│   │   └── question.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODE_OF_CONDUCT.md
│   ├── SECURITY.md
│   ├── CONTRIBUTING.md
│   └── workflows/
│       ├── ci.yml          # Lint, typecheck, test (manual; no CI configured)
│       ├── android.yml     # Build APK/AAB (manual)
│       └── release.yml     # Auto-release on tag
├── docs/                   # Documentation (all markdown)
│   ├── architecture.md     # System architecture
│   ├── ATTRIBUTION.md      # Exact source revisions, files consulted, reuse method
│   ├── contributing.md     # Contribution guidelines
│   ├── theming.md          # Theme system docs
│   └── audio-engine.md     # Audio engine design
├── package.json            # Project manifest, npm scripts
├── tsconfig.json           # TypeScript strict config
├── .eslintrc.js           # ESLint config (extends @react-native)
├── .prettierrc.js         # Prettier: singleQuote, bracketSpacing false,
│                           # arrowParens avoid, bracketSameLine true,
│                           # trailingComma all
├── LICENSE (MIT)           # MIT license file
├── README.md               # Project overview + commands
├── CONTRIBUTING.md         # Contribution quick-start
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md  # Dependency license attributions
├── CHANGELOG.md
├── src/                    # Source code (when application code exists)
│   ├── core/               # Platform-agnostic foundation (see ARCHITECTURE.md)
│   │   ├── theme/          # Theme tokens, Context, primitives
│   │   ├── platform/       # Platform abstraction
│   │   ├── storage/        # MMKV wrapper + typed prefs
│   │   ├── database/       # WatermelonDB schema + migrations
│   │   └── hooks/          # Shared hooks: useAppLifecycle, useMediaControls
│   │
│   ├── features/           # Business logic — NEVER imports from ui/
│   │   ├── library/        # Scanning, metadata, search
│   │   │   ├── hooks/      # useLibrary: useArtists, useAlbums, useSongs, useSearch
│   │   │   ├── services/   # scanner.ts, metadata.ts, autoTagger.ts, artwork.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── playback/       # RNTP wrapper, queue, EQ
│   │   │   ├── hooks/      # usePlayer, useQueue, useEqualizer
│   │   │   ├── services/   # trackPlayer.ts, background.ts, notifications.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── playlists/      # Smart playlists, import/export
│   │   │   ├── hooks/
│   │   │   ├── services/   # smartPlaylists.ts, importExport.ts, magicMix.ts
│   │   │   └── types.ts
│   │   │
│   │   ├── lyrics/         # LRC parse + fetch
│   │   │   ├── hooks/
│   │   │   └── services/   # lrcParser.ts, lyricsFetcher.ts
│   │   │
│   │   ├── stats/          # Local stats + Last.fm
│   │   │   ├── hooks/
│   │   │   └── services/   # scrobbler.ts, analytics.ts
│   │   │
│   │   └── monetization/   # IAP + entitlements (post-v1)
│   │
│   ├── ui/                 # Presentation layer — SWAPPABLE variants
│   │   ├── variants/
│   │   │   └── default/    # MVP UI variant (Material-inspired)
│   │   │       ├── screens/    # LibraryScreen, ArtistDetailScreen,
│   │   │       │   ├── NowPlayingScreen, EqualizerScreen,
│   │   │       │   ├── LyricsScreen, SearchScreen, SettingsScreen,
│   │   │       │   └── CarModeScreen
│   │   │       ├── components/ # SongRow, AlbumGrid, ArtistAvatar,
│   │   │       │   ├── QueueDrawer, MiniPlayer, Scrubber
│   │   │       ├── navigation/ # RootNavigator, tabs.ts
│   │   │       └── index.ts    # Export all screens for this variant
│   │   │
│   │   └── shared/         # Truly shared components (rare)
│   │       └── ErrorBoundary.tsx
│   │
│   ├── App.tsx             # Entry: ThemeProvider + RootNavigator
│   └── main.tsx            # React Native entry point
│
├── android/                # Bare Gradle workflow
│   ├── app/
│   │   ├── src/
│   │   │   ├── main/
│   │   │   │   ├── AndroidManifest.xml
│   │   │   │   ├── java/com/oxplayer/MainActivity.kt
│   │   │   │   │   └── java/com/oxplayer/MainApplication.kt
│   │   │   │   └── res/      # Android resources
│   │   │   └── java/com/oxplayer/ (packages)
│   │   └── build.gradle
│   ├── build.gradle        # Project-level: ext { buildTools, minSdk, compile, kotlin }
│   └── gradle/             # Gradle wrapper
│
├── assets/                 # Fonts, icons, images
│   ├── fonts/
│   ├── icons/
│   └── images/
│
├── .gitignore              # OS, node, android, ios build outputs
├── .git/                   # Git repo
├── .prettierrc.js          # (duplicate at root; same as .prettierrc.js — keep both in sync)
├── app.json                # Expo/React Native app config: name "Oxplayer"
├── babel.config.js         # RN babel preset
├── Gemfile                 # CocoaPods: >=1.13, <1.15; activesupport <7.1.0
├── index.js                # RN bootstrap: AppRegistry.registerComponent
├── jest.config.js          # Jest preset: react-native
├── metro.config.js         # Metro config (minimal; merge getDefaultConfig)
├── tsconfig.json           # Extends @react-native/tsconfig
├── package-lock.json       # npm lockfile (npm only)
└── build_plan.md           # Master project document (59 KB; stack decisions, phases, risks)
```

## Directory Purposes

**`src/core/`:**

- Platform-agnostic foundation shared across all UI variants
- Theme system, platform abstraction, WatermelonDB schema, MMKV storage, shared hooks
- Zero UI imports — pure business logic and utilities

**`src/features/`:**

- Business logic: hooks, services, types
- Strict rule: MUST NOT import from `ui/`
- Each feature module is independently testable and swappable
- Sub-modules: library, playback, playlists, lyrics, stats, monetization

**`src/ui/variants/default/`:**

- Presentation layer: components, screens, navigation
- Imports features (hooks and services); never the reverse
- Swappable: contributors add new variants without touching `features/`
- MVP: `default/` variant only; future: `minimal/`, `classical/`, `dj/`

**`android/`:**

- Bare Gradle workflow (no Expo)
- AndroidManifest.xml, MainActivity.kt, MainApplication.kt
- Gradle properties: minSdk 23, compile/target 34, Kotlin 1.9.22, Hermes on, New Arch off
- Application ID: `com.oxplayer`

**`ios/`:**

- Xcode project (CocoaPods-managed)
- Present but never exercised on this Linux build host
- iOS sandbox makes auto-scan impossible; manual import only

**`assets/`:**

- Fonts, app icons, static images used in UI

**`docs/`:**

- All markdown documentation (architecture, contributing, theming, audio engineering, attribution)
- ATTRIBUTION.md records provenance for every external dependency

**`android/` and `ios/`:**

- Native build configurations; not source-mapped in this workflow

## Key File Locations

**Entry Points:**

- `index.js` — RN bootstrap, AppRegistry.registerComponent
- `App.tsx` — ThemeProvider + RootNavigator
- `android/app/src/main/java/com/oxplayer/MainActivity.kt` — Android entry
- `ios/Oxplayer/AppDelegate.mm` — iOS entry

**Configuration:**

- `package.json` — scripts, dependencies, engines
- `tsconfig.json` — TypeScript strict mode, extends @react-native
- `.eslintrc.js` — extends @react-native; lint rules
- `.prettierrc.js` — singleQuote, bracketSpacing false, arrowParens avoid, bracketSameLine true, trailingComma all
- `app.json` — name "Oxplayer", displayName
- `android/gradle.properties` — Hermes, NewArch, JVM args, architectures
- `android/build.gradle` — ext block with buildTools, minSdk, compile, target, kotlin
- `ios/Podfile` — CocoaPods bounds (load-bearing for RN 0.74.5)
- `Gemfile` — Ruby version + CocoaPods bounds

**Core Logic:**

- `src/features/playback/services/trackPlayer.ts` — RNTP v4 wrapper
- `src/core/database/schema.ts` — WatermelonDB schema (50+ columns)
- `src/core/storage/mmkv.ts` — MMKV instance + keys
- `src/features/library/services/scanner.ts` — Recursive scan + MediaStore hybrid

**Testing:**

- `__tests__/App.test.tsx` — stock RN test (renders correctly)
- `npm test` — Jest run
- `npm run lint` — ESLint
- `npx tsc --noEmit` — Typecheck

**Documentation:**

- `build_plan.md` — Master project document (stack decisions, phases, risks)
- `features.md` — Feature tiers (MVP #1–11, Phase 2 #12–24, Phase 3 #25–34, Phase 4 #35–40)
- `AGENTS.md` — Local commands, invariants, boundaries

**Special:**

- `design.md` — 0 bytes (empty); no visual direction captured
- `THIRD_PARTY_NOTICES.md` — Dependency license attributions
- `ATTRIBUTION.md` — Exact source revisions, files consulted, reuse method

## Naming Conventions

**Files:**

- kebab-case.ts for service modules (e.g., `metadata.ts`, `scanner.ts`)
- PascalCase.tsx for React components (e.g., `SongRow.tsx`, `NowPlayingScreen.tsx`)
- camelCase for hooks (e.g., `usePlayer.ts`, `useQueue.ts`, `useEqualizer.ts`)
- TEST files: `.test.tsx` or `.test.ts` collocated or in `__tests__/`
- Types: `types.ts` per module
- Config: `.xxxrc.js` or `.xxx.json`

**Directories:**

- `src/core/` — core foundation (singleton-like, imported everywhere)
- `src/features/` — feature business logic (plural, one per domain)
- `src/ui/variants/default/` — UI variant (singular "default" as MVP)
- `src/ui/variants/` — future variants (minimal, classical, dj)
- `__tests__/` — test files (stock RN template)
- `docs/` — documentation (always markdown)
- `android/` / `ios/` — native build folders

**Special Patterns:**

- `index.ts` re-exports public API from each directory barrel
- `ErrorBoundary.tsx` shared component (ui/shared)
- `ThemeContext.tsx` + token files in `tokens/` subdirectory
- `RootNavigator.tsx` accepts `variant` prop for UI swapping

---

_Structure analysis: 2026-12-15_
_Update when directory structure changes_
