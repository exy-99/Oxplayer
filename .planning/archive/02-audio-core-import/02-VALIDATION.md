---
phase: 2
slug: audio-core-import
status: active
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-18
updated: 2026-12-18
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property               | Value                                                                        |
| ---------------------- | ---------------------------------------------------------------------------- |
| **Framework**          | jest 29.x (preset react-native)                                              |
| **Config file**        | jest.config.js (existing) — Wave 0 adds native-module test mocks per test    |
| **Quick run command**  | `npx jest src/features/audio src/features/library --runInBand --silent`      |
| **Full suite command** | `npm run lint && npx tsc --noEmit && npm test -- --runInBand`                |
| **Estimated runtime**  | ~45 seconds                                                                  |

---

## Sampling Rate

- **After every task commit:** Run the plan-specific Jest test command and `npx tsc --noEmit`
- **After every plan wave:** Run `npm run lint && npx tsc --noEmit && npx jest src/features/audio src/features/library --runInBand --silent`
- **Before `/gsd-verify-work`:** Full suite must be green; manual device checks from `docs/audio-engine.md` and Manual-Only table recorded
- **Max feedback latency:** 60 seconds

---

## Per-task Verification Map

| task ID  | Plan | Wave | Requirement  | Threat Ref          | Secure Behavior                             | Test Type | Automated Command                                                                          | File Exists | Status     |
| -------- | ---- | ---- | ------------ | ------------------- | ------------------------------------------- | --------- | ------------------------------------------------------------------------------------------ | ----------- | ---------- |
| 02-01-01 | 01   | 1    | FOUND-05     | T-02-03             | Least-privilege audio permissions           | unit/doc  | `grep -q READ_MEDIA_AUDIO android/app/src/main/AndroidManifest.xml && npx tsc --noEmit`   | ⬜ pending  | pending    |
| 02-01-02 | 01   | 1    | PLAY-01      | T-02-01 / T-02-02   | URI normalization and format validation     | unit      | `npx jest src/features/audio/__tests__/documentPicker.test.ts --runInBand --silent`        | ⬜ pending  | pending    |
| 02-01-03 | 01   | 1    | FOUND-05, PLAY-01 | T-02-04        | Clamped seek/volume/rate and descriptive errors | unit | `npx jest src/features/audio/__tests__/trackPlayer.test.ts --runInBand --silent`            | ⬜ pending  | pending    |
| 02-02-01 | 02   | 2    | PLAY-04      | T-02-07             | Duck volume clamp/restore and resume safety | unit      | `npx jest src/features/audio/__tests__/audioFocus.test.ts --runInBand --silent`            | ⬜ pending  | pending    |
| 02-02-02 | 02   | 2    | PLAY-02      | T-02-05 / T-02-06   | Safe remote event handling and foreground service | unit | `npx jest src/features/audio/__tests__/background.test.ts --runInBand --silent`             | ⬜ pending  | pending    |
| 02-02-03 | 02   | 2    | PLAY-02, PLAY-04 | T-02-08         | Local-only error logging; verification checklist | doc   | `grep -q "API 34" docs/audio-engine.md && grep -q "Doze" docs/audio-engine.md`             | ⬜ pending  | pending    |
| 02-03-01 | 03   | 2    | PLAY-05      | T-02-09             | Malformed tap bursts ignored safely         | unit      | `npx jest src/features/audio/__tests__/headset.test.ts --runInBand --silent`               | ⬜ pending  | pending    |
| 02-03-02 | 03   | 2    | PLAY-06      | T-02-10             | Playback rate clamped 0.5x-2.0x             | unit      | `npx jest src/features/audio/__tests__/rate.test.ts --runInBand --silent`                  | ⬜ pending  | pending    |
| 02-03-03 | 03   | 2    | PLAY-05, PLAY-06 | T-02-11         | Feature barrel has no UI imports            | static    | `npm run lint && npx tsc --noEmit`                                                          | ⬜ pending  | pending    |
| 02-04-01 | 04   | 2    | PLAY-03      | T-02-12 / T-02-14   | MMKV prefs with clamping and safe defaults  | unit      | `npx tsc --noEmit && npx jest src/features/audio/__tests__/queuePersistence.test.ts --runInBand --silent` | ⬜ pending  | pending    |
| 02-04-02 | 04   | 2    | PLAY-03      | T-02-12 / T-02-13   | Persisted state validation/filtering        | unit      | `npx jest src/features/audio/__tests__/queuePersistence.test.ts --runInBand --silent`      | ⬜ pending  | pending    |
| 02-04-03 | 04   | 2    | PLAY-03      | T-02-13 / T-02-15   | Safe restore and AppState save errors caught | static   | `grep -q "AppState.addEventListener" src/features/audio/hooks/usePlaybackPersistence.ts && npx tsc --noEmit` | ⬜ pending | pending |
| 02-05-01 | 05   | 2    | LIB-01       | T-02-16 / T-02-17   | Metadata trimming and artwork path safety   | unit      | `npx jest src/features/library/__tests__/metadata.test.ts --runInBand --silent`             | ⬜ pending  | pending    |
| 02-05-02 | 05   | 2    | LIB-01       | T-02-18 / T-02-19   | Batch insert via DB APIs and progress callbacks | unit  | `npx jest src/features/library/__tests__/importer.test.ts --runInBand --silent`             | ⬜ pending  | pending    |
| 02-05-03 | 05   | 2    | LIB-01       | T-02-18             | Per-file failure skip and progress reporting | unit      | `npx jest src/features/library/__tests__/importer.test.ts --runInBand --silent`             | ⬜ pending  | pending    |
| 02-06-01 | 06   | 3    | LIB-01       | T-02-20 / T-02-21   | Query and highlight render as plain text    | unit      | `npx jest src/features/library/__tests__/search.test.ts --runInBand --silent`              | ⬜ pending  | pending    |
| 02-06-02 | 06   | 3    | LIB-01       | T-02-22             | Debounced search and folder/artist grouping | unit      | `npx jest src/features/library/__tests__/library.test.ts --runInBand --silent`            | ⬜ pending  | pending    |
| 02-06-03 | 06   | 3    | LIB-01       | T-02-23             | 72px virtualized FlatList and no feature->UI imports | static/unit | `npm run lint && npx tsc --noEmit && ! grep -R -q "from '../../ui\|from '../ui\|from './ui" src/features/` | ⬜ pending | pending |

_Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky_

---

## Wave 0 Requirements

- [ ] `jest.mock('react-native-track-player', ...)` in track player/background/headset/rate tests
- [ ] `jest.mock('react-native-document-picker', ...)` in document picker tests
- [ ] `jest.mock('jsmediatags', ...)` in metadata tests
- [ ] `jest.mock('react-native-mmkv', ...)` in queue persistence tests
- [ ] Test fixture helpers for `SongImportRecord` and `PickedAudioFile` inside test files (no shared conftest required)

---

## Manual-Only Verifications

| Behavior                                         | Requirement  | Why Manual                                                                   | Test Instructions                                                                                                          |
| ------------------------------------------------ | ------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Document picker opens and resolves file path     | PLAY-01      | UI interaction requires device/emulator and SAF/system picker                | 1. Open app -> tap Add Music -> select MP3 -> verify file path resolved in UI                                              |
| Track plays via react-native-track-player        | PLAY-01      | Native audio layer requires actual playback                                  | 1. Play test MP3 -> verify play/pause/seek and duration display                                                            |
| Background audio survives OS events              | PLAY-02      | OS-level behavior varies by API level; verify on physical devices            | 1. Start playback -> home -> recent apps swipe kill -> relaunch -> verify background audio/lock screen controls on API 29, 30, 33, 34; test phone call, Bluetooth disconnect, Doze mode |
| Audio focus ducking/call interruption             | PLAY-04      | Real phone call/audio focus events needed                                    | 1. Start playback -> trigger call/duck -> verify pause/duck -> end call -> verify resume                                  |
| Headset double/triple tap and buttons             | PLAY-05      | Hardware-dependent; verify on physical headset/Bluetooth                     | 1. Start playback -> double-tap -> play/pause; triple-tap -> next; single/next/previous/long press per mapping              |
| Playback speed 0.5x-2.0x with pitch correction    | PLAY-06      | Audible output needs device playback                                         | 1. Set rate 0.5x, 1.0x, 1.5x, 2.0x -> verify speed change and optional pitch correction behavior                          |
| Queue persists across app kill + relaunch        | PLAY-03      | MMKV cross-process persistence; verify on API 23-34                          | 1. Play song, seek, set volume/shuffle/repeat, kill app from recents, relaunch -> verify all restored                      |
| Search fuzzy matches across title/artist/album   | LIB-01       | Fuse.js UX and highlight quality on rendered FlatList                        | 1. Type query -> verify debounced results, title/artist/album matches highlighted; browse Artist -> Album -> Song, Folder view |
| Batch import progress and 100 songs/sec target   | LIB-01       | Real jsmediatags + WatermelonDB performance on device                        | 1. Import 100 test files -> observe progress UI and timing; verify Song rows created with metadata and search_text          |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies (all 18 tasks mapped above)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all mocked native module references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending execution verification

---

_Phase: 02-audio-core-import_
_Validation strategy updated: 2026-12-18 (aligned with plans 02-01 through 02-06)_
