# Phase 2: Audio Playback Core - Context

**Gathered:** 2026-12-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2: Audio Playback Core — initialize `react-native-track-player` v4.1.2 at app startup, load a single MP3/AAC track, and expose play/pause, seek, duration, and descriptive error handling with unit-tested state transitions. Background audio/notifications/lock screen (Phase 3), audio focus/headset gestures (Phase 4), queue persistence/state restore/speed (Phase 5), import (Phase 6), library/search (Phases 7–8), and the full Now Playing screen (Phase 9) are separate phases and out of scope.

Requirements: **FOUND-05**, **PLAY-01**.

</domain>

<decisions>
## Implementation Decisions

### Track loading & debug player

- **D-01:** Phase 2 includes a temporary themed **debug player screen** rendered as the app root in `App.tsx`, wrapped with the existing `ThemeProvider` and built from existing theme primitives/tokens. It replaces the stock React Native template for now and will be replaced by navigation / the real Now Playing screen in Phase 9.
- **D-02:** Bundle **two tiny sample clips** under `assets/audio/` (new directory): one **MP3** and one **AAC/M4A**. Clips must be public-domain or self-generated, redistributable under MIT, with no attribution burden and small repo footprint.
- **D-03:** The debug screen **auto-loads a sample on mount** (no idle/load gate). It displays: track title, play/pause control, **−10s / +10s seek buttons**, elapsed/total time, and an inline error message with Retry/Reload. No volume or speed controls (Phase 5 scope); no slider dependency and no custom touch-scrubber — the real scrubber arrives in Phase 9.
- **D-04:** Both formats must be manually verifiable. The default sample loaded on mount and the way the user switches between the MP3 and AAC samples (e.g., toggle or load buttons) are OpenCode's discretion.

### Audio module home

- **D-05:** `src/features/audio/` is the canonical playback module. Extend it in place rather than creating `src/features/playback/`. Update codebase docs that reference `features/playback/` to point at `features/audio/` so downstream agents and contributors see one path.
- **D-06:** Leave existing later-phase files in `src/features/audio/` — `background.ts`, `headset.ts`, `search.ts` — untouched for their respective phases. Evolve the existing partial `player.tsx` into the Phase 2 playback surface (planner may split it into services/hooks/types inside `audio/`). Public API is exported through `src/features/audio/index.ts` and re-exported from `src/features/index.ts` (which already documents the `usePlayer` public surface).

### Playback state & error model

- **D-07:** Install **`zustand`** now and use a single playback store as the source of truth for status, current track, position, duration, and error, updated from RNTP events. Expose `usePlayer` as the UI-facing hook wrapping store actions/selectors. Later phases (queue, mini player) sync against the same store without a refactor.
- **D-08:** Model errors with **typed error codes** (at minimum setup, track load, playback, and seek failures) mapped to descriptive messages in a **central message-key map** (stable keys → English strings, i18n-ready without adding an i18n library). Store the error in playback state and show it inline on the debug screen with Retry/Reload. **No automatic retry.**
- **D-09:** If `setupPlayer()` fails at startup, the app still renders the debug player, shows a descriptive setup error, disables transport controls, and offers Retry which re-runs setup. Do not crash or fail fast.

### Startup initialization & native scope

- **D-10:** Create an idempotent `setupPlayback()` service and call it from `index.js` before `AppRegistry.registerComponent('Oxplayer', () => App)`. The store tracks `initializing` / `ready` / `error` state. Phase 3 can register the playback service at the same entry point later.
- **D-11:** Phase 2 native scope is **`setupPlayer()` + single-track playback only**. Do NOT add RNTP playback service registration, Android foreground-service permissions, manifest service entries, notification/lock-screen configuration, or background behavior — all of that belongs to Phase 3.
- **D-12:** Pin `react-native-track-player` to **exact `4.1.2`** in `package.json` (currently `^4.1.2` — fix it) and update `package-lock.json`. Keep RN 0.74.5, New Architecture off, Hermes on, minSdk 23 / compile-target 34. Never upgrade to v5/`@rntp/player`.

### Testing strategy

- **D-13:** Add a Jest manual mock for `react-native-track-player` and unit-test the Zustand store/actions and `usePlayer` behavior: state transitions (idle/loading/ready/playing/paused/ended/error), play/pause/seek calls, duration updates, and error paths. Unit tests must pass without a native device.

### OpenCode's Discretion

- Exact file split inside `src/features/audio/` (e.g., `services/`, `hooks/`, `store/`, `types.ts`) while keeping barrel exports and the `features/` → no `ui/` import boundary.
- Sample clip generation method, filenames, and which format auto-loads on mount plus how the second format is selected.
- Exact Zustand store shape/action names/selector granularity and progress/position update throttling.
- Debug screen layout, spacing, and typography using existing theme tokens/primitives.
- Additional typed error codes beyond the core four and exact English message copy.
- Jest mock implementation details and test file layout.
- Whether the existing `player.tsx` functions are refactored into services/hooks or kept as thin exports.

</decisions>

<specifics>
## Specific Ideas

- Debug player is intentionally a temporary, on-device verification harness until import (Phase 6) and Now Playing (Phase 9) exist.
- Screen should look intentional immediately — use existing theme tokens/primitives (dark default; light/AMOLED supported through ThemeProvider) rather than raw hardcoded styles.
- Sample clips should be tiny so they can be committed without bloating the repo; both MP3 and AAC paths must be exercised.
- Keep errors descriptive and recoverable with a visible Retry action — matches the project's "fail gracefully, show fallback UI" convention.

</specifics>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project & Planning
- `.planning/PROJECT.md` — vision, core value, pinned stack, constraints, key decisions
- `.planning/REQUIREMENTS.md` — FOUND-05 and PLAY-01 definitions, traceability table
- `.planning/ROADMAP.md` § Phase 2: Audio Playback Core — goal, success criteria, scope boundary, requirement mapping
- `.planning/STATE.md` — current status, Phase 1 open concerns, next steps
- `.planning/phases/01-foundation/01-CONTEXT.md` — Phase 1 decisions carried forward (theme engine, platform abstraction, MMKV/prefs, directory structure, barrel conventions)
- `.planning/archive/02-audio-core-import/02-CONTEXT.md` — prior archived audio context (background/focus/import/queue decisions now split into Phases 3–6)
- `.planning/archive/02-audio-core-import/02-RESEARCH.md` — prior RNTP v4.1.2 setup notes, known pitfalls, resolved decisions

### Codebase Maps
- `.planning/codebase/STACK.md` — pinned versions, tooling, platform requirements
- `.planning/codebase/ARCHITECTURE.md` — layers, data flow, `usePlayer`/`ThemeContext` abstractions (note: references `features/playback/`, superseded by D-05)
- `.planning/codebase/INTEGRATIONS.md` — RNTP/MMKV/WatermelonDB integration context
- `.planning/codebase/CONVENTIONS.md` — naming, formatting, error handling, platform abstraction, 72px row height
- `.planning/codebase/STRUCTURE.md` — directory layout and key file locations

### Pitfalls & Master Plan
- `.planning/research/PITFALLS.md` § Pitfall 1 — RNTP v4.1.2 EOL risk and exact-pin requirement
- `build_plan.md` §2 (stack decisions), §4 Phase 1 (audio core scope), §8 (Android foreground service — Phase 3), §12 (key decisions)
- `AGENTS.md` — commands, verification order (`npm run lint` → `npx tsc --noEmit` → `npm test`), invariants, formatting rules

### Existing Code
- `index.js` — app bootstrap where `setupPlayback()` must be called before component registration
- `App.tsx` — stock template to be replaced by `ThemeProvider` + temporary debug player
- `package.json` — RNTP caret pin to fix to exact `4.1.2`; add `zustand`
- `src/features/audio/player.tsx` — existing partial RNTP wrapper to evolve
- `src/features/audio/index.ts` and `src/features/index.ts` — barrel exports / documented `usePlayer` surface
- `src/core/theme/` — tokens, `ThemeContext`, primitives to consume in debug screen
- `src/core/storage/mmkv.ts` and `prefs.ts` — existing persistence helpers (do not duplicate keys)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/core/theme/ThemeContext.tsx`, `useTheme.ts`, `primitives/` (`ThemedText`, `ThemedButton`, `ThemedCard`, `ThemedIcon`) — wrap App root in `ThemeProvider`; debug screen consumes tokens/primitives only (no hardcoded styles).
- `src/features/audio/player.tsx` — partial RNTP v4 wrapper already has `initializePlayer`, `togglePlayPause`, `seek`, `next`, `previous`, `updateMetadata`; extend/refactor into the Phase 2 service/hook surface (still missing `setupPlayer`, duration, state/events, error handling).
- `src/features/audio/index.ts` and `src/features/index.ts` — barrel patterns; `src/features/index.ts` already documents `usePlayer` as the playback public surface.
- `src/core/platform/` — `isAndroid`/`isIOS` checks for any platform-gated code.
- `src/core/storage/mmkv.ts` + `prefs.ts` — typed prefs with existing keys; Phase 2 should not add new MMKV keys (persistence is Phase 5).

### Established Patterns
- `features/` never imports `ui/` — architecture boundary.
- Barrel exports via `index.ts` in each directory.
- Source files start with `/** @format */`; Prettier singleQuote, bracketSpacing false, arrowParens avoid, bracketSameLine true, trailingComma all.
- Theme tokens flow tokens → ThemeContext → primitives → UI components.
- Error handling: descriptive Errors caught at boundaries, graceful fallback UI; no logger library in v1.
- Verification order: `npm run lint` → `npx tsc --noEmit` → `npm test`.
- Tests: `react-native` import must load before renderer in component tests; stock `__tests__/App.test.tsx` exists.

### Integration Points
- `index.js` — call idempotent `setupPlayback()` before `AppRegistry.registerComponent('Oxplayer', () => App)`.
- `App.tsx` — temporary root: `ThemeProvider` + debug player screen.
- `src/features/audio/` — Phase 2 playback store/service/hook; exports re-exported through `src/features/audio/index.ts` and `src/features/index.ts`.
- `package.json` — pin RNTP exact `4.1.2`, add `zustand`; `assets/audio/` — new directory for MP3 + AAC sample clips.
- Jest config/mocks — add manual mock for `react-native-track-player` for audio unit tests.

</code_context>

<deferred>
## Deferred Ideas

- Background audio, playback service registration, Android foreground-service permissions, notifications, lock screen controls — **Phase 3** (PLAY-02, STATE-02)
- Audio focus/ducking/call interruption and headset double/triple-tap gestures — **Phase 4** (PLAY-04, PLAY-05)
- Queue persistence, last-song/position restore, playback speed/pitch — **Phase 5** (PLAY-03, STATE-01, PLAY-06)
- Document picker, metadata extraction, import pipeline — **Phase 6** (FOUND-06)
- Library browsing/folder view and fuzzy search — **Phases 7–8** (LIB-01, LIB-03, LIB-02)
- Full Now Playing screen, real scrubber, queue drawer, gestures — **Phase 9** (FOUND-07); Mini Player — **Phase 10** (FOUND-08)
- Volume/speed controls on the debug screen — out of Phase 2 scope; belongs to Phase 5
- Full i18n library and translations — deferred; Phase 2 uses central message keys only
- Existing later-phase files `src/features/audio/background.ts`, `headset.ts`, `search.ts` — left untouched; owned by Phases 3, 4, and 8

</deferred>

---

*Phase: 02-audio-playback-core*
*Context gathered: 2026-12-20*
