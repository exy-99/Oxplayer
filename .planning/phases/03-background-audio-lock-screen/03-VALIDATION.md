# Phase 3: Background Audio & Lock Screen Controls - Validation

**Created:** 2026-12-22
**Requirements:** PLAY-02, STATE-02

## Automated verification (device-free, run in CI/workspace)

1. `npm run lint` exits 0 repo-wide (includes Prettier rules).
2. `npx tsc --noEmit` exits 0 repo-wide.
3. `npm test -- --runInBand` exits 0, including:
   - Existing Phase 2 tests updated for Phase 3 `setupPlayer`/`updateOptions` options and enriched sample metadata.
   - `__tests__/audio/notifications.test.ts`: API-level gating (Android >= 33 only), safe fallback.
   - `__tests__/audio/background.test.ts`: remote event handlers (play/pause/stop/next/previous/seek), guarded failures, idempotent registration, no RemoteDuck/MMKV behavior.
   - `__tests__/audio/nativeConfig.test.ts`: Android manifest permissions/no duplicate service, iOS `UIBackgroundModes` audio, `index.js` setup + service registration ordering, `background.ts` no storage imports, docs checklist presence.
4. Static checks:
   - `package.json` still has exact `"react-native-track-player": "4.1.2"`.
   - No `@rntp/player` or RNTP v5 references.
   - `index.js` calls `setupPlayback()` and `TrackPlayer.registerPlaybackService(() => playbackService)` before `AppRegistry.registerComponent`.
   - `android/app/src/main/AndroidManifest.xml` declares `INTERNET`, `WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `POST_NOTIFICATIONS`; no `<service>` duplicate.
   - `ios/Oxplayer/Info.plist` has `UIBackgroundModes` array containing `audio`.
   - `src/features/audio/background.ts` has no `mmkv`/`core/storage`/`AppState`/`RemoteDuck` references.
   - `src/features/audio/headset.ts` unchanged (Phase 4).
   - `docs/audio-engine.md` contains manual checklist for API 29, 30, 33, 34 and all required scenarios.

## Manual device verification (required before closing Phase 3; NOT run by automated suite)

On real devices/emulators for **API 29, 30, 33, 34**:
- Start sample playback; press Home -> audio continues; return to app -> state still accurate.
- Swipe app from recent apps -> playback continues per `ContinuePlayback`/notification remains; remote controls still work.
- Incoming phone call -> playback pauses/ducks safely; after call ends, playback resumes (or is controllable) without crash.
- Bluetooth headset disconnect -> playback pauses safely on becoming noisy; reconnect works.
- Screen off/Doze 10+ minutes -> playback continues (foreground service + wake lock).
- Notification and lock screen show track title, artist, album, artwork, and play/pause (plus stop/seek/next/previous where shown); controls update state.
- Bluetooth/headset play/pause/next/previous work while app is foreground, background, and killed (headless service).
- API 33/34: `POST_NOTIFICATIONS` runtime prompt appears; allow shows notification controls; deny does not crash and playback still starts.
- Confirm app name still `Oxplayer` and no native build regressions.

## Explicit non-claims

- No native Android/iOS build or device run was performed in this planning environment.
- Unit tests mock RNTP and verify TS contracts/config only; they do not prove OEM/Doze/Bluetooth behavior.
