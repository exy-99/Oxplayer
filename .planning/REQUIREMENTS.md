# Requirements: Oxplayer

**Defined:** 2026-12-15  
**Core Value:** Users can build and enjoy a curated local music library with intelligent features — metadata, search, queue, and theming — without requiring internet connectivity or user accounts.

## v1 Requirements

### Foundation

- [x] **FOUND-01**: Repo scaffold with MIT license, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue/PR templates
- [x] **FOUND-02**: Theme engine — tokens, Context, primitives (ThemedText, ThemedButton, ThemedCard, ThemedIcon), 3 built-in themes (light/dark/AMOLED)
- [x] **FOUND-03**: Project structure — `features/` + `ui/variants/` + `core/platform/` + `core/database/`
- [x] **FOUND-04**: WatermelonDB schema + MMKV setup (50+ column schema, lazy queries, batch inserts, migrations)
- [ ] **FOUND-05**: Audio core — RNTP v4 Setup, single track playback, background audio, queue persistence, audio focus
- [ ] **FOUND-06**: Document picker + manual import — User picks folder/files via document picker; no auto-scan on iOS
- [ ] **FOUND-07**: Now Playing Screen — Full-screen album art, scrubber, queue drawer, gestures (Reanimated 3)
- [ ] **FOUND-08**: Mini Player — Persistent bottom bar, swipe up to expand

### Playback & Queue

- [ ] **PLAY-01**: MP3/AAC playback via `react-native-track-player` v4.1.2 exact; play/pause, seek, duration, error handling
- [ ] **PLAY-02**: Background audio — survives home button, lock screen controls, headset buttons, Doze mode
- [ ] **PLAY-03**: Queue persistence — MMKV saves queue, position, volume, shuffle, repeat; survive app kill
- [ ] **PLAY-04**: Audio focus — Ducking, call interruption, resume; Android audio focus events
- [ ] **PLAY-05**: Headset/Bluetooth custom actions — Double/triple-tap mapping (play/pause, next, previous); `background.ts` event handlers
- [ ] **PLAY-06**: Playback speed/pitch options — 0.5x–2.0x speed with optional pitch correction; RNTP v4 rate API

### Library & Search

- [ ] **LIB-01**: Library browsing — Artist → Album → Song view + Folder view (raw file structure); FlatList with `getItemLayout`
- [ ] **LIB-02**: Fuzzy search — Debounced Fuse.js across title/artist/album; highlights matches; virtual column `search_text` in WatermelonDB
- [ ] **LIB-03**: Folder view — Raw filesystem browser (power users); Android only; iOS DocumentPicker fallback

### Theming & UI

- [ ] **THEME-01**: Dark mode / Light mode — ThemeContext with `useColorScheme()` + MMKV persistence; toggle in Settings
- [ ] **THEME-02**: AMOLED theme — Pure black `#000000` token variant; true black surfaces; `src/core/theme/tokens/amoled.ts`
- [ ] **THEME-03**: Dynamic accent from album art — `react-native-image-colors` extracts accent from current album art; applied via ThemeContext re-render

### Persistence & State

- [ ] **STATE-01**: Persistent playback state — MMKV saves last song + position + volume + shuffle + repeat after app restart; AppState listener
- [ ] **STATE-02**: Lock screen / notification controls — Standard media notification via `react-native-track-player`; lockscreen widgets; headset buttons work when app is background/foreground/killed

### v2 Requirements (Deferred)

- [ ] **AUTO-TAG-01**: Auto-tagging + artwork fetch (MusicBrainz API + custom matcher; pluggable fetchers); Phase 4
- [ ] **LOSSLESS-01**: Lossless format support (FLAC, ALAC, WAV, DSD, OGG, Opus); decoder support; format column in WatermelonDB; Phase 2
- [ ] **EQ-01**: 10-band parametric EQ + custom presets; native Android `audiofx.Equalizer` bridge; feasibility spike Phase 4; post-v1
- [ ] **GAPLESS-01**: Gapless playback; RNTP v4 queue behavior + Auxio concepts; verify by codec/device; Phase 4; post-v1
- [ ] **CROSSFADE-01**: Crossfade (0–12s, genre-aware); native audio-engine extension; feasibility spike Phase 4; post-v1
- [ ] **SMART-01**: Smart Playlists (4 built-in + custom rule DSL); Rule DSL + WatermelonDB SQL queries; `smartPlaylists.ts` + `magicMix.ts`; Phase 3
- [ ] **LYRICS-01**: Synced lyrics (LRC parse + auto-fetch LrcLib/Genius; highlight current line); `react-native-lyric` + LrcLib API; Phase 3+
- [ ] **NOTIF-01**: Last.fm scrobbling (offline queue + batch submit on WiFi); Phase 5
- [ ] **FOLDER-01**: Folder watch / auto-sync (Android FileObserver + MediaStore sync; iOS impossible; UX redesign); post-v1
- [ ] **WIDGET-01**: Wear OS / iOS widgets / CarPlay (separate native modules; post-v1.0); post-v1
- [ ] **SOCIAL-01**: OAuth social login (email/password only for v1; post-v1 community features); post-v1
- [ ] **ADS-01**: Banner ads / freemium gate (MIT mission; AGENTS.md invariants: "no telemetry by default", "privacy-first"); deferred; no — matches AGENTS.md invariants

### Out of Scope

| Feature                                   | Reason                                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Banner ads**                            | Conflicts with MIT open-source mission; AGENTS.md invariants ("no telemetry by default", "privacy-first"); defer to post-v1; explicitly not in v1 |
| **Real-time music streaming**             | Fundamentally incompatible with "offline-first" core value; requires backend infra; network dependency; contradicts core mission                  |
| **OAuth social login (v1)**               | Adds account dependency; contradicts "no accounts required" core value; auth surface area; defer to post-v1 if community features needed          |
| **Video playback**                        | Outside audio-focused domain; bloats scope; not core to music-playback value                                                                      |
| **In-app purchases (consumable credits)** | IAP complexity; receipt validation; Play Store/App Store review; defer to post-v1 freemium gate; v1 is fully free                                 |
| **Shuffle-only mode (no repeat)**         | Arbitrary limitation; users expect both shuffle and repeat; no artificial restrictions in v1                                                      |
| **10-band parametric EQ in v1**           | Native Android audiofx bridge feasibility spike; post-v1; not in v1 scope                                                                         |
| **Auto-tagging beyond MusicBrainz**       | MusicBrainz API + custom matcher sufficient for v1; more exhaustive auto-tagging post-v1                                                          |
| **Wear OS, iOS widgets, CarPlay**         | Separate native modules; post-v1.0; not in v1 scope                                                                                               |
| **Folder watch / auto-sync on iOS**       | iOS sandbox makes auto-scan impossible; manual import only; UX redesign needed; post-v1                                                           |

### Traceability

| Requirement | Phase   | Status  |
| ----------- | ------- | ------- |
| FOUND-01    | Phase 0 | Complete |
| FOUND-02    | Phase 0 | Complete |
| FOUND-03    | Phase 0 | Complete |
| FOUND-04    | Phase 0 | Complete |
| FOUND-05    | Phase 1 | Pending |
| FOUND-05    | Phase 1 | Pending |
| FOUND-06    | Phase 1 | Pending |
| FOUND-07    | Phase 2 | Pending |
| FOUND-08    | Phase 2 | Pending |
| PLAY-01     | Phase 1 | Pending |
| PLAY-02     | Phase 1 | Pending |
| PLAY-03     | Phase 1 | Pending |
| PLAY-04     | Phase 1 | Pending |
| PLAY-05     | Phase 1 | Pending |
| PLAY-06     | Phase 2 | Pending |
| LIB-01      | Phase 2 | Pending |
| LIB-02      | Phase 2 | Pending |
| LIB-03      | Phase 2 | Pending |
| THEME-01    | Phase 1 | Pending |
| THEME-02    | Phase 1 | Pending |
| THEME-03    | Phase 1 | Pending |
| STATE-01    | Phase 1 | Pending |
| STATE-02    | Phase 1 | Pending |

**Coverage:** v1 requirements: 24 total; Mapped to phases: 24; Unmapped: 0 ✓

---

**Requirements defined:** 2026-12-15  
**Last updated:** 2026-12-15 after initialization
