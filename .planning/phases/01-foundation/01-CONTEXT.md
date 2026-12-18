# Phase 01: Foundation - Context

**Gathered:** 2026-12-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1: Foundation — Repo scaffold + Theme Engine + DB Setup; new contributor can clone and run; first commit = contributor ready. Goal: New clone → `npm install` → `npx react-native run-android` shows themed black screen; CI passes (lint + typecheck); first contributor can add a theme variant in 30 minutes. Creating posts and interactions are separate phases.

</domain>

<decisions>
## Implementation Decisions

### License & Governance Docs

- **MIT license template** — Full MIT license text with copyright notice and permission grant; file lives at project root as `LICENSE (MIT)`
- **CONTRIBUTING.md** — "Good first issue" label guidance, PR process, boundary rule: `features/` never imports `ui/`; command contributions must follow `npm run lint → npx tsc --noEmit → npm test` verification order
- **CODE_OF_CONDUCT.md** — Standard Contributor Covenant v2.1; lives at project root
- **SECURITY.md** — Security policy with supported versions, vulnerability reporting procedure, and acknowledgment timeline

### Theme Engine

- **Theme tokens** in `src/core/theme/tokens/` — Type definitions in `types.ts`, dark theme in `dark.ts`, light theme in `light.ts`, AMOLED theme in `amoled.ts` (pure black `#000000`, true black surfaces)
- **ThemeContext.tsx** — Provides tokens + MMKV-persisted preference; toggles via `useColorScheme()` + MMKV persistence
- **Three built-in themes** — light, dark, AMOLED; all apply through ThemeContext re-render
- **Primitives** — `ThemedText`, `ThemedButton`, `ThemedCard`, `ThemedIcon` — all consume token values; files in `src/core/theme/primitives/`
- **Dynamic theming** — `react-native-image-colors` extracts accent from album art; applied via ThemeContext re-render (Phase 3+)
- **New Architecture off, Hermes on** — `android/gradle.properties`: `newArchEnabled=false`, `hermesEnabled=true`; pinned to RN 0.74.5 for RNTP v4 compatibility
- **App name consistency** — Must match in all three: `app.json`, `android/app/src/main/java/com/oxplayer/MainActivity.kt` (`getMainComponentName()`), `ios/Oxplayer/AppDelegate.mm` (`moduleName`); app ID is `com.oxplayer`

### Platform Abstraction

- **Platform checks** via `src/core/platform/isAndroid.ts` and `src/core/platform/isIOS.ts` — use React Native `Platform.OS` for reliable detection; exported through `src/core/platform/index.ts`
- Gated behind `isAndroid`/`isIOS` in `src/core/platform/index.ts` for use throughout `src/core/` and `src/features/`
- Ensures contributors can swap platform implementations without touching feature or UI logic

### Project Structure

- **`src/core/`** — Platform-agnostic foundation (singleton-like, imported everywhere); never re-organize; contains theme, platform, storage, database, hooks
- **`src/features/`** — Feature business logic (plural, one per domain); strict rule: MUST NOT import from `ui/`; new features go here; each module independently testable and swappable
- **`src/ui/variants/default/`** — MVP UI variant (Material-inspired); imports from `src/features/` and `src/core/`; contributors add new variants without touching `features/`
- **`src/ui/variants/`** — Future variants (minimal, classical, dj) added without touching `features/`; cross-variant: never share UI code directly; use `ErrorBoundary.tsx` from `src/ui/shared/`
- **Barrel exports via `index.ts`** — Each directory re-exports public API; example: `src/features/library/index.ts`, `src/ui/variants/default/index.ts`
- **`__tests__/`** — Project tests; stock RN template test files

### WatermelonDB Schema + MMKV

- **Schema** in `src/core/database/schema.ts` — 50+ column models + indexes; virtual column `search_text` (title + artist + album, lowercase) for Fuse.js fuzzy search
- **Song model indexes** — `artist_id`, `album_id`, `genre`, `year`, `date_added`, `file_path`
- **Lazy queries** — `song.album` not `song.albums[0]`; observed queries for reactive updates
- **MMKV** in `src/core/storage/mmkv.ts` — Instance + keys; initialized with: `lastSongId`, `lastPosition`, `volume`, `shuffle`, `repeat`, `themeChoice`, `sleepTimerDuration`
- **Typed preferences** in `src/core/storage/prefs.ts` — Helper functions for MMKV key access
- **Batch inserts** — `database.action(() => { songs.forEach(s => Song.create(s)) })` for bulk writes

</decisions>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Overview

- `.planning/PROJECT.md` — Vision, core value, active requirements, constraints, key decisions
- `.planning/REQUIREMENTS.md` — 24 v1 requirements mapped across 4 phases; traceability table
- `.planning/STATE.md` — Current focus and phase context; milestone tracking

### Roadmap & Planning

- `.planning/ROADMAP.md` — Phase goals, requirements mapping, success criteria; milestone definitions
- `.planning/build_plan.md` — Master project document (stack decisions, phases, risks)

### Codebase Conventions & Structure

- `.planning/codebase/CONVENTIONS.md` — File naming, directory naming, import organization, formatting, error handling, logging, validation, file operations, theme system, platform abstraction
- `.planning/codebase/STRUCTURE.md` — Directory layout, key file locations, naming conventions
- `.planning/codebase/STACK.md` — Technology stack, critical dependencies, platform requirements

### Configuration Files

- `app.json` — App name "Oxplayer"; must match `MainActivity.kt.getMainComponentName()` and `AppDelegate.mm.moduleName`
- `package.json` — Dependencies, npm scripts, engines; RN 0.74.5, React 18.2.0 pinned
- `tsconfig.json` — TypeScript strict mode, extends `@react-native/typescript-config`
- `.prettierrc.js` — Formatting: `singleQuote`, `bracketSpacing: false`, `arrowParens: 'avoid'`, `bracketSameLine: true`, `trailingComma: 'all'`
- `.eslintrc.js` — Extends `@react-native`; root: true

### Android Configuration

- `android/gradle.properties` — Hermes on, New Architecture off; minSdk 23, compile/target 34, Kotlin 1.9.22
- `android/build.gradle` — ext block with buildTools, minSdk, compile, target, kotlin

### iOS Configuration

- `ios/Podfile` — CocoaPods bounds: `>=1.13, <1.15`, `activesupport <7.1.0`; load-bearing for RN 0.74.5
- `Gemfile` — Ruby version + CocoaPods bounds

</canonical_refs>

<code_context>

## Existing Code Insights

### Reusable Assets

- `src/core/theme/tokens/` — Theme token types and implementations (dark.ts, light.ts, amoled.ts)
- `src/core/theme/ThemeContext.tsx` — Theme provisioning with MMKV-persisted preference
- `src/core/theme/useTheme.ts` — Theme hook for consuming tokens in components
- `src/core/theme/primitives/` — ThemedText, ThemedButton, ThemedCard, ThemedIcon
- `src/core/storage/mmkv.ts` — MMKV instance and key management
- `src/core/storage/prefs.ts` — Typed preference helpers
- `src/core/platform/` — Platform abstraction: `isAndroid.ts`, `isIOS.ts` (detect via React Native Platform API); exported via `index.ts`
- `src/core/database/schema.ts` — WatermelonDB schema with 50+ column models and indexes
- `src/features/library/services/scanner.ts` — Recursive scan + MediaStore hybrid (Phase 2+)
- `src/features/library/services/metadata.ts` — jsmediatags wrapper (Phase 2+)

### Established Patterns

- `features/` never imports from `ui/` — architecture boundary enforced for contributor swappability
- Barrel exports via `index.ts` in each directory for public API exposure
- Theme tokens flow: tokens → ThemeContext → primitives → UI components
- MMKV keys persist across app restarts; initialize all needed keys at startup
- Platform checks via `isAndroid`/`isIOS` guards in `src/core/platform/platform.ts`
- Lazy queries: `song.album` not `song.albums[0]` — access through proper relationship
- Fixed row height for FlatList: 72px per CONVENTIONS.STRUCTURE

### Integration Points

- `App.tsx` wraps root navigator with `ThemeProvider` + `RootNavigator`
- `RootNavigator` accepts `variant` prop for UI swapping; stores choice in MMKV via `themeChoice` key
- Settings stores theme choice in MMKV; persistence across app restarts
- `src/ui/variants/default/` screens import feature hooks (e.g., `useArtists()`) and core utilities
- `src/features/` hooks consume core services (e.g., `usePlayer()` from playback, `useLibrary()` from library)
- Document picker import: `react-native-document-picker` for user file/folder selection (Phase 2+)
- `react-native-track-player` v4.1.2 for playback, background audio, notifications, lock screen (Phase 2+)

</code_context>

<specifics>
## Specific Ideas

- "I want it to feel like a premium offline music player — not a file browser" — the themed black screen should feel intentional and polished immediately on `npm install`
- Theme should work immediately on `run-android` without additional configuration — 3 built-in themes apply by default
- MMKV should persist not just playback state but also theme choice and sleep timer across restarts
- Dark mode as default, AMOLED as high-contrast variant; light theme accessible via Settings
- "No telemetry by default" — aligns with MIT mission and AGENTS.md invariants; no analytics, no crash reporting by default

### Gray Area Decisions (Phase 1)

- **Platform abstraction**: Created `src/core/platform/isAndroid.ts` and `isIOS.ts` using React Native `Platform.OS`; exported via `index.ts`. Ensures platform checks work reliably for contributor swappability.
- **ThemedText theming**: Color values flow from theme tokens (`useToken('surface')`). Font sizes in variant scales are v1 design-time choices (hardcoded pixel values); full typography token support planned for Phase 2.
- **Primitives styling**: `ThemedCard` and `ThemedButton` currently have hardcoded elevation/borderRadius/padding values. Per CONVENTIONS.md, all styles should ultimately come from token consumption. Token values for these properties will be added in Phase 2 refactor; primitives will be updated to reference them.

</specifics>

<deferred>
## Deferred Ideas

- Face detection grouping — future phase (Phase 3+)
- Cloud sync — out of scope for now
- Dynamic theming beyond basic variants (Phase 3) — `react-native-image-colors` accent from album art
- 10-band parametric EQ (Phase 2) — native Android `audiofx.Equalizer` bridge feasibility
- Gapless playback (Phase 2) — RNTP v4 queue behavior + Auxio concepts verification
- Auto-tagging & artwork fetch beyond MusicBrainz (Phase 2) — MusicBrainz API + custom matcher
- Smart playlists (Phase 3) — Rule DSL + WatermelonDB queries
- Dynamic theming / AMOLED theme beyond basic variant (Phase 3) — `react-native-image-colors` extracts accent from art
- Car mode (Phase 3+) — Large targets, voice intent, auto-launch on BT
- OAuth login (Phase 4+) — Email/password sufficient for v1; social login deferred

### Reviewed Todos (not folded)

- None — analysis stayed within Phase 1 scope; todos folded into later phases

</deferred>

---

_Phase: 01-foundation_
_Context gathered: 2026-12-15_
