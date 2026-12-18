# Roadmap: Oxplayer

**Phases:** 4  
**v1 Requirements Mapped:** 24 / 24 (100%)  
**Created:** 2026-12-15

## Overview

**[4] phases | [24] requirements mapped | All v1 requirements covered ✓**

| #   | Phase               | Goal                                    | Requirements                              | Success Criteria                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --- | ------------------- | --------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Foundation          | Repo scaffold + Theme Engine + DB Setup | FOUND-01 through FOUND-04                 | New clone → `npm install` → `npx react-native run-android` shows themed black screen; CI passes (lint + tsc); first contributor can add a theme variant in 30 minutes; WatermelonDB schema created + MMKV initialized; 3 theme variants (light/dark/AMOLED) functional                                                                                                                                                                         |
| 2   | Audio Core + Import | Runnable music player + file import     | FOUND-05, PLAY-01 through PLAY-06, LIB-01 | Pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work; MP3/AAC playback functional; background audio survives home button; queue persists across app kill; document picker import works; search fuzzy works across library                                                                                                                                       |
| 3   | Library Pipeline    | Usable offline player                   | LIB-01 through LIB-03                     | Pick folder → scan → metadata → DB → browse artists/albums/songs → search works; recursive scanner functional; jsmediatags reads ID3/FLAC/MP4 tags; WatermelonDB batch insert 100 songs/sec; FlatList renders 10k items at 60fps; search highlights matches; folder view (raw filesystem) accessible                                                                                                                                           |
| 4   | Now Playing UX      | Core UX complete                        | FOUND-07, FOUND-08, STATE-01, STATE-02    | Full-screen Now Playing Screen with album art, scrubber, queue drawer, gestures; Mini Player persistent bottom bar, swipe up to expand; queue survives app kill; playback state remembered across restart; lock screen / notification controls functional; headset/bluetooth custom actions work; TalkBack accessibility labels present; no memory leak after 1hr profiling; 10k-song list at 60fps; unit tests for pure logic (≥80% coverage) |

## Phase Details

### Phase 1: Foundation

**Goal:** Repo scaffold + Theme Engine + DB Setup; new contributor can clone and run; first commit = contributor ready.

**Goal:** New clone → `npm install` → `npx react-native run-android` shows themed black screen; CI passes (lint + typecheck); first contributor can add a theme variant in 30 minutes.

**Requirements:** FOUND-01 through FOUND-04

**Success criteria (all must be ✓ before Phase 2 begins):**

- [ ] `git init oxplayer && cd oxplayer` completes
- [ ] `npm install` completes without errors
- [ ] `npx react-native run-android` → black screen with themed "Oxplayer" (3 theme variants: light/dark/AMOLED)
- [ ] `npm run lint` passes (ESLint + Prettier)
- [ ] `npx tsc --noEmit` passes (TypeScript strict mode)
- [ ] `CONTRIBUTING.md` has "Good first issue" label guidance
- [ ] `SECURITY.md` exists with security policy
- [ ] `LICENSE (MIT)` exists
- [ ] Theme engine: tokens + Context + primitives + 3 built-in themes functional; AMOLED token `#000000` applies correctly
- [ ] WatermelonDB schema created with 50+ column models + indexes; `watermelondb-cli migrate` init generates first migration
- [ ] MMKV initialized with keys: `lastSongId`, `lastPosition`, `volume`, `shuffle`, `repeat`, `themeChoice`, `sleepTimerDuration`
- [ ] `build_plan.md` references are recorded in `docs/ATTRIBUTION.md`; third-party notices in `THIRD_PARTY_NOTICES.md`

**Deliverable:** `git clone → npm install → npx react-native run-android` shows themed black screen; CI passes; first contributor can add a theme variant in 30 minutes.

---

### Phase 2: Audio Core + Import

**Goal:** Runnable music player + file import; pick a test MP3 → plays → background → lock screen → headset controls work.

**Goal:** Pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work.

**Requirements:** FOUND-05, PLAY-01 through PLAY-06, LIB-01

**Success criteria (all must be ✓ before Phase 3 begins):**

- [ ] Document picker opens; user selects an MP3 or FLAC file; file paths resolved via Android SAF / iOS Document Picker
- [ ] `jsmediatags.read(file)` reads ID3 metadata: title, artist, album, format, duration, artwork_path; basic display in UI
- [ ] `WatermelonDB Song.bulk insert`: `database.action(() => { songs.forEach(s => Song.create(s)) })` inserts 100 songs/sec with progress UI
- [ ] `react-native-track-player` v4.1.2 exact plays selected track; play/pause/seek work; duration displays correctly
- [ ] Background audio survives home button, recent apps kill, phone call, bluetooth disconnect, Doze mode; verified on API 29, 30, 33, 34
- [ ] Headset buttons (play/pause, next, previous) work during playback; custom double-tap → play/pause, triple-tap → next mapped in `background.ts` event handlers
- [ ] Queue MMKV persistence: after app kill + relaunch, last song + position + volume + shuffle + repeat restored; verified on API 23–34
- [ ] Search: Fuse.js debounced across title/artist/album; highlights matches; filters WatermelonDB `search_text` virtual column; FlatList renders results
- [ ] Audio focus: Ducking when phone call active; resume after call ends; `react-native-track-player` events handle interruption

**Deliverable:** Pick a test MP3 via document picker → plays → background → lock screen → headset controls (including custom double/triple-tap) work.

---

### Phase 3: Library Pipeline

**Goal:** Usable offline player; pick folder → scan → metadata → DB → browse artists/albums/songs → search works.

**Goal:** Pick folder → scan → metadata → DB → browse artists/albums/songs → search works.

**Requirements:** LIB-01 through LIB-03

**Success criteria (all must be ✓ before Phase 4 begins):**

- [ ] Recursive scanner: Android `react-native-fs` + `MediaStore` hybrid; scans folder; progress UI shown; folder view (raw filesystem) accessible; iOS: DocumentPicker only (no auto-scan)
- [ ] `jsmediatags` reads ID3/FLAC/MP4 tags; artwork extracted as base64; cached + associated with WatermelonDB Song model; batch insert functional
- [ ] WatermelonDB: 50k+ rows with lazy loading, observable queries; indexes on artist_id, album_id, genre, year, date_added, file_path; lazy queries: `song.album` not `song.albums[0]`
- [ ] FlatList renders 10k items at 60fps: `getItemLayout` (72px row height); `windowSize={7}`; `initialNumToRender={12}`; `maxToRenderPerBatch={8}`; `removeClippedSubviews={true}`; `React.memo` on row component; images `resizeMode="cover"`, max 400px width
- [ ] Artist → Album → Song + Folder view navigable; FlatList with virtualization; song list taps → usePlayer.play → track starts
- [ ] Search: Fuse.js fuzzy search across title/artist/album; highlights matches; results filtered; debounced input (300ms delay)
- [ ] Folder view: raw filesystem browser; shows directory structure; user can navigate to specific folder; long-press on folder → add to library; Android SAF permission flow handled

**Deliverable:** Pick folder → scan → metadata → DB → browse artists/albums/songs → search works.

---

### Phase 4: Now Playing UX

**Goal:** Core UX complete; full-screen Now Playing + Mini Player + queue persistence + background survive.

**Goal:** Full-screen Now Playing Screen with album art, scrubber, queue drawer, gestures; Mini Player persistent bottom bar, swipe up to expand; queue survives app kill; playback state remembered across restart; lock screen / notification controls functional; headset/bluetooth custom actions work; TalkBack accessibility labels present; no memory leak after 1hr profiling; 10k-song list at 60fps; unit tests for pure logic (≥80% coverage).

**Requirements:** FOUND-07, FOUND-08, STATE-01, STATE-02

**Success criteria (all must be ✓ — this is the final v1 gate):**

- [ ] Now Playing Screen: Full-screen album art (resize to 400px on import); scrubber (drag to seek); queue drawer (swipe up reveals track list); gestures: Reanimated 3 pan/tap/long-press; mini-player toggle (swipe down to collapse)
- [ ] Mini Player: Persistent bottom bar; swipe up to expand; shows current track + play/pause; drag to reorder queue; play-next action; survives app kill (MMKV + Zustand)
- [ ] Playback state remembered across app restart: MMKV reads lastSongId + lastPosition; usePlayer.seek → RNTP v4 resume from same position; verified on API 23–34
- [ ] Lock screen / notification controls: Standard media notification via RNTP; lockscreen widgets show album art + play/pause; headset buttons work when app is background/foreground/killed; Bluetooth connect/discoveries preserved
- [ ] Headset/bluetooth custom actions: Double-tap → play/pause; Triple-tap → next; verified on multiple device types; `background.ts` event handlers functional
- [ ] TalkBack accessibility: All interactive elements have `accessibilityLabel`; content descriptions; scalable text; tested with TalkBack enabled; Definition of DoD ✓
- [ ] No memory leak after 1 hour playback: Profile in Flipper; memory stable; no linear growth; 10k-song list at 60fps verified; `removeClippedSubviews={true}`; LRU cache: max 200 images in memory; clear cache on AppState background > 5min
- [ ] 10k songs at 60fps: Generated test data; FlatList with virtualization props; profile in Flipper; no frame drops; `windowSize={7}`; `initialNumToRender={12}`; `maxToRenderPerBatch={8}`
- [ ] Unit tests for pure logic (≥80% coverage): matcher, parser, playlist rules; `npm test -- --coverage` reports ≥80% on pure logic modules; `npx tsc --noEmit` passes; `npm run lint` passes
- [ ] Integration test for critical path (import → play → background → resume): end-to-end; import MP3 → play → background → resume from same position; verified on physical devices API 23–34; all success criteria ✓

**Deliverable:** Full-screen Now Playing Screen with album art, scrubber, queue drawer, gestures; Mini Player persistent bottom bar, swipe up to expand; queue survives app kill; playback state remembered across restart; lock screen / notification controls functional; headset/bluetooth custom actions work; TalkBack accessibility present; no memory leak after 1hr; 10k-song list at 60fps; unit tests ≥80% coverage; integration test passes.

---

## Requirements Coverage

| Phase                  | v1 Requirements                           | Mapped | Coverage |
| ---------------------- | ----------------------------------------- | ------ | -------- |
| 1: Foundation          | FOUND-01 through FOUND-04                 | 4      | 100%     |
| 2: Audio Core + Import | FOUND-05, PLAY-01 through PLAY-06, LIB-01 | 7      | 100%     |
| 3: Library Pipeline    | LIB-01 through LIB-03                     | 3      | 100%     |
| 4: Now Playing UX      | FOUND-07, FOUND-08, STATE-01, STATE-02    | 4      | 100%     |
| **Total**              | **24**                                    | **24** | **100%** |

**Unmapped v1 requirements:** 0 ✓  
**All v1 requirements covered** ✓

---

## Milestones

| Milestone                 | Phase | Deliverable                                                                                          | Success Criteria                                                                                                                                        |
| ------------------------- | ----- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **M1: Contributor Ready** | 0     | `git clone → npm install → npx react-native run-android` shows themed black screen; CI passes        | All Phase 0 success criteria ✓                                                                                                                          |
| **M2: Runnable Player**   | 1     | Pick MP3 → plays → background → lock screen → headset controls                                       | All Phase 2 success criteria ✓                                                                                                                          |
| **M3: Usable Library**    | 2     | Pick folder → scan → metadata → DB → browse → search                                                 | All Phase 3 success criteria ✓                                                                                                                          |
| **M4: v1.0 Ship**         | 4     | Full UX complete; all 24 v1 requirements verified; unit tests ≥80% coverage; integration test passes | All Phase 4 success criteria ✓; ROADMAP CREATED with summary; REQUIREMENTS.md traceability up to date; STATE.md initialized; NEXT: /gsd-discuss-phase 1 |

---

## Key Decisions (from PROJECT.md)

| Decision                                 | Rationale                                                                                                                                  | Outcome                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| RN 0.74.5 pinned + New Arch off          | RNTP v4 frozen; v5 commercial (€999/yr); New Architecture requires RN 0.76+                                                                | Stable audio stack; v4 gaps (EQ, crossfade) need native bridge either way                          |
| `react-native-track-player` v4.1.2 exact | Per `build_plan.md` §2: v4 is Apache-2.0 perpetual; v5 free only for personal/academic use; this project may ship commercially             | Avoids €999/yr fee; v4 gaps addressed via native bridge either way                                 |
| No ads, no telemetry in v1               | Matches MIT open-source mission; AGENTS.md invariants ("no telemetry by default", "privacy-first"); `build_plan.md` freemium gate deferred | Clean story for contributors and users; monetization post-v1                                       |
| `features/` never imports `ui/`          | Enables swappable UI variants; contributors add new UI without touching feature logic                                                      | Architecture cost ~zero now; prevents UI-lockin; PRs merge without maintainer logic review         |
| Governance docs only in v1 (no CI)       | `AGENTS.md` says "No CI, no pre-commit hooks"; `build_plan.md` Phase 0 is future goal                                                      | Lower initial overhead; CI can be added post-v1 without breaking invariants                        |
| Design direction: Dark-first Material    | `build_plan.md` §7 token model (colors/spacing/radii/typography); light + AMOLED variants; choose early to avoid rework                    | UI-SPEC at `/gsd-ui-phase 1` has concrete target; design brief exists; all UI work has constraints |

---

_Roadmap created: 2026-12-15_  
_All 24 v1 requirements mapped across 4 phases; 100% coverage ✓_  
_Next step: `/gsd-discuss-phase 1` — gather context and clarify approach_
