# Phase 02: Audio Core + Import - Research

**Researched:** 2026-12-18  
**Confidence:** HIGH

## Technical Approach

### Document Picker Integration

| Aspect                 | Implementation                             | Notes                                                                                  |
| ---------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- |
| Library                | `react-native-document-picker`             | Active maintenance; supports iOS and Android SAF                                       |
| Android URI resolution | `contentResolver.openInputStream(uri)`     | Requires `READ_EXTERNAL_STORAGE` permission (or `MANAGE_DOCUMENTS` for scoped storage) |
| iOS UTType constants   | `public.mp3`, `public.audio`, `public.mp3` | Use `UTTypeIdentifiers` to filter supported formats                                    |
| Supported formats      | MP3, FLAC, M4A, WAV                        | `types: [documentPickerConfig.types.allFiles]` as fallback                             |

### Playback Architecture

| Component             | Library                            | Key Configuration                                                              |
| --------------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| Main playback         | `react-native-track-player` v4.1.2 | Exact version for RNTP v4 compatibility; Hermes enabled, New Architecture off  |
| Queue management      | `react-native-track-player`        | `setQueue` with `repeat`/`shuffle` modes; `seekTo` for position                |
| Background playback   | `react-native-track-player`        | `updateMetadata`; `setPlaylist`; notification/lock screen updates              |
| Interruption handling | `react-native-track-player`        | Listen for `interruption` events; `setAudioFocus`; iOS AVAudioSession category |

### MMKV Queue Persistence

| Data               | Key            | Persistence                                      |
| ------------------ | -------------- | ------------------------------------------------ |
| Last song ID       | `lastSongId`   | MMKV `set` / `get`                               |
| Last position (ms) | `lastPosition` | MMKV `set` / `get` on play/pause/seek            |
| Volume             | `volume`       | MMKV `set` / `get` on volume change              |
| Shuffle mode       | `shuffle`      | MMKV `set` / `get`; toggle button state          |
| Repeat mode        | `repeat`       | MMKV `set` / `get`; repeat modes (one, all, off) |

### Search Implementation

| Component       | Library                                   | Details                                                                          |
| --------------- | ----------------------------------------- | -------------------------------------------------------------------------------- |
| Fuzzy search    | `fuse.js`                                 | Debounced search across `title`, `artist`, `album` virtual columns               |
| Search index    | WatermelonDB `search_text` virtual column | Lowercase concatenation: `${title} ${artist} ${album}`.lowercase()               |
| Results display | `FlatList`                                | Fixed row height 72px per CONVENTIONS.STRUCTURE; renders filtered `Song` records |

### Platform Abstraction

| Check         | Implementation                                                  | Export                         |
| ------------- | --------------------------------------------------------------- | ------------------------------ |
| Is Android    | `Platform.OS === 'android'` in `src/core/platform/isAndroid.ts` | `export const isAndroid = ...` |
| Is iOS        | `Platform.OS === 'ios'` in `src/core/platform/isIOS.ts`         | `export const isIOS = ...`     |
| Both exported | via `src/core/platform/index.ts`                                | Re-exports both constants      |

### Known Pitfalls & Constraints

| Issue                                          | Impact                                                                                                         | Mitigation                                                 |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `react-native-track-player` v4.1.2 + RN 0.74.5 | Compatibility confirmed; New Architecture off required                                                         | Keep `newArchEnabled=false` in `android/gradle.properties` |
| iOS Document Picker Info.plist                 | NSDocumentTypeTree supportedUIDeclared required                                                                | Add to `ios/Oxplayer/Info.plist`                           |
| Android SAF runtime permissions                | `READ_EXTERNAL_STORAGE` at app start; `MANAGE_DOCUMENTS` for bulk selection                                    | Request at app launch; show rationale in UI                |
| MMKV key collision with Phase 1                | Phase 1 uses: `lastSongId`, `lastPosition`, `volume`, `shuffle`, `repeat`, `themeChoice`, `sleepTimerDuration` | Phase 2 adds no new MMKV keys ( reuses existing set)       |
| Fuse.js debounce timing                        | Too aggressive → excessive searches; too lazy → poor UX                                                        | 300ms debounce; cancel previous request on new input       |

### Research Gaps / Open Questions

- **iOS AVAudioSession category setup**: Full `AVAudioSessionCategoryPlayback` configuration for background audio interruptions; may require `ios/Podfile` adjustments
- **Android Doze mode audio**: Verifying `react-native-track-player` behavior across API levels 23–34 with Google Play Services
- **Document picker error handling**: Specific error codes from `react-native-document-picker` and user-friendly messaging
- **Headset triple-tap mapping**: Verifying `react-native-track-player` supports custom triple-tap action via `setNotificationVisibility` or custom event handlers

### Resolved Decisions

- **Library choice**: `react-native-document-picker` + `react-native-track-player` v4.1.2 — both actively maintained, compatible with RN 0.74.5, no native linking issues expected
- **Permission strategy**: Request `READ_EXTERNAL_STORAGE` at app startup with rationale; use `MANAGE_DOCUMENTS` only if bulk folder selection is needed (out of scope for v1)
- **Background audio**: Use `react-native-track-player` as the single library for playback, background, notifications, and lock screen; avoid mixing with other audio libraries
- **Search approach**: Use existing WatermelonDB `search_text` virtual column + Fuse.js; no separate search index needed for v1
