# Contributing to Oxplayer

Welcome to Oxplayer! This document explains how to contribute, how to find
beginner-friendly work, and the rules every pull request must follow.

## Good first issue

New contributors should start with issues labeled **"Good first issue"**. These
tasks are self-contained, well-scoped, and have clear acceptance criteria.
Look for the `good first issue` label on the issue tracker, leave a comment to
claim the issue, and ask questions early if anything is unclear.

If you are unsure where to begin, browse the open "Good first issue" issues or
open a discussion describing what you would like to work on.

## Getting started

1. Clone the repository and run `npm install` to install dependencies.
2. Create a branch for your change (e.g., `feat/add-player-queue`).
3. Make your changes and verify them locally before opening a pull request.

## Verification order

For any JS/TS change, run the verification suite in this exact order:

```
npm run lint → npx tsc --noEmit → npm test
```

The short form of this order is **lint → tsc → test**. Every pull request must
pass all three checks before review.

## Boundary rule

**features/ never imports ui/**

This is a hard architectural boundary. No feature module under `src/features/`
may import from `src/ui/`. If a UI dependency is needed, it must be routed
through `src/core/` first.

### Acceptable imports from `features/`

- Imports from `src/core/*` (theme, storage, platform, database utilities)
- Imports from other feature modules when explicitly allowed

### Unacceptable imports from `features/`

- Direct imports from `src/ui/*`
- Imports that bypass the `src/core/` abstraction layer

## Pull request process

1. Create a descriptive branch name (e.g., `feat/add-player-queue`).
2. Make your changes, keeping the boundary rule in mind — acceptable imports
   from `features/` come from `core/`, unacceptable imports come from `ui/`.
3. Run the full verification suite in order:
   `npm run lint → npx tsc --noEmit → npm test` (lint → tsc → test).
4. Submit a PR with a clear title and description.
5. Address any code review feedback.
6. Once approved, a maintainer will merge the PR.

By contributing, you agree that your contributions are licensed under the MIT
License and that you will follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
