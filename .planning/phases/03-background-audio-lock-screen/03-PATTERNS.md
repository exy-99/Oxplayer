# Phase 3: Background Audio & Lock Screen Controls - Patterns

**Mapped:** 2026-12-22
**Purpose:** Map Phase 3 work to proven patterns already established in Phases 1–2.

## Closest Existing Analogs

| New/changed file | Closest existing pattern | What to reuse |
| --- | --- | --- |
| `src/features/audio/background.ts` | `src/features/audio/player.tsx` service boundary (Phase 2) and archived `services/background.ts` shape | Named async service export, `TrackPlayer` default import + named `Event`, guarded native calls. Do **not** copy archived MMKV/AppState or Phase 4 audio-focus reducer. |
| `src/features/audio/notifications.ts` | `src/core/platform/` platform-gating helpers | Small pure platform gate + async wrapper that catches native failures and returns a boolean; no UI imports. |
| `src/features/audio/player.tsx` option edits | Existing `setupPlayback` idempotent flow (Plan 02-02) | Keep idempotent setup/error handling; only extend `setupPlayer`/`updateOptions` options and add metadata fields in `loadSample`. Do not change exported action contracts. |
| `src/features/audio/samples.ts` | Static Metro asset `require(...) as number` pattern (Plan 02-01) | Add `artwork: require('../../../assets/audio/sample-artwork.png') as number`; keep static string-literal require paths. |
| `__mocks__/react-native-track-player.ts` | Existing manual mock with `jest.fn()` object, enum mirrors, `__emit`, `__resetMock` | Extend same file; preserve `__emit`/`__resetMock` semantics and default resolved values. |
| `__tests__/audio/background.test.ts` | `__tests__/audio/player.test.ts` manual-mock event tests | `beforeEach` reset mock + service flags + store; emit events via `__emit`; assert `TrackPlayer.*` calls and call counts. |
| `__tests__/audio/nativeConfig.test.ts` | Device-free static verification pattern | Use `const fs = require('fs') as {readFileSync(path: string, encoding: string): string}` (RN types declare global `require`; no Node types needed). Read files relative to repo root; assert config invariants without native builds. |
| `docs/audio-engine.md` | Archived `docs/audio-engine.md` outline in `.planning/archive/02-audio-core-import/02-02-PLAN.md` | Keep architecture + event table + permission/platform config + manual API 29/30/33/34 checklist + explicit manual-not-passed note. |

## Boundary Patterns

- `features/` never imports `ui/`; Phase 3 touches only `features/audio`, root bootstrap, native config, tests, docs.
- Source/test files start with `/** @format */`; Prettier singleQuote, no bracket spacing, avoid arrow parens, bracketSameLine, trailing commas.
- Tests import `react-native` before `react-test-renderer` where relevant; module tests import app modules then `@jest/globals`.
- Index barrels: add `playbackService` to `src/features/audio/index.ts` and `src/features/index.ts`; keep existing exports.
- Native files: minimal XML edits; no build output, no Pods/Gradle version bumps, app name `Oxplayer` unchanged.
