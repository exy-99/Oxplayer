# Phase 2: Audio Playback Core - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-20
**Phase:** 2 - Audio Playback Core
**Areas discussed:** Track loading in Phase 2, Audio module home, Playback state & errors, Startup & native scope

---

## Track loading in Phase 2

| Option | Description | Selected |
|--------|-------------|----------|
| Debug player + sample (Recommended) | Barebones themed screen with play/pause, seek, duration readout, loading a small bundled MP3/AAC sample. | ✓ |
| Debug player + path input | Minimal themed screen plus a simple text field to enter/paste a local file path; no binary sample asset. | |
| Headless only | No UI in Phase 2; service/hook + unit tests only; UI comes in Phase 9. | |

**User's choice:** Debug player + sample (Recommended)
**Notes:** Real on-device verification now; Phase 9 replaces it with the real Now Playing screen.

| Option | Description | Selected |
|--------|-------------|----------|
| Tiny PD/generated clip (Recommended) | Small public-domain or self-generated audio file in MP3 or AAC under `assets/`. | ✓ |
| Public-domain music clip | Short public-domain music clip with metadata tags; attribution noted. | |
| You decide | OpenCode chooses sample asset approach during planning. | |

**User's choice:** Tiny PD/generated clip (Recommended)
**Notes:** No attribution/licensing burden; keeps repo small.

| Option | Description | Selected |
|--------|-------------|----------|
| Temporary root in App.tsx (Recommended) | Replace stock template with themed debug player using existing ThemeProvider/primitives. | ✓ |
| Dev-only entry | Keep App.tsx as-is and gate debug screen behind a dev flag or separate entry point. | |

**User's choice:** Temporary root in App.tsx (Recommended)
**Notes:** Navigation/Now Playing will replace it later.

| Option | Description | Selected |
|--------|-------------|----------|
| Seek buttons (Recommended) | Simple -10s / +10s buttons; zero new dependencies; exercises `seekTo`. | ✓ |
| Slider dependency | Add `@react-native-community/slider` for a draggable seek bar now. | |
| Custom touch track | Build a touch track with PanResponder. | |

**User's choice:** Seek buttons (Recommended)
**Notes:** Real scrubber arrives with Phase 9.

| Option | Description | Selected |
|--------|-------------|----------|
| Load button (Recommended) | Screen starts idle with a Load sample button; easier to test idle/error transitions. | |
| Auto-load on mount | Sample track loads automatically when debug screen mounts. | ✓ |

**User's choice:** Auto-load on mount
**Notes:** None.

| Option | Description | Selected |
|--------|-------------|----------|
| Transport + time + error (Recommended) | Track title, play/pause, -10s/+10s seek, elapsed/total time, inline error with retry/reload. | ✓ |
| Transport + time only | Only transport buttons and time readout; errors only logged/exposed on hook. | |
| Add volume/speed | Also add volume or speed controls (Phase 5 scope). | |

**User's choice:** Transport + time + error (Recommended)
**Notes:** Strictly Phase 2 scope; no volume/speed controls.

| Option | Description | Selected |
|--------|-------------|----------|
| MP3 (Recommended) | Use a tiny MP3 sample. | |
| AAC/M4A | Use a tiny AAC/M4A sample to exercise AAC path. | |
| Both MP3 and AAC | Bundle one tiny MP3 and one tiny AAC/M4A to manually verify both formats. | ✓ |

**User's choice:** Both MP3 and AAC
**Notes:** Slightly more repo assets/test setup, accepted to verify both formats.

---

## Audio module home

| Option | Description | Selected |
|--------|-------------|----------|
| Keep features/audio (Recommended) | Extend `src/features/audio/` (already has partial `player.tsx`); update codebase docs to match. | ✓ |
| Migrate to playback/ | Create `src/features/playback/` per docs, move partial `player.tsx`, update barrels. | |
| New playback/ alongside | Build new playback code in `playback/` without touching `audio/` yet. | |

**User's choice:** Keep features/audio (Recommended)
**Notes:** Least churn; docs drift to be corrected.

| Option | Description | Selected |
|--------|-------------|----------|
| Leave them; evolve player (Recommended) | Leave `background.ts`, `headset.ts`, `search.ts` in place; evolve `player.tsx` into Phase 2 surface. | ✓ |
| Trim to Phase 2 scope | Remove later-phase files now; rebuild in Phases 3/4/8. | |
| Relocate now | Relocate later-phase files now (e.g., `search.ts` to `features/library/`). | |

**User's choice:** Leave them; evolve player (Recommended)
**Notes:** No deletion of committed work; planner may split into services/hooks within `audio/`.

---

## Playback state & errors

| Option | Description | Selected |
|--------|-------------|----------|
| Zustand store + usePlayer (Recommended) | Install zustand now; single playback store fed by RNTP events; `usePlayer` wraps actions/selectors. | ✓ |
| Hook-local reducer | React hook with `useReducer`/local state; no new dependency. | |
| Context provider | React Context provider around playback state. | |

**User's choice:** Zustand store + usePlayer (Recommended)
**Notes:** Aligns with PROJECT.md stack; later phases sync without refactor.

| Option | Description | Selected |
|--------|-------------|----------|
| Typed codes + inline retry (Recommended) | Central typed error codes mapped to descriptive messages; stored in state; shown inline with Retry/Reload; no auto-retry. | ✓ |
| Auto-retry then message | Retry transient failures with backoff before surfacing error. | |
| Hook/store only | Expose errors in store/hook and log them; no inline error UI or retry. | |

**User's choice:** Typed codes + inline retry (Recommended)
**Notes:** Unit tests cover error transitions.

| Option | Description | Selected |
|--------|-------------|----------|
| Central message keys (Recommended) | Central map of stable message keys → English strings; i18n-ready without new dependency. | ✓ |
| Plain strings now | Plain English strings inline for now. | |
| Add i18n library | Introduce i18n library and translation files in Phase 2. | |

**User's choice:** Central message keys (Recommended)
**Notes:** Matches DoD i18n-ready string requirement.

---

## Startup & native scope

| Option | Description | Selected |
|--------|-------------|----------|
| index.js bootstrap (Recommended) | Idempotent `setupPlayback()` called from `index.js` before registering App; store tracks initializing/ready/error. | ✓ |
| App.tsx effect | Setup in root `useEffect` in App.tsx. | |
| Gated startup screen | Render loading/error gate until setup resolves before debug player. | |

**User's choice:** index.js bootstrap (Recommended)
**Notes:** Phase 3 playback service registration can plug in at the same entry point.

| Option | Description | Selected |
|--------|-------------|----------|
| Setup only (Recommended) | Phase 2 does `setupPlayer()` + single-track playback only; background/service config stays in Phase 3. | ✓ |
| Include service config now | Also register playback service and Android foreground-service manifest entries now. | |
| Permissions only | Setup plus only Android manifest permissions needed later, no service registration. | |

**User's choice:** Setup only (Recommended)
**Notes:** Follows ROADMAP phase boundary.

| Option | Description | Selected |
|--------|-------------|----------|
| Inline error + Retry (Recommended) | App renders debug player, shows descriptive setup error, disables transport, Retry re-runs setup; no crash. | ✓ |
| Fail fast | Throw error/red screen; no in-app recovery. | |
| Log + disable | Log to console, controls disabled, no inline error/retry. | |

**User's choice:** Inline error + Retry (Recommended)
**Notes:** Consistent with typed-error + inline-retry model.

| Option | Description | Selected |
|--------|-------------|----------|
| Jest mock + store tests (Recommended) | Manual Jest mock for RNTP; test Zustand store/actions + usePlayer behavior. | ✓ |
| Adapter + fake | Thin PlayerAdapter interface; tests use in-memory fake. | |
| Pure reducer only | Test only pure state-transition reducer; RNTP calls verified manually. | |

**User's choice:** Jest mock + store tests (Recommended)
**Notes:** Unit tests must pass without a native device.

---

## OpenCode's Discretion

- File split inside `src/features/audio/` (services/hooks/store/types) while preserving barrel exports and no-UI-import boundary.
- Sample clip generation method, filenames, default sample format on mount, and how the second sample is selected.
- Exact Zustand store shape/action names/selector granularity and progress update throttling.
- Debug screen layout/spacing/typography using existing theme tokens/primitives.
- Additional typed error codes beyond the core four and exact English copy.
- Jest mock implementation details and test file layout.
- Whether existing `player.tsx` functions are refactored into services/hooks or kept as thin exports.

## Deferred Ideas

- Background audio, playback service registration, foreground-service/notification/lock-screen config — Phase 3
- Audio focus and headset gestures — Phase 4
- Queue persistence, state restore, playback speed/pitch — Phase 5
- Document picker/import — Phase 6; library browsing/folder view — Phase 7; fuzzy search — Phase 8
- Now Playing screen/scrubber — Phase 9; Mini Player — Phase 10
- Volume/speed controls on debug screen — Phase 5
- Full i18n library/translations — deferred; central message keys only for Phase 2
- Existing `src/features/audio/background.ts`, `headset.ts`, `search.ts` — untouched; owned by later phases
