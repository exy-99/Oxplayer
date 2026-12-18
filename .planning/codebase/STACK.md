# Technology Stack

**Analysis Date:** 2026-12-15

## Languages

**Primary:**

- TypeScript 5.0.4 — All application source code

**Secondary:**

- JavaScript 18.2.0 — React Native runtime, babel transforms

## Runtime

**Environment:**

- Node.js >=18 (>=20 recommended)
- Node 20 LTS for best compatibility with RN 0.74.5 tooling

**Package Manager:**

- npm 10.x (via package-lock.json)
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**

- React Native 0.74.5 (CLI/Bare workflow)
- React 18.2.0

**Testing:**

- Jest 29.6.3 — preset react-native
- React Test Renderer 18.2.0

**Build/Dev:**

- @react-native/babel-preset 0.74.87
- @react-native/typescript-config 0.74.87
- @react-native/eslint-config 0.74.87
- ESLint 8.19.0
- Prettier 2.8.8
- TypeScript 5.0.4

## Key Dependencies

**Critical (from package.json):**

- `react` 18.2.0 — UI foundation
- `react-native` 0.74.5 — native bridging, RNTP v4 compatibility
- `jest` 29.6.3 — test runner
- `eslint` 8.19.0 — linting
- `prettier` 2.8.8 — formatting

**Infrastructure:**

- `@react-native-community/cli` — RN CLI commands
- `@react-native/metro-config` — Metro bundler config

## Platform Requirements

**Development:**

- OS: macOS, Linux, or Windows (tested on Linux)
- Android SDK 34 (compile/target), minSdk 23
- iOS Xcode 15+ (for iOS builds; note: iOS sandbox makes auto-scan impossible)
- Android NDK 26.1.10909125
- Kotlin 1.9.22
- CocoaPods >=1.13, <1.15 (iOS)
- active support <7.1.0

**Production:**

- Android: HMS, Play Store deployment via Gradle AAB/release
- iOS: App Store via Xcode Archive (CocoaPods-managed)
- `newArchEnabled=false` — New Architecture off for RNTP v4 stability
- `hermesEnabled=true` — Hermes JS engine on

---

_Stack analysis: 2026-12-15_
_Update after major dependency changes_
