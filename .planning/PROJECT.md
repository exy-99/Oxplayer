# Oxplayer

## What This Is

A premium-feeling offline-only music player for users who own their music files. No streaming, no accounts required, no internet needed for core playback. The app makes local files feel like a curated, intelligent library — not a file browser. MIT-licensed, open source, Android-first React Native project built for solo development and community contribution.

## Core Value

Users can build and enjoy a curated local music library with intelligent features — metadata, search, queue, and theming — without requiring internet connectivity or user accounts.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Foundation: Repo scaffold with MIT license, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue/PR templates
- [ ] Theme engine: Tokens, Context, primitives (ThemedText, ThemedButton, ThemedCard, ThemedIcon), 3 built-in themes (light/dark/AMOLED)
- [ ] Project structure: `features/` + `ui/variants/` + `core/platform/` + `core/database/`
- [ ] WatermelonDB schema + MMKV setup
- [ ] Audio core: RNTP v4 Setup, single track playback, background audio, queue persistence, audio focus
- [ ] Document picker + manual import: User picks folder/files via document picker
- [ ] Now Playing Screen: Full-screen album art, scrubber, queue drawer, gestures
- [ ] Mini Player: Persistent bottom bar, swipe up to expand
- [ ] Queue management: Play next / add to end / clear / save as playlist / drag reorder
- [ ] Search: Debounced fuzzy search across title/artist/album
- [ ] Sleep timer: Configurable duration, optional fade-out
- [ ] Persistent playback state: Remember last song + position after app restart
- [ ] Lock screen / notification controls: Standard media notification via react-native-track-player

### Out of Scope

- [Banner ads — deferred] — No ads in v1; matches MIT open-source mission and AGENTS.md invariants ("no telemetry by default", "privacy-first; attracts privacy-conscious users/contributors")
- [IAP / paywall — deferred to post-v1] — Freemium gate deferred; v1 is fully free & open source
- [Lossless format support (FLAC, ALAC, WAV, DSD, OGG, Opus — Phase 2)] — MVP supports MP3/AAC/FLAC via jsmediatags
- [10-band parametric EQ (Phase 2)] — Native audio bridge feasibility spike; not v1 scope
- [Gapless playback (Phase 2)] — RNTP v4 queue behavior + Auxio concepts; verify by codec/device; post-v1
- [Auto-tagging & artwork fetch beyond MusicBrainz (Phase 2)] — MusicBrainz API + custom matcher; pluggable fetchers; post-v1
- [Synced lyrics auto-fetch (Phase 3)] — LrcLib API integration; post-v1
- [Smart playlists (Phase 3)] — Rule DSL + WatermelonDB queries; post-v1
- [Dynamic theming / AMOLED theme beyond basic variant (Phase 3)] — `react-native-image-colors` extracts accent from art; post-v1
- [Car mode (Phase 3+)] — Large targets, voice intent, auto-launch on BT; post-v1
- [OAuth login (Phase 4+)] — Email/password sufficient for v1; social login deferred
- [Video posts, real-time chat (Phase 4+)] — High complexity, not core to community value; post-v1
- [Mobile app (Phase 4+)] — Web-first; mobile later; post-v1

## Context

This project originates from the Oxplayer open-source music player initiative, building on decisions documented in `build_plan.md` (59 KB master plan) and `features.md` (feature tiers: MVP #1–11, Phase 2 #12–24, Phase 3 #25–34, Phase 4 #35–40). The technical stack is pinned: React Native 0.74.5 CLI bare, TypeScript strict, `react-native-track-player` v4.1.2 exact (Apache-2.0, perpetual free for commercial use; v5 changed package to `@rntp/player` with €999/yr commercial licensing — rejected). State: Zustand + MMKV persistence. Database: WatermelonDB (SQLite) with 50+ column schema. Metadata: `jsmediatags` (pure JS) + MusicBrainz API (pluggable). Search: Fuse.js (fuzzy) + WatermelonDB indexes. Animations: Reanimated 3 + Gesture Handler. Theming: Custom ThemeContext + `react-native-image-colors` (dynamic art colors). File system: `react-native-fs` + `react-native-document-picker`. IAP: `react-native-iAP` + RevenueCat (optional, deferred). Crash reporting: Firebase Crashlytics (free tier). Icons: `react-native-vector-icons`. Blur/gradient: `react-native-blur` + `react-native-linear-gradient`.

## Constraints

- **Android-first**: iOS deferred; iOS sandbox makes auto-scan impossible; manual import only
- **npm only**: No yarn; `package-lock.json` committed
- **RN 0.74.5 pinned**: New Architecture off (`newArchEnabled=false`), Hermes on; pin prevents automatic upgrade to RN 0.76+ which requires New Architecture; RNTP v4 is frozen and API-incompatible with RN 0.76+
- **minSdk 23, compile/target 34, Kotlin 1.9.22**: Android compatibility range
- **CocoaPods >=1.13, <1.15, activesupport <7.1.0**: iOS load-bearing for this RN version; don't bump casually
- **MIT license**: No telemetry by default; no ads in v1; commercial forks welcome under MIT; no GPL code (Auxio GPL-3.0, m-inan no license) ever copied; concepts only from referenced projects
- **No CI, no pre-commit hooks**: Lint/tsc/jest are manual only (AGENTS.md invariants); `npm run lint → npx tsc --noEmit → npm test` verification order
- **App name "Oxplayer" must match in all three**: `app.json`, `android/app/src/main/java/com/oxplayer/MainActivity.kt` (`getMainComponentName()`), `ios/Oxplayer/AppDelegate.mm` (`moduleName`)
- **`design.md` is empty (0 bytes)**: No visual direction captured; UI-SPEC will be generated at `/gsd-ui-phase` phase

## Key Decisions

| Decision                                          | Rationale                                                                                                                                        | Outcome                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| RN 0.74.5 pinned + New Arch off                   | RNTP v4 is frozen; v5 commercial (€999/yr) and API-incompatible; New Architecture required by RN 0.76+                                           | Stable audio stack; v4 gaps (EQ, crossfade) need native bridge either way   |
| `react-native-track-player` v4.1.2 exact          | Per `build_plan.md` §2: v4 is Apache-2.0 perpetual; v5 free only for personal/academic use; this project may ship commercially (one-time unlock) | Avoids €999/yr fee; v4 gaps addressed via native bridge                     |
| WatermelonDB + MMKV                               | WatermelonDB: 50k+ rows lazy loading, observable queries, batch inserts; MMKV: sync keys, persistence across restarts                            | Complementary: DB for library, KV for settings/queue position               |
| No ads, no telemetry in v1                        | Matches MIT open-source mission; AGENTS.md invariants ("privacy-first", "no telemetry"); `build_plan.md` freemium gate deferred                  | Clean story for contributors and users; monetization post-v1                |
| `features/` never imports `ui/`                   | Enables swappable UI variants; contributors add new UI without touching feature logic                                                            | Architecture cost ~zero now; prevents UI-lockin                             |
| Governance docs only in v1 (no CI)                | `AGENTS.md` says "No CI, no pre-commit hooks"; `build_plan.md` Phase 0 is future goal                                                            | Lower initial overhead; CI can be added post-v1 without breaking invariants |
| `design.md` empty → decide visual direction later | No design brief available at init; UI-SPEC generated at `/gsd-ui-phase 1`                                                                        | Avoids design-blocker; can choose direction at phase transition             |

_Last updated: 2026-12-15 after initialization_
