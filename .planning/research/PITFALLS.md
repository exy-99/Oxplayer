# Pitfalls Research

**Domain:** Offline-first React Native music player  
**Researched:** 2026-12-15  
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: react-native-track-player v4.1.2 is frozen upstream (EOL risk)

**What goes wrong:**  
v4.1.2 is the final v4 release; all development moved to v5 (`@rntp/player`) under a dual license: free for personal/academic use only; €999/yr for any revenue-generating app. This project is MIT-licensed and may ship commercially (one-time unlock), which would trigger the €999 fee. Additionally, RNTP v4 has no `setEqualizer()` API and no crossfade API — both need native Android work regardless. If a device/OS bug needs a fix, the library cannot be patched upstream; the native surface (`trackPlayer.ts`) must be vendorable.

**Why it happens:**  
The library is pinned to 4.1.2 per `build_plan.md` §2 rationale; v5's commercial licensing makes it unsuitable for a potentially revenue-generating MIT project; the gaps (EQ, crossfade) were always going to need native bridges.

**How to avoid:**  
Pin to `4.1.2` exact in `package.json` (`npm install --save-exact react-native-track-player@4.1.2`); vendor the v4 source into `vendor/react-native-track-player/` if a device/OS bug needs a fix; keep the native surface thin (`trackPlayer.ts`) so a future v5-or-custom-engine swap stays contained; document the license rationale in `docs/ATTRIBUTION.md`; audit dependency licenses before each release.

**Warning signs:**

- New RNTP release announced (check `https://rntp.dev/pricing` and `https://github.com/doublesymmetry/react-native-track-player`);
- A device/OS version where audio cuts out and no JS fix exists;
- `npm ls react-native-track-player` shows anything other than exact `4.1.2`.

**Phase to address:**  
Phase 1 (v1 core) — pin and document; Phase 4 (post-v1) — evaluate v5 migration path if commercial licensing is acceptable, or build custom native engine.

---

### Pitfall 2: Android scoped storage permission model differences across API levels

**What goes wrong:**  
minSdk is 23 (Android 6.0), but `READ_MEDIA_AUDIO` behaves differently across API 29/30/33/34. API 29 needs `requestLegacyExternalStorage="true"` in the manifest; API 30+ uses `MediaStore` queries + `READ_MEDIA_AUDIO`; API 33+ adds `DocumentPicker` for user folders requesting specific roots. The AndroidManifest currently only has `INTERNET` permission; runtime permission requests for `READ_MEDIA_AUDIO` must handle all three outcomes (granted, denied permanently, denied temporarily). If permissions are not granted, the app crashes on import.

**Why it happens:**  
The RN template default doesn't include storage permissions; the project minSdk 23 is below many modern APIs where the permission model changed; runtime permission flow was not implemented.

**How to avoid:**  
Add runtime permission request in `src/core/platform/permissions.ts`; request `READ_MEDIA_AUDIO` + `FOREGROUND_SERVICE` + `POST_NOTIFICATIONS` (Android 13+) at app startup; handle all three outcomes: if granted → proceed with scan; if denied permanently → show explanatory screen + DocumentPicker fallback; if denied temporarily → retry later; add `android:requestLegacyExternalStorage="true"` for API 29 compatibility; test on API 29, 30, 33, 34.

**Warning signs:**

- App crashes on import on devices API 29+;
- Permission prompt shows never-ask-again and user denied;
- Log shows `SecurityException: Permission denied for reading media`;
- `adb shell pm list permissions` shows `READ_MEDIA_AUDIO` not granted.

**Phase to address:**  
Phase 1 (v1 core) — implement permission flow; test on API 29, 30, 33, 34; DocumentPicker fallback for all levels.

---

### Pitfall 3: WatermelonDB migration discipline

**What goes wrong:**  
`build_plan.md` §13 Definition of DoD requires "Write migrations for every schema change; test upgrade path"; but initial schema has 50+ columns with no migration plan beyond v1.0. If a schema change is made without a migration file, upgrading from v1 to v2 breaks user libraries and can cause data loss. WatermelonDB migrations are versioned; each schema change needs a migration file; upgrading from v1 to v2 must be tested.

**Why it happens:**  
The pressure to ship fast; migration files are an afterthought; the initial schema is large (50+ columns) and seems "final"; the cost of writing migrations seems high relative to the immediate benefit.

**How to avoid:**  
Write a migration file for every schema change using `watermelondb-cli migrate`; test the upgrade path: `watermelondb-cli migrate --from v1 --to v2`; keep the initial schema stable for v1; add columns via migrations, not direct schema edits; document migration strategy in `docs/architecture.md`; include migration testing in the Definition of Done checklist.

**Warning signs:**

- Developer adds a column to `schema.ts` without creating a migration file;
- `watermelondb-cli migrate` errors or produces unexpected schema;
- User upgrades app and library data is corrupted or lost;
- `build_plan.md` §13 Definition of DoD checklist item " migrations written" is ❌.

**Phase to address:**  
Phase 1 (v1 core) — write migration files from the start; include migration testing in Definition of Done; keep initial schema stable; Phase 2+ — continue migration discipline.

---

### Pitfall 4: Conflicting monetization docs

**What goes wrong:**  
`features.md` says "banner ads (opt-in)" + "cut below #15"; `build_plan.md` §1 says freemium + one-time IAP; `AGENTS.md` invariants say "no ads, no telemetry"; `build_plan.md` §13 Definition of Done says "no hardcoded strings" + "privacy-first; attracts privacy-conscious users/contributors". These are unresolved doc conflicts.

**Why it happens:**  
The project evolved with multiple source documents that didn't align on the monetization strategy; the open-source MIT mission conflicts with ad-based monetization; the freemium gate in `build_plan.md` §1 assumes a revenue model that `features.md` and `AGENTS.md` work against.

**How to avoid:**  
Decision needed before v1 scoping: recommend "No monetization in v1 (free & open source, matching AGENTS.md invariants)". Defer IAP/ads to a later milestone. Update `features.md` to reflect "no ads, no paywall in v1". Remove "banner ads" from `features.md` free-tier row. Record the decision in PROJECT.md Key Decisions and `docs/ATTRIBUTION.md`. All three doc sets (`features.md`, `build_plan.md`, `AGENTS.md`) should converge on the same v1 monetization stance.

**Warning signs:**

- `features.md` free-tier row includes "banner ads (opt-in)";
- `build_plan.md` §1 freemium gate is discussed in v1 context;
- Team members suggest ads or IAP for v1;
- `AGENTS.md` invariants are violated ("no telemetry", "privacy-first").

**Phase to address:**  
Phase 1 (v1 initialization) — converge all three doc sets on "no ads, no paywall in v1"; update `features.md`; record decision in PROJECT.md Key Decisions; post-v1 — reevaluate freemium gate if revenue is needed.

---

### Pitfall 5: design.md is empty (0 bytes) — no visual direction

**What goes wrong:**  
`design.md` is 0 bytes at repo root; no UI contract, no visual direction, no screen specifications; `/gsd-ui-phase` cannot produce a UI-SPEC without a design brief; risk of rework when design arrives; UI work proceeds without constraints.

**Why it happens:**  
No design brief was captured at project init; the visual design decision was deferred; `AGENTS.md` invariants don't mandate a design doc at init, but the workflow cost of "decide later" is higher than deciding early.

**How to avoid:**  
Choose visual direction early: (a) "Dark-first Material" per `build_plan.md` §7 token model (colors/spacing/radii/typography), light + AMOLED variants; (b) "Apple Music-inspired" using CodeWithGionatha as inspiration only, original assets; (c) "Decide later" — but this delays UI phase. Recommendation: Choose (a) Dark-first Material as default; write UI-SPEC at `/gsd-ui-phase 1`. Record the choice in PROJECT.md Key Decisions.

**Warning signs:**

- `/gsd-ui-phase 1` has no design contract to work against;
- UI components are built without token constraints;
- Color system is ad-hoc; spacing is inconsistent;
- Team asks "what should the UI look like?" at phase transition.

**Phase to address:**  
Phase 1 (v1 initialization) — choose visual direction; write design brief; UI-SPEC at `/gsd-ui-phase 1`; record choice in PROJECT.md; post-v1 — reassess if design needs evolve.

---

### Pitfall 6: No CI configured; lint/tsc/jest run manually

**What goes wrong:**  
`AGENTS.md` says "No CI, no pre-commit hooks"; `build_plan.md` §0 says CI is a Phase 0 deliverable; these are in conflict. Currently only `npm run lint`, `npx tsc --noEmit`, `npm test` are run manually. No automated PR validation; bugs reach main branch more easily; contributor onboarding harder (no `git clone → npm install → npx react-native run-android` + CI pass guarantee).

**Why it happens:**  
The project started without CI; the invariants in `AGENTS.md` explicitly say no CI; `build_plan.md` Phase 0 is a future goal; adding CI now would require amending `AGENTS.md` invariants.

**How to avoid:**  
Document the deliberate choice: "No CI in v1 — matches AGENTS.md; manual verification only." If CI is desired, it must be added as a post-v1 improvement and `AGENTS.md` amended. Do not add CI now — it would require amending `AGENTS.md` invariants. If CI is added, the verification order becomes: `npm run lint → npx tsc --noEmit → npm test` in a GitHub Actions workflow on every PR; `android.yml` build APK; `release.yml` auto-release on tag.

**Warning signs:**

- PR merged without `npm run lint` passing;
- `npx tsc --noEmit` errors not caught before merge;
- `npm test` failures not caught on PR;
- Contributor opens PR that breaks the build and it goes undetected.

**Phase to address:**  
Phase 1 (v1 initialization) — document the deliberate choice: "No CI in v1 — matches AGENTS.md invariants; manual `npm run lint → npx tsc --noEmit → npm test` verification order"; post-v1 — if CI is desired, amend `AGENTS.md` and add GitHub Actions workflows; do not add CI now to avoid invariants conflict.

---

### Pitfall 7: iOS sandbox blocks auto-scan; manual import only

**What goes wrong:**  
iOS sandbox makes auto-scan impossible; iPhone users must manually import files via Document Picker; no background scanner; the project is Android-first and iOS is deferred, but the UX gap should be documented from day one; iOS users expect "just work" scanning.

**Why it happens:**  
The project is Android-first (minSdk 23, compile/target 34, Kotlin 1.9.22); iOS is present but never exercised on this Linux build host; `react-native-fs` on iOS uses Document Picker only; `MediaStore` equivalent does not exist on iOS; Auto-scan requires scoped storage API that iOS doesn't have.

**How to avoid:**  
Document the UX gap from day one: iOS manual import only; no auto-scan; design Document Picker UX from day one; keep the Android scanner (`src/features/library/services/scanner.ts`) Android-gated with `isAndroid` check; iOS contributors only touch `ios/`; note in `build_plan.md` §9 that iOS port preparation includes "Design UX for manual import from day one"; iOS folder is unbuildable on this Linux box and untested; remind contributors: iOS sandbox makes auto-scan impossible.

**Warning signs:**

- iOS contributor attempts auto-scan and hits sandbox error;
- User on iOS tries import and there's no Document Picker flow;
- `build_plan.md` §9 iOS port preparation is not followed;
- No `isIOS` guard in scanner code.

**Phase to address:**  
Phase 1 (v1 initialization) — document the UX gap; implement Document Picker flow from day one; Android-gate scanner with `isAndroid`; iOS port preparation notes in `build_plan.md` §9; post-v1 — reevaluate if iOS auto-scan becomes feasible (it doesn't — sandbox is fundamental).

---

### Pitfall 8: Permission prompt flow incomplete (all three outcomes not handled)

**What goes wrong:**  
Runtime permission requests for `READ_MEDIA_AUDIO` must handle all three outcomes (granted, denied permanently, denied temporarily). If only "granted" and "denied permanently" are handled, the app misbehaves when user temporarily denies (e.g., during a phone call, then grants later). The permission flow must also request `POST_NOTIFICATIONS` (Android 13+) and `FOREGROUND_SERVICE`; if any are missing, background audio fails.

**Why it happens:**  
Permission flow was implemented with only the "granted" path; the "denied permanently" path shows a rude exit; the "denied temporarily" path is unhandled; `POST_NOTIFICATIONS` and `FOREGROUND_SERVICE` are not requested.

**How to avoid:**  
Implement robust permission flow in `src/core/platform/permissions.ts`; request all needed permissions at once; handle all three outcomes: granted → proceed with scan; denied permanently → show explanatory screen with DocumentPicker fallback; denied temporarily → retry later (e.g., on next app launch); request `FOREGROUND_SERVICE` + `POST_NOTIFICATIONS` (Android 13+) along with `READ_MEDIA_AUDIO`; log permission outcomes; test all three outcomes on emulators/devices for API 29, 30, 33, 34.

**Warning signs:**

- App misbehaves after user temporarily denies then later grants permission;
- Background audio stops working after OS update changes permission UI;
- Log shows permission request without outcome handling;
- `POST_NOTIFICATIONS` permission not requested on Android 13+;
- User exits the permission screen confused.

**Phase to address:**  
Phase 1 (v1 core) — implement full permission flow with all three outcomes; request `FOREGROUND_SERVICE` + `POST_NOTIFICATIONS`; test on API 29, 30, 33, 34; Phase 1 complete.

---

### Pitfall 9: "Looks Done But Isn't" — Common omissions

**What goes wrong:**  
Features that appear complete but are missing critical pieces, verified during phase transitions.

**Common omissions:**

- [ ] **Headset custom actions not mapped:** Double-tap maps to play/pause, but triple-tap mapping is missing or maps to wrong action; `build_plan.md` §4: "Add custom double/triple-tap handling (play/pause, next, previous)" — verify all three actions are mapped.
- [ ] **Queue does not survive app kill:** MMKV persistence not implemented; Zustand store only → position lost on app termination; verify: kill app via recent apps, reopen, queue position is remembered.
- [ ] **Background audio killed by OS:** Foreground service not properly configured; `START_STICKY` not set; OS kills service in Doze mode; verify: put app in background, wait for Doze, resume — audio should resume.
- [ ] **TalkBack / accessibility labels missing:** No content descriptions on interactive elements; Definition of DoD: "Accessibility: TalkBack labels, content descriptions, scalable text"; verify TalkBack can navigate and describe all screens.
- [ ] **No memory leak after 1 hour profiling:** Profile in Flipper; memory grows linearly; not fixed; verify: 1-hour playback in Flipper; memory should not grow unboundedly.
- [ ] **10k songs = memory crash not tested:** Generated 10k-track list; profile memory; 60fps at 10k items list; verify.
- [ ] **Unit tests for pure logic (≥80% coverage):** Definition of DoD: "Unit tests for pure logic (matcher, parser, playlist rules) — ≥ 80% coverage"; verify pure logic has tests.
- [ ] **Integration test for critical path (import → play → background → resume):** No end-to-end test; verify the full critical path works.
- [ ] **Source revision and reuse method recorded in docs/ATTRIBUTION.md:** No provenance recorded; Definition of DoD: "Source revision and reuse method recorded in docs/ATTRIBUTION.md; required notices added to THIRD_PARTY_NOTICES.md"; verify.
- [ ] **Dependency/API license and terms rechecked; no code or assets copied from GPL or unlicensed references:** Last release check was old; verify before each release.

**Recovery Strategies:** When pitfalls occur despite prevention, how to recover.

| Pitfall                                 | Recovery Cost | Recovery Steps                                                                                                                   |
| --------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Headset custom actions not mapped       | LOW           | Map the missing action; test on device; update `background.ts` event handlers                                                    |
| Queue does not survive app kill         | MEDIUM        | Implement MMKV persistence in `useQueue`; test kill+reopen; verify persistence                                                   |
| Background audio killed by OS           | MEDIUM        | Configure foreground service with `START_STICKY`; add wake lock; test Doze mode; fix service config                              |
| TalkBack / accessibility labels missing | LOW           | Add content descriptions; rerun accessibility inspector; update all `<AccessibilityRole>` and `accessibilityLabel`               |
| No memory leak after 1 hour             | HIGH          | Profile in Flipper; find leak; fix; may require refactoring state management                                                     |
| 10k songs = memory crash                | HIGH          | Resize artwork to 400px on import; LRU cache max 200 images; batch inserts; `removeClippedSubviews`; test with generated data    |
| Unit tests for pure logic               | LOW           | Write missing tests; aim for ≥80% on pure logic modules; add to CI if/when CI is added                                           |
| Integration test for critical path      | MEDIUM        | Write end-to-end test; use detox or manual test script; run through import → play → background → resume                          |
| Attribution not recorded                | LOW           | Record source revision + reuse method in `docs/ATTRIBUTION.md`; add third-party notices to `THIRD_PARTY_NOTICES.md`; tag release |

---

### Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall                               | Prevention Phase                                                                                                 | Verification                                                                                                                                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Track-player v4 EOL risk              | Phase 1 (v1 init) — pin + document + vendor source                                                               | `npm ls react-native-track-player` = exact `4.1.2`; `docs/ATTRIBUTION.md` has license rationale; Phase 1 complete                                              |
| Scoped storage permission model       | Phase 1 (v1 core) — implement permission flow + DocumentPicker fallback                                          | Test on API 29, 30, 33, 34; all three outcomes handled; DocumentPicker works on all levels; `permissions.ts` is complete                                       |
| WatermelonDB migration discipline     | Phase 1 (v1 core) — write migrations from start; test upgrade path                                               | `watermelondb-cli migrate` succeeds from v1→v2; migration files exist for every schema change; Definition of DoD ✓                                             |
| Conflicting monetization docs         | Phase 1 (v1 init) — converge all three doc sets on "no ads, no paywall in v1"; update `features.md`              | `features.md` free-tier row has no banner ads; PROJECT.md Key Decisions: "No monetization in v1"; `AGENTS.md` invariants preserved; all three doc sets aligned |
| design.md empty → no visual direction | Phase 1 (v1 init) — choose visual direction; UI-SPEC at `/gsd-ui-phase 1`                                        | Visual direction recorded in PROJECT.md Key Decisions; UI-SPEC produced at `/gsd-ui-phase 1`; design brief exists; UI work has constraints                     |
| No CI configured                      | Phase 1 (v1 init) — document deliberate choice; post-v1 if CI desired                                            | `AGENTS.md` invariants preserved ("no CI, no pre-commit hooks"); manual verification order documented; post-v1: amend `AGENTS.md`, add GitHub Actions          |
| iOS sandbox blocks auto-scan          | Phase 1 (v1 init) — document UX gap; Document Picker from day one; Android-gate scanner                          | iOS manual import only documented; `isAndroid` guard in scanner; `build_plan.md` §9 iOS port preparation followed; no auto-scan claimed                        |
| Permission prompt flow incomplete     | Phase 1 (v1 core) — implement full flow with all three outcomes; request POST_NOTIFICATIONS + FOREGROUND_SERVICE | All three outcomes handled on API 29-34; `permissions.ts` complete; test emulators/devices; no "temporary deny" memory bug                                     |
| Looks Done But Isn't checklist        | Phase 1+ (throughout) — verify before phase transition                                                           | All checklist items ✓ before moving to next phase; phase transition gate rejects if any ✗ items remain; Definition of DoD gate                                 |

---

## Technical Debt Patterns

| Shortcut                                     | Immediate Benefit                               | Long-term Cost                                                                                                                                       | When Acceptable                                                                                                                                                            |
| -------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNTP v4 pinned without vendor plan           | Quick setup; no immediate decision              | If v5 commercial licensing becomes enforced, project cannot ship commercially without €999/yr; gaps (EQ, crossfade) remain unaddressed               | ONLY if/when project definitively becomes non-revenue and v5 migration is acceptable; otherwise: vendor v4 source always                                                   |
| WatermelonDB schema change without migration | Fast schema edit; immediate feature             | User data loss on upgrade; corrupted library; hard to add features that change DB structure; migration cost balloons over time                       | NEVER acceptable after v1 ship; write migrations from the start; acceptable only during active v1 development if migration is trivial (column addition only, no data loss) |
| No permission flow (only granted path)       | Faster UI setup; fewer code lines               | App misbehaves after user temporarily denies then grants; bad UX on OS updates; 1-star reviews; support tickets                                      | NEVER acceptable; all three outcomes must be handled; the code cost is minimal (~30 lines)                                                                                 |
| No MMKV persistence for playback state       | No persistence code to write; immediate feature | User app restart → lose position; start from track 1 always; users expect "remember last song"; uninstalls/reinstalls = data loss                    | NEVER acceptable; MMKV is free, synchronous, no native modules; ~20 lines to add                                                                                           |
| design.md empty → decide later               | No design time invested upfront                 | UI rework when design arrives; inconsistent theming; inaccessible; contributor onboarding harder; "decide later" costs 3-5x more than deciding early | ACCEPTABLE only for prototype/hackathon; for any project aiming at sustainability: decide early                                                                            |

---

## Integration Gotchas

| Integration                      | Common Mistake                                                                                                                              | Correct Approach                                                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **MusicBrainz API**              | Hardcoding API keys; no caching; rate limit exhaustion; no local fallback                                                                   | Use env var-free approach (MIT open source, no secrets); cache aggressively; exponential backoff; local fallback; pluggable fetchers interface; attribution per MusicBrainz guidelines; never commit secrets |
| **Last.fm scrobbling**           | No offline queue; every scrobble is a real-time HTTP call; batch submit not implemented; WiFi trigger missing                               | Implement offline queue in MMKV; batch submit when online; WiFi network detect; `react-native-netinfo` or `AppState` + online check; `src/features/stats/services/scrobbler.ts`                              |
| **React Native Track Player v4** | API floating (not pinned); upgrading to v5 without license check; using `@rntp/player` commercially; missing native bridge for EQ/crossfade | Pin exact `4.1.2`; vendor v4 source if fix needed; never upgrade to v5 for commercial app without €999/yr; native bridge for EQ/crossfade is separate work either way                                        |
| **WatermelonDB**                 | No migration files; schema change directly in `schema.ts`; upgrading breaks user libraries                                                  | Write migration files from day 1; `watermelondb-cli migrate`; test upgrade path; keep initial schema stable; add columns via migrations                                                                      |
| **react-native-fs**              | Auto-scanning on iOS (sandbox crash); not gating behind `isAndroid`; requesting permissions not needed for iOS                              | Android: RNFS + MediaStore hybrid; iOS: Document Picker only; `import { isAndroid, isIOS } from '@oxplayer/platform'`; never auto-scan on iOS; Document Picker fallback for all levels                       |
| **Theme system**                 | Hardcoded colors in components; no ThemeContext usage; AMOLED token not applied                                                             | All colors go through `ThemeContext` + tokens; `react-native-image-colors` extracts accent from art; AMOLED token variant `#000000`; never hardcode `// #000000` in screen components                        |

---

## Performance Traps

| Trap                                 | Symptoms                                                                                          | Prevention                                                                                                                                                                                                             | When It Breaks                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Artwork memory leak**              | 50k album arts at full resolution → OOM crash; app killed by OS; `onLowMemory` callback           | Resize to 400px on import; LRU cache: max 200 images in memory; clear cache on `AppState` background > 5min; `removeClippedSubviews` on FlatList                                                                       | At 50k+ tracks without resize; LRU overflow; background > 5min without cache clear             |
| **List scrolling jank at 10k items** | 60fps drops; frame drops; animation stutter; `onScreen` elements white                            | `getItemLayout` (72px row height); `windowSize={7}`; `initialNumToRender={12}`; `maxToRenderPerBatch={8}`; `removeClippedSubviews={true}`; `React.memo` on row component; images `resizeMode="cover"`, max 400px width | FlatList without these props; images > 400px; no `React.memo` on complex row                   |
| **Batch insert performance**         | 100 songs/sec insert benchmark; but 5k songs in one action → UI freeze; main thread blocked       | `database.action(() => { songs.forEach(s => Song.create(s)) })`; but chunk at 500 per action; or use `database.bulkInsert` if available; progress UI during scan                                                       | Scanning 5k+ tracks in single action without chunking; main thread blocked > 100ms             |
| **Hermes JSC international variant** | +6MiB per architecture; larger AAB; i18n not needed; bloat                                        | Use default JSC variant (not international); `jscFlavor = 'org.webkit:android-jsc:+'` in `android/gradle.properties`; only switch if ICU i18n library is needed                                                        | Switching to international JSC variant without i18n need; +6MiB × 4 architectures = +24MiB AAB |
| **Memory leak from event listeners** | App open → background → foreground; listener not removed; memory grows each cycle; eventually OOM | `AppState` listener cleanup; `useEffect` cleanup; unsubscribe from RNTP events on unmount; test 3-cycle app lifecycle                                                                                                  | App lifecycle not managed; listeners not cleaned up; 10+ app cycles without cleanup            |

---

## Security Mistakes

| Mistake                                      | Risk                                                                                        | Prevention                                                                                                                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No runtime permission handling**           | App crashes on import if permission denied; user confusion; 1-star reviews                  | Implement full permission flow with all three outcomes; explanatory screen for permanent deny; DocumentPicker fallback                                                            |
| **Hardcoded strings without i18n readiness** | Future i18n debt; inconsistent UI text; hard to localize; Definition of DoD violation       | All new strings use key pattern from day 1; even v1 strings use `t('key')` pattern; i18n can be added later without code rewrites                                                 |
| **No attribution for third-party code**      | GPL contamination risk; license violation; legal risk; Definition of DoD violation          | Record source revision + reuse method in `docs/ATTRIBUTION.md`; add third-party notices to `THIRD_PARTY_NOTICES.md`; audit before each release; never copy Auxio or m-inan source |
| **Background service without wake lock**     | Audio stops when user locks phone; OS kills service in Doze mode; user experience breakdown | Wake lock during active playback; `START_STICKY` service; test Doze mode; verify audio survives lock + unlock cycle                                                               |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces. Verify these before any phase transition:

- [ ] Headset custom actions mapped (double/triple-tap → play/pause/next/previous)
- [ ] Queue survives app kill (MMKV persistence + Zustand store)
- [ ] Background audio killed by OS (foreground service + wake lock + START_STICKY; Doze test)
- [ ] TalkBack / accessibility labels (content descriptions, scalable text)
- [ ] No memory leak after 1 hour playback (profile in Flipper; 60fps at 10k items)
- [ ] 10k songs memory test (generated data; profile; memory stable)
- [ ] Unit tests for pure logic (≥80% coverage on matcher, parser, playlist rules)
- [ ] Integration test for critical path (import → play → background → resume)
- [ ] Source revision and reuse method recorded in `docs/ATTRIBUTION.md`
- [ ] Dependency/API license and terms rechecked; no GPL/unlicensed code copied
- [ ] All of the above ✓ before phase transition

---

## Sources

- `build_plan.md` — Risk Register (§11); feature provenance matrix (§5); stack decisions (§2); freemium gate (§1); Definition of Done (§13); phases 0–6
- `features.md` — MVP #1–11, Phase 2–4 feature tiers; free vs. premium gate
- `AGENTS.md` — Invariants: no CI, no pre-commit hooks; no telemetry; privacy-first; MIT license; app name invariants; verification order
- `build_plan.md` §2 — Stack decisions (RNTP 4.1.2, Hermes, New Arch off, minSdk 23, compile/target 34, Kotlin 1.9.22)
- `build_plan.md` §4 — Why not fork? Auxio GPL-3.0, m-inan no license; reference boundaries
- `build_plan.md` §5 — Feature provenance matrix; reuse modes; license boundaries; concepts only from Auxio/m-inan
- `build_plan.md` §7 — Theme architecture; contributor-friendly features; multi-UI from day 1
- `build_plan.md` §9 — iOS port preparation; CocoaPods bounds; iOS sandbox auto-scan impossible
- `build_plan.md` §11 — Risk Register; all risks documented
- `build_plan.md` §13 — Definition of Done; per-feature checklists; 13 items
- `AGENTS.md` — Local commands; invariants; boundaries; success criteria; verification order
- `https://developer.android.com/training/data-storage` — Android Scoped Storage; API level differences
- `https://rntp.dev/docs/api/functions/player` — RNTP v4 API signatures (v4 git branch)
- `https://rntp.dev/pricing` — v5 pricing (why v4 selected)
- `https://musicbrainz.org/doc/Development/XML_Web_Service/Version_2` — MusicBrainz API terms
- `https://lrclib.net/api` — LrcLib API
- `https://choosalicense.com/licenses/mit/` — MIT License terms
- `https://reactnative.dev/docs/performance` — RN performance guidelines
- `https://github.com/doublesymmetry/react-native-track-player/tree/v4` — RNTP v4 source (frozen)

---

_Pitfalls research for: Offline-first React Native music player_  
_Researched: 2026-12-15_
