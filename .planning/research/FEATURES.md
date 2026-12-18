# Feature Research

**Domain:** Offline-first React Native music player  
**Researched:** 2026-12-15  
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature                                 | Why Expected                                 | Complexity | Notes                                                                                                                                                            |
| --------------------------------------- | -------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Manual file/folder import**           | Users own files; must select and import them | LOW        | `react-native-document-picker` + Android SAF/READ_MEDIA_AUDIO; iOS Document picker only; no auto-scan on iOS                                                     |
| **MP3/AAC/FLAC playback**               | Core app function; must play audio           | LOW        | `react-native-track-player` v4.1.2; play/pause, seek, duration, error handling; background audio via foreground service                                          |
| **Basic metadata display**              | Users need to know what they're listening to | LOW        | `jsmediatags` reads ID3 (title, artist, album, artwork); basic: title/artist/album; artwork as base64                                                            |
| **Library browsing**                    | Navigate collection; find specific content   | MEDIUM     | Artist → Album → Song view + Folder view (raw file structure); FlatList with virtualization; `getItemLayout` for 10k items                                       |
| **Now Playing Screen**                  | Current context; controls at a glance        | MEDIUM     | Full-screen album art, scrubber, queue drawer, gestures ( Reanimated 3); mini-player toggle; progress line                                                       |
| **Queue management**                    | Add next tracks; control playback order      | MEDIUM     | Play next, add to end, clear queue, save as playlist, drag reorder; Zustand + MMKV persistence; survive app kill                                                 |
| **Search**                              | Find specific tracks in large libraries      | MEDIUM     | Debounced Fuse.js across title/artist/album; highlights matches; virtual column `search_text` in WatermelonDB; `getSearchText` computed field                    |
| **Dark Mode / Light Mode**              | Visual comfort; platform expectation         | LOW        | ThemeContext with light/dark/AMOLED variants; `useColorScheme()` + MMKV persistence; `react-native-image-colors` accent from art                                 |
| **Sleep Timer**                         | Fall asleep to music; timer-based pause      | LOW        | Fixed-duration timer that pauses playback; optional fade-out (post-v1); configurable duration                                                                    |
| **Persistent playback state**           | Resume where left off                        | LOW        | MMKV saves last song + position + volume + shuffle + repeat after app restart; AppState listener; foreground service keeps state                                 |
| **Lock screen / notification controls** | Control without opening app                  | LOW        | Standard media notification via `react-native-track-player`; lockscreen widgets; headset buttons (play/pause, next, previous); custom double/triple-tap mappings |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable; align with Core Value: "Users can build and enjoy a curated local music library with intelligent features — metadata, search, queue, and theming — without requiring internet connectivity or user accounts."

| Feature                                                       | Value Proposition                                                | Complexity   | Notes                                                                                                                                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **10-band parametric EQ + custom presets**                    | Power users; audiophile differentiation; "worth paying for" tier | HIGH         | Native Android `audiofx.Equalizer` bridge; preset persistence in MMKV; gap from RNTP v4 (no `setEqualizer()` API); feasibility spike Phase 4; vendor native module if needed             |
| **Auto-tagging + artwork fetch (MusicBrainz)**                | Reduce manual tagging burden; populate missing metadata          | MEDIUM       | MusicBrainz API + custom matcher (pluggable); cache artwork; batch apply fixes; MusicBrainz Cover Art Archive/Last.fm; pluggable fetchers interface allows swapping Discogs/Genius later |
| **Gapless playback**                                          | Seamless transitions for live albums; premium feel               | MEDIUM       | RNTP v4 queue behavior + Auxio concepts; verify by codec/device; no native crossfade API in v4; may require native engine extension; prototype spike Phase 4                             |
| **Crossfade (0–12s, genre-aware)**                            | Seamless transitions between tracks                              | MEDIUM/HIGH  | RNTP v4 has no crossfade API; may require native audio-engine extension; feasibility spike; native bridge if needed                                                                      |
| **ReplayGain / Loudness Normalization**                       | Consistent volume across tracks; audiophile feature              | MEDIUM       | Tag parsing + RNTP volume; Auxio concepts; metadata parsing + apply via RNTP volume; test on diverse library                                                                             |
| **Smart Playlists** (4 built-in + custom rule DSL)            | Power-user retention; keep users from switching                  | MEDIUM       | "Never Played", "Most Played", "Forgotten Favorites" (90d), "Recent" + custom DSL (JSON rules); Pure SQL + rule DSL (extensible); `smartPlaylists.ts` + `magicMix.ts` rule engine        |
| **Dynamic theming (accent colors from album art)**            | Premium feel; visual differentiation; contributor-friendly       | LOW          | `react-native-image-colors` extracts accent from art; AMOLED pure black `#000000` token variant; 3 built-in themes (light/dark/AMOLED) + dynamic variant                                 |
| **AMOLED theme (pure black #000000)**                         | Battery saving on OLED; premium differentiator                   | LOW          | Token variant: `#000000` pure black; true black surfaces; `src/core/theme/tokens/amoled.ts`; premium feature gateable                                                                    |
| **Lossless format support (FLAC, ALAC, WAV, DSD, OGG, Opus)** | Audiophile library; differentiate from MP3-only players          | HIGH         | decoder support; `jsmediatags` reads FLAC metadata; native playback via RNTP; format column in WatermelonDB schema; _not v1 scope — post-v1_                                             |
| **Last.fm scrobbling (offline queue + batch submit)**         | Connect to listening ecosystem; retain users in broader network  | MEDIUM       | Offline queue + batch submit when online; WiFi trigger; `react-native-lyric` + LrcLib API integration; Phase 5 feature; no analytics, just scrobbling                                    |
| **Folder watch / auto-sync (monitor download folder)**        | Hands-free library growth; power-user workflow                   | MEDIUM/ HIGH | Android: `FileObserver` + MediaStore sync; iOS: impossible — manual import only; UX redesign for iOS; _post-v1_                                                                          |
| **Wear OS support (Apple Watch / Wear OS playback)**          | Extension to existing platform; retention driver                 | HIGH         | Separate module (post-v1.0); Apple Watch offline playback; Wear OS controls; native module per platform; _not v1 scope_                                                                  |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature                                   | Why Requested                                 | Why Problematic                                                                                                                                                                   | Alternative                                                                               |
| ----------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Banner ads (free tier)**                | Revenue; common monetization pattern          | Conflicts with MIT open-source mission; AGENTS.md invariants ("no telemetry by default", "privacy-first"); user trust erosion; defer to post-v1 freemium gate                     | No ads in v1; one-time IAP unlock deferred to post-v1; keep MIT story clean               |
| **Real-time music streaming**             | Seemless infinite library; modern expectation | Requires backend infra; network dependency; contradicts "offline-first" core value; 24/7 streaming = battery drain, data costs; _fundamentally incompatible with project mission_ | Offline-only by design; library of owned files; streaming post-v1 if ever                 |
| **OAuth social login (Google, GitHub)**   | Convenience; lower friction onboarding        | Adds account dependency; contradicts "no accounts required" core value; auth surface area; token storage; _not core to music-playback value_                                      | Email/password only for v1; social login deferred to post-v1 if community features needed |
| **Video playback**                        | Modern app expectation; content variety       | Huge bandwidth; storage; not audio-focused; bloats scope; _out of domain for music player_                                                                                        | Audio-only by design; video content is outside project mission                            |
| **In-app purchases (consumable credits)** | Micro-transaction revenue                     | IAP complexity; receipt validation; Play Store/App Store review; _deferred to post-v1 freemium gate_; not v1                                                                      | One-time unlock (post-v1); v1 is fully free                                               |
| **Shuffle-only mode (no repeat)**         | Perceived simplicity                          | Arbitrary limitation; users expect both shuffle and repeat; arbitrary restrictions reduce usability                                                                               | Include both shuffle and repeat from v1; no artificial restrictions                       |

### Feature Dependencies

```
[Manual import] ──requires──> [jsmediatags] ──reads──> ID3 tags
[jsmediatags] ──populates──> [WatermelonDB schema] ──bulk insert──> [library browsing]
[Library browsing] ──displays──> [Now Playing Screen]
[Now Playing Screen] ──controls──> [react-native-track-player] ──handles──> [background service] ──notifications──> [lock screen] ──headset buttons──>
[react-native-track-player] ──queue──> [Zustand store] ──MMKV persistence──> [persistent playback state]
[Search (Fuse.js)] ──matches──> [WatermelonDB search_text column] ──filters──> [FlatList results]
[ThemeContext] ──tokens──> [react-native-image-colors] ──accent from art──> [AMOLED theme variant]
[Smart Playlists] ──DSL rules──> [WatermelonDB SQL queries] ──displays──> [Queue drawer]
[MusicBrainz API] ──artwork/metadata──> [autoTagger] ──applies──> [WatermelonDB schema] ──updates──> [library browsing]
```

### Dependency Notes

- **[Manual import] requires [jsmediatags]**: ID3/FLAC/MP4 metadata reading at import time; no native modules; read-only
- **[Now Playing Screen] requires [react-native-track-player]**: Background audio, queue, notifications, headset, remote controls; v4.1.2 exact pinned
- **[Library browsing] requires [WatermelonDB] + [Fuse.js]**: 50k+ rows with lazy loading + fuzzy search; indexes on artist_id, album_id, genre, year, date_added, file_path
- **[Theme system] requires [react-native-image-colors]**: Dynamic accent from artwork; AMOLED token variant; `src/core/theme/tokens/`
- **[Smart Playlists] requires [WatermelonDB SQL]**: Rule DSL (JSON) + WatermelonDB queries; `smartPlaylists.ts` + `magicMix.ts`; pure SQL extensible
- **[Auto-tagging] requires [MusicBrainz API]**: Pluggable fetchers; MusicBrainz Cover Art Archive + Last.fm; cache aggressively; exponential backoff; local fallback
- **[Last.fm scrobbling] requires [Last.fm API]**: Offline queue + batch submit on WiFi; `react-native-lyric` + LrcLib API; Phase 5

### MVP Definition

#### Launch With (v1) — Minimum viable product to validate the concept

- [ ] Manual file/folder import via document picker
- [ ] MP3/AAC playback via RNTP v4
- [ ] Basic metadata display via jsmediatags
- [ ] Library browsing (Artist → Album → Song + Folder view)
- [ ] Now Playing Screen (art, scrubber, queue drawer, gestures)
- [ ] Queue management (play next, add to end, clear, save playlist, drag reorder)
- [ ] Debounced search across title/artist/album (Fuse.js + DB index)
- [ ] Dark/Light/AMOLED themes (ThemeContext + tokens)
- [ ] Sleep timer (fixed duration, optional fade-out post-v1)
- [ ] Persistent playback state (MMKV: last song, position, volume, shuffle, repeat)
- [ ] Lock screen / notification controls (RNTP built-in)
- [ ] Headset/Bluetooth custom actions (double/triple-tap mapping)

#### Add After Validation (v1.x)

- [ ] Playback speed/pitch options (RNTP v4 rate API; 0.5x–2.0x with optional pitch correction)
- [ ] Headset custom actions expansion (more tap mappings; per-device profiling)
- [ ] ReplayGain / Loudness Normalization (tag parsing + RNTP volume; Auxio concepts)
- [ ] 10-band parametric EQ (native Android audiofx bridge; Phase 4 feasibility)

#### Future Consideration (v2+)

- [ ] Lossless format support (FLAC, ALAC, WAV, DSD, OGG, Opus; decoder + native bridge)
- [ ] 10-band parametric EQ (full; native bridge; post-v1)
- [ ] Gapless playback (prototype verified; Phase 4)
- [ ] Crossfade (native extension; Phase 4 feasibility spike)
- [ ] Auto-tagging & artwork fetch (MusicBrainz pluggable fetchers; Phase 4)
- [ ] Synced lyrics (LrcLib + Genius; Phase 3+)
- [ ] Smart playlists (custom rule DSL; Phase 3)
- [ ] Dynamic theming / AMOLED (art colors extracted; already in v1 baseline)
- [ ] Folder watch / auto-sync (Android FileObserver; iOS impossible; post-v1 UX redesign)
- [ ] Wear OS / iOS widgets (separate native modules; post-v1.0)
- [ ] CarPlay / Android Auto (complex native bridging; post-v1.0)
- [ ] Last.fm scrobbling (offline queue + batch submit; Phase 5)
- [ ] OAuth social login (email/password only for v1; post-v1 community features)
- [ ] Banner ads / freemium gate (MIT mission; AGENTS.md invariants; post-v1)

### Feature Prioritization Matrix

| Feature                          | User Value | Implementation Cost | Priority                                                     |
| -------------------------------- | ---------- | ------------------- | ------------------------------------------------------------ |
| Manual file/folder import        | HIGH       | LOW                 | P1                                                           |
| MP3/AAC playback                 | HIGH       | LOW                 | P1                                                           |
| Basic metadata display           | HIGH       | LOW                 | P1                                                           |
| Library browsing                 | HIGH       | MEDIUM              | P1                                                           |
| Now Playing Screen               | HIGH       | MEDIUM              | P1                                                           |
| Queue management                 | HIGH       | MEDIUM              | P1                                                           |
| Search                           | HIGH       | MEDIUM              | P1                                                           |
| Theme engine (light/dark/AMOLED) | MEDIUM     | LOW                 | P2                                                           |
| Persistent playback state        | MEDIUM     | LOW                 | P2                                                           |
| Sleep timer                      | LOW        | LOW                 | P3                                                           |
| Headset/Bluetooth custom actions | MEDIUM     | LOW                 | P2                                                           |
| Playback speed/pitch             | LOW        | LOW                 | P3                                                           |
| 10-band parametric EQ            | MEDIUM     | HIGH                | P3 (post-v1)                                                 |
| Auto-tagging + artwork           | MEDIUM     | MEDIUM              | P3 (post-v1)                                                 |
| Gapless playback                 | LOW        | MEDIUM              | P3 (post-v1)                                                 |
| Smart playlists                  | LOW        | MEDIUM              | P3 (post-v1)                                                 |
| ReplayGain                       | LOW        | MEDIUM              | P3 (post-v1)                                                 |
| Crossfade                        | LOW        | MEDIUM/HIGH         | P3 (post-v1)                                                 |
| AMOLED pure black theme          | MEDIUM     | LOW                 | P2 (included in v1 token set)                                |
| Last.fm scrobbling               | LOW        | MEDIUM              | P3 (post-v1)                                                 |
| Folder watch / auto-sync         | LOW        | HIGH                | P3 (post-v1; iOS impossible)                                 |
| Wear OS / widgets / CarPlay      | LOW        | HIGH                | P3 (post-v1.0)                                               |
| OAuth login                      | LOW        | LOW                 | P3 (post-v1)                                                 |
| Banner ads                       | LOW        | LOW                 | P3 (deferred; no — matches AGENTS.md "no ads, no telemetry") |

**Priority key:**

- P1: Must have for launch (v1 core)
- P2: Should have, add when possible (v1 enhancements)
- P3: Nice to have, future consideration (post-v1)

### Competitor Feature Analysis

| Feature                    | Competitor A (Poweramp) | Competitor B (BlackPlayer) | Our Approach                                                                   |
| -------------------------- | ----------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| MP3/AAC playback           | ✅ native engine        | ✅ ExoPlayer-based         | ✅ RNTP v4 (Apache-2.0 perpetual)                                              |
| Folder view / file browser | ✅ SD card + internal   | ✅ raw file structure      | ✅ Document picker + SAF/SAF hybrid; no auto-scan iOS                          |
| 10-band EQ                 | ✅ full parametric      | ✅ 5-band limited          | ✅ Native bridge feasibility spike Phase 4; defer v1                           |
| Gapless playback           | ✅ engine-level         | ✅ queue-based             | ✅ RNTP v4 prototype; verify codec/device; post-v1                             |
| Smart playlists            | ✅ limited rules        | ✅ basic saved queries     | ✅ Rule DSL + WatermelonDB SQL; extensible; Phase 3                            |
| Dynamic theming            | ✅ Accent colors        | ✅ Static themes           | ✅ `react-native-image-colors` + tokens; art colors extracted; v1 baseline     |
| Ads / paywall              | ✅ banner ads opt-in    | ✅ one-time unlock         | ✅ No ads, no paywall v1 (MIT mission; AGENTS.md invariants); post-v1 freemium |

### Sources

- `build_plan.md` — Feature tiers (MVP #1–11, Phase 2 #12–24, Phase 3 #25–34, Phase 4 #35–40)
- `features.md` — MVP #1–11, Phase 2–4 feature tiers
- `AGENTS.md` — Invariants: no telemetry, no ads, privacy-first, MIT license, no CI
- `build_plan.md` §5 — Feature provenance matrix; reuse modes; license boundaries
- `https://musicbrainz.org/doc/Development/XML_Web_Service/Version_2` — MusicBrainz API terms
- `https://lrclib.net/api` — LrcLib API
- `https://rntp.dev/docs/api/functions/player` — RNTP v4 API (v4 git branch)
- `https://rntp.dev/pricing` — v5 pricing (why v4 selected)
- `https://developer.android.com/training/data-storage` — Android Scoped Storage
- `https://choosalicense.com/licenses/mit/` — MIT License terms

---

_Feature research for: Offline-first React Native music player_  
_Researched: 2026-12-15_
