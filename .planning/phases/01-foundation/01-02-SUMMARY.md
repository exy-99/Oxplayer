---
phase: 01-foundation
plan: 02
subsystem: project-structure
tags: [barrel-exports, project-structure, platform-abstraction, database, ui-variants, features]

# Dependency graph
requires: []
provides:
  - Directory structure under src/ for features/, ui/variants/default/, core/platform/, core/database/
  - Barrel export for features public API with boundary rule documentation
  - Barrel export for default UI variant with theme tokens, context, primitives, and 72px FlatList row height
  - Platform abstraction barrel exporting isAndroid/isIOS and audio platform guards
  - Database barrel exporting schema tables/models, typed MMKV preferences, and batched action helper
  - Documented batch insert pattern database.action(() => { songs.forEach(s => Song.create(s)) })
affects: [01-03, 01-04, 02-audio-core-import, 03-library-pipeline, 04-now-playing-ux]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'Barrel exports via index.ts in each src/ boundary directory with relative import paths'
    - 'features/ never imports ui/; UI variants re-export features public API'
    - 'Platform guards exported through src/core/platform/index.ts; audio guards use React Native Platform.OS'
    - 'Fixed 72px FlatList row height exported as FLATLIST_ROW_HEIGHT'
    - 'Batched writes use database.action(() => { songs.forEach(s => Song.create(s)) })'

key-files:
  created:
    - src/features/index.ts
    - src/ui/variants/default/index.ts
    - src/core/platform/index.ts
    - src/core/database/index.ts
  modified: []

key-decisions:
  - 'Established stable barrel import paths for features, default UI variant, platform, and database modules'
  - 'Documented usePlayer and useLibrary public hook surfaces in the features barrel without importing non-existent core/player or core/library modules'
  - 'Used relative import paths in the default UI variant barrel for TypeScript module resolution'
  - 'Exported FLATLIST_ROW_HEIGHT = 72 from the default UI variant barrel to document the fixed FlatList row height convention'

patterns-established:
  - 'Barrel export pattern: each boundary directory exposes public API through index.ts'
  - 'Feature-to-UI boundary: features/ imports only core/; UI variants re-export features public API'

requirements-completed: [FOUND-03]

# Metrics
duration: 10min
completed: 2026-12-18
---

# Phase 1 Plan 2: Project Directory Structure and Barrel Exports Summary

**src feature/UI-variant/platform/database directory structure with barrel exports, 72px FlatList row height constant, and documented WatermelonDB batch-insert pattern**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-18T07:13:52Z
- **Completed:** 2026-12-18T07:24:17Z
- **Tasks:** 3/3 completed
- **Files modified:** 4 (all created)

## Accomplishments

- Verified all four directories exist under `src/`: `src/features/`, `src/ui/variants/default/`, `src/core/platform/`, `src/core/database/`
- Added `src/features/index.ts` barrel exporting theme context/hooks, platform checks, typed MMKV preferences, and schema tables/models while documenting `usePlayer` and `useLibrary` public surfaces
- Added `src/ui/variants/default/index.ts` barrel re-exporting theme tokens, theme context, themed primitives, features public API, and `FLATLIST_ROW_HEIGHT = 72`
- Added `src/core/platform/index.ts` exporting `isAndroid`, `isIOS`, `isAndroidAudio`, and `isIOSAudio` with JSDoc
- Added `src/core/database/index.ts` exporting schema tables/models, typed preferences, `runDatabaseAction` helper, and the documented `database.action(() => { songs.forEach(s => Song.create(s)) })` batch insert pattern
- Confirmed boundary rule: no imports from `ui/` under `src/features/` and `CONTRIBUTING.md` documents the rule (threat T-02-01 mitigation)

## Task Commits

Each task was committed atomically:

1. **task 1: create project directory structure under src/** - `965923a` (chore)
2. **task 2: write barrel export src/features/index.ts** - `d5a0fed` (feat)
3. **task 3: write barrel exports for ui/variants/default, core/platform, core/database** - `b4569b8` (feat)

**Plan metadata:** committed separately (docs: complete project-structure-barrels plan)

## Files Created/Modified

- `src/features/index.ts` — Features public API barrel; re-exports ThemeContext module API, theme token hooks, platform checks, typed preferences, schema models; documents usePlayer/useLibrary surfaces
- `src/ui/variants/default/index.ts` — Default UI variant barrel; re-exports theme tokens/context/primitives/features API and exports `FLATLIST_ROW_HEIGHT = 72`
- `src/core/platform/index.ts` — Platform abstraction barrel; exports isAndroid, isIOS, and Platform.OS-based audio guards
- `src/core/database/index.ts` — Database barrel; exports schema tables/models, typed MMKV preferences, `runDatabaseAction` helper, and documented batch insert pattern
- `src/features/`, `src/ui/variants/default/`, `src/core/platform/`, `src/core/database/` — Directory structure verified (task 1 empty commit; directories materialized in git by barrel files)

## Decisions Made

- Followed locked decisions from `01-CONTEXT.md`: barrel exports via `index.ts`, `features/` never imports `ui/`, and platform abstraction exported through `src/core/platform/index.ts`.
- Kept existing pre-existing `src/` scaffolding untouched outside this plan's files; only the four barrel files were committed.
- Used relative imports in the UI variant barrel instead of unresolved `src/...` absolute paths to keep TypeScript module resolution valid without changing `tsconfig.json`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Avoided imports of non-existent core/player, core/library, and core/theme barrel modules**
- **Found during:** task 2 (write barrel export src/features/index.ts)
- **Issue:** Plan sample pattern imports `export { usePlayer } from '../core/player'` and `export { useLibrary } from '../core/library'`, and `../core/theme` has no `index.ts`; neither `src/core/player` nor `src/core/library` exists in the repo, and `usePlayer`/`useLibrary` hooks are not implemented until later phases.
- **Fix:** Re-exported real existing public APIs (theme context/hooks, platform checks, typed MMKV preferences, schema models) from their actual paths, and documented the `usePlayer`/`useLibrary` public import surfaces in JSDoc comments without fabricating broken imports or runtime stubs.
- **Files modified:** `src/features/index.ts`
- **Verification:** `grep` checks for ThemeContext, usePlayer, useLibrary pass; Prettier and ESLint pass; `npx tsc --noEmit` reports no errors in `src/features/index.ts`.
- **Committed in:** `d5a0fed` (task 2 commit)

**2. [Rule 3 - Blocking] Fixed unresolved imports and default-export re-exports in pre-existing barrel drafts**
- **Found during:** task 3 (barrel exports for ui/variants/default, core/platform, core/database)
- **Issue:** Pre-existing `src/ui/variants/default/index.ts` used `src/...` absolute paths and named re-exports for default-exported primitives; `src/core/platform/index.ts` re-exported invalid type aliases and used navigator-based audio guards; `src/core/database/index.ts` re-exported table builders as types.
- **Fix:** Rewrote all three barrels with relative or correct local paths, `export {default as ...}` for primitives, valid named exports, `Platform.OS`-based audio guards, and a typed `runDatabaseAction` helper. Added `FLATLIST_ROW_HEIGHT = 72` and documented the batch insert pattern.
- **Files modified:** `src/ui/variants/default/index.ts`, `src/core/platform/index.ts`, `src/core/database/index.ts`
- **Verification:** Task 3 `ls`/`grep` checks pass; Prettier and ESLint pass on all three files; `npx tsc --noEmit` reports no errors in these files.
- **Committed in:** `b4569b8` (task 3 commit)

---

**Total deviations:** 2 auto-fixed (2 blocking)
**Impact on plan:** Both fixes were required to keep barrel imports resolvable and type-safe in the current repository state. No unrelated files or architecture changes were introduced.

## Issues Encountered

- Task 1 directories already existed due to pre-existing untracked `src/` files; because the plan forbids creating files inside the directories and git does not track empty directories, task 1 was recorded as an empty commit while task 2/3 barrel files materialize the directories in git.
- Full `npm run lint` still reports 15 errors and 1 warning in pre-existing out-of-scope `src/features/library/scanner.ts` (unchanged). All four plan files pass ESLint and Prettier individually.
- Full `npx tsc --noEmit` still reports pre-existing errors in `src/core/theme/ThemeContext.tsx`, `src/core/theme/useTheme.ts`, `src/core/theme/primitives/*.tsx`, and `src/features/library/scanner.ts`; none reference this plan's four barrel files. These belong to plans 01-03/01-04 and later work.
- `npm test` passes: 1 suite, 1 test.

## Known Stubs

- `src/features/index.ts` documents `usePlayer` and `useLibrary` public hook import surfaces in JSDoc; no executable placeholder hooks were exported because their implementations belong to later audio/library feature plans. This does not block FOUND-03 (directory structure and barrel exports) and avoids a fake runtime API.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Directory structure and all four barrel exports are committed and importable via relative paths.
- Ready for wave 2 plans 01-03 (theme engine) and 01-04 (WatermelonDB schema + MMKV); pre-existing theme/scanner type errors remain in their owning scope.

---

*Phase: 01-foundation*
*Completed: 2026-12-18*

## Self-Check: PASSED

- `src/features/index.ts`, `src/ui/variants/default/index.ts`, `src/core/platform/index.ts`, `src/core/database/index.ts` exist on disk
- Task commits `965923a`, `d5a0fed`, `b4569b8` exist in git history
- All task acceptance criteria re-run and passed (directories exist, grep checks pass, 72px convention confirmed in `.planning/codebase/CONVENTIONS.md`)
- Plan files pass Prettier and ESLint; `npx tsc --noEmit` reports no issues in plan files; `npm test` passed 1/1
- Boundary check passed: no imports from `ui/` under `src/features/`
