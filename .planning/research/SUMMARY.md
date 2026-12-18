# Research Summary

**Domain:** Offline-first React Native music player  
**Researched:** 2026-12-15  
**Confidence:** HIGH

## Key Findings

### Stack Summary

**Core Runtime:**

- React Native **0.74.5** (pinned, CLI/Bare workflow)
- React **18.2.0**
- Node.js **>=18** (>=20 recommended); Node 20 LTS for best compatibility with RN 0.74.5 tooling
- New Architecture **OFF** (`newArchEnabled=false`); Hermes **ON** (`hermesEnabled=true`); pinned RN prevents auto-upgrade to RN 0.76+ which requires New Architecture; RNTP v4 is frozen and API-incompatible with RN 0.76+

**Package Manager:** npm 10.x (via package-lock.json); lockfile present

**Critical Dependencies (pinned versions):**

- `react-native-track-player` **4.1.2 exact** (Apache-2.0 perpetual free for commercial use; v5 changed package to `@rntp/player` with €999/yr commercial licensing → rejected; v4 gaps (EQ, crossfade) need native bridge either way)
- `zustand` (latest) — state management; lightweight; no boilerplate; synchronous reads; MMKV persistence built-in
- `watermelondb` (latest) — library database; 50k+ rows with lazy loading, observable queries, batch inserts 100 songs/sec; migrations via `watermelondb-cli migrate`
- `jsmediatags` (latest) — pure JS ID3/FLAC/MP4 metadata reader; no native modules; read-only; pluggable fetchers
- `fuse.js` (latest) — fuzzy search across title/artist/album; complement WatermelonDB indexes
- `react-native-reanimated` 3.x — gestures, scrubber, transitions; 60fps on UI thread; Jellify reference only (no MINAN source copied)
- `react-native-gesture-handler` (latest) — pan, tap, long-press; button presses use Pressable
- `react-native-vector-icons` (latest) — MIT-licensed; UI icons; never copy Auxio or m-inan assets
- `react-native-image-colors` (latest) — dynamic accent from album art; AMOLED pure black `#000000` token variant
- `react-native-fs` (latest) — Android: recursive scan + MediaStore hybrid; iOS: Document picker fallback; scoped storage
- `react-native-document-picker` (latest) — user selects folders/files; iOS: manual import only; Android: SAF + READ_MEDIA_AUDIO
- `MusicBrainz API` (web service) — auto-tagging, artwork fetch, disc ID lookup; public API; attribution required; cache aggressively; pluggable fetchers
- `Last.fm API` (web service) — scrobbling played tracks when online; offline queue + batch submit on WiFi; Phase 5 feature

**Supporting Libraries (development/tooling):**

- `@react-native/community/cli` — RN CLI commands, bare workflow tooling
- `@react-native/babel-preset` 0.74.87 — Metro babel transpilation for RN 0.74.5
- `@react-native/typescript-config` 0.74.87 — TypeScript strict config
- `@react-native/eslint-config` 0.74.87 — ESLint config
- `eslint` 8.19.0 — linting; `root: true; extends: ['@react-native']`
- `prettier` 2.8.8 — formatting; `singleQuote, bracketSpacing: false, arrowParens: 'avoid', bracketSameLine: true, trailingComma: 'all'`; `/** @format */` every source file
- `typescript` 5.0.4 — type checking; `npx tsc --noEmit`; verification order: lint → tsc → test
- `jest` 29.6.3 — test runner; preset react-native; `import 'react-native'` must load first; `renderer from 'react-test-renderer'`; test import order-sensitive
- `cocoapods` >=1.13, <1.15, activesupport <7.1.0 — iOS only; load-bearing for RN 0.74.5; don't bump casually
- `fastlane` — future: auto-release on tag; not in v1 (AGENTS.md: "No CI, no pre-commit hooks")

**Development Tools:**

- Hermes JS engine (enabled); default in RN 0.73+; `hermesEnabled=true`; evaluate JSC swap post-v1
- Flipper + React DevTools — profile memory, CPU, network before shipping
- Android Studio AVD / emulator — test on API 29, 30, 33, 34; minSdk is 23 but READ_MEDIA_AUDIO differs across API levels
- Fastlane — future; not in v1

**What NOT to Use:**

- `react-native-track-player` v5 (`@rntp/player`) — commercial licensing: free only for personal/academic use; €999/yr for revenue-generating apps; this project may ship commercially (one-time unlock); API-incompatible with v4
- **Expo Go** — blocks RNTP v4 native require; Expo managed workflow cannot support bare workflow native modules (foreground service, headset, MediaSession); must use React Native CLI bare
- **Auxio source code (GPL-3.0)** — copyleft: forces project GPL-3.0, limits commercial adoption; never copy, translate, port, or derive from source code, layouts, tests, strings, assets, or constants; concepts only
- **m-inan/react-native-music-app source code (no license)** — no license file: legal reuse unclear; AGENTS.md: "Do not copy, adapt, translate, or use its source or assets"; implement from RNTP/MMKV documentation instead; concepts only
- **Expo AV** — no background service; unsuitable for background audio; must use `react-native-track-player` v4
- **GPL-3.0-or-later dependencies** — copyleft contamination; `build_plan.md` §5 explicitly limits; audit all external code; use compatible permissive dependencies; never copy Auxio or m-inan source under the MIT plan
- **Hardcoded strings (user-facing text)** — Definition of DoD: "No hardcoded strings — all user-facing text in i18n-ready format (future)"; all strings should be ready for i18n; even v1 is English-only, set up pattern early
- **Floating RNTP version** — not pinning to 4.1.2; upgrading to v5 without license check; using `@rntp/player` commercially

### Feature Summary

**Table Stakes (v1 — Must Have):**

- Manual file/folder import via document picker
- MP3/AAC playback via RNTP v4
- Basic metadata display via jsmediatags
- Library browsing (Artist → Album → Song + Folder view)
- Now Playing Screen (art, scrubber, queue drawer, gestures)
- Queue management (play next, add to end, clear, save playlist, drag reorder)
- Debounced search across title/artist/album (Fuse.js + DB index)
- Dark/Light/AMOLED themes (ThemeContext + tokens)
- Persistent playback state (MMKV: last song, position, volume, shuffle, repeat)
- Lock screen / notification controls (RNTP built-in)
- Headset/Bluetooth custom actions (double/triple-tap mapping)

**Differentiators (v1 — Competitive Advantage, aligned with Core Value):**

- Theme engine: tokens + Context + primitives + 3 built-in themes (light/dark/AMOLED); dynamic accent from album art via `react-native-image-colors`; AMOLED pure black `#000000` token variant
- Smart playlists DSL (rule DSL + WatermelonDB SQL queries); extensible; Phase 3+
- ReplayGain / Loudness Normalization (tag parsing + RNTP volume; Auxio concepts); Phase 3+
- Playback speed/pitch options (RNTP v4 rate API; 0.5x–2.0x with optional pitch correction); Phase 3+
- 10-band parametric EQ (native Android audiofx bridge; feasibility spike Phase 4); post-v1
- Auto-tagging + artwork fetch (MusicBrainz pluggable fetchers; Phase 4); post-v1
- Gapless playback (RNTP v4 queue behavior + Auxio concepts; verify by codec/device; Phase 4); post-v1
- Crossfade (0–12s, genre-aware; native extension; feasibility spike Phase 4); post-v1
- Last.fm scrobbling (offline queue + batch submit on WiFi; Phase 5); post-v1
- Folder watch / auto-sync (Android FileObserver; iOS impossible; post-v1 UX redesign); post-v1
- Wear OS / iOS widgets / CarPlay (separate native modules; post-v1.0); post-v1
- OAuth social login (email/password only for v1; post-v1 community features); post-v1

**Anti-Features (v1 — explicitly not included):**

- Banner ads (conflicts with MIT open-source mission; AGENTS.md invariants: "no telemetry by default", "privacy-first")
- Real-time music streaming (contradicts "offline-first" core value; fundamentally incompatible)
- OAuth social login in v1 (email/password only; post-v1 community features)
- Video playback (outside audio domain; bloats scope)
- In-app purchases (consumable credits) in v1 (one-time unlock post-v1 only)
- Shuffle-only mode (arbitrary limitation; users expect both shuffle and repeat)

### Architecture Summary

**Pattern:** Feature-first layered architecture with strict feature/UI separation.

**Core Principle:** Business logic (`src/features/`) MUST NEVER import from UI (`src/ui/`). UI variants (`ui/variants/`) are swappable and must not require changes to `features/`.

**Layers (from core outward):**

1. `src/core/` — Platform-agnostic foundation (theme, platform abstraction, WatermelonDB schema, MMKV storage, shared hooks); zero UI imports
2. `src/features/` — Business logic (hooks, services, types); import only from `src/core/`; strict no-import-across boundary; each module independently testable and swappable
3. `src/ui/variants/default/` — Presentation layer (components, screens, navigation); imports features and core; optionally other UI variants; MVP default variant only; future: minimal, classical, dj

**Data Flow:** Import → Scan → Play → Background → Resume (detailed in ARCHITECTURE.md research)

**Key Abstractions:**

- `usePlayer` hook — RNTP player control + event handlers
- `useQueue` hook — Queue state + MMKV persistence
- `ThemeContext` — Tokens + MMKV-persisted preference + 3 built-in themes + AMOLED variant
- `useArtists` / `useAlbums` / `useSongs` hooks — Data fetching + state for library lists
- `ErrorBoundary` — React render error catch + minimal fallback

**Integration Points:**

- External: MusicBrainz API (pluggable fetchers), Last.fm API (offline queue + batch submit), Firebase Crashlytics (post-v1), Play Console IAP (post-v1)
- Internal: WatermelonDB ↔ MMKV separation of concerns; core ↔ features boundary; features ↔ UI boundary

### Pitfalls Summary (Critical)

1. **RNTP v4 EOL risk** — v4.1.2 frozen; v5 commercial (€999/yr); gaps need native bridge either way; pin + document + vendor source
2. **Scoped storage permission model** — API 29/30/33/34 differences; runtime request all three outcomes; DocumentPicker fallback; test on all levels
3. **WatermelonDB migration discipline** — write migrations from start; test upgrade path; never skip; Definition of DoD
4. **Conflicting monetization docs** — converge on "no ads, no paywall in v1"; update features.md; record in PROJECT.md; AGENTS.md invariants preserved
5. **design.md empty** — choose visual direction early; UI-SPEC at /gsd-ui-phase 1; record in PROJECT.md
6. **No CI configured** — document deliberate choice matching AGENTS.md invariants; post-v1 if CI desired; amend AGENTS.md then
7. **iOS sandbox blocks auto-scan** — document UX gap; Document Picker from day one; Android-gate scanner; iOS manual import only
8. **Permission prompt flow incomplete** — handle all three outcomes; request POST_NOTIFICATIONS + FOREGROUND_SERVICE; test API 29-34
9. **Looks Done But Isn't** — 9-item checklist before phase transition; headset actions, queue survives kill, background audio, TalkBack, memory, 10k songs, unit tests, integration test, attribution

### Research → Requirements Pipeline

**How research feeds requirements:**

- **Stack research** → determines available APIs, dependency versions, platform constraints → v1 requirements scoped to what's available (RNTP v4, WatermelonDB, MMKV, jsmediatags, Fuse.js)
- **Features research** → categorizes into table stakes vs. differentiators vs. anti-features → v1 requirements are a subset of table stakes + core differentiators (theme engine); differentiators deferred to post-v1; anti-features documented to prevent scope creep
- **Architecture research** → defines layer boundaries, data flow, key abstractions → v1 requirements mapped to phases (Phase 1: foundation + audio core; Phase 2: library pipeline; Phase 3: now playing UX); success criteria per phase derived from architecture abstractions
- **Pitfalls research** → warning signs + prevention strategies + phase mapping → each pitfall mapped to a prevention phase; v1 requirements include the prevention tasks; roadmap success criteria include pitfall verification

**v1 Requirements (from REQUIREMENTS.md, aligned to research):**
All v1 requirements are hypotheses until shipped and validated; move to Validated when shipped, Out of Scope if invalidated; REQ-ID format: [CATEGORY]-[NUMBER] (AUTH-01, CONTENT-02, etc.)

## Research Complete ✓

**Files:** `.planning/research/`

- `STACK.md` — Technologies and dependencies
- `FEATURES.md` — Table stakes, differentiators, anti-features
- `ARCHITECTURE.md` — System design and patterns
- `PITFALLS.md` — Technical debt, gotchas, phase mapping
- `SUMMARY.md` — This file

**Key Takeaways:**

- Stack is pinned and stable; RNTP v4.1.2 exact is the single most important dependency decision; v5 commercial licensing makes it unsuitable for a potentially revenue-generating MIT project
- v1 = foundation + MVP: theme engine, structure, audio core, library pipeline, now-playing UX; ~features.md #1–11 plus foundation; no monetization in v1 (matches AGENTS.md invariants)
- Architecture has strict feature/UI separation; business logic never imports UI; UI variants swappable without feature changes; ~build_plan.md §7
- 9 critical pitfalls documented with prevention strategies and phase mapping; these inform roadmap ordering and success criteria
- Core value: "Users can build and enjoy a curated local music library with intelligent features — metadata, search, queue, and theming — without requiring internet connectivity or user accounts."
- No CI in v1 (matches AGENTS.md); manual verification order: lint → tsc → test; post-v1 if CI desired, amend AGENTS.md
- Visual direction needed early; design brief + UI-SPEC at /gsd-ui-phase 1; currently design.md is empty → decide direction at phase transition
- iOS is manual import only; no auto-scan; document UX gap from day one; Android-first priority
- All three doc sets (features.md, build_plan.md, AGENTS.md) must converge on v1 monetization stance; currently converged on "no ads, no paywall in v1"
