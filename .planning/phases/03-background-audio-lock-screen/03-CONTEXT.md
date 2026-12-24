# Phase 3: Background Audio & Lock Screen Controls - Context

**Gathered:** 2026-12-22
**Status:** Ready for planning
**Requirements:** PLAY-02, STATE-02

<domain>
## Phase Boundary

Phase 3 makes playback survive backgrounding and integrates it with Android/iOS system media controls:

- Register the RNTP playback service at app startup and handle standard remote events in `src/features/audio/background.ts` (play, pause, stop, next, previous, seek).
- Configure app-level native background-audio support: Android foreground-service/notification/wake-lock permissions and Android 13+ notification permission; iOS `UIBackgroundModes` audio and RNTP playback audio-session category.
- Configure notification/lock-screen capabilities and metadata so system controls show title/artist/album/artwork plus play/pause (and stop/seek/next/previous where supported).
- Preserve the existing Phase 2 debug player screen; no app UI redesign is part of this phase.

**Out of scope (later phases):**
- Phase 4 (`PLAY-04`, `PLAY-05`): custom audio-focus reducer/ducking state machine, `RemoteDuck` handling, custom double/triple-tap headset gesture classifier and `headset.ts` expansion.
- Phase 5 (`PLAY-03`, `STATE-01`, `PLAY-06`): MMKV queue/position/volume/shuffle/repeat persistence, AppState restore, playback speed/pitch.
- Phase 6+ (`FOUND-06`, library/search, Now Playing, Mini Player, themes): document picker/import, browsing, search, screens, themes.
- No `react-native-track-player` upgrade (must remain exact `4.1.2`; never v5/`@rntp/player`).
- No app-level custom notification layout. RNTP's native MediaStyle/Now Playing controls are used as-is.

</domain>

<decisions>
## Implementation Decisions

### Native background configuration

- **D-01:** Use RNTP's existing Android `MusicService` declaration from `node_modules/react-native-track-player/android/src/main/AndroidManifest.xml` (`foregroundServiceType="mediaPlayback"`, `exported="true"`, `MEDIA_BUTTON` intent filter). Do **not** declare a duplicate `<service>` in `android/app/src/main/AndroidManifest.xml`; only declare app-level permissions explicitly for clarity and future manifest-audit safety:
  - `android.permission.WAKE_LOCK`
  - `android.permission.FOREGROUND_SERVICE`
  - `android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK`
  - `android.permission.POST_NOTIFICATIONS`
  - keep existing `android.permission.INTERNET`
- **D-02:** Request Android 13+ `POST_NOTIFICATIONS` at runtime with an API-level gate (`Platform.OS === 'android' && Number(Platform.Version) >= 33`), fire-and-forget after player setup succeeds so the startup path never blocks. Denied permission must not crash or prevent playback; system media controls fall back to whatever Android allows. Implement the helper in `src/features/audio/notifications.ts` with a pure gating helper for tests.
- **D-03:** iOS background audio needs `UIBackgroundModes` containing `audio` in `ios/Oxplayer/Info.plist` plus RNTP `iosCategory: IOSCategory.Playback` / `iosCategoryMode: IOSCategoryMode.Default` in `setupPlayer`. iOS native configuration is prepared cross-platform, but no iOS build/run is claimed on this Linux workspace.

### Player, notification, and lock-screen options

- **D-04:** Configure RNTP in `setupPlayback()` (Phase 2 owner) with:
  - `setupPlayer({autoHandleInterruptions: true, androidAudioContentType: AndroidAudioContentType.Music, iosCategory: IOSCategory.Playback, iosCategoryMode: IOSCategoryMode.Default})`.
  - `updateOptions({progressUpdateEventInterval: 0.5, capabilities: [Play, Pause, Stop, SeekTo, SkipToNext, SkipToPrevious], compactCapabilities: [Play, Pause, SkipToNext, SkipToPrevious], android: {appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback, alwaysPauseOnInterruption: false}})`.
  - The native `autoHandleInterruptions` flag is configuration only to satisfy Phase 3's phone-call/Bluetooth-disconnect device criteria; Phase 4 owns any explicit `RemoteDuck` reducer/ducking behavior and custom headset gestures.
- **D-05:** System media metadata/artwork must be real, local, and offline. Extend bundled sample track metadata with `artist`, `album`, and `artwork`; add a tiny self-generated PNG at `assets/audio/sample-artwork.png` (generated with ffmpeg, no third-party content) and pass `url`, `title`, `artist`, `album`, `artwork` to `TrackPlayer.add(...)`. RNTP resolves numeric Metro asset IDs for both `url` and `artwork`.

### Playback service & remote controls

- **D-06:** Replace the stale `src/features/audio/background.ts` skeleton completely. Remove all MMKV/AppState queue-save/restore imports and exports (Phase 5 owns persistence). Export an idempotent `playbackService(): Promise<void>` that registers guarded listeners for:
  - `Event.RemotePlay` -> `TrackPlayer.play()`
  - `Event.RemotePause` -> `TrackPlayer.pause()`
  - `Event.RemoteStop` -> `TrackPlayer.stop()`
  - `Event.RemoteNext` -> `TrackPlayer.skipToNext()` (guard failures when no next track exists)
  - `Event.RemotePrevious` -> `TrackPlayer.skipToPrevious()` (guard failures when no previous track exists)
  - `Event.RemoteSeek` -> `TrackPlayer.seekTo(event.position)`
  - All handler promises catch errors so the headless service never crashes on a rejected native call. Do **not** handle `Event.RemoteDuck` here (Phase 4).
- **D-07:** Register the service at startup in `index.js`: call `setupPlayback()` (Phase 2) and `TrackPlayer.registerPlaybackService(() => playbackService)` before `AppRegistry.registerComponent(appName, () => App)`. Pass the function reference `playbackService` (do not invoke it during registration). Preserve the `Oxplayer` app-name invariant and do not await setup.
- **D-08:** Headset play/pause/next/previous work through the standard Android media button/MediaSession path handled by RNTP's service + our Remote event listeners; no custom gesture classifier or `headset.ts` changes in Phase 3.

### Testing & documentation

- **D-09:** Extend `__mocks__/react-native-track-player.ts` with the v4.1.2 constants needed by production code (`Capability`, `AppKilledPlaybackBehavior`, `AndroidAudioContentType`, `IOSCategory`, `IOSCategoryMode`) and methods used by background handlers (`stop`, `skipToNext`, `skipToPrevious`, plus `registerPlaybackService` on the default object). Keep `__emit`/`__resetMock` deterministic.
- **D-10:** Update Phase 2 `__tests__/audio/player.test.ts` assertions for the Phase 3 `setupPlayer`/`updateOptions` options and enriched `add` metadata. Add `__tests__/audio/background.test.ts`, `__tests__/audio/notifications.test.ts`, and device-free `__tests__/audio/nativeConfig.test.ts` (static manifest/plist/index.js/background assertions). Unit tests verify app-side behavior only and never claim native device verification.
- **D-11:** Create `docs/audio-engine.md` with architecture, RNTP v4.1.2 pin rationale, event mapping, native configuration, and a **manual** device checklist for Android API 29, 30, 33, and 34 covering home button, recent-apps kill, phone call, Bluetooth disconnect, Doze mode, notification/lock-screen metadata/artwork/play-pause, and headset play/pause/next/previous in foreground/background/killed states. State explicitly that native device checks were not run by automated verification.
- **D-12:** Verification order for every source/test/doc-touching change remains `npm run lint` → `npx tsc --noEmit` → `npm test` (use `--runInBand`). Never commit/push. Do not edit `Pods/`, `build/`, Gradle/CocoaPods pins, or app names.

### OpenCode's Discretion / Assumptions

- Interactive discussion was unavailable in this environment; assumptions are documented above rather than blocking planning.
- UI-SPEC skipped: Phase 3 has no app-facing UI changes (system notification/lock-screen controls are native RNTP MediaStyle/MPNowPlayingInfoCenter surfaces); Phase 2's `02-UI-SPEC.md` remains the debug screen contract.
- Artwork asset is a small self-generated solid-color PNG so no external attribution/network is introduced.
- `notificationCapabilities` is left unset so RNTP defaults it to `capabilities` (standard v4 behavior); `compactCapabilities` controls the collapsed layout.

</decisions>

<specifics>
## Specific Ideas

- Keep all background behavior thin and native-backed: RNTP v4.1.2 handles the Android foreground service, wake lock, MediaSession, notification channel, and iOS Now Playing info; Oxplayer only configures options, adds metadata/artwork, registers the headless service, and routes remote events.
- Guard every remote handler because `skipToNext`, `skipToPrevious`, and seeks can reject when the queue is empty/ended, especially while app is killed/background.
- Do not regress Phase 2's no-auto-retry/error-state UI behavior; background service failures are swallowed at the service boundary.

</specifics>

<canonical_refs>
## Canonical References

- `.planning/ROADMAP.md` § Phase 3: Background Audio & Lock Screen Controls
- `.planning/REQUIREMENTS.md` — `PLAY-02`, `STATE-02`
- `.planning/phases/02-audio-playback-core/02-01-PLAN.md` — audio contracts, RNTP manual mock, sample assets
- `.planning/phases/02-audio-playback-core/02-02-PLAN.md` — store/service/hook contracts and Phase 3 boundary
- `.planning/phases/02-audio-playback-core/02-03-PLAN.md` — `index.js` startup wiring and app root
- `.planning/phases/02-audio-playback-core/02-04-PLAN.md` — Phase 2 unit test expectations to update
- `.planning/archive/02-audio-core-import/02-02-PLAN.md` — prior background/service reference (split across Phases 3–4; do not copy Phase 4 reducer/MMKV code into Phase 3)
- `build_plan.md` §8 Android permissions/foreground service and §9 iOS background audio
- `AGENTS.md` — commands, verification order, formatting, boundaries
- `node_modules/react-native-track-player/android/src/main/AndroidManifest.xml`, `src/interfaces/UpdateOptions.ts`, `src/interfaces/PlayerOptions.ts`, `src/constants/*`, `ios/RNTrackPlayer/RNTrackPlayer.swift`
- `android/app/src/main/AndroidManifest.xml`, `ios/Oxplayer/Info.plist`, `index.js`, `src/features/audio/background.ts`, `src/features/audio/player.tsx`, `src/features/audio/samples.ts`, `__mocks__/react-native-track-player.ts`

</canonical_refs>

<code_context>
## Existing Code Insights

- Phase 2 (unexecuted at planning time) creates `player.tsx` with idempotent `setupPlayback()` calling `setupPlayer()`/`updateOptions({progressUpdateEventInterval: 0.5})` and `loadSample` calling `reset()` + `add({url, title})`; Phase 3 extends these functions rather than replacing their contracts.
- `index.js` currently registers only `AppRegistry.registerComponent(appName, () => App)`; Phase 2 adds `setupPlayback()`, Phase 3 adds RNTP service registration.
- `src/features/audio/background.ts` currently contains stale MMKV/AppState queue helpers referencing missing storage accessors; Phase 3 deletes that behavior and replaces it with RNTP remote handlers.
- `src/features/audio/headset.ts` remains untouched until Phase 4.
- `android/app/src/main/AndroidManifest.xml` currently declares only `INTERNET`; RNTP's library manifest already declares `WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, and the `MusicService`.
- `ios/Oxplayer/Info.plist` currently has no `UIBackgroundModes`.
- RNTP v4.1.2 `AppKilledPlaybackBehavior.ContinuePlayback` is the default and is set explicitly; `registerPlaybackService` lives on the default `TrackPlayer` namespace object.

</code_context>

<deferred>
## Deferred Ideas

- Phase 4: pure audio-focus reducer, `Event.RemoteDuck`, duck volume/resume semantics, headset double/triple-tap classifier, `headset.ts` expansion.
- Phase 5: MMKV persistence of queue/last song/position/volume/shuffle/repeat, AppState restore, speed/pitch.
- Later phases: custom notification actions/layout, import/library UI, Now Playing, Mini Player, themes.
- Full native device automation/CI instrumentation (not available in this workspace; manual checklist documented instead).

</deferred>

---

*Phase: 03-background-audio-lock-screen*
*Context gathered: 2026-12-22*
