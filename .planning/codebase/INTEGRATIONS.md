# External Integrations

**Analysis Date:** 2026-12-15

## APIs & External Services

**Metadata Fetching:**

- `jsmediatags` — Pure JS ID3/FLAC/MP4 metadata reader
  - Integration: Import via `npm install jsmediatags`; no native modules
  - Purpose: Read title, artist, album, artwork from audio files at import time
  - Note: Read-only; no tag writing capability

**MusicBrainz API:**

- MusicBrainz Cover Art Archive / Metadata API
  - Integration: HTTP GET requests from JavaScript
  - Purpose: Auto-tagging, artwork fetch, disc ID lookup
  - Rate limits: Cache aggressively; exponential backoff; local fallback
  - API terms: Public API, attribution required per MusicBrainz guidelines

**Last.fm API:**

- Last.fm Scrobbling API
  - Integration: HTTP POST / GET via `react-native-lyric` or custom client
  - Purpose: Scrobbling played tracks when online
  - Note: Offline queue + batch submit on WiFi (Phase 5 feature)

**Analytics:**

- Firebase Crashlytics (planned)
  - Integration: SDK via `react-native-firebase/crashlytics`
  - Purpose: Crash reporting, free tier with Play Console integration
  - Note: Free tier; no other analytics in v1

**Purchase/Entitlements:**

- `react-native-iap` + RevenueCat (optional)
  - Integration: IAP SDKs for Play Store / App Store
  - Purpose: One-time purchase unlock (Phase 1+), revenue tracking
  - Note: Freemium gate deferred to post-v1; IAP not in v1 scope

## Data Storage

**Local Database:**

- WatermelonDB (SQLite)
  - Integration: `npm install watermelondb`; SQLite native module
  - Purpose: Library storage, playlists, stats, schema with lazy loading
  - Capacity: 50k+ rows with lazy queries; batch inserts 100 songs/sec
  - Migration: Versioned migrations via `watermelondb-cli migrate`

**Key-Value Store:**

- MMKV
  - Integration: `npm install react-native-mmkv`; no native modules needed
  - Purpose: Settings, queue position, playback position, lightweight prefs
  - Note: Synchronous reads; complement WatermelonDB for small data

**File Storage (Android):**

- `react-native-fs` + Android Storage Access Framework / MediaStore
  - Integration: RNFS API for dir listing, stat, copy, move, hash
  - Purpose: Recursive scan, folder view, SD-card handling
  - Scope: READ_MEDIA_AUDIO (API 29+), DocumentPicker for user folders
  - Legacy: `requestLegacyExternalStorage="true"` for API 29

**File Storage (iOS):**

- Document Picker (sandbox)
  - Integration: `react-native-document-picker`; no native scanning
  - Purpose: User-selected folder/file import only (iOS auto-scan impossible)

## Authentication & Identity

**None in v1.**

- App is offline-only, no accounts, no auth required.
- Auth deferred to later milestone if needed.

## Monitoring & Observability

**Error Tracking:**

- Firebase Crashlytics (planned, §11 Risk Register)
  - Integration: `react-native-firebase/crashlytics`
  - Purpose: Crash reporting, free tier

**Analytics:**

- None in v1 (no telemetry by default per AGENTS.md invariants)
- May add later per contributor goals

**Logs:**

- `console.*` (development)
- Metro bundler output
- No structured logging in v1

## CI/CD & Deployment

**None in v1.**

- AGENTS.md explicitly states: "No CI, no pre-commit hooks"
- Lint/tsc/jest are run manually via npm scripts
- Android: `./gradlew assembleRelease` / `bundleRelease`
- iOS: `cd ios && bundle exec pod install` then Xcode build

## Environment Configuration

**Development:**

- `APP_PLATFORM` — RN platform selection
- `ANDROID_HOME` / `ANDROID_ADB_SERVER_ANDROID_HOME` — Android build
- `IOS_DEVELOPMENT_TEAM` — iOS code signing
- `.env` not used (no secrets in this open-source MIT project)
- All config via `android/gradle.properties`, `ios/Podfile`

**Production:**

- Same Gradle properties; no runtime env vars needed
- Keystore: `android/debug.keystore` for debug builds only
- No API keys or secrets committed (MIT-licensed, no commercial services in v1)

---

_Integration audit: 2026-12-15_
_Update when adding/removing external services_
