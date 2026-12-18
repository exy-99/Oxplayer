# Codebase Conventions

**Analysis Date:** 2026-12-15

## File Naming

- **Service modules:** `kebab-case.ts` (e.g., `metadata.ts`, `scanner.ts`, `autoTagger.ts`, `artwork.ts`)
- **React components:** `PascalCase.tsx` (e.g., `SongRow.tsx`, `NowPlayingScreen.tsx`, `ArtistAvatar.tsx`, `QueueDrawer.tsx`, `MiniPlayer.tsx`, `Scrubber.tsx`, `EqualizerScreen.tsx`, `LyricsScreen.tsx`, `SearchScreen.tsx`, `SettingsScreen.tsx`, `CarModeScreen.tsx`)
- **Hooks:** `camelCase.ts` prefixed with `use` (e.g., `usePlayer.ts`, `useQueue.ts`, `useEqualizer.ts`, `useArtists.ts`, `useAlbums.ts`, `useSongs.ts`, `useSearch.ts`, `useLibrary.ts`, `useArtists.ts`, `useAlbums.ts`, `useSongs.ts`, `useSearch.ts`)
- **Types:** `types.ts` per module (e.g., `src/features/playback/types.ts`, `src/features/library/types.ts`)
- **Hook files:** Always named the same as the hook they export (e.g., `usePlayer.ts` exports `usePlayer`)
- **Test files:** `.test.tsx` or `.test.ts`; collocated with source when simple, in `__tests__/` for stock RN tests
- **Configuration:** `.xxxrc.js` or `.xxx.json` (e.g., `.eslintrc.js`, `.prettierrc.js`, `tsconfig.json`)

## Directory Naming

- `src/core/` — core foundation (singleton-like, imported everywhere); never re-organize
- `src/features/` — feature business logic (plural, one per domain); new features go here
- `src/ui/variants/default/` — MVP UI variant; future variants: `minimal/`, `classical/`, `dj/`
- `src/ui/variants/` — future variants added by contributors without touching `features/`
- `__tests__/` — stock RN template test files; project tests collocate or use project-specific paths
- `docs/` — all markdown documentation
- `android/` / `ios/` — native build configurations

## Import Organization

**Rule:** Business logic (`src/features/`) MUST NEVER import from UI (`src/ui/`).

- `src/features/` → can import from `src/core/` only
- `src/ui/variants/default/` → can import from `src/features/` and `src/core/`
- Cross-variant: never share UI code directly; use `ErrorBoundary.tsx` from `src/ui/shared/`

**Pattern:** Barrel exports via `index.ts` in each directory.

Example:

```typescript
// src/features/library/index.ts
export {useArtists} from './hooks/useArtists';
export {useAlbums} from './hooks/useAlbums';
export {useSongs} from './hooks/useSongs';
export {useSearch} from './hooks/useSearch';
export {scanner} from './services/scanner';
export type {LibrarySong} from './types';

// src/ui/variants/default/index.ts
export {LibraryScreen} from '../screens/LibraryScreen';
export {NowPlayingScreen} from '../screens/NowPlayingScreen';
export {MiniPlayer} from '../components/MiniPlayer';
```

## Formatting (Prettier)

**Project-wide settings** (from `.prettierrc.js`):

- `singleQuote: true` — double quotes only for JSON; single quotes everywhere else
- `bracketSpacing: false` — `{ foo: bar }` not `{ foo: bar }`; keep same line
- `arrowParens: 'avoid'` — `x => x` not `x => (x)`
- `bracketSameLine: true` — `if (cond) { doStuff() }` — brace on same line
- `trailingComma: 'all'` — trailing commas in all positions where valid

**Source files start with:**

```typescript
/** @format */
```

— enforced by lint config; every top-level `.tsx`/`.ts` file.

**ESLint config** (`.eslintrc.js`):

- `root: true`
- `extends: ['@react-native']`
- No additional rules beyond @react-native defaults (project overrides via `rules` if needed)

## Error Handling

**Strategy:** Throw descriptive Errors; catch at boundary; log; graceful fallback.

- Services throw `Error` with descriptive messages
- Command handlers / React components catch, log to console/stderr, show fallback UI
- `ErrorBoundary.tsx` catches React render errors; shows minimal fallback (no crash)
- Validation errors shown before execution (fail fast)
- `usePlayer` errors (track not found, service unavailable) handled gracefully: disable feature, suggest fallback

## Logging

- `console.log` for normal output (development only)
- `console.error` for errors with stack traces
- **Never** commit `console.log` statements that produce runtime noise in production
- Chalk for colored terminal output (CLI workflows only; not in app bundle)
- No logger library in v1 — keep dependencies minimal

## Validation

- Manual validation in service layers; no Zod/Yup introduced yet (keep dependencies minimal)
- Fail fast on invalid input (e.g., null file path, invalid format, out-of-range values)
- TypeScript strict mode catches many errors at compile time

## File Operations

- `react-native-fs` for all filesystem needs (Android SAF, MediaStore, dir listing, stat, copy, move, hash)
- All paths validated before operations
- No direct `require()` for large assets (defer to `React.lazy` + `Suspense`)
- Atomic writes: temp file + rename pattern for critical writes

## FlatList Row Height

- **72px row height** is the fixed height for all FlatList items.
  Use `getItemLayout` with 72px for optimal performance.
  Example: `getItemLayout={item => `${item.id} 0 72`}`

- **Window configuration:** `windowSize={7}`, `initialNumToRender={12}`,
  `maxToRenderPerBatch={8}`, `removeClippedSubviews={true}`
  for optimal 10k-item performance at 60fps.

## Theme System

- Tokens in `src/core/theme/tokens/` (types, dark.ts, light.ts, amoled.ts)
- `ThemeContext.tsx` provides tokens + persist-MMKV-persisted preference
- 3 built-in themes: light, dark, AMOLED
- Dynamic theming: `react-native-image-colors` extracts accent from album art
- AMOLED theme: pure black `#000000`, true black surfaces
- Theme switch persists across app restarts via MMKV

## Platform Abstraction

- `src/core/platform/platform.ts` exports `isAndroid`, `isIOS`, constants
- All platform-specific code gated behind these checks
- iOS contributions only touch `ios/`; Android-only code in `android/`
- Never mix platform-specific imports in `src/core/` or `src/features/`
- Example pattern:
  ````typescript
  import { isAndroid, isIOS } from '@oxplayer/platform';
  if (isAndroid) { /* Android-specific */ }
  if (isIOS) { /* iOS-specific */ }
  /* cross-platform */ ```
  ````

---

_Convention analysis: 2026-12-15_
_Update when patterns change_
