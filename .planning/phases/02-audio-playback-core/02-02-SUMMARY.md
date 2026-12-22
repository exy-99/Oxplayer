---
phase: 02-audio-playback-core
plan: 02
subsystem: audio
tags: [react-native, react-native-track-player, zustand, audio, state-management, hooks, typescript]

# Dependency graph
requires:
  - phase: 02-audio-playback-core
    plan: 01
    provides: Audio types, message-key map, sample definitions, formatTime, and RNTP Jest manual mock
provides:
  - Zustand playback store with typed state, mutators, resetForLoad/reset, and selectors
  - Idempotent RNTP playback service with event-driven state, sample loading, transport/seek actions, and typed errors
  - UI-facing usePlayer hook exposing state, derived flags, and stable action wrappers
  - Audio and features barrels exporting the runtime playback API and format message keys
  - Codebase docs aligned to canonical src/features/audio paths
affects: [02-audio-playback-core, 03-background-audio-lock-screen, 04-audio-focus-headset-gestures, 05-queue-persistence, 09-now-playing-screen]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'Single Zustand playback store as source of truth for setup/status/track/progress/error state'
    - 'Idempotent setupPlayback with in-flight promise reuse and typed setup_failed error instead of throwing'
    - 'RNTP event listeners drive store updates; non-finite payloads and seek targets are clamped/ignored'
    - 'usePlayer wraps store selectors and player actions with useCallback for stable references'
    - 'Type-only database re-exports in the features barrel keep runtime imports off WatermelonDB'

key-files:
  created:
    - src/features/audio/store.ts
    - src/features/audio/usePlayer.ts
  modified:
    - src/features/audio/player.tsx
    - src/features/audio/index.ts
    - src/features/index.ts
    - .planning/codebase/ARCHITECTURE.md
    - .planning/codebase/CONVENTIONS.md
    - .planning/codebase/STRUCTURE.md

key-decisions:
  - 'Store keeps progress clamping inside setProgress so UI/event callers cannot poison state with non-finite values'
  - 'playback service casts Metro asset number to string only at the TrackPlayer.add type boundary (RNTP v4.1.2 Track.url typing narrows ResourceObject)'
  - 'seek failures are non-blocking: status/position/duration stay intact while error carries lastSeekPosition for retrySeek'
  - 'features/index.ts re-exports database table names as type-only to avoid loading the missing @nozbe/watermelondb module at runtime'

patterns-established:
  - 'Playback errors: typed code + technical detail in store; UI resolves copy through central message keys'
  - 'Setup lifecycle: idle -> initializing -> ready | error with Retry via setupPlayback/retrySetup; no automatic retries'
  - 'Barrel boundary: audio public API exported through src/features/audio/index.ts and re-exported from src/features/index.ts; test-only helper excluded'

requirements-completed: [FOUND-05, PLAY-01]

# Metrics
duration: 12min
completed: 2026-12-22
---

# Phase 2 Plan 2: Playback Store, RNTP Service & usePlayer Summary

**Zustand playback store, idempotent RNTP v4.1.2 service with event-driven state/typed errors, usePlayer hook, runtime barrels, and features/audio doc alignment**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-22T17:54:00Z
- **Completed:** 2026-12-22T18:06:00Z
- **Tasks:** 3/3 completed
- **Files modified:** 8 (2 created, 6 modified)

## Accomplishments

- Added `src/features/audio/store.ts` with typed playback data, mutators, clamping guards, `resetForLoad`/`reset`, and `selectIsPlaying`/`selectIsBlockingError`
- Rewrote `src/features/audio/player.tsx` into the idempotent Phase 2 service: setup retry semantics, RNTP state/error/progress event listeners, MP3/AAC sample loading, play/pause, seek/seekBy/retrySeek, retrySetup, reloadSample, and a test reset helper
- Added `src/features/audio/usePlayer.ts` with primitive selectors, derived flags, and `useCallback`-wrapped actions
- Updated audio and features barrels with the runtime playback API, `formatLabelKeys`/`formatAccessibilityLabelKeys`, and type-only database re-exports
- Aligned `.planning/codebase/ARCHITECTURE.md`, `CONVENTIONS.md`, and `STRUCTURE.md` to `src/features/audio/` with no remaining `features/playback` or bare `playback/` paths

## Task Commits

Each task was committed atomically:

1. **task 1: create the Zustand playback store** - `eb14629` (feat)
2. **task 2: rewrite player.tsx as the idempotent RNTP playback service** - `ad7f42e` (feat)
3. **task 3: add usePlayer hook, update barrels, and align codebase docs to features/audio** - `9ced4d9` (feat)

**Plan metadata:** committed separately (docs: complete 02-02 plan)

## Files Created/Modified

- `src/features/audio/store.ts` — `PlaybackStoreState`, `initialPlaybackState`, `usePlaybackStore`, mutators, `resetForLoad`/`reset`, selectors; no persistence
- `src/features/audio/player.tsx` — idempotent `setupPlayback`, event listeners, sample load/format select, transport, seek/retry, reload, and `resetPlaybackServiceForTests`
- `src/features/audio/usePlayer.ts` — `usePlayer` hook and `UsePlayerResult` type
- `src/features/audio/index.ts` — audio barrel exporting hook, service, store, samples, messages, formatTime, and types (excluding test reset helper)
- `src/features/index.ts` — runtime audio exports, type-only database re-exports, updated usePlayer documentation
- `.planning/codebase/ARCHITECTURE.md` — audio module, data-flow, and hook paths updated
- `.planning/codebase/CONVENTIONS.md` — types example path updated to `features/audio/types.ts`
- `.planning/codebase/STRUCTURE.md` — directory tree and key file location updated to `features/audio`

## Decisions Made

- Progress clamping lives in the store's `setProgress`, so both event payloads and direct callers are guarded against non-finite/negative values.
- Seek failures are non-blocking: playback status, position, and duration remain untouched; the error stores `lastSeekPosition` for `retrySeek`.
- `loadSample` calls `TrackPlayer.reset()` then `TrackPlayer.add(...)` and never calls `play()`, so loading never auto-plays.
- Setup failures are captured as `setup_failed` in the store and never thrown from `setupPlayback`; no automatic retry anywhere.
- `src/features/index.ts` database table re-exports are type-only so runtime imports do not load `core/database` (and its missing WatermelonDB dependency).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] RNTP v4.1.2 `AddTrack.url` type narrowed Metro asset numbers to `string`**
- **Found during:** task 2 (rewrite player.tsx)
- **Issue:** `npx tsc --noEmit` failed because RNTP's `AddTrack = Track & {url: string | ResourceObject}` intersects with `Track.url: string`, narrowing `url` to `string` even though `ResourceObject = number` is accepted at runtime.
- **Fix:** Cast the bundled sample source at the `TrackPlayer.add` boundary (`sample.source as unknown as string`) with an explanatory comment.
- **Files modified:** `src/features/audio/player.tsx`
- **Verification:** `npm run lint`, `npx tsc --noEmit`, and `npm test -- --runInBand` all pass.
- **Committed in:** `ad7f42e` (task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Type-only cast at the RNTP boundary; no behavior or scope change. All planned work delivered as specified.

## Issues Encountered

None beyond the type cast above. Verification (`npm run lint`, `npx tsc --noEmit`, `npm test -- --runInBand`) passed after every task.

## Known Stubs

None. The store, service, hook, and barrels are fully wired; the temporary debug screen and dedicated audio unit tests arrive in Plans 02-03 and 02-04.

## Threat Flags

None. No new network endpoints, auth paths, file access patterns, or schema changes introduced; `features/` has no `ui/` imports and no Phase 3 native scope was added.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 02-03 can build `DebugPlayerScreen` and app-root/startup wiring against `usePlayer`, `setupPlayback`, and the exported message keys.
- Plan 02-04 can unit-test the store, service, and hook using `__mocks__/react-native-track-player.ts` and `resetPlaybackServiceForTests`.
- Note: the working tree still contains pre-existing uncommitted planning/doc changes outside this plan's scope (archive, Phase 3 planning artifacts, `design.md`, `AGENTS.md`, `PROJECT.md`); they were left untouched.

---

*Phase: 02-audio-playback-core*
*Completed: 2026-12-22*

## Self-Check: PASSED

- All task files and `02-02-SUMMARY.md` exist on disk
- Task commits `eb14629`, `ad7f42e`, `9ced4d9` present in git history
- Acceptance criteria and verification commands re-run and PASSED
