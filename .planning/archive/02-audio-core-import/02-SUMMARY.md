## PHASE PLANNING COMPLETE — Phase 02: Audio Core + Import

**Phase:** 02 — Audio Core + Import  
**Plans:** 6 plans in 3 waves  
**Requirements:** FOUND-05, PLAY-01 through PLAY-06, LIB-01

### Wave Structure

| Wave | Plans                                  | Autonomous | Dependencies                                    |
| ---- | -------------------------------------- | ---------- | ----------------------------------------------- |
| 1    | 02-01-PLAN.md                          | yes        | none                                            |
| 2    | 02-02, 02-03, 02-04, 02-05            | yes        | 02-01                                           |
| 3    | 02-06-PLAN.md                          | yes        | 02-01, 02-04, 02-05                             |

### Plans Created

| Plan      | Objective                                                                                  | Tasks | Requirements             |
| --------- | ------------------------------------------------------------------------------------------ | ----- | ------------------------ |
| **02-01** | Audio foundation: pinned deps, native permissions, platform checks, doc picker, RNTP wrapper | 3     | FOUND-05, PLAY-01        |
| **02-02** | Background playback service and audio focus/interruption reducer + device checklist         | 3     | PLAY-02, PLAY-04         |
| **02-03** | Headset double/triple-tap gestures and 0.5x-2.0x playback rate with pitch correction        | 3     | PLAY-05, PLAY-06         |
| **02-04** | MMKV queue persistence, validation, AppState save/restore hook, API 23-34 checklist         | 3     | PLAY-03                  |
| **02-05** | jsmediatags metadata extraction, WatermelonDB batch insert with progress, importer          | 3     | LIB-01                   |
| **02-06** | Fuse.js debounced search + highlighting, Artist/Album/Song/Folder hooks, FlatList UI screens | 3     | LIB-01                   |

### Execution Notes

- Wave 2 plans touch disjoint files except shared imports from Wave 1; they can run in parallel.
- Wave 3 (02-06) waits for Wave 2 library import + MMKV queue persistence so search/browsing has data sources.
- Native device checks (background audio API 29/30/33/34, headset gestures, app-kill restore, audio focus, performance) are documented in `docs/audio-engine.md` and `02-VALIDATION.md` and remain manual-only; do not claim native builds passed unless actually run.
- All plans include `<read_first>`, `<acceptance_criteria>`, `<verify>`, `<threat_model>`, and plan-level verification commands (`npm run lint`, `npx tsc --noEmit`, Jest).

### Requirements Coverage

- ✓ FOUND-05 — Plan 02-01
- ✓ PLAY-01 — Plan 02-01
- ✓ PLAY-02 — Plan 02-02
- ✓ PLAY-03 — Plan 02-04
- ✓ PLAY-04 — Plan 02-02
- ✓ PLAY-05 — Plan 02-03
- ✓ PLAY-06 — Plan 02-03
- ✓ LIB-01 — Plans 02-05, 02-06 (metadata/import + browsing/search/folder view)

### Verification Loop

1. Execute Wave 1 (02-01) → lint, tsc, audio tests.
2. Execute Wave 2 (02-02..02-05) → lint, tsc, audio + library tests.
3. Execute Wave 3 (02-06) → lint, tsc, full Jest suite.
4. Run `/gsd-verify-work 2` and complete manual device checklist in `02-VALIDATION.md`.

### Next Steps

Execute: `/gsd-execute-phase 2`
