# Testing Patterns

**Analysis Date:** 2026-12-15

## Test Framework

**Runner:**

- Jest 29.6.3 — preset react-native
- Config: `jest.config.js` in project root

**Assertion Library:**

- Vitest built-in `expect` (via `jest` preset)
- Matchers: `toBe`, `toEqual`, `toThrow`, `toBeNull`, `toBeDefined`

**Run Commands:**

```bash
npm test                              # Run all tests
npm test -- --watch                   # Watch mode (Ctrl+C to quit)
npm test -- path/to/file.test.ts     # Single file
npm run test:coverage                 # Coverage report (if configured)
```

## Test File Organization

**Location:**

- Stock RN test: `__tests__/App.test.tsx` (project root, collocated with App)
- Project tests: collocated alongside source files when possible
- No separate `tests/` directory in v1 (keep it simple)

**Naming:**

- `*.test.tsx` or `*.test.ts` for all test files
- Stock: `__tests__/App.test.tsx` — renders correctly
- Project tests: named after the module tested (e.g., `metadata.test.ts` for `metadata.ts`)

**Structure example:**

```
src/features/library/hooks/useArtists.test.ts
  describe('useArtists', () => {
    it('fetches artists from WatermelonDB', () => { ... });
    it('returns empty when no artists', () => { ... });
  });
```

## Test Structure

**Suite Organization:**

```typescript
import 'react-native';
import React from 'react';
import {render, screen} from '@testing-library/react-native';
import {useArtists} from '../useArtists';

describe('useArtists', () => {
  it('fetches artists successfully', async () => {
    // arrange
    const {waitFor} = await render(<YourComponent />);

    // act
    const artists = await waitFor(() => screen.getByText(/artist/i));

    // assert
    expect(artists).toBeTruthy();
    expect(artists).toContain('Artist Name');
  });

  it('handles error gracefully', async () => {
    // act + assert
    expect(() => fetch('/invalid')).rejects.toThrow();
  });
});
```

**Patterns:**

- `beforeEach` for per-test setup (reset mocks, state)
- `afterEach` to restore mocks: `vi.restoreAllMocks()`
- Explicit arrange/act/assert comments in complex tests
- One `it()` focus per test (multiple `expect()` OK within reason)
- Use `vi.mock()` at top of test file for module mocking

## Mocking

**Framework:**

- Jest built-in mocking (`jest.mock()`)
- `vi.mock()` from Vitest/Jest when using Jest preset

**Patterns:**

```typescript
// Mock external dependency at top of file
jest.mock('../services/api', () => ({
  fetch: jest.fn(),
}));

// Mock in test
const mockFetch = jest.mocked(fetch);
mockFetch.mockResolvedValue({data: 'test'});
```

**What to Mock:**

- File system operations (`fs-extra`, `react-native-fs`)
- Child process execution (`child_process.exec`)
- External API calls (any `fetch`/`axios` call)
- WatermelonDB queries (mock the database instance)
- `react-native-track-player` API calls (complex; mock at service boundary)

**What NOT to Mock:**

- Pure functions, utilities (string manipulation, array helpers)
- Internal business logic that's pure and deterministic
- TypeScript types

## Fixtures and Factories

**Test Data:**

- Inline object/array literals for simple data
- Factory functions in test file for reused data
- Shared fixtures: `__tests__/fixtures/` if multiple test files need same data

**Example factory:**

```typescript
function createTestSong(overrides?: Partial<Song>): Song {
  return {
    title: 'Test Song',
    artist: 'Test Artist',
    album: 'Test Album',
    format: 'mp3',
    duration: 180,
    file_path: '/test/path.mp3',
    ...overrides,
  };
}
```

## Coverage

**Requirements:**

- No enforced coverage target in v1 (keep it simple; add later)
- Critical paths tested: import → play → background → resume
- Focus on pure logic matchers, parsers, playlist rules

**View Coverage (if configured):**

```bash
npm run test:coverage
# opens coverage/index.html
```

## Test Types

**Unit Tests:**

- Test single function or hook in isolation
- Mock all external dependencies (fs, process, fetch, WatermelonDB)
- Fast: each test <1s
- Examples: `useArtists.test.ts`, `metadata.test.ts`, `lrcParser.test.ts`

**Integration Tests:**

- Test multiple modules together (e.g., service + parser)
- Mock only external boundaries (file system, process, API)
- Examples: `scanner.test.ts` (scan + metadata + DB insert), `trackPlayer.test.ts`

**E2E Tests:**

- Not currently used (no CI, manual testing only)
- Critical paths tested manually: import MP3 → play → background → lock screen → headset

## Common Patterns

**Async Testing:**

```typescript
it('should handle async operation', async () => {
  const result = await asyncFunction();
  expect(result).toBe('expected');
});
```

**Error Testing:**

```typescript
it('should throw on invalid input', () => {
  expect(() => functionCall()).toThrow('error message');
});

// Async error
it('should reject on failure', async () => {
  await expect(asyncCall()).rejects.toThrow('error message');
});
```

**File System Mocking:**

```typescript
import * as fs from 'fs-extra';

jest.mock('fs-extra');

it('mocks file system', () => {
  jest.mocked(fs.readFile).mockResolvedValue('file content');
  // test code
});
```

**Snapshot Testing:**

- Not used in this codebase (prefer explicit assertions for clarity)
- If added later: only for React components; keep snapshots committed

---

_Testing analysis: 2026-12-15_
_Update when test patterns change_
