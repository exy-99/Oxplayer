# Phase 3: Background Audio & Lock Screen Controls - Planning Summary

**Planned:** 2026-12-22
**Status:** Plans ready, not executed
**Requirements planned:** PLAY-02, STATE-02

## Artifacts created

- `03-CONTEXT.md` — phase boundary, decisions (D-01..D-12), assumptions, canonical refs.
- `03-RESEARCH.md` — verified RNTP v4.1.2 manifest/API/native behavior findings, pitfalls, device matrix.
- `03-PATTERNS.md` — closest existing patterns for each new/changed file and boundary rules.
- `03-VALIDATION.md` — automated verification checklist + manual API 29/30/33/34 device matrix + explicit non-claims.
- `03-PLAN-VERIFICATION.md` — requirement coverage/traceability and plan-quality verification.
- `03-01-PLAN.md` (Wave 1, depends on 02-04) — Android/iOS native background config, local artwork/sample metadata, Android 13+ notification permission helper, RNTP setup/updateOptions/loadSample configuration, mock constants, updated/added tests.
- `03-02-PLAN.md` (Wave 2, depends on 03-01) — replace stale `background.ts` with guarded idempotent remote-event service, register at startup in `index.js`, barrel exports, mock methods, background tests.
- `03-03-PLAN.md` (Wave 3, depends on 03-02) — `docs/audio-engine.md` architecture + manual checklist, device-free static config/invariant tests.

Also updated `.planning/ROADMAP.md` Phase 3 plan list (TBD → 3 planned waves).

## Key scope decisions

- Android app manifest adds `WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `POST_NOTIFICATIONS`; relies on RNTP library manifest's `MusicService` (no duplicate `<service>`).
- iOS Info.plist adds `UIBackgroundModes` audio; RNTP uses `IOSCategory.Playback`.
- `setupPlayback()` gets `autoHandleInterruptions`, iOS Playback category, capabilities/compactCapabilities, `ContinuePlayback`, and metadata/artwork passed to `TrackPlayer.add`.
- `index.js` calls `setupPlayback()` and `TrackPlayer.registerPlaybackService(() => playbackService)` before `AppRegistry.registerComponent`.
- `background.ts` handles RemotePlay/Pause/Stop/Next/Previous/Seek with guarded errors only; no MMKV/AppState or Phase 4 `RemoteDuck`/gesture logic.
- Manual device verification (API 29/30/33/34) documented but not run; no native build claimed.

## Verification performed during planning

- Reviewed Phase 2 plan contracts/tests for compatibility and identified required assertions to update.
- Verified RNTP v4.1.2 local source for manifest, service registration, options, capabilities, constants, metadata/artwork resolution, and permission requirements.
- Cross-checked plan structure, wave dependencies, requirement coverage, scope boundaries, and AGENTS.md invariants via inline audit (`03-PLAN-VERIFICATION.md`).
- No source files were modified by planning; repository lint/tsc/jest were not run because Phase 3 source changes have not been executed yet (Phase 2 pre-existing scanner lint/TS7016 fixes are still pending Plan 02-01).

## Next step

Execute `03-01-PLAN.md`, then `03-02-PLAN.md`, then `03-03-PLAN.md` using the GSD execute workflow; run `npm run lint` → `npx tsc --noEmit` → `npm test -- --runInBand` after each, then complete the manual device checklist in `docs/audio-engine.md`.
