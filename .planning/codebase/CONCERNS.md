# Codebase Concerns

**Analysis Date:** 2026-12-15

## Tech Debt

**react-native-track-player v4.1.2 is frozen upstream (EOL risk):**

- Issue: v4.1.2 is the final v4 release; all development moved to v5 (`@rntp/player`) under dual license: free for personal/academic use only; €999/yr for revenue-generating apps. This project is MIT-licensed and may ship commercially (one-time unlock), which would trigger the €999 fee.
- Files: `build_plan.md` §2 (Stack decisions), `features.md` (MVP features depend on RNTP), `build_plan.md` §4 (Phase 4 EQ/crossfade need native bridge regardless)
- Impact: If app ever generates revenue (IAP, Play Store), license fee applies. v4 gaps (EQ, crossfade) need native bridge either way; vendor the v4 source into `vendor/react-native-track-player/` if a device/OS bug needs a fix.
- Fix approach: Pin to 4.1.2 permanently; if/when v5 becomes viable (post-v1.0, non-revenue), migrate. Record license in `docs/ATTRIBUTION.md`. Keep native surface thin (`trackPlayer.ts`) so a future swap stays contained.

**Conflicting monetization docs:**

- Issue: `features.md` says "banner ads (opt-in)" + "cut below #15"; `build_plan.md` §1 says freemium + one-time IAP; `AGENTS.md` invariants say "no ads, no telemetry"; `build_plan.md` §13 Definition of Done says "no hardcoded strings" + "privacy-first; attracts privacy-conscious users/contributors".
- Files: `features.md` (feature tiers), `build_plan.md` §1 (freemium gate), `AGENTS.md` (invariants: no telemetry, privacy-first), `build_plan.md` §13 (Definition of Done)
- Impact: Unclear v1 direction on monetization. If ads go in, conflicts with MIT/open-source mission and AGENTS.md invariants. If IAP goes in, conflicts with `features.md` "banner ads, opt-in" and cuts below #15. If nothing, `features.md` expectations not met.
- Fix approach: Decision needed before v1 scoping. Recommendation: No monetization in v1 (free & open source, matching AGENTS.md invariants). Defer IAP/ads to post-v1 milestone. Update `features.md` to reflect "no ads, no paywall in v1". Remove "banner ads" from `features.md` free-tier row.

**`design.md` is empty (0 bytes):**

- Issue: No visual direction captured; roadmap has no UI contract; `/gsd-ui-phase` cannot produce a UI-SPEC without a design brief.
- Files: `design.md` (0 bytes at repo root)
- Impact: UI work proceeds without constraints; risk of rework when design arrives; `/gsd-ui-phase` has no target to aim at.
- Fix approach: Designate visual direction early. Options: (a) "Dark-first Material" per build_plan §7 token model, (b) "Apple Music-inspired" using CodeWithGionatha as inspiration only, original assets, (c) "Decide later" — but this delays UI phase. Recommend: Choose (a) Dark-first Material as default; write UI-SPEC at `/gsd-ui-phase 1`.

**No CI configured; lint/tsc/jest run manually:**

- Issue: `AGENTS.md` says "No CI, no pre-commit hooks"; `build_plan.md` §0 says CI is a Phase 0 deliverable; these are in conflict. Currently only `npm run lint`, `npx tsc --noEmit`, `npm test` are run manually.
- Files: `AGENTS.md` (No CI, no pre-commit hooks), `build_plan.md` §0 (Phase 0: CI/CD), `package.json` scripts (android, ios, start, lint, test)
- Impact: No automated PR validation; bugs reach main branch more easily; contributor onboarding harder (no `git clone → npm install → npx react-native run-android` + CI pass guarantee).
- Fix approach: Document the deliberate choice: "No CI in v1 — matches AGENTS.md; manual verification only." If CI is desired, it must be added as a post-v1 improvement and `AGENTS.md` amended. Do not add CI now — it would require amending `AGENTS.md` invariants.

**Android scoped storage differences across API levels:**

- Issue: minSdk is 23 (Android 6.0), but READ_MEDIA_AUDIO behaves differently across API 29/30/33/34. API 29 needs `requestLegacyExternalStorage="true"`; API 30+ uses MediaStore + READ_MEDIA_AUDIO; API 33+ adds DocumentPicker for user folders. The RN template's AndroidManifest only has INTERNET permission; storage permissions must be requested at runtime.
- Files: `android/manifest/AndroidManifest.xml` (INTERNET only; no storage permissions), `build_plan.md` §8 (Permissions), `build_plan.md` §9 (iOS Port)
- Impact: App crashes on import if permissions not granted; users confused by permission prompts; scan works differently per API level.
- Fix approach: Document the permission model in `build_plan.md` §8; implement runtime permission request in `src/core/platform/permissions.ts`; test on API 29, 30, 33, 34; add `android.permission.POST_NOTIFICATIONS` if targeting Android 13+; keep DocumentPicker fallback for all levels.

**WatermelonDB migration discipline:**

- Issue: `build_plan.md` §13 Definition of DoD requires "Write migrations for every schema change; test upgrade path"; but initial schema has 50+ columns with no migration plan beyond v1.0. WatermelonDB migrations are versioned; each schema change needs a migration file; upgrading from v1 to v2 must be tested.
- Files: `src/core/database/schema.ts` (50+ columns), `build_plan.md` §13 (Definition of Done), `build_plan.md` §4 (Phase 3: Now Playing UX may add columns)
- Impact: Schema evolution breaks user libraries; data loss on upgrade; hard to add features that change DB structure.
- Fix approach: Write migration files for every schema change; test upgrade path with `watermelondb-cli migrate`; document migration strategy in `docs/architecture.md`; keep initial schema stable for v1; add columns via migrations, not direct schema edits.

**Licensing contamination risk: Auxio (GPL-3.0) and m-inan (no license):**

- Issue: `build_plan.md` §5 explicitly states: "Never copy, translate, port, or derive from source code, layouts, tests, strings, assets, or constants from Auxio (GPL-3.0) or m-inan (no license file)." AGENTS.md invariants say "No code from Auxio or m-inan." But public behavior/README may identify requirements. The feature provenance matrix lists these as concept references only.
- Files: `build_plan.md` §5 (feature provenance matrix), `build_plan.md` §4 (Why not fork?), `CONCERNS.md` (this file)
- Impact: If code is copied from GPL'd Auxio, the project becomes GPL-3.0 licensed, which "limits commercial adoption" per build_plan.md. If code is copied from m-inan (no license), legal reuse is unclear; best to implement from RNTP/MMKV documentation instead.
- Fix approach: Audit every external reference before code copy; never copy Auxio or m-inan source; if code pattern is needed, reimplement from documentation; record provenance in `docs/ATTRIBUTION.md`; enforce via code review checklist.

## Known Bugs

**None yet — zero application code written.**

## Security Considerations

**No secrets or API keys in v1.** App is offline-only, MIT-licensed, no commercial services.

**Permission handling at runtime is the main surface area.** Storage permissions (READ_MEDIA_AUDIO, POST_NOTIFICATIONS) must be requested and gracefully handled if denied. No API keys, no webhooks, no external auth in v1.

## Performance Bottlenecks

**None yet — zero application code written.** Foresight risks documented in CONCERNS.md tech debt section.

## Fragile Areas

**RNTP v4 event handler stability:** RNTP v4 is frozen; any bug in event handling (headset button, notification, lock screen) cannot be patched upstream. Mitigation: keep native surface thin (`trackPlayer.ts`); vendor v4 source if a fix is needed; test on multiple devices/API levels.

**WatermelonDB schema changes:** Any change to the 50+ column schema requires a migration file; missing migrations = data loss. Mitigation: write migrations for every change; test upgrade paths; keep initial schema stable.

**Permission prompt flow:** Runtime permission requests for READ_MEDIA_AUDIO must handle all three outcomes (granted, denied permanently, denied temporarily). Mitigation: implement robust permission flow in `src/core/platform/permissions.ts`; test all three outcomes.

## Scaling Limits

**50k-track WatermelonDB ceiling:** build_plan.md §13 specifies 10k songs at 60fps; WatermelonDB can handle 50k+ rows with lazy loading but memory pressure grows. Mitigation: resize artwork to 400px on import; LRU cache: max 200 images in memory; clear cache on AppState background > 5min; batch inserts: database.action(() => { songs.forEach(s => Song.create(s)) }).

**Mental model: "Offline-only, no network calls for core playback."** If user expectation shifts to streaming, architecture would need significant rework. Mitigation: build offline-first from day one; streaming is post-v1 feature.

## Dependencies at Risk

**react-native-track-player v4.1.2 frozen upstream:**

- Risk: No patches; v5 has commercial licensing; gaps (EQ, crossfade) need native bridge either way.
- Impact: If a device/OS bug needs a fix, vendor the v4 source; keep native surface thin.
- Migration path: v5 (`@rntp/player`) not viable until post-v1.0 and non-revenue, or if €999/yr license is accepted.

**WatermelonDB SQLite native module:**

- Risk: Platform-specific builds; iOS sandbox limits; Android API level compatibility.
- Impact: Build failures on new OS versions; migration between WatermelonDB versions.
- Mitigation: test on API 23–34; keep schema changes minimal; write migrations.

## Missing Critical Features

**No ad/analytics infrastructure in v1.** App is offline-only, MIT-licensed, privacy-first. If ads or analytics are desired, they are post-v1 features.

**No equalizer UI in v1.** RNTP v4 has no `setEqualizer()` API; equalizer needs native Android bridge (feasibility spike, Phase 4). Not in v1 scope.

**No crossfade in v1.** RNTP v4 has no crossfade API; requires native extension. Not in v1 scope.

**No Shazam/SoundID-style auto-tagging beyond MusicBrainz.** MusicBrainz API covers metadata + artwork; Last.fm only for scrobbling. More exhaustive auto-tagging is post-v1.

**No Wear OS, iOS widgets, CarPlay/Android Auto.** These are post-v1 features (build_plan.md Phases 5–6).

## Test Coverage Gaps

**Full import → play → background → resume flow:** Only the stock RN test (`__tests__/App.test.tsx` renders correctly) exists. No integration test for the critical path from document picker through background playback. Mitigation: add integration test after v1 core is stable; prioritize for Phase 1 verification.

**RNTP v4 event handling (headset, notification, lock screen):** No tests exist; these are the most critical user-facing behaviors. Mitigation: add manual test checklist; add unit tests for `usePlayer` hook logic once v1 core is stable.

**Permission prompt flow (all three outcomes):** No tests. Mitigation: add manual test; add unit tests for permission logic.

---

_Concerns audit: 2026-12-15_
_Update as issues are fixed or new ones discovered_
