# Phase 02: Audio Core + Import - Context

**Gathered:** 2026-12-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2: Audio Core + Import — Runnable music player + file import; pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work. Goal: Pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work.

</domain>

<decisions>
## Implementation Decisions

### Document Picker

- **react-native-document-picker** for iOS Document Picker and Android SAF — resolves file paths via `uri`; Android runtime permission `READ_EXTERNAL_STORAGE` (or `MANAGE_DOCUMENTS`) required; iOS uses native document picker controller
- **File types supported**: MP3, FLAC, M4A, WAV; filtered via `documentPickerConfig.types`; Android: `documentPickerConfig.documentPickerType = 'files'`; iOS: UTType constants for audio

### Playback

- **react-native-track-player** v4.1.2 — plays selected track, play/pause/seek, duration display
- **Background audio** — survives home button, recent apps kill, phone call, bluetooth disconnect, Doze mode; verified on API 29, 30, 33, 34
- **Headset controls** — play/pause, next, previous buttons work during playback; custom double-tap → play/pause, triple-tap → next mapped in `background.ts` event handlers
- **Audio focus** — Ducking when phone call active; resume after call ends; `react-native-track-player` events handle interruption

### Queue Persistence

- **MMKV** — persists: lastSongId, lastPosition, volume, shuffle, repeat; verified on API 23–34
- After app kill + relaunch, last song + position + volume + shuffle + repeat restored

### Search

- **Fuse.js** — debounced across title/artist/album; highlights matches; filters WatermelonDB `search_text` virtual column; FlatList renders results

### Platform Abstraction

- **Platform checks** via `src/core/platform/isAndroid.ts` and `src/core/platform/isIOS.ts` — use React Native `Platform.OS` for reliable detection; exported through `src/core/platform/index.ts`
- Gated behind `isAndroid`/`isIOS` in `src/core/platform/index.ts` for use throughout `src/core/` and `src/features/`

### Project Structure Constraints

- **`features/` never imports from `ui/`** — architecture boundary enforced for contributor swappability
- **Barrel exports via `index.ts`** — Each directory re-exports public API
- **App name consistency** — Must match in all three: `app.json`, `android/app/src/main/java/com/oxplayer/MainActivity.kt` (`getMainComponentName()`), `ios/Oxplayer/AppDelegate.mm` (`moduleName`); app ID is `com.oxplayer`
- **New Architecture off, Hermes on** — `android/gradle.properties`: `newArchEnabled=false`, `hermesEnabled=true`; pinned to RN 0.74.5 for RNTP v4 compatibility
- **MIT license template** — Full MIT license text with copyright notice and permission grant; file lives at project root as `LICENSE (MIT)`
- **CONTRIBUTING.md** — "Good first issue" label guidance, PR process, boundary rule: `features/` never imports `ui/`
- **CODE_OF_CONDUCT.md** — Standard Contributor Covenant v2.1; lives at project root
- **SECURITY.md** — Security policy with supported versions, vulnerability reporting procedure, and acknowledgment timeline

### Phase Requirements (from ROADMAP)

- **FOUND-05**: Additional foundation requirement for audio player
- **PLAY-01 through PLAY-06**: Playback and background audio requirements
- **LIB-01**: Library pipeline requirement (shared with Phase 3)

</decisions>

<canonical_refs>

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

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

<specifics>
## Specific Ideas

- "I want it to feel like a premium offline music player — not a file browser" — the themed black screen should feel intentional and polished immediately on `npm install`
- Theme should work immediately on `run-android` without additional configuration — 3 built-in themes apply by default
- MMKV should persist not just playback state but also theme choice and sleep timer across restarts
- Dark mode as default, AMOLED as high-contrast variant; light theme accessible via Settings
- "No telemetry by default" — aligns with MIT mission and AGENTS.md invariants; no analytics, no crash reporting by default
- Custom double-tap and triple-tap headset gestures mapped in background event handlers (Phase 1 pattern)
- Search should work immediately after file import, using Fuse.js on the `search_text` virtual column

### Gray Area Decisions (Phase 2)

- **Document picker implementation**: Using `react-native-document-picker` for both iOS and Android SAF; need to handle platform-specific permission requests and URI resolution. This is a new integration point not previously in the codebase.
- **Background audio sustain**: Using `react-native-track-player` v4.1.2; need to ensure all interruptions (calls, Doze mode) are handled correctly. This is a well-established library but requires careful setup.
- **Headset custom gestures**: Double-tap and triple-tap mapping in `background.ts`; using `react-native-track-player` event system. This extends the basic headset control pattern from Phase 1.
- **Audio focus handling**: Using `react-native-track-player` events for interruption handling. This is a common pattern but requires proper Info.plist/config setup on iOS.
  </specifics>

<deferred>
## Deferred Ideas

- Cloud sync — out of scope for v1
- Dynamic theming beyond basic variants (Phase 3) — `react-native-image-colors` accent from album art
- 10-band parametric EQ (Phase 2) — native Android `audiofx.Equalizer` bridge feasibility
- Gapless playback (Phase 2) — RNTP v4 queue behavior + Auxio concepts verification
- Auto-tagging & artwork fetch beyond MusicBrainz (Phase 2) — MusicBrainz API + custom matcher
- Smart playlists (Phase 3) — Rule DSL + WatermelonDB queries
- Car mode (Phase 3+) — Large targets, voice intent, auto-launch on BT
- OAuth login (Phase 4+) — Email/password sufficient for v1; social login deferred

### Reviewed Todos (not folded)

- None — staying within Phase 2 scope; todos will be folded into later phases

</deferred>

---

_Phase: 02-audio-core-import_
_Context gathered: 2026-12-18_
