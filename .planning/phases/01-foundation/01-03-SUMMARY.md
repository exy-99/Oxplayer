---
phase: 01-foundation
plan: 03
subsystem: theme-engine
tags: [theme, tokens, context, react-context, mmkv, primitives, amoled, light, dark]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Project structure barrels and typed MMKV preference helpers (plan 01-02)
provides:
  - ThemeToken contract with color, typography, spacing, radii, and component tokens
  - Three built-in themes (light, dark, AMOLED) with pure #000000 AMOLED surfaces
  - ThemeProvider/useTheme with MMKV-persisted themeChoice and useColorScheme fallback
  - Typed useThemeTokens/useToken hooks for consuming active tokens
  - Four token-driven primitives (ThemedText, ThemedButton, ThemedCard, ThemedIcon)
affects: [01-04, 02-audio-core-import, 03-library-pipeline, 04-now-playing-ux]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'Theme tokens flow: tokens.ts -> ThemeContext -> useTheme/useToken -> primitives -> UI'
    - 'All primitive style values (colors, typography, spacing, radii, elevation, opacity, icon sizes) are consumed from ThemeToken'
    - 'Theme choice persists via typed MMKV preference helpers (themeChoice key) with useColorScheme fallback'
    - 'ThemedIcon stays dependency-free using React Native Text glyphs until vector icons are installed'

key-files:
  created:
    - src/core/theme/tokens/types.ts
    - src/core/theme/tokens/dark.ts
    - src/core/theme/tokens/light.ts
    - src/core/theme/tokens/amoled.ts
    - src/core/theme/tokens/index.ts
    - src/core/theme/ThemeContext.tsx
    - src/core/theme/useTheme.ts
    - src/core/theme/primitives/ThemedText.tsx
    - src/core/theme/primitives/ThemedButton.tsx
    - src/core/theme/primitives/ThemedCard.tsx
    - src/core/theme/primitives/ThemedIcon.tsx
  modified: []

key-decisions:
  - 'Extended ThemeToken beyond the six base colors to include layout, typography, button, card, icon size, and opacity tokens so primitives never hardcode style values'
  - 'Persisted theme choice through the existing typed preference helpers in src/core/storage/prefs.ts to avoid the untyped/unrelated mmkv npm package'
  - 'Resolved system color scheme via useColorScheme() as fallback when no valid persisted themeChoice exists'
  - 'Implemented ThemedIcon with React Native Text glyphs because react-native-vector-icons is not installed and adding dependencies was out of scope'

patterns-established:
  - 'Token-driven primitives: components call useTheme() and derive every style property from tokens'
  - 'Theme switching re-renders consumers through ThemeContext value changes and persists to MMKV'

requirements-completed: [FOUND-02]

# Metrics
duration: 10min
completed: 2026-12-18
---

# Phase 1 Plan 3: Theme Engine Summary

**Complete theme engine with typed tokens, MMKV-persisted ThemeContext, three built-in themes including pure-black AMOLED, and four token-driven primitives**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-18T16:30:00Z
- **Completed:** 2026-12-18T16:40:24Z
- **Tasks:** 3/3 completed
- **Files modified:** 11 (all created)

## Accomplishments

- Defined a complete `ThemeToken` contract covering background/surface/onSurface/primary/secondary/error colors plus typography, spacing, radii, button, card, icon size, and opacity tokens
- Implemented light, dark, and AMOLED themes; AMOLED background and surface use pure `#000000`
- Implemented `ThemeProvider` and `useTheme` with the active token map, MMKV-backed `themeChoice` initialization/persistence, `useColorScheme()` fallback, and light → dark → AMOLED toggling
- Added typed `useThemeTokens` and `useToken` hooks and rewrote all four primitives to consume token values exclusively
- Exported token variants/types through `src/core/theme/tokens/index.ts` so existing barrels resolve

## Task Commits

Each task was committed atomically:

1. **task 1: write theme token types and three theme variants** - `50411c7` (feat)
2. **task 2: write ThemeContext.tsx with MMKV persistence** - `a748251` (feat)
3. **task 3: write theme primitives (ThemedText, ThemedButton, ThemedCard, ThemedIcon)** - `2097b8a` (feat)

**Plan metadata:** committed separately (docs: complete theme-engine plan)

## Files Created/Modified

- `src/core/theme/tokens/types.ts` — `ThemeToken` contract and supporting typography/spacing/radii/button/card/icon/opacity types
- `src/core/theme/tokens/dark.ts` — Dark theme palette and token values
- `src/core/theme/tokens/light.ts` — Light theme palette and token values
- `src/core/theme/tokens/amoled.ts` — AMOLED theme with pure `#000000` background/surface
- `src/core/theme/tokens/index.ts` — Token barrel exporting token variants and types
- `src/core/theme/ThemeContext.tsx` — `ThemeProvider`, `useTheme`, theme map, MMKV persistence, system scheme fallback
- `src/core/theme/useTheme.ts` — `useThemeTokens` and `useToken` typed token hooks
- `src/core/theme/primitives/ThemedText.tsx` — Token-driven text with display/headline/body/caption variants
- `src/core/theme/primitives/ThemedButton.tsx` — Token-driven Pressable button with primary/secondary/danger/text variants, pressed opacity, and Android ripple
- `src/core/theme/primitives/ThemedCard.tsx` — Token-driven card with elevated/outlined variants
- `src/core/theme/primitives/ThemedIcon.tsx` — Token-driven, dependency-free icon using size and color tokens

## Decisions Made

- Extended tokens with layout and component values so the threat-model requirement (no hardcoded primitive styles) is fully satisfied rather than deferring to a Phase 2 refactor.
- Used existing typed preference helpers (`getThemeChoice`/`setThemeChoice`) rather than importing the unrelated/untyped `mmkv` package from `node_modules`.
- Kept `ThemedIcon` dependency-free with React Native `Text` glyph rendering since `react-native-vector-icons` is not installed and package changes are outside this plan.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Replaced broken pre-existing ThemeContext and token hooks**
- **Found during:** task 2 (write ThemeContext.tsx with MMKV persistence)
- **Issue:** Pre-existing `ThemeContext.tsx` used `ThemeMode` as a runtime value, called `toggleTheme('light')` during render without state, imported untyped `mmkv` (not react-native-mmkv and no declarations), and did not provide tokens. `useTheme.ts` returned `ThemeMode` from a function producing token objects and indexed tokens with a non-key string.
- **Fix:** Rewrote `ThemeContext.tsx` with typed `ThemeContextValue`, `useState` initialized from persisted `themeChoice`, `useColorScheme()` fallback, `setTheme`/`toggleTheme` persisting via typed preference helpers, and `useMemo` tokens map. Rewrote `useTheme.ts` as typed `useThemeTokens`/`useToken` hooks.
- **Files modified:** `src/core/theme/ThemeContext.tsx`, `src/core/theme/useTheme.ts`
- **Verification:** Task acceptance greps pass; ESLint and Prettier pass; `npx tsc --noEmit` reports no theme errors.
- **Committed in:** `a748251` (task 2 commit)

**2. [Rule 1 - Bug] Fixed broken and non-token-consuming pre-existing primitives**
- **Found during:** task 3 (write theme primitives)
- **Issue:** Pre-existing primitives referenced non-existent tokens (`onPrimary`, `border`, `textPrimary`), used `React.StyleProp`/`React.ViewStyle` namespace types, spread props into `style`, imported unresolved `react-native-vector-icons`, and hardcoded style values.
- **Fix:** Rewrote all four primitives to call `useTheme()`, consume tokens for every style value, merge `style` correctly, and render `ThemedIcon` via dependency-free `Text` glyphs. Extracted icon size token from `iconSize` variants.
- **Files modified:** `src/core/theme/primitives/ThemedText.tsx`, `ThemedButton.tsx`, `ThemedCard.tsx`, `ThemedIcon.tsx`
- **Verification:** Task acceptance greps pass; ESLint and Prettier pass; `npx tsc --noEmit` reports no theme errors.
- **Committed in:** `2097b8a` (task 3 commit)

**3. [Rule 2 - Missing Critical] Added layout/component tokens to avoid hardcoded primitive styles**
- **Found during:** task 1 and task 3
- **Issue:** The threat register T-03-02 requires all primitive style values to come from token consumption, but the original token type only defined six colors while primitives needed typography, spacing, radii, elevation, button sizing, icon sizes, and opacity.
- **Fix:** Extended `ThemeToken` with typography, spacing, radii, button, card, icon size, and opacity tokens and populated them in all three theme variants.
- **Files modified:** `src/core/theme/tokens/types.ts`, `dark.ts`, `light.ts`, `amoled.ts`
- **Verification:** ESLint, Prettier, and `tsc` pass for all theme files; threat T-03-01/T-03-02 mitigations satisfied.
- **Committed in:** `50411c7` (task 1 commit) and consumed in `2097b8a` (task 3 commit)

**4. [Rule 3 - Blocking] Included pre-existing tokens barrel in task 1 commit**
- **Found during:** task 1 (theme token types and variants)
- **Issue:** `src/core/theme/tokens/index.ts` was an untracked pre-existing barrel already imported by `src/ui/variants/default/index.ts`; leaving it uncommitted would break the planned token module export at repository level.
- **Fix:** Updated it to export token types alongside variants (and `/** @format */`), then committed it with the token files.
- **Files modified:** `src/core/theme/tokens/index.ts`
- **Verification:** Prettier and ESLint pass; barrel import resolves.
- **Committed in:** `50411c7` (task 1 commit)

---

**Total deviations:** 4 auto-fixed (2 Rule 1 bugs, 1 Rule 2 missing critical, 1 Rule 3 blocking)
**Impact on plan:** All fixes were required for the theme engine to typecheck, lint, and satisfy the plan's threat-model/no-hardcoding requirements. No unrelated files or dependencies were changed.

## Issues Encountered

- Full `npm run lint` still fails only on the pre-existing out-of-scope `src/features/library/scanner.ts` (15 errors, 1 warning, unchanged). All 11 theme files pass ESLint and Prettier individually.
- Full `npx tsc --noEmit` reports only the pre-existing missing declaration for `jsmediatags` in `src/features/library/scanner.ts`; no theme files have errors.
- `package.json` contains an unrelated `mmkv` package without type declarations; `ThemeContext` avoids it by using the existing `src/core/storage/prefs.ts` typed helpers. Storage files are owned by plan 01-04 and were not modified.
- `npm test` passes: 1 suite, 1 test.

## Known Stubs

None. All primitives are functional and consume real theme tokens; `ThemedIcon` renders supplied glyphs via `Text` intentionally until icon libraries are added.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Theme tokens, ThemeProvider/useTheme, and all four primitives are committed and type-safe.
- Ready for plan 01-04 (database/MMKV) and downstream UI phases to consume `useTheme()` / `useToken` and primitives.
- `ThemeContext` depends on `src/core/storage/prefs.ts` typed helpers from plan 01-04; those files remain untouched by this plan.

---

*Phase: 01-foundation*
*Completed: 2026-12-18*

## Self-Check: PASSED

- All 11 theme files exist on disk
- Task commits `50411c7`, `a748251`, `2097b8a` exist in git history
- Task acceptance criteria greps passed
- All theme files pass Prettier, ESLint, and `npx tsc --noEmit` (remaining lint/tsc errors are only in out-of-scope `src/features/library/scanner.ts`)
- `npm test` passed (1 suite, 1 test)
