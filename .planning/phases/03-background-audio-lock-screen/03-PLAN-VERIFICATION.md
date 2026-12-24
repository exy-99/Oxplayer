# Phase 3: Background Audio & Lock Screen Controls - Plan Verification

**Checked:** 2026-12-22
**Plans checked:** 03-01-PLAN.md, 03-02-PLAN.md, 03-03-PLAN.md
**Verdict:** PASS (planning artifacts complete; execution/native verification pending)

## Requirement Coverage

| Requirement | Covered by | Evidence / plan steps |
| --- | --- | --- |
| PLAY-02 — Background audio survives home button, lock screen controls, headset buttons, Doze mode | 03-01, 03-02, 03-03 | Android permissions + foreground `ContinuePlayback`/wake-lock config + iOS `UIBackgroundModes`/Playback category (03-01); headless playback service registered at startup with guarded remote play/pause/stop/next/previous/seek (03-02); manual device checklist API 29/30/33/34 covering Home, recents kill, phone call, Bluetooth disconnect, Doze (03-03). |
| STATE-02 — Lock screen / notification controls show metadata/artwork/play-pause; headset buttons foreground/background/killed | 03-01, 03-02, 03-03 | Sample metadata/artist/album/artwork passed to `TrackPlayer.add`; capabilities/compactCapabilities include Play/Pause/Stop/Seek/Skip; remote handlers cover media buttons in headless service (03-01/03-02); checklist covers notification/lock screen and foreground/background/killed headset checks (03-03). |

## Requirement traceability check

- Every plan frontmatter lists `requirements: [PLAY-02, STATE-02]`.
- `PLAY-04`/`PLAY-05` (Phase 4) explicitly excluded: no `RemoteDuck` handler, no audio-focus reducer/duck volume, no headset double/triple-tap gesture classifier, `headset.ts` untouched.
- `PLAY-03`/`STATE-01`/`PLAY-06` (Phase 5) explicitly excluded: stale `background.ts` MMKV/AppState queue save/restore removed; no persistence/speed code added.
- `FOUND-06` / library/search/UI phases untouched; no app UI redesign; Phase 2 debug screen contract preserved.

## Plan structure / quality checks

- [x] All three plans have frontmatter (`phase`, `plan`, `type`, `wave`, `depends_on`, `files_modified`, `autonomous`, `requirements`, `must_haves`).
- [x] Each plan has `<objective>`, `<execution_context>`, `<context>` with interfaces, `<tasks>` with `<read_first>`, `<action>`, `<acceptance_criteria>`, `<verify>`, `<done>`.
- [x] Each plan has `<threat_model>` with trust boundaries + STRIDE threat register, `<verification>`, `<success_criteria>`, `<output>`.
- [x] Wave dependencies are acyclic and sequential: 03-01 (wave 1) → 03-02 (wave 2) → 03-03 (wave 3).
- [x] File ownership overlaps are intentional and ordered: `player.tsx`/mock/player tests extended in 03-01; mock/barrels/index.js extended in 03-02; docs/static tests added in 03-03.
- [x] Verification order matches AGENTS.md: `npm run lint` → `npx tsc --noEmit` → `npm test -- --runInBand`.
- [x] No commit/push instructions; no build output/Pods/Gradle pin edits; app name `Oxplayer` invariant respected.
- [x] RNTP pinned exact `4.1.2`; no v5/`@rntp/player` APIs.
- [x] Tests use existing RNTP manual mock and extend it with v4.1.2 constants/methods; no network/device required for automated checks.
- [x] Native verification is explicitly manual (API 29/30/33/34) and not claimed as run/passed.

## Known design notes / assumptions

- `notificationCapabilities` intentionally omitted so RNTP defaults to `capabilities`; `compactCapabilities` controls collapsed controls.
- `autoHandleInterruptions: true` is set as RNTP native configuration to satisfy Phase 3 phone-call/Bluetooth device criteria; Phase 4 remains owner of explicit `RemoteDuck` reducer/ducking/headset gestures.
- iOS background configuration is prepared; no iOS native build can be verified on this Linux workspace.
- Artwork is a self-generated local PNG; no third-party artwork/network fetch.
- Stage 2/3 plans update Phase 2 test assertions where Phase 3 intentionally changes setup/updateOptions/add arguments.

## Ready for execution

Execute plans in order: `03-01-PLAN.md` → `03-02-PLAN.md` → `03-03-PLAN.md`, running the verification sequence after each plan. Manual API 29/30/33/34 checks remain required before closing Phase 3.
