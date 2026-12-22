# Roadmap: Oxplayer

**Phases:** 12
**v1 Requirements Mapped:** 22 / 22 (100%)
**Granularity:** fine (8–12 phases)
**Created:** 2026-12-15
**Restructured:** 2026-12-20 — expanded from 4 coarse phases to 12 fine phases; all 22 v1 requirements re-mapped; old Phase 2/3 artifacts archived under `.planning/archive/`

## Overview

**[12] phases | [22] requirements mapped | All v1 requirements covered ✓**

| #   | Phase                                     | Goal                                                        | Requirements                  |
| --- | ----------------------------------------- | ----------------------------------------------------------- | ----------------------------- |
| 1   | Foundation                                | Repo scaffold + Theme Engine + DB Setup                     | FOUND-01 through FOUND-04     |
| 2   | Audio Playback Core                       | RNTP v4.1.2 setup + single-track playback controls          | FOUND-05, PLAY-01             |
| 3   | Background Audio & Lock Screen Controls   | Background audio + system media notification/lock screen    | PLAY-02, STATE-02             |
| 4   | Audio Focus & Headset Gestures            | Ducking/call interruption + double/triple-tap mapping       | PLAY-04, PLAY-05              |
| 5   | Queue Persistence, Playback State & Speed | MMKV queue/state restore + 0.5x–2.0x speed/pitch            | PLAY-03, STATE-01, PLAY-06    |
| 6   | Document Picker, Metadata & Import        | Pick local files → jsmediatags metadata → DB batch insert   | FOUND-06                      |
| 7   | Library Browsing & Folder View            | Artist → Album → Song + raw folder browser + 72px FlatList  | LIB-01, LIB-03                |
| 8   | Fuzzy Search                              | Debounced Fuse.js search with highlighting                  | LIB-02                        |
| 9   | Now Playing Screen                        | Full-screen art, scrubber, queue drawer, gestures           | FOUND-07                      |
| 10  | Mini Player                               | Persistent bottom bar, expand/collapse, queue actions       | FOUND-08                      |
| 11  | Theming & Dynamic Accent                  | Dark/Light toggle, AMOLED, accent from album art            | THEME-01, THEME-02, THEME-03  |
| 12  | Polish, Performance, Accessibility & Gate | 60fps, memory, TalkBack, ≥80% coverage, integration test    | Cross-cutting v1 verification |

## Phases

- [x] **Phase 1: Foundation** - Repo scaffold + Theme Engine + DB Setup (executed; verification gaps open)
- [ ] **Phase 2: Audio Playback Core** - RNTP v4.1.2 setup and single-track playback (executed; verification gaps open)
- [ ] **Phase 3: Background Audio & Lock Screen Controls** - Background playback and system media controls
- [ ] **Phase 4: Audio Focus & Headset Gestures** - Interruption handling and custom headset actions
- [ ] **Phase 5: Queue Persistence, Playback State & Speed** - Survive app kill and control playback rate
- [ ] **Phase 6: Document Picker, Metadata & Import** - Local file import with metadata into the library
- [ ] **Phase 7: Library Browsing & Folder View** - Browse artists/albums/songs and raw folders
- [ ] **Phase 8: Fuzzy Search** - Debounced fuzzy search with match highlighting
- [ ] **Phase 9: Now Playing Screen** - Full-screen player with scrubber, queue drawer and gestures
- [ ] **Phase 10: Mini Player** - Persistent bottom bar with expand/collapse and queue actions
- [ ] **Phase 11: Theming & Dynamic Accent** - Theme switching and album-art-derived accent colors
- [ ] **Phase 12: Polish, Performance, Accessibility & Release Gate** - v1.0 quality gate

## Phase Details

### Phase 1: Foundation

**Goal**: Repo scaffold + Theme Engine + DB Setup; new contributor can clone and run; first commit = contributor ready.

**Depends on**: Nothing (first phase)

**Requirements**: FOUND-01, FOUND-02, FOUND-03, FOUND-04

**Status**: Executed (4/4 plans, 4/4 summaries) — verification `gaps_found` (17/27 truths). Reconcile gaps before closing the phase.

**Success Criteria** (what must be TRUE):

1. `npm install` completes without errors; `npm run lint` and `npx tsc --noEmit` pass on a fresh clone
2. `npx react-native run-android` shows a themed black "Oxplayer" screen with 3 working theme variants (light/dark/AMOLED)
3. Theme engine tokens + Context + primitives + 3 built-in themes functional; AMOLED `#000000` applies correctly
4. WatermelonDB schema (50+ columns, indexes, first migration) and MMKV initialized with required keys
5. Governance docs, `.github` issue/PR templates, `docs/ATTRIBUTION.md`, and `THIRD_PARTY_NOTICES.md` exist

**Plans**: 4 plans (executed)

- [x] 01-01: Repo scaffold governance (MIT license, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY)
- [x] 01-02: Project directory structure and barrel exports
- [x] 01-03: Theme engine (tokens, Context, primitives, 3 built-in themes)
- [x] 01-04: WatermelonDB schema + MMKV persistence

**UI hint**: yes

### Phase 2: Audio Playback Core

**Goal**: User can load a track and control playback with RNTP v4.1.2; play/pause, seek, duration, and error handling work.

**Depends on**: Phase 1

**Requirements**: FOUND-05, PLAY-01

**Status**: Executed (4/4 plans, 4/4 summaries) — verification `gaps_found` (26/31 must-haves); gap closure required

**Success Criteria** (what must be TRUE):

1. `react-native-track-player` is installed at exact version 4.1.2 and initialized at app startup
2. User can play an MP3/AAC track; play/pause and seek work; duration displays correctly
3. Playback errors are surfaced descriptively and state transitions are unit tested
4. `npm run lint`, `npx tsc --noEmit`, and audio unit tests pass

**Plans**: 4/4 plans complete

Plans:
**Wave 1**
- [x] 02-01-PLAN.md — Repo hygiene + RNTP 4.1.2 pin/zustand + MP3/AAC samples + audio contracts/mocks
**Wave 2** *(blocked on Wave 1 completion)*
- [x] 02-02-PLAN.md — Zustand playback store, idempotent RNTP service, usePlayer hook, barrels + doc alignment
**Wave 3** *(blocked on Wave 2 completion)*
- [x] 02-03-PLAN.md — Themed DebugPlayerScreen, app root/startup wiring, renderer tests
**Wave 4** *(blocked on Wave 3 completion)*
- [x] 02-04-PLAN.md — Audio unit tests (store, helpers, service, hook)

### Phase 3: Background Audio & Lock Screen Controls

**Goal**: Playback survives backgrounding and integrates with the system media notification and lock screen.

**Depends on**: Phase 2

**Requirements**: PLAY-02, STATE-02

**Success Criteria** (what must be TRUE):

1. Audio survives home button, recent apps kill, phone call, Bluetooth disconnect, and Doze mode (verified API 29, 30, 33, 34)
2. Standard media notification and lock screen controls show album art, track metadata, and play/pause
3. Headset play/pause/next/previous buttons work while app is foreground, background, or killed
4. Playback service is registered at startup and remote events are handled in `background.ts`

**Plans**: 3 plans

Plans:
**Wave 1**
- [ ] 03-01-PLAN.md — Native Android/iOS background config + sample metadata/artwork + notification permission + RNTP options

**Wave 2** *(blocked on Wave 1 completion)*
- [ ] 03-02-PLAN.md — Playback service remote handlers + startup registration + mock/tests

**Wave 3** *(blocked on Wave 2 completion)*
- [ ] 03-03-PLAN.md — Audio engine docs + manual API 29/30/33/34 checklist + static config tests

### Phase 4: Audio Focus & Headset Gestures

**Goal**: Playback reacts correctly to interruptions and custom headset gestures.

**Depends on**: Phase 3

**Requirements**: PLAY-04, PLAY-05

**Success Criteria** (what must be TRUE):

1. Phone call/audio focus loss ducks or pauses playback; playback resumes after the interruption ends
2. Headset play/pause, next, and previous buttons work during playback
3. Double-tap maps to play/pause and triple-tap maps to next; single tap/long press mapped per spec
4. Pure audio-focus reducer and headset gesture classifier unit tests pass

**Plans**: TBD

### Phase 5: Queue Persistence, Playback State & Speed

**Goal**: Queue and playback state survive app kill, and playback speed/pitch is controllable.

**Depends on**: Phase 2, Phase 3

**Requirements**: PLAY-03, STATE-01, PLAY-06

**Success Criteria** (what must be TRUE):

1. After app kill + relaunch, last song, position, volume, shuffle, repeat, and queue restore from MMKV
2. Playback state saves on AppState background/inactive and on queue changes; validation clamps volume/position/repeat
3. Playback speed adjusts from 0.5x to 2.0x with optional pitch correction via RNTP rate API
4. Persistence and rate unit tests pass; restore verified on Android API 23–34

**Plans**: TBD

### Phase 6: Document Picker, Metadata & Import Pipeline

**Goal**: User can import local audio files via the document picker and store their metadata in the library database.

**Depends on**: Phase 1

**Requirements**: FOUND-06

**Success Criteria** (what must be TRUE):

1. Document picker opens on Android (SAF) and iOS (Document Picker); user selects MP3/FLAC/M4A/WAV files
2. Selected file URIs resolve to local paths; platform permissions are handled; cancel returns null cleanly
3. `jsmediatags` extracts title, artist, album, format, duration, and artwork; missing tags fall back to filename/Unknown
4. Imported songs batch insert into WatermelonDB with progress callbacks (100 songs/sec target)
5. `npm run lint`, `npx tsc --noEmit`, and import unit tests pass

**Plans**: TBD

**UI hint**: yes

### Phase 7: Library Browsing & Folder View

**Goal**: User can browse their imported library by artist/album/song and browse raw folders.

**Depends on**: Phase 6

**Requirements**: LIB-01, LIB-03

**Success Criteria** (what must be TRUE):

1. Artist → Album → Song hierarchy is navigable; tapping a song starts playback
2. Folder view shows the raw filesystem structure; Android-only with SAF permission flow; iOS falls back to DocumentPicker
3. FlatList uses fixed 72px row height with `getItemLayout`, virtualization props, and memoized rows
4. 10k-song list renders at 60fps; long-press on a folder adds it to the library

**Plans**: TBD

**UI hint**: yes

### Phase 8: Fuzzy Search

**Goal**: User can find songs quickly with debounced fuzzy search across title, artist, and album.

**Depends on**: Phase 7

**Requirements**: LIB-02

**Success Criteria** (what must be TRUE):

1. Fuse.js fuzzy search runs debounced (300ms) across title, artist, and album
2. Results are filtered against WatermelonDB `search_text`; matches are highlighted
3. Search results render in a FlatList with 72px `getItemLayout`; empty/typing states handled
4. Search and highlighting unit tests pass

**Plans**: TBD

**UI hint**: yes

### Phase 9: Now Playing Screen

**Goal**: Full-screen Now Playing experience with album art, scrubber, queue drawer, and gestures.

**Depends on**: Phase 2, Phase 7

**Requirements**: FOUND-07

**Success Criteria** (what must be TRUE):

1. Full-screen album art, track metadata, and play/pause/next/previous controls
2. Draggable scrubber seeks playback; elapsed/remaining time displays
3. Queue drawer reveals the current queue; swipe up/down expands/collapses the screen
4. Reanimated 3 + Gesture Handler pan/tap/long-press gestures work; TalkBack labels present

**Plans**: TBD

**UI hint**: yes

### Phase 10: Mini Player

**Goal**: Persistent mini player bottom bar with expand/collapse and queue actions.

**Depends on**: Phase 9

**Requirements**: FOUND-08

**Success Criteria** (what must be TRUE):

1. Persistent bottom bar shows current track + play/pause; swipe up expands Now Playing
2. Drag reorders the queue; play-next action works; mini player survives app kill
3. Mini player state syncs with the full player and MMKV/Zustand
4. Accessible labels present and interactions hold 60fps

**Plans**: TBD

**UI hint**: yes

### Phase 11: Theming & Dynamic Accent

**Goal**: Users can switch themes and derive accent colors from album art.

**Depends on**: Phase 1, Phase 9

**Requirements**: THEME-01, THEME-02, THEME-03

**Success Criteria** (what must be TRUE):

1. Dark/Light toggle in Settings persists via ThemeContext + MMKV; system color scheme fallback works
2. AMOLED theme uses pure black `#000000` surfaces and applies correctly
3. `react-native-image-colors` extracts accent color from current album art and re-renders ThemeContext
4. Theme tests pass; a contributor can add a theme variant in 30 minutes

**Plans**: TBD

**UI hint**: yes

### Phase 12: Polish, Performance, Accessibility & Release Gate

**Goal**: v1.0 quality gate — performance, accessibility, test coverage, and end-to-end integration verification.

**Depends on**: Phases 2–11

**Requirements**: Cross-cutting verification of all 22 v1 requirements (no new REQ-IDs)

**Success Criteria** (what must be TRUE):

1. `npm run lint`, `npx tsc --noEmit`, and `npm test -- --coverage` pass; ≥80% coverage on pure logic modules
2. 10k-song list at 60fps; memory stable after 1-hour playback; LRU image cache capped at 200 images
3. TalkBack accessibility labels on all interactive elements; scalable text; Definition of Done ✓
4. Integration test passes: import → play → background → resume from same position on physical API 23–34 devices
5. All 22 v1 requirements verified; `docs/ATTRIBUTION.md` and `THIRD_PARTY_NOTICES.md` up to date

**Plans**: TBD

**UI hint**: yes

## Requirements Coverage

| Phase | v1 Requirements | Mapped | Coverage |
| ----- | --------------- | ------ | -------- |
| 1: Foundation | FOUND-01 through FOUND-04 | 4 | 100% |
| 2: Audio Playback Core | FOUND-05, PLAY-01 | 2 | 100% |
| 3: Background Audio & Lock Screen Controls | PLAY-02, STATE-02 | 2 | 100% |
| 4: Audio Focus & Headset Gestures | PLAY-04, PLAY-05 | 2 | 100% |
| 5: Queue Persistence, Playback State & Speed | PLAY-03, STATE-01, PLAY-06 | 3 | 100% |
| 6: Document Picker, Metadata & Import | FOUND-06 | 1 | 100% |
| 7: Library Browsing & Folder View | LIB-01, LIB-03 | 2 | 100% |
| 8: Fuzzy Search | LIB-02 | 1 | 100% |
| 9: Now Playing Screen | FOUND-07 | 1 | 100% |
| 10: Mini Player | FOUND-08 | 1 | 100% |
| 11: Theming & Dynamic Accent | THEME-01, THEME-02, THEME-03 | 3 | 100% |
| 12: Polish, Performance, Accessibility & Gate | Cross-cutting verification | 0 | n/a |
| **Total** | **22** | **22** | **100%** |

**Unmapped v1 requirements:** 0 ✓
**All v1 requirements covered** ✓

## Progress

| Phase | Plans Complete | Status | Completed |
| ----- | -------------- | ------ | --------- |
| 1. Foundation | 4/4 | Executed — verification gaps | - |
| 2. Audio Playback Core | 4/4 | Executed — verification gaps | - |
| 3. Background Audio & Lock Screen Controls | 0/TBD | Not started | - |
| 4. Audio Focus & Headset Gestures | 0/TBD | Not started | - |
| 5. Queue Persistence, Playback State & Speed | 0/TBD | Not started | - |
| 6. Document Picker, Metadata & Import | 0/TBD | Not started | - |
| 7. Library Browsing & Folder View | 0/TBD | Not started | - |
| 8. Fuzzy Search | 0/TBD | Not started | - |
| 9. Now Playing Screen | 0/TBD | Not started | - |
| 10. Mini Player | 0/TBD | Not started | - |
| 11. Theming & Dynamic Accent | 0/TBD | Not started | - |
| 12. Polish, Performance, Accessibility & Gate | 0/TBD | Not started | - |

## Milestones

| Milestone                 | Phases  | Deliverable                                                                                          | Success Criteria                                    |
| ------------------------- | ------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **M1: Contributor Ready** | 1       | `git clone → npm install → npx react-native run-android` shows themed black screen; lint/tsc pass     | Phase 1 success criteria ✓ (reconcile gaps)         |
| **M2: Runnable Player**   | 2–5     | Pick MP3 → plays → background → lock screen → headset controls → state survives restart              | Phases 2–5 success criteria ✓                       |
| **M3: Usable Library**    | 6–8     | Pick folder/files → metadata → DB → browse artists/albums/songs/folders → search works              | Phases 6–8 success criteria ✓                       |
| **M4: v1.0 Ship**         | 9–12    | Full UX complete; all 22 v1 requirements verified; tests ≥80%; integration test passes              | Phases 9–12 success criteria ✓; attribution docs ✓  |

## Key Decisions (from PROJECT.md)

| Decision                                 | Rationale                                                                                                                                  | Outcome                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| RN 0.74.5 pinned + New Arch off          | RNTP v4 frozen; v5 commercial (€999/yr); New Architecture requires RN 0.76+                                                                | Stable audio stack; v4 gaps (EQ, crossfade) need native bridge either way                          |
| `react-native-track-player` v4.1.2 exact | Per `build_plan.md` §2: v4 is Apache-2.0 perpetual; v5 free only for personal/academic use; this project may ship commercially             | Avoids €999/yr fee; v4 gaps addressed via native bridge either way                                 |
| No ads, no telemetry in v1               | Matches MIT open-source mission; AGENTS.md invariants ("no telemetry by default", "privacy-first"); `build_plan.md` freemium gate deferred | Clean story for contributors and users; monetization post-v1                                       |
| `features/` never imports `ui/`          | Enables swappable UI variants; contributors add new UI without touching feature logic                                                      | Architecture cost ~zero now; prevents UI-lockin; PRs merge without maintainer logic review         |
| Governance docs only in v1 (no CI)       | `AGENTS.md` says "No CI, no pre-commit hooks"; `build_plan.md` Phase 0 is future goal                                                      | Lower initial overhead; CI can be added post-v1 without breaking invariants                        |
| Design direction: Dark-first Material    | `build_plan.md` §7 token model (colors/spacing/radii/typography); light + AMOLED variants; choose early to avoid rework                    | UI-SPEC at `/gsd-ui-phase 1` has concrete target; design brief exists; all UI work has constraints |
| Fine granularity: 12 phases              | Config `granularity: "fine"` (8–12); splits playback, persistence, import, browsing, search, player UX, theming and release gate            | Smaller verifiable phases; every v1 REQ-ID mapped exactly once                                     |

---

_Roadmap created: 2026-12-15_
_Restructured to 12 fine phases: 2026-12-20_
_All 22 v1 requirements mapped across 12 phases; 100% coverage ✓_
_Next step: reconcile Phase 1 verification gaps, then `/gsd-discuss-phase 2` or `/gsd-plan-phase 2`_
