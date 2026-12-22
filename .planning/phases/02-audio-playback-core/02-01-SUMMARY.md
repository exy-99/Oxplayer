---
phase: 02-audio-playback-core
plan: 01
subsystem: audio
tags: [react-native, react-native-track-player, zustand, jest, audio, samples, typescript]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Theme tokens/primitives and MMKV storage foundations (consumed by later Phase 2 plans)
provides:
  - Exact react-native-track-player 4.1.2 pin and zustand 5.1.1 dependency
  - Self-generated MP3 and AAC sample clips under assets/audio with provenance README
  - Typed audio contracts (types), central message-key map, sample definitions, and pure formatTime helper
  - RNTP v4.1.2 Jest manual mock with __emit/__resetMock helpers and Jest .mp3/.m4a asset mapping
  - Repo-wide lint and TypeScript cleanup (jsmediatags ambient declaration + scanner cleanup)
affects: [02-audio-playback-core, 03-background-audio-lock-screen, 04-audio-focus-headset-gestures, 05-queue-persistence, 09-now-playing-screen]

# Tech tracking
tech-stack:
  added: [zustand@5.1.1]
  patterns:
    - 'Central message-key map with stable audio.debug.* / audio.error.* keys and single-pass {placeholder} interpolation'
    - 'Typed PlaybackErrorCode mapped to message-key triples (title/body/action)'
    - 'Jest manual mock for node_modules RNTP mirroring v4.1.2 enums/API with __emit/__resetMock test helpers'
    - 'Metro static require for bundled audio assets mapped to a numeric stand-in in Jest via moduleNameMapper'

key-files:
  created:
    - src/types/jsmediatags.d.ts
    - assets/audio/sample.mp3
    - assets/audio/sample.m4a
    - assets/audio/README.md
    - src/features/audio/types.ts
    - src/features/audio/messages.ts
    - src/features/audio/samples.ts
    - src/features/audio/formatTime.ts
    - __mocks__/react-native-track-player.ts
    - __mocks__/audioAssetMock.js
  modified:
    - src/features/library/scanner.ts
    - package.json
    - package-lock.json
    - jest.config.js

key-decisions:
  - 'Pin react-native-track-player to exact 4.1.2 and add zustand 5.1.1 for shared playback state'
  - 'Use a minimal local ambient declaration for jsmediatags instead of adding @types/jsmediatags'
  - 'Bundle self-generated 20s sine-tone MP3/AAC clips (64 kbps mono) with ffmpeg regeneration commands documented in assets/audio/README.md'
  - 'Mirror RNTP v4.1.2 State/Event/RepeatMode values and default API resolutions in a root Jest manual mock'
  - 'Map .mp3/.m4a requires to a numeric asset stand-in in Jest while Metro resolves the real assets'

patterns-established:
  - 'Audio assets: static string-literal require paths in samples.ts, numeric source ids matching RNTP ResourceObject'
  - 'Errors: typed error codes in types.ts mapped to stable keys in messages.ts, never user-supplied strings'
  - 'Testing: node_modules manual mocks live in root __mocks__/ and are auto-applied by Jest'

requirements-completed: [FOUND-05, PLAY-01]

# Metrics
duration: 9min
completed: 2026-12-22
---

# Phase 2 Plan 1: Audio Contract Layer Summary

**Exact RNTP 4.1.2 pin + zustand 5.1.1, self-generated MP3/AAC samples, typed audio contracts/message map/formatTime, RNTP Jest manual mock, and repo-wide lint/tsc cleanup**

## Performance

- **Duration:** 9 min
- **Started:** 2026-12-22T17:35:00Z
- **Completed:** 2026-12-22T17:44:00Z
- **Tasks:** 4/4 completed
- **Files modified:** 14 (10 created, 4 modified)

## Accomplishments

- Resolved pre-existing repo-wide `npm run lint` and `npx tsc --noEmit` failures by adding a local `jsmediatags` ambient declaration and removing unused imports/locals from `scanner.ts` without changing library behavior
- Pinned `react-native-track-player` to exact `4.1.2` and installed `zustand` (`5.1.1`), updating `package-lock.json`
- Generated two tiny self-authored 20-second sine-tone sample clips (MP3 440 Hz, M4A/AAC 660 Hz, ~160 KB each) with provenance and regeneration README
- Added the full Phase 2 contract layer: `types.ts`, central `messages.ts` map with interpolation and error-key mappings, `samples.ts`, and pure `formatTime`
- Added RNTP v4.1.2 Jest manual mock with `__emit`/`__resetMock` and Jest audio-asset `moduleNameMapper`

## Task Commits

Each task was committed atomically:

1. **task 1: fix repo lint errors and jsmediatags TS7016 without changing library behavior** - `cf2491d` (fix)
2. **task 2: pin react-native-track-player to exact 4.1.2 and install zustand** - `2f862ef` (chore)
3. **task 3: bundle tiny MP3 and AAC sample clips with provenance** - `f176a89` (feat)
4. **task 4: create audio contracts, message map, sample definitions, time formatter, RNTP Jest manual mock, and Jest asset mapping** - `9eee997` (feat)

**Plan metadata:** committed separately (docs: complete 02-01 plan)

## Files Created/Modified

- `src/types/jsmediatags.d.ts` — minimal ambient module declaration for installed `jsmediatags`
- `src/features/library/scanner.ts` — removed unused imports and `lastPosition`; Prettier-clean; exports/behavior unchanged
- `package.json` / `package-lock.json` — exact `react-native-track-player@4.1.2`, added `zustand@5.1.1`
- `assets/audio/sample.mp3` — 20s 440 Hz sine-tone MP3 (~160 KB)
- `assets/audio/sample.m4a` — 20s 660 Hz sine-tone AAC/M4A (~161 KB)
- `assets/audio/README.md` — public-domain/self-generated provenance and exact ffmpeg regeneration commands
- `src/features/audio/types.ts` — `SampleFormat`, `PlaybackStatus`, `SetupState`, `PlaybackErrorCode`, `PlaybackError`, `SampleTrack`, `PlaybackTrack`
- `src/features/audio/messages.ts` — all `audio.debug.*` / `audio.error.*` strings, `getMessage`, `errorMessageKeys`, format label key maps
- `src/features/audio/samples.ts` — `DEFAULT_SAMPLE_FORMAT = 'mp3'` and `SAMPLE_TRACKS` with static asset requires
- `src/features/audio/formatTime.ts` — pure `formatTime(seconds)` producing `m:ss` / `h:mm:ss`
- `__mocks__/react-native-track-player.ts` — Jest manual mock with v4.1.2 `State`/`Event`/`RepeatMode`, default API implementations, `__emit`, `__resetMock`
- `__mocks__/audioAssetMock.js` — numeric stand-in (`1`) for Metro audio asset requires in Jest
- `jest.config.js` — added `moduleNameMapper` for `\\.(mp3|m4a)$`

## Decisions Made

- Pinned RNTP exactly to `4.1.2` and accepted `zustand` caret range `^5.1.1` (matching existing dependency style).
- Chose a local ambient `declare module 'jsmediatags'` over adding `@types/jsmediatags` (no new dependency).
- Generated samples with the exact ffmpeg commands from the plan (64 kbps mono, fade in/out) and documented provenance in `assets/audio/README.md`.
- Implemented `getMessage` with a single regex pass over `{placeholder}` tokens so params are substituted deterministically and missing params remain literal.
- Mocked `TrackPlayer` defaults to resolve values required by the plan (`add -> 0`, `getProgress -> {position:0,duration:0,buffered:0}`, `getPlaybackState -> {state: State.Ready}`, `setRepeatMode -> RepeatMode.Off`, etc.) and reset both listeners and call history in `__resetMock`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. Verification (`npm run lint`, `npx tsc --noEmit`, `npm test -- --runInBand`) passed after every task.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Contract layer is ready for plan 02-02 (Zustand store, idempotent RNTP service, `usePlayer`, barrels, doc alignment).
- All Phase 2 prerequisite types, message keys, sample sources, time formatter, and test mocks are in place.
- Note: the working tree contained pre-existing uncommitted planning/doc changes outside this plan's scope (archive, Phase 3 planning artifacts, `design.md`, `AGENTS.md`, `PROJECT.md`); they were left untouched.

---

*Phase: 02-audio-playback-core*
*Completed: 2026-12-22*

## Self-Check: PASSED

- All 14 task files and `02-01-SUMMARY.md` exist on disk
- Task commits `cf2491d`, `2f862ef`, `f176a89`, `9eee997` present in git history
- Acceptance criteria and verification commands re-run and PASSED
