# Phase 3: Background Audio & Lock Screen Controls - Research

**Researched:** 2026-12-22
**Confidence:** HIGH for RNTP v4.1.2 APIs/native manifest; MEDIUM for per-OEM/Android-version device behavior (must be manually verified on API 29/30/33/34)

## Technical Approach

### Verified RNTP v4.1.2 facts (local `node_modules` source)

| Area | Finding | Planning consequence |
| --- | --- | --- |
| Android library manifest | `node_modules/react-native-track-player/android/src/main/AndroidManifest.xml` already declares `WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` and `<service android:name="com.doublesymmetry.trackplayer.service.MusicService" android:enabled="true" android:exported="true" android:foregroundServiceType="mediaPlayback">` with `android.intent.action.MEDIA_BUTTON` intent filter. | Add `POST_NOTIFICATIONS` to app manifest; declare the other permissions explicitly app-side for audit clarity, but do not duplicate the service declaration (manifest merge would conflict/duplicate). |
| Service registration API | Root package exports default namespace object (`import TrackPlayer from 'react-native-track-player'`); `TrackPlayer.registerPlaybackService(factory: () => ServiceHandler)` where `ServiceHandler = () => Promise<void>`. On Android it calls `AppRegistry.registerHeadlessTask('TrackPlayer', factory)`. | In `index.js`: `TrackPlayer.registerPlaybackService(() => playbackService)`; factory returns the handler function, not a Promise. Keep `playbackService` idempotent. |
| `setupPlayer` options | `PlayerOptions` includes `autoHandleInterruptions`, `androidAudioContentType`, `iosCategory`, `iosCategoryMode`, `autoUpdateMetadata` (default true). `MusicService` reads `autoHandleInterruptions` into `PlayerConfig(handleAudioFocus=...)` and hardcodes `handleAudioBecomingNoisy = true`. | Pass `autoHandleInterruptions: true`, `androidAudioContentType: Music`, `iosCategory: Playback`, `iosCategoryMode: Default` in Phase 3. Do not add a JS audio-focus reducer/RemoteDuck handler (Phase 4). |
| `updateOptions` options | `capabilities`, `notificationCapabilities`, `compactCapabilities`, `progressUpdateEventInterval`, `android.appKilledPlaybackBehavior`, `android.alwaysPauseOnInterruption`, `android.stopForegroundGracePeriod`. `AppKilledPlaybackBehavior` default is `ContinuePlayback` (`"continue-playback"`). `MusicService` maps `PLAY`/`PAUSE` -> `PLAY_PAUSE`, `STOP`, `SKIP_TO_NEXT`, `SKIP_TO_PREVIOUS`, `JUMP_*`, `SEEK_TO`; if `notificationCapabilities` empty it defaults to `capabilities`. | Use `capabilities` + `compactCapabilities` (omit `notificationCapabilities` to avoid divergence), explicitly set `ContinuePlayback`, keep `progressUpdateEventInterval: 0.5`. No custom icon resources needed because RNTP provides defaults. |
| Media button events | `MusicService.observeEvents` maps media session callbacks to JS events: `remote-play`, `remote-pause`, `remote-stop`, `remote-next`, `remote-previous`, `remote-seek` (seconds), plus duck/jump. | Register listeners for the six required remote events in `background.ts`; seek payload is `{position: number}` in seconds. Next/previous can throw with empty/single queue -> catch. |
| Metadata/artwork | `AddTrack` extends `Track` with `artwork?: string | ResourceObject`; `add()` resolves numeric Metro assets for `url` and `artwork` via `resolveImportedAssetOrPath`; `autoUpdateMetadata` defaults true and updates notification/Now Playing center automatically. | Pass `{url, title, artist, album, artwork}` to `TrackPlayer.add`. Add local PNG artwork asset; do not call `updateMetadataForTrack` unless needed later. |
| Android 13+ notifications | Android 13 (API 33) requires runtime `POST_NOTIFICATIONS` for non-exempt notifications, including foreground-service notifications. RN 0.74.5 `PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS` exists (`'android.permission.POST_NOTIFICATIONS'`). | Gate request on Android + API >= 33; request fire-and-forget after setup succeeds, catch errors, never block/crash. Denied permission must not prevent audio playback. |
| iOS background audio | RNTP iOS uses `AVAudioSession`; `PlayerOptions.iosCategory`/`iosCategoryMode` configure session; Apple requires `UIBackgroundModes` -> `audio` in Info.plist for background playback. `autoHandleInterruptions` maps to `shouldResumePlaybackAfterInterruptionEnds`; iOS interruption emits `RemoteDuck` (handled in Phase 4). | Add `UIBackgroundModes` audio array + Playback session category. Do not claim iOS build verification on Linux. |
| Jest remote asset behavior | RN jest preset transforms `.png` via `assetFileTransformer.js` to `{testUri: '...'}` (not a number), while `.mp3/.m4a` are mapped to numeric `audioAssetMock.js` by Phase 2 `jest.config.js`. | Tests should assert artwork is present (`expect.anything()`) rather than numeric id. Keep RNTP add mock simple; mock receives raw track object. |

### Pitfalls / risks

| Risk | Mitigation |
| --- | --- |
| Stale `background.ts` imports missing MMKV accessors and crashes tsc | Delete stale queue save/restore code entirely in Phase 3; persistence belongs to Phase 5. |
| Remote listeners registered multiple times in same JS context | Module-level `handlersRegistered` guard + `resetBackgroundServiceForTests()` test helper. |
| Service crashes on missing next/previous track or rejected seek | Wrap every handler call in `try/catch` / `runSafely`, never leave unhandled promise rejections. |
| Android 13 notification permission prompt blocks setup or uncaught rejection | `requestNotificationPermissionIfNeeded()` catches all errors and is invoked with `void` after setup ready; never awaited. |
| Adding `Capability`/iOS/Android enum imports breaks Phase 2 manual mock | Extend `__mocks__/react-native-track-player.ts` in the same plan that updates `player.tsx`; update Phase 2 `player.test.ts` option assertions. |
| Manifest duplicate service / wrong foreground type | Do not redeclare service in app manifest; rely on RNTP library manifest and assert app manifest has no `<service>` in static test. |
| Doze/OEM battery optimization kills playback | RNTP foreground service + wake lock + `ContinuePlayback`; document manual Doze/screen-off test per API level; do not claim automated pass. |
| Headless/killed remote control cannot rely on UI store | Remote handlers call TrackPlayer API directly; store sync comes from RNTP events when UI JS context is alive (Phase 2 listeners). |
| Upgrading RNTP accidentally | Keep exact `4.1.2`; no v5/`@rntp/player` APIs. |
| Notification/lock-screen controls on iOS/Android differ | Use RNTP standard capabilities/metadata only; document platform differences and manual checks. |

### Manual device verification matrix (documented in `docs/audio-engine.md`)

| API level | Required manual checks |
| --- | --- |
| 29 (Android 10) | Background on Home; recent-apps swipe/kill keeps/continues playback per `ContinuePlayback`; phone call interruption; Bluetooth disconnect; Doze screen-off 10+ min; notification lock-screen metadata/artwork/play-pause; headset play/pause/next/previous foreground/background/killed. |
| 30 (Android 11) | Same matrix; verify notification/lock-screen media controls and headset buttons with app killed. |
| 33 (Android 13) | Same matrix plus `POST_NOTIFICATIONS` runtime prompt allow/deny; granted shows notification controls with artwork/metadata; denied does not crash playback. |
| 34 (Android 14) | Same matrix plus foreground-service media playback behavior and notification permission flow; Doze and headset/killed checks. |

No native build/device run is possible in this planning environment; these checks are explicitly manual and not claimed as passed.
