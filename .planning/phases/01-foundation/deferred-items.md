# Deferred Items — Phase 01

Out-of-scope issues discovered during plan 01-01 execution (governance docs only).

## Pre-existing untracked `src/` verification failures

- `npm run lint` — 15 errors, 1 warning in `src/features/library/scanner.ts` (unused imports/vars, Prettier formatting, missing newline at EOF).
- `npx tsc --noEmit` — type errors in `src/core/theme/ThemeContext.tsx`, `src/core/theme/useTheme.ts`, `src/core/theme/primitives/*.tsx`, `src/features/index.ts`, `src/features/library/scanner.ts`, and `src/ui/variants/default/index.ts` (missing declarations for `mmkv`, `jsmediatags`, `react-native-vector-icons`; incorrect `ThemeMode` usage; bad import paths).
- `npm test` — passes (1/1) at this point.

Owned by other plans in the phase; not modified by plan 01-01.
