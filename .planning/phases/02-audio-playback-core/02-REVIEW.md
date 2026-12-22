---
phase: 02-audio-playback-core
reviewed: 2026-12-22T19:18:31Z
depth: standard
files_reviewed: 28
files_reviewed_list:
  - App.tsx
  - __mocks__/audioAssetMock.js
  - __mocks__/react-native-track-player.ts
  - __tests__/DebugPlayerScreen.test.tsx
  - __tests__/audio/formatTime.test.ts
  - __tests__/audio/messages.test.ts
  - __tests__/audio/player.test.ts
  - __tests__/audio/store.test.ts
  - __tests__/audio/usePlayer.test.tsx
  - assets/audio/README.md
  - assets/audio/sample.m4a
  - assets/audio/sample.mp3
  - index.js
  - jest.config.js
  - package.json
  - src/features/audio/formatTime.ts
  - src/features/audio/index.ts
  - src/features/audio/messages.ts
  - src/features/audio/player.tsx
  - src/features/audio/samples.ts
  - src/features/audio/store.ts
  - src/features/audio/types.ts
  - src/features/audio/usePlayer.ts
  - src/features/index.ts
  - src/features/library/scanner.ts
  - src/types/jsmediatags.d.ts
  - src/ui/variants/default/index.ts
  - src/ui/variants/default/screens/DebugPlayerScreen.tsx
findings:
  critical: 2
  warning: 8
  info: 0
  total: 10
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-12-22T19:18:31Z
**Depth:** standard
**Files Reviewed:** 28
**Status:** issues_found

## Summary

Reviewed the Phase 2 audio playback core: RNTP setup/event service, Zustand playback store, `usePlayer` hook, sample definitions, message/format helpers, `DebugPlayerScreen`, barrels, Jest mocks/tests, and bundled assets. The implementation is largely aligned with the Phase 2 contract and the test suite passes (`npx tsc --noEmit` passes; 52 Jest tests pass; ESLint reports 0 errors and 20 existing warnings in `DebugPlayerScreen.tsx`).

The review still found two BLOCKER-level correctness problems in the playback service:

1. Setup retry cannot recover after a partial initialization failure because it calls `TrackPlayer.setupPlayer()` again on an already-initialized native player.
2. RNTP emits `Stopped`/`None` state events during `TrackPlayer.reset()`; the listener overwrites the store's `loading` status, enabling controls before the new track is added (and creating a race on every sample load/format switch).

There are also warnings around missing async-operation guards, stale progress events, a broken type-only re-export of runtime table schema values in the features barrel, duplicated hook logic, unused/incomplete store mutators, scanner stubs that silently report success, and an untyped module shim.

## Critical Issues

### CR-01: Retry setup is permanently broken after a partial initialization failure

**Severity:** BLOCKER
**File:** `src/features/audio/player.tsx:116-132`

**Issue:**
`setupPlayback()` wraps `setupPlayer()`, `updateOptions()`, and `attachEventListeners()` in one `try` block. If `TrackPlayer.setupPlayer()` resolves but `TrackPlayer.updateOptions()` rejects (or `attachEventListeners()` throws), the catch sets `setupState: 'error'` and `error.code: 'setup_failed'`, and clears `setupPromise`. The next `retrySetup()` calls `setupPlayback()` again, which calls `TrackPlayer.setupPlayer()` on a player that was already initialized.

RNTP 4.1.2 rejects this with `player_already_initialized` (`node_modules/react-native-track-player/android/src/main/java/com/doublesymmetry/trackplayer/module/MusicModule.kt:164-169`; iOS equivalent in `RNTrackPlayer.swift:164-167`). Every retry therefore fails the same way, so the user is permanently stuck on the setup error screen even though the player was initialized. `listenersAttached = true` is also set before listeners are actually attached, so a throw during attachment would leave the listener flag stuck as well.

**Fix:**
Track native initialization separately from full setup, and make listener attachment retry-safe:

```ts
let playerInitialized = false;

const attempt = (async () => {
  try {
    if (!playerInitialized) {
      await TrackPlayer.setupPlayer();
      playerInitialized = true;
    }
    await TrackPlayer.updateOptions({progressUpdateEventInterval: 0.5});
    attachEventListeners();
    const store = usePlaybackStore.getState();
    store.setSetupState('ready');
    if (store.error?.code === 'setup_failed') {
      store.setError(null);
    }
  } catch (cause) {
    // existing error handling
  } finally {
    setupPromise = null;
  }
})();
```

Alternatively, catch `player_already_initialized` and continue setup. Set `listenersAttached = true` only after all `addEventListener` calls succeed. Add a test where `setupPlayer` resolves and `updateOptions` rejects once, then `retrySetup()` succeeds without calling `setupPlayer` a second time.

### CR-02: `Stopped`/`None` events overwrite `loading` status during sample load and enable controls prematurely

**Severity:** BLOCKER
**File:** `src/features/audio/player.tsx:39-41,50-52,149-158`

**Issue:**
`loadSample()` calls `store.resetForLoad(format)` (which sets `status: 'loading'` and a non-null `currentTrack`), then `await TrackPlayer.reset()`, then `await TrackPlayer.add(...)`. On Android, `TrackPlayer.reset()` stops the player, emits a `playback-state` event with `State.Stopped`, waits 300 ms (`delay(300)` in `MusicModule.kt:425-433`), and only then clears the queue and resolves.

The `Event.PlaybackState` listener unconditionally maps `State.Stopped` to `'paused'` when `currentTrack` exists (`player.tsx:39-41`) and `State.None` to `'idle'` (`player.tsx:50-52`). Because `resetForLoad` already set `currentTrack` and `status: 'loading'`, the native `Stopped` event changes the store to `paused` during every load/format switch. In that window:

- `isLoading` becomes `false` (title switches from `Loading sample…` to the sample title);
- `transportDisabled` becomes `false` (Play/Pause is enabled);
- `formatDisabled` becomes `false` (format buttons are enabled) even though the new track has not been added yet.

A user can press Play on an empty queue or start another format load during that 300 ms window. If a `None`/`Stopped` event is delivered after `loadSample` sets `status: 'ready'`, the store can even remain `paused`/`idle` with a loaded track. The Jest mock resolves `reset()` immediately and emits no state event, so the tests do not exercise this path.

**Fix:**
Do not let non-authoritative native state transitions overwrite an in-flight load. For example, track a load generation or guard the listener:

```ts
TrackPlayer.addEventListener(Event.PlaybackState, payload => {
  if (!payload) {
    return;
  }
  const store = usePlaybackStore.getState();
  if (
    store.status === 'loading' &&
    (payload.state === State.Stopped ||
      payload.state === State.None ||
      payload.state === State.Paused ||
      payload.state === State.Ready)
  ) {
    return;
  }
  // existing switch
});
```

A load generation/token (incremented in `loadSample` and checked in the listener and final setters) is more robust if later phases add queue operations. Add a test that emits `Event.PlaybackState` with `State.Stopped` while `reset()` is pending and asserts `status` remains `'loading'`.

## Warnings

### WR-01: `loadSample` has no concurrency/staleness guard for overlapping format switches

**Severity:** WARNING
**File:** `src/features/audio/player.tsx:142-174`

**Issue:**
`loadSample` performs a multi-step async sequence (`resetForLoad` -> `await reset()` -> `await add()` -> `await getProgress()` -> set status/progress) without serializing calls or recording a request generation. Two overlapping calls (reachable via the public hook API, and via the UI whenever CR-02 exposes a non-loading status during a load) can interleave their native `reset`/`add` operations. An older call can finish after a newer one and overwrite `status`/`progress`/`error`, or append its track after the newer call cleared the queue. The final store format can disagree with the native active track, and the queue can contain more than the single expected track.

**Fix:**
Add a module-level generation counter incremented at the start of `loadSample` and check it after each `await` before mutating the store; ignore stale completions. For example:

```ts
let loadGeneration = 0;

export const loadSample = async (format: SampleFormat): Promise<void> => {
  const generation = ++loadGeneration;
  // ...
  await TrackPlayer.reset();
  if (generation !== loadGeneration) {
    return;
  }
  await TrackPlayer.add(/* ... */);
  if (generation !== loadGeneration) {
    return;
  }
  // ...
};
```

Alternatively serialize `loadSample` operations behind a promise chain. Add a test that starts two `loadSample` calls with deferred `reset`/`add` promises and asserts only the latest request mutates state.

### WR-02: Async transport/seek completions can mutate state after a format switch

**Severity:** WARNING
**File:** `src/features/audio/player.tsx:178-192,203-221,233-241,268-284`

**Issue:**
`play()`, `pause()`, `seekTo()`, and `refreshProgress()` read the store before `await` and then apply results to `usePlaybackStore.getState()` after the promise resolves without checking whether the track/format changed in the meantime. For example, if `seekTo(15)` is awaiting native seek while the user switches to AAC, `loadSample` resets the store to position `0` and duration `0`; when the old seek resolves, `seekTo` runs `current.setProgress(clamped, current.duration)` and writes the old seek position into the new track (with the new/zero duration), clears `lastSeekPosition`, and possibly clears/updates errors. Similarly, a slow `play()`/`pause()` completion can set status `playing`/`paused` and clear a `seek_failed` error after a newer load has started.

**Fix:**
Capture a generation/format token before the `await` and verify it before applying store mutations:

```ts
const generation = loadGeneration;
const format = store.currentFormat;
await TrackPlayer.seekTo(clamped);
const current = usePlaybackStore.getState();
if (generation !== loadGeneration || current.currentFormat !== format) {
  return;
}
// apply progress/error updates
```

Apply the same guard to `play()`, `pause()`, and `refreshProgress()`.

### WR-03: `PlaybackProgressUpdated` accepts stale progress from a previous track

**Severity:** WARNING
**File:** `src/features/audio/player.tsx:86-98`

**Issue:**
The progress listener validates finiteness but ignores `payload.track` and the store's loading/format state. After a format switch, a progress event already queued for the old track can arrive during or after `loadSample` and overwrite the new track's `position`/`duration`. This can make the new sample show a non-zero elapsed time or the old track's duration until the next event/load.

**Fix:**
Track the active track index (e.g., capture the index returned by `TrackPlayer.add` and compare with `payload.track`) or ignore progress events while `status === 'loading'` and until the new track's load generation is committed. For example:

```ts
const store = usePlaybackStore.getState();
if (store.status === 'loading') {
  return;
}
if (
  activeTrackIndex !== null &&
  payload.track !== activeTrackIndex
) {
  return;
}
```

Add a test that emits a progress event from track index `0` after loading track index `1` and asserts the store is unchanged.

### WR-04: Features barrel re-exports runtime table schemas as type-only, breaking value imports

**Severity:** WARNING
**File:** `src/features/index.ts:52-58`

**Issue:**
`Song`, `Artist`, `Album`, `Playlist`, and `PlaylistSong` are runtime values in `src/core/database/schema.ts` (`export const Song = tableSchema({...})`, etc.), not type aliases. The change to `export type {Song, Artist, Album, Playlist, PlaylistSong} from '../core/database'` makes them type-only exports. Consumers that import these from `src/features` (or from `src/ui/variants/default/index.ts`, which does `export * from '../../../features'`) and use them as table schemas/values will get `TS1362: 'Song' cannot be used as a value because it was exported using 'export type'`. The comment still describes them as "schema tables", which is now false. The goal of avoiding runtime evaluation of `@nozbe/watermelondb` is valid, but hiding values behind `export type` is not a correct replacement.

**Fix:**
Either:
- remove the table-value re-exports from `src/features/index.ts` (keep the `SongModel`/`ArtistModel`/... type exports and document that table schemas are imported from `src/core/database`), or
- keep the value exports and break the WatermelonDB import chain another way (lazy accessor, stubbed `@nozbe/watermelondb` for tests, or moving schema creation behind a function that is only invoked when the database is opened).

Do not export const values via `export type`.

### WR-05: `usePlayer` duplicates `togglePlayPause` and selector logic instead of reusing service/store exports

**Severity:** WARNING
**File:** `src/features/audio/usePlayer.ts:57-68`

**Issue:**
`usePlayer` reimplements `togglePlayPause` inline (`usePlaybackStore.getState().status === 'playing' ? pausePlayback() : playPlayback()`) even though `src/features/audio/player.tsx:244-250` already exports `togglePlayPause` and `src/features/audio/store.ts:101-102` exports `selectIsBlockingError`. The service's `togglePlayPause` is now unused by the hook. If the service's toggle logic gains a guard (e.g., setup/loading/error checks), the hook will silently diverge. The duplicated `isBlockingError` expression can likewise drift from the selector.

**Fix:**
Import `togglePlayPause` from `./player` and delegate; use the shared selectors for derived flags:

```ts
import {togglePlayPause as togglePlayPauseAction} from './player';
import {selectIsBlockingError, usePlaybackStore} from './store';

const togglePlayPause = useCallback(() => togglePlayPauseAction(), []);
const isBlockingError = usePlaybackStore(selectIsBlockingError);
```

### WR-06: `setDuration` can violate the `position <= duration` invariant, and two store mutators are unused in production

**Severity:** WARNING
**File:** `src/features/audio/store.ts:57,73-78`

**Issue:**
`setProgress` carefully clamps `position` to `duration` when `duration > 0`, but `setDuration` simply sets the new duration without clamping `position`. If a future caller uses `setDuration` to shorten the track duration, `position` can remain greater than `duration`, breaking the invariant and the UI time readout (`elapsed / total` with elapsed > total). `setDuration` and `setCurrentTrack` are currently only exercised by tests; no production code calls them, so they are dead API surface with an inconsistent invariant.

**Fix:**
Clamp position in `setDuration`:

```ts
setDuration: duration => {
  if (!Number.isFinite(duration) || duration < 0) {
    return;
  }
  set(state => ({
    duration,
    position: duration > 0 ? Math.min(state.position, duration) : state.position,
  }));
},
```

Either add production usage or remove the unused `setCurrentTrack`/`setDuration` mutators until a later phase needs them.

### WR-07: Library scanner stubs silently report success with empty results and contain dead no-op code

**Severity:** WARNING
**File:** `src/features/library/scanner.ts:30-96`

**Issue:**
The reviewed file (touched in this phase for import/formatting cleanup) exports several stub functions that look like working APIs but silently return success sentinel values:
- `scanMusicFolder` always returns `[]` (indistinguishable from a legitimately empty folder);
- `extractMetadata` always returns `null`;
- `batchInsertSongs` always returns `0` without inserting;
- `restoreQueueState` reads `getLastSongId()` and then has an empty `if` block with only comments;
- `saveQueueState` is an empty async function.

A caller can treat these as successful no-ops rather than unimplemented features, masking failures in Phase 6+ wiring. The empty `if` block and empty `saveQueueState` are dead code.

**Fix:**
Until the real implementation lands, make the stubs explicit failures (e.g., `throw new Error('scanMusicFolder is not implemented until Phase 6')`) or gate them behind a feature flag; remove the empty `if`/no-op functions or mark them clearly as not implemented. Do not return success-shaped values from unimplemented operations.

### WR-08: Untyped `jsmediatags` ambient declaration disables type checking and is now unused

**Severity:** WARNING
**File:** `src/types/jsmediatags.d.ts:1-3`

**Issue:**
`declare module 'jsmediatags';` declares the module as `any`, so any future import of `jsmediatags` silently bypasses TypeScript checking (`strict` no longer helps). The scanner's `jsmediatags` import was removed in this phase, so the declaration currently has no consumer and is unnecessary. Keeping it makes it easy for a future implementation to rely on untyped tag data without validation.

**Fix:**
Remove `src/types/jsmediatags.d.ts` until a real consumer exists, or replace the wildcard declaration with a minimal typed interface covering the `jsmediatags.read` callback and tag fields actually used (and validate the returned metadata at runtime).

---

_Reviewed: 2026-12-22T19:18:31Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
