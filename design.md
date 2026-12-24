# Oxplayer — DESIGN.md

> **Status:** Design contract, v1.0 — December 15, 2026
> **Authority:** Create. The repository has no UI code yet (`AGENTS.md`), so this document *is* the visual authority until the first implementation lands.
> **Companions:** `PROJECT_MASTER.md` owns product facts, architecture and constraints. `features.md` owns scope order. This file owns **look, motion, interaction and customization** — nothing here overrides a product/technical decision; where they touch, the stricter rule wins.
> **Platform:** Android-first (API 24–34), React Native 0.74.x, Reanimated 3, Gesture Handler, RNTP v4.
> **Scope:** Android phone + tablet. iOS port rules noted where they differ.

---

## Contents

1. [Direction](#1-direction)
2. [Ten design laws](#2-ten-design-laws)
3. [Color](#3-color)
4. [Typography](#4-typography)
5. [Space, shape, elevation](#5-space-shape-elevation)
6. [Liquid Glass material](#6-liquid-glass-material)
7. [Motion system](#7-motion-system)
8. [UX architecture](#8-ux-architecture)
9. [Screen specifications](#9-screen-specifications)
10. [Component inventory](#10-component-inventory)
11. [Dynamic UI: the customization system](#11-dynamic-ui-the-customization-system)
12. [Accessibility](#12-accessibility)
13. [Performance budgets](#13-performance-budgets)
14. [Implementation map](#14-implementation-map)
15. [Quality gates & verification](#15-quality-gates--verification)
16. [Open decisions](#16-open-decisions)

---

## 1. Direction

### 1.1 Thesis

**Ink and glass. Your music is the only color.**

Oxplayer is an offline library app whose content *is* album art — thousands of images the user chose and curated. A fixed brand palette fights that content. So the app itself is monochrome ink: near-black carbon in dark mode, cool paper in light mode, one accent at a time, and all chromatic energy comes from the artwork.

Glass is not a decoration layered on every card. Glass is a **material for things that float over music**: the mini player, the control dock, the tab bar, the queue sheet, the search field when content scrolls beneath it. Glass is used only where something is genuinely passing underneath, because that is the only condition under which the material communicates anything (depth, continuity, "this stays with you").

The habitual arrangement this direction avoids: the AI-default player — purple gradient hero, frosted card on frosted card, one rounded rectangle per fact, sparkle icons. Oxplayer looks like a piece of audio equipment: quiet, precise, matte, with one lit element.

### 1.2 Visual world

| Axis | Decision |
|---|---|
| Palette | Cool graphite neutrals + one accent (default: **Ivory** `#EDEFF2` in dark, **Ink** `#12151A` in light). Semantic success/warning/error reserved, never reused as accent. |
| Type | System face (Roboto on Android) — a workhorse UI face, no display serif. Tight display tracking, tabular numerals for time. Optional bundled OFL face (see §4.5). |
| Materials | Matte ink surfaces; real frosted glass for floating chrome; a single hairline highlight on glass edges; no drop-shadow halos, no colored glows. |
| Imagery | Album art only. No illustrations, no stock photos, no abstract blobs, no decorative gradients. Artwork is displayed square, never cropped to a circle, never masked into a shape. |
| Iconography | One family, one weight, outline by default, filled only for the active state. |
| Shape | Pill for actions, 16 for containers, 28 for sheets; one stated scale, no ad-hoc radii. |
| Density | Comfortable by default (72dp rows); Compact available as a user setting. |
| Voice | Direct, sentence case, no exclamation marks, no emoji, no "Oops". |

### 1.3 Story (what the user understands in the first 10 seconds)

1. "This is my library, not a store." — no promotional surface anywhere in the first viewport.
2. "It plays instantly." — the mini player carries the current track on every screen.
3. "It knows my files." — format, bitrate and quality are visible where they matter, quietly.
4. "It's mine." — every surface responds to a theme the user can change, including this one.

### 1.4 First viewport (cold start)

```
Cold start → Library (Songs) → mini player only if something was playing
```

- App opens on the last-used tab and scroll position (restored from MMKV after first paint).
- No onboarding carousel, no login, no splash animation. Themed background + wordmark while the DB resolves, then the real list.
- If the library is empty: composed empty state with the primary action **Import music** (see §9.6). Not a blank list, not a modal.
- If a scan is running: a determinate progress row pinned under the header, dismissible to the notification.

### 1.5 Authority

- **Create**, not replace: there is no incumbent visual system.
- Reference boundaries from `PROJECT_MASTER.md` §3 stand: study interaction patterns only. No Apple Music trade dress, no Auxio/MINAN code or layouts. The glass material defined in §6 is original to this project and is **not** a reproduction of any platform's proprietary material.
- No new runtime dependency is authorized by this document. Where a library is missing (blur, bottom sheet), §14 specifies building on what is already installed.

### 1.6 Target and finish

- **Target image:** none generated yet. No UI render exists, so **no 1:1 fidelity claim is made anywhere in this document**.
- **First implementation must produce** a straight-on capture at 1080 × 2400 px (360 × 800 dp @3x), light and dark, for Library / Now Playing / Customize, and compare against §9 before it is considered finished.
- **Finish means:** every screen in §9 reachable, every state in §8.5 exercised, glass tiers verified on a device running API 30 and API 34, motion measured at 60 fps on the slowest supported device, contrast assertions passing in CI.

---

## 2. Ten design laws

Violating one of these is a bug, not a taste disagreement.

1. **One accent at a time.** The accent is derived from the artwork or chosen by the user — never two accents on one screen, never a second hue introduced later in the flow. Semantic colors are not accents.
2. **Glass must have something behind it.** Glass appears only over moving or photographic content, never over a flat surface, never stacked on glass. Maximum two glass surfaces on screen; zero on scrolling lists.
3. **Radii come from the scale.** Actions are pills, containers 16, sheets 28, row artwork 12. No custom radius without a documented reason.
4. **Motion answers to frequency.** 100+ times a day → platform default, zero added animation. Tens a day → under 150 ms. Occasional → standard motion. Delight only on first-run moments.
5. **If a finger was involved, it is a spring.** Grab the live value, hand the release velocity to the spring, project the target from momentum, rubber-band past bounds.
6. **Never animate blur, shadow or layout.** Transform and opacity only. Blur values snap; content moves through them.
7. **Every state exists.** Empty, loading, scanning, error, permission-denied, disabled, offline. A screen with only its happy path is unfinished.
8. **Legibility beats expression.** On glass, the tint floor in §6.3 guarantees 4.5:1 against a pure-white backdrop. A user theme that breaks the floor is *clamped*, not shipped.
9. **No invisible gestures.** Every gesture has a visible equivalent (button, menu item, or documented entry in Settings → Gestures). Gestures accelerate; they never gate.
10. **No dark patterns, no telemetry.** No launch interstitial, no exit prompt, no nag on the sleep timer, no analytics-driven variable UI. Personalization data stays in MMKV on device.

### 2.1 Slop pre-flight (mechanical count)

| Check | Rule | Oxplayer |
|---|---|---|
| Distinct accent hues on a screen | exactly 1 | artwork-derived or user-chosen, one at a time |
| Distinct corner radii | all from §5 scale | 8 / 12 / 16 / 24 / 28 / 999 |
| Emoji in UI chrome | 0 | 0 (icons only) |
| Gradients without a brand reason | 0 | 1 justified use: the scrim under text over artwork (§6.6) |
| Duplicate labels for one intent | 0 | "Play" everywhere, never also "Start" / "Resume" / "Listen" |
| Glass layers per screen | ≤ 2 | mini player + tab bar, or dock + sheet |
| Grey families mixed | 0 | one cool family |

---

## 3. Color

### 3.1 Neutral family

One cool-graphite family. No warm greys anywhere, including the light theme.

**Ink Dark** (default, `ink-dark`)

| Token | Hex | Role |
|---|---|---|
| `bg` | `#0B0C0E` | app background, behind everything |
| `surface` | `#121417` | rows, cards, sheet bodies |
| `surfaceElevated` | `#191C20` | pressed/hovered rows, menus |
| `surfaceSunken` | `#07080A` | wells, scrubber track, inset areas |
| `border` | `#262A30` | 1dp hairlines, dividers at 50% |
| `divider` | `#1E2227` | list separators (inset 76dp) |
| `textPrimary` | `#EDEFF2` | titles, values |
| `textSecondary` | `#A7AEB8` | artist, meta, captions |
| `textDisabled` | `#6B727C` | disabled labels (4.03:1 — never the only cue) |
| `scrim` | `rgba(11,12,14,0.72)` | behind sheets, over artwork for text |

**Ink Light** (`ink-light`)

| Token | Hex | Role |
|---|---|---|
| `bg` | `#F5F6F8` | background |
| `surface` | `#FFFFFF` | rows, cards |
| `surfaceElevated` | `#FFFFFF` + `e2` shadow | menus |
| `surfaceSunken` | `#EDEFF3` | wells, track |
| `border` | `#E1E4E9` | hairlines |
| `textPrimary` | `#12151A` | titles |
| `textSecondary` | `#59616C` | meta |
| `textDisabled` | `#8A929C` | disabled |

**AMOLED** (`amoled`, premium preset): `bg #000000`, `surface #07080A`, `surfaceElevated #101215`, `border #1C1F24`, same text tokens as Ink Dark. Pure black only for `bg`; surfaces lift to `#07080A` so hairline borders remain visible. Disable elevation shadows on AMOLED (invisible anyway) — use borders.

**Paper** (`paper`): `bg #FBFAF7`, `surface #FFFFFF`, `textPrimary #171614`, `textSecondary #5D5A53`. The one warm preset — opt-in only, so the "one grey family" rule holds per theme, not across themes.

**High contrast** (`high-contrast`, accessibility preset): `bg #000000`, `surface #000000`, `border #FFFFFF`, `textPrimary #FFFFFF`, `textSecondary #D6DAE0`, accent forced to `#FFFFFF`, all hairlines 2dp, glass forced to tier 0.

### 3.2 Accent

Default is achromatic — **Ivory** on dark (`#EDEFF2`), **Ink** on light (`#12151A`). Color arrives from album art, or from the user.

| Token | Derivation | Use |
|---|---|---|
| `accent` | artwork dominant / preset / user hex | play button fill, active tab icon+label, playing-row title, progress fill, selection |
| `onAccent` | auto-picked black/white by luminance | text/icon inside an accent fill |
| `accentText` | user color shifted in L until ≥ 4.5:1 on `bg` | accent-colored text on background (never raw user hex) |
| `accentWash` | user color at 12% | selected row background, ripple |
| `accentMuted` | user color at 40% | disabled accent, scrubber buffer |

**Rule:** accent is spent on (1) primary action, (2) active state, (3) progress. Nothing else. Not on headings, not on list chrome, not on borders, not on two elements that compete.

### 3.3 Semantic

| Token | Dark | Light | Notes |
|---|---|---|---|
| `success` | `#3FB27F` | `#1E7F55` | scan complete, import complete |
| `warning` | `#D99A2B` | `#8A5A12` | missing metadata, unsupported codec |
| `error` | `#E5484D` | `#C22B32` | playback failure, permission denied |

Semantic colors always ship with an icon and a text label — never color alone. They are never used as the accent, and never used for decoration.

### 3.4 Artwork-derived accent (premium)

- Extract with `react-native-image-colors` (dominant → average → muted fallback chain), from a 96 px downscaled decode, not the full image.
- Clamp saturation to 45–85% and lightness to 38–68% (dark) / 26–50% (light) so text and fills stay usable; the raw color is never applied directly.
- Cache per album in `albums.palette` (JSON) + MMKV hash cache, LRU 200, so scrolling never re-extracts.
- Transition 480 ms color interpolation on track change; if extraction fails or is slow (> 600 ms), keep the previous accent — never flash to a fallback.
- The fallback when `Accent source = Artwork` and art is missing: Ivory/Ink. Never a random hue.

**Contrast (measured, sRGB):**

| Pair | Ratio |
|---|---|
| `#EDEFF2` on `#0B0C0E` | 16.99 : 1 |
| `#A7AEB8` on `#0B0C0E` | 8.75 : 1 |
| `#6B727C` on `#0B0C0E` | 4.03 : 1 |
| `#12151A` on `#F5F6F8` | 16.92 : 1 |
| `#59616C` on `#FFFFFF` | 6.27 : 1 |
| `#E5484D` on `#0B0C0E` | 5.00 : 1 |
| `#EDEFF2` on `#000000` | 18.23 : 1 |

These pairs are asserted in `src/core/theme/__tests__/contrast.test.ts` so a future palette edit cannot silently regress.

---

## 4. Typography

### 4.1 Scale

Sizes in sp; line heights in sp; tracking in sp.

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `display` | 32 / 38 | 600 | −0.4 | Now Playing track title (Large art mode) |
| `title` | 24 / 30 | 600 | −0.2 | screen titles, album title on detail |
| `headline` | 18 / 24 | 600 | 0 | section headers, sheet titles |
| `body` | 15 / 22 | 400 | 0 | default text, descriptions |
| `bodyStrong` | 15 / 22 | 500 | 0 | list row title, values |
| `label` | 13 / 18 | 500 | 0.1 | buttons, chips, tab labels |
| `caption` | 12 / 16 | 400 | 0.1 | artist lines, meta, helper text |
| `time` | 13 / 16 | 500 | 0, `tabular-nums` | durations, elapsed, counts |
| `micro` | 11 / 14 | 500 | 0.2 | tab bar labels only |

- Only three weights: 400, 500, 600. No 700 (system Roboto bold is heavy at small sizes), no 300.
- No all-caps text. No eyebrows above headings.
- Emphasis inside a headline uses weight or italic of the same face — never a second typeface.
- Durations and counters use tabular numerals so digits do not jitter during playback.
- Compatibility: the existing `ThemeTokens.typography` names (`h1/h2/h3/body1/body2/caption`) remain as aliases (`h1→display`, `h2→title`, `h3→headline`, `body1→body`, `body2→caption`) so contributor variants compile unchanged.

### 4.2 Line length and truncation

- Titles: one line, `ellipsizeMode="tail"`. File paths: one line, `ellipsizeMode="middle"`.
- Artist · Album secondary line: one line, tail.
- No text is allowed to be clipped vertically at any font scale: rows use `minHeight`, never a fixed `height`, except when the fixed value is *derived* from font scale (§12.3).

### 4.3 Numbers and units

- Durations `m:ss` under one hour, `h:mm:ss` above. Never `0:03:42`.
- Counts with locale separators: "1,204 songs".
- Format labels uppercase only in metadata detail rows (`FLAC · 24-bit · 96 kHz`), never in chrome.

### 4.4 User type controls

Scale ×0.92 / 1.0 / 1.08 / 1.16, multiplied by the Android system font scale and clamped to 2.0. Above 1.3 the layout switches to **large-text mode**: secondary metadata collapses, the utility chip row becomes a horizontal scroller, Now Playing art shrinks to Medium.

### 4.5 Font face (decision pending)

Ship with the system face. A bundled OFL-1.1 face (e.g. Inter) is *proposed* but not authorized: it adds ~300 KB and needs a `THIRD_PARTY_NOTICES.md` entry. Until decided, `type.face` exists in the schema with a single valid value (`system`); adding faces later must not change metrics or layout.

---

## 5. Space, shape, elevation

### 5.1 Spacing (4dp base)

`xxs 4 · xs 8 · sm 12 · md 16 · lg 24 · xl 32 · xxl 48 · huge 64`

- Screen gutter: 20 dp comfortable, 16 dp compact.
- `md` between related elements; `lg` between groups; more space above a heading than below it.
- Minimum gap between two touch targets: 8 dp.
- List row internal padding: 16 horizontal, 12 vertical.

### 5.2 Radii

| Token | Value | Applies to |
|---|---|---|
| `xs` | 8 | badges, tiny art, waveform bars |
| `sm` | 12 | row artwork, chips' inner content |
| `md` | 16 | cards, Now Playing art, queue sheet rows |
| `lg` | 24 | floating mini player, dialogs |
| `xl` | 28 | sheets (top corners), tab bar, control dock |
| `pill` | 999 | all tappable actions: buttons, chips, search, segmented control |
| `sheet` | 28 (top) / 0 (bottom) | bottoms sheets |

User multiplier 0.6–1.4 applied to `xs…xl`, floor 8. Pills never scale (they stay pills). Artwork radius never exceeds 24 (a square artwork with a 32 radius stops reading as a record sleeve).

### 5.3 Elevation

| Token | Dark | Light | Use |
|---|---|---|---|
| `e0` | none | none | flat surfaces, list rows |
| `e1` | 1dp `border` | 1dp `border` | cards, tab bar (solid mode) |
| `e2` | `0 2 8 rgba(0,0,0,0.28)` | `0 1 4 rgba(16,20,28,0.08)` | menus, popovers |
| `e3` | `0 8 24 rgba(0,0,0,0.34)` | `0 6 18 rgba(16,20,28,0.10)` | sheets, dragged row |
| `float` | `0 10 30 rgba(0,0,0,0.38)` + inner highlight | `0 8 24 rgba(16,20,28,0.12)` | glass mini player, glass tab bar |

- Shadows always have a vertical offset. A zero-offset colored halo is not allowed.
- Android `elevation` only on Android; iOS gets shadow props. Both are theme data, not inline style.
- Shadows never animate (perf + law 6).

---

## 6. Liquid Glass material

### 6.1 What it is (and is not)

A frosted, slightly specular material for **floating chrome over content**. It reads as a sheet of glass resting on the library, not as a texture applied to cards. It is never used for: long-form text, error surfaces, destructive confirmations, list rows, or two stacked layers.

**Anatomy (bottom → top):**

1. **Backdrop** — the content that justifies the material (artwork, scrolling library, ambient wash).
2. **Blur** — tier-dependent, applied to a snapshot, never animated.
3. **Tint** — alpha floor from §6.3. This is what guarantees legibility; blur is the enhancement.
4. **Hairline** — 1dp inner top highlight `rgba(255,255,255,0.16)` (dark) / `rgba(255,255,255,0.55)` (light), plus a 1dp outer border `rgba(255,255,255,0.08)` / `rgba(0,0,0,0.08)`.
5. **Noise** — optional 64 × 64 tiled PNG at 3% opacity to kill banding. Authored asset, checked into `assets/images/noise.png`, credited in `THIRD_PARTY_NOTICES.md` if not original.
6. **Content** — text and controls, on `onGlassPrimary` / `onGlassSecondary`.

### 6.2 Tiers (user-selectable, per app)

| Tier | Name | Blur | Tint | When | Cost |
|---|---|---|---|---|---|
| 0 | **Off** | none | `surface` at 98% | reduce-transparency on, low-end fallback, high contrast | zero |
| 1 | **Tinted** | none | 0.86 | default on Android < 12; auto-fallback during scroll; High Contrast | zero |
| 2 | **Frosted** | 20 dp, snapshot | 0.72 | default on Android 12+ where the blur path is verified stable | one snapshot per surface |
| 3 | **Clear** | 10 dp, snapshot | 0.80 | opt-in; higher tint than Frosted because less blur means less separation | one snapshot |

Default: **Frosted on API 31+, Tinted below**, resolved at runtime, never by device model list.

### 6.3 Legibility floors (verified math)

A text-bearing glass surface must use at least these tint alphas, measured against a **pure white** backdrop (worst case, e.g. a bright album cover):

| Theme | Tint | Alpha | Primary text | Secondary text |
|---|---|---|---|---|
| Dark | `#121417` | 0.72 | `#EDEFF2` → **6.40 : 1** | `#D6DCE3` → **5.34 : 1** |
| Light | `#F5F6F8` | 0.88 | `#12151A` → **13.08 : 1** | `#454D57` → **6.12 : 1** |

Consequences:
- On glass, secondary text uses `onGlassSecondary` (`#D6DCE3` dark / `#454D57` light), **not** `textSecondary`.
- Tint alpha is fixed per tier at or above the floor. The user's **Glass strength** slider changes blur depth (8–28 dp), never the tint — turning tint down to make the material "lighter" is exactly what the tier selector (Off/Tinted/Clear) is for.
- Light theme needs a heavier tint; that is why its glass reads as "frosted paper" rather than smoked glass. That is intentional, not a bug.

### 6.4 Where glass is allowed

| Surface | Allowed | Why |
|---|---|---|
| Mini player | yes | floats over scrolling library |
| Tab bar (floating variant) | yes | floats over scrolling content |
| Now Playing control dock | yes | over the ambient artwork wash |
| Queue sheet | yes | over dimmed library |
| Search field (scrolled state) | yes | over list content |
| Toasts | yes (tier 1 only) | over content, short-lived, blur would cost more than it adds |
| Library rows, cards, settings | **no** | nothing behind them; opaque `surface` |
| Error / permission surfaces | **no** | must be maximally legible |
| Now Playing background | **no** — it is an ambient wash, not glass | see §6.6 |

### 6.5 Two hard constraints

1. **Never blur live scrolling content on Android.** A snapshot blur of a moving list is stale, expensive, and re-snapshots on scroll. Instead: glass over scrolling content uses tier 1 (tint) while scrolling, then crossfades to tier 2 after 400 ms of idle, and back on the next scroll. Crossfade is opacity only.
2. **Maximum two glass surfaces visible at once.** Mini player + tab bar is the budget. Opening the queue sheet drops the mini player to tier 1 or hides it.

### 6.6 The ambient wash (background of Now Playing)

Instead of a runtime blur of the artwork (expensive, and impossible to keep smooth while the art animates), Now Playing's background is:

1. a **48 px** downscaled decode of the artwork, scaled to fill the screen (bilinear smoothing does the blurring for free),
2. `bg` at 0.72 opacity over it (0.80 in AMOLED),
3. a vertical gradient scrim `transparent → bg` in the bottom 25% to protect controls.

Cost: one tiny image. No `BlurView`, no `RenderEffect`, no snapshot. This is the difference between a 60 fps player and a 40 fps one.

### 6.7 Scrim (the one justified gradient)

Text over artwork (e.g. the album title on the artwork itself, or the title in the expanded art sheet) sits on a linear scrim from `transparent` to `rgba(0,0,0,0.62)`, bottom-anchored, 40% of the image height. This is the single gradient use in the app, and it exists to protect legibility. It is never decorative.

### 6.8 Implementation

- `GlassSurface` primitive in `src/core/theme/primitives/GlassSurface.tsx`, props: `{ tier, radius, tint?, children, style }`.
- Tier 2 uses `@react-native-community/blur` (MIT, the package `PROJECT_MASTER.md` lists as `react-native-blur`); Android snapshot blur is accepted *because* every backdrop is static by §6.5. If the library proves unstable on API 31–34, tier 2 is disabled behind a runtime flag and the app runs at tier 1 — no redesign, no layout change.
- iOS later: same primitive maps to `BlurView` (`UIBlurEffectStyle.systemThinMaterial`).
- Blur radius, tint alpha and border are **theme tokens**, not props, so a theme pack can retune the material.
- Glass never wraps interactive rows; it wraps chrome. Hit-testing stays on plain `Pressable`s inside.

---

## 7. Motion system

### 7.1 Principles

- **The frequency gate comes first.** Motion is opt-in per interaction, not a default coat. Deleting an animation is a success.
- **One vocabulary.** Every spring in the app comes from the three configs below. No bespoke damping values.
- **If a finger was involved, it is a spring.** Everything else is a timed ease-out under 320 ms.
- **Motion never hops the JS thread.** Worklets + shared values only; `runOnJS` at gesture end at most.
- **Data the user is reading never moves for style.** No entrance animations on list rows, no parallax on lyrics the user is reading, no stagger on search results after the first frame.

### 7.2 Tokens

```ts
// src/core/theme/tokens/motion.ts
export const duration = {
  instant: 0,
  press: 90,      // press-in feedback
  quick: 140,     // release, small state changes
  base: 220,      // standard enter, color swaps
  slow: 320,      // large moves, sheet settle, collapse
  scene: 480,     // artwork crossfade, accent change
} as const;

export const easing = {
  out: [0.23, 1, 0.32, 1],      // every entrance, every state change
  exit: [0.32, 0, 0.67, 0],     // exits; duration × 0.7
  linear: [0, 0, 1, 1],         // determinate progress, fades
} as const;

export const spring = {
  settle: { mass: 0.9, stiffness: 240, damping: 30 },  // no overshoot
  sheet:  { mass: 0.85, stiffness: 300, damping: 26 }, // ≤ 4% overshoot
  flick:  { mass: 0.7, stiffness: 420, damping: 34 },  // commit after a flick
} as const;
```

Exits are faster than entrances (×0.7) and leave the way they came in. Entrances come from `scale(0.95)` + fade or a 8–12 dp translate, never from `scale(0)`.

### 7.3 Interaction table

Frequency: **A** = 100+/day, **B** = tens/day, **C** = occasional, **D** = rare/first-time.

| Interaction | Freq | Purpose | Spec |
|---|---|---|---|
| Tab switch | A | — | 0 ms. Native tab swap, no slide, no scale, no cross-fade |
| Scrolling | A | — | System. No added motion, no rubber-band custom |
| List row press | A | feedback | Native `android_ripple` (`accentWash`), bounded; no scale; no row entrance |
| Button press | A | feedback | `scale 0.97` on press-in, 90 ms `out`; release 140 ms; light haptic on primary only |
| Icon button press | A | feedback | 40 dp circle overlay 0.10, 120 ms; no scale (targets are already small) |
| Playing-row indicator | B | state change | 3 bars, 900 ms loop, staggered 120 ms; **only the active row animates**; static bars when paused |
| Mini player → Now Playing | B | spatial continuity | Signature "Lift" — §7.4 |
| Now Playing → collapse | B | spatial continuity | Reverse of Lift, drag-driven; threshold 96 dp or `vy > 800`; rubber-band ×0.35 |
| Track change (artwork) | B | preventing a jarring cut | Crossfade 480 ms + `scale 1.02 → 1.0` |
| Track change (accent) | B | state change | Color interpolate 480 ms (only when accent = artwork) |
| Scrubber grab | B | feedback | Thumb `1.0 → 1.25` `spring.settle`; track grows 4 → 6 dp; light haptic once |
| Scrubber release | B | feedback | Snap to position, 140 ms; light haptic |
| Queue reorder | B | spatial continuity | `spring.flick`, dragged row `e3` + `scale 1.02` |
| Queue row remove | B | feedback | Collapse 220 ms `exit`, then undo toast |
| Sheet open/close | C | spatial continuity | `spring.sheet`; backdrop fade 220 ms `linear` |
| Search expand | C | state change | Width 220 ms `out`; results appear in the same frame (no stagger) |
| Toast | C | feedback | In: 220 ms, +8 dp; out: 140 ms; auto-dismiss 4 s |
| Skeleton | C | explanation | 1400 ms shimmer; Reduce Motion → static 12% overlay |
| Scan progress | C | explanation | Determinate bar, 220 ms width `linear`; counters update at 1 s intervals, no count-up animation |
| Theme / token change | D | state change | Accent color interpolates 220 ms; everything else swaps in one frame; blur snaps |
| Sleep timer fade | D | state change | Linear audio volume ramp over the configured window (5–30 s) — audio, not UI |
| First-run hint (one per install, max) | D | delight | 320 ms `spring.settle`, dismissible, never repeats |

### 7.4 The signature move: "Lift"

Mini player → full Now Playing, as one continuous object.

1. On tap, `measure()` the mini player artwork rect (44 dp square at its on-screen position) and the target hero rect (screen width − 2 × gutter, square, starting at safe-area top + 56 dp).
2. Render an overlay art layer at the source rect and animate to the target with `spring.settle`. The underlying screens do not animate.
3. Chrome (background wash, title, artist, scrubber, controls) fades in with a 60 ms delay and 12 ms stagger, 220 ms `out`; they **do not** move in from off-screen.
4. The scrim fades 0 → 0.72 over 260 ms, starting at 120 ms.
5. The tab bar and mini player fade out (120 ms) behind the overlay; they are not animated upward.
6. Collapse runs the same path in reverse, driven by the drag: the art's position is a shared value interpolated by drag progress, so an interrupted drag keeps its exact position and velocity.

Cost control: no blur animation, no shadow animation, no re-layout. The overlay is a single `Animated.View` with `transform` + `opacity`.

### 7.5 Gesture physics

```ts
// Drag-to-collapse, worklet
const target = withSpring(
  projectedShouldClose ? closedY : 0,
  spring.settle,
  () => { if (projectedShouldClose) scheduleOnRN(collapsePlayer); }
);
```

- On grab: capture the current translate value, `cancelAnimation`, enter `isDragging`.
- On move: `translateY = max(0, gestureY)`; past 120 dp apply `× 0.35` resistance.
- On release: project momentum (`velocity × 0.12`) to decide commit; hand velocity into the spring; allow overshoot only when the gesture carried momentum.
- The screen stays grabbable mid-flight (`cancelAnimation` on new touch).
- Horizontal track-change swipe lives **only** on the artwork region; vertical collapse is available everywhere except the scrubber, the lyrics scroller and the queue list.

### 7.6 Reduce Motion

Resolved from `AccessibilityInfo.isReduceMotionEnabled()` **and** the user's Motion setting; the more restrictive wins.

| Element | Full | Reduced | Off |
|---|---|---|---|
| Lift | matched-rect spring | 220 ms cross-fade, no travel | instant swap |
| Track art crossfade | 480 ms + scale | 220 ms opacity only | instant |
| Sheets | spring | 220 ms opacity + 8 dp | instant |
| Press scale | 0.97 | opacity 0.9 only | none |
| Playing bars | loop | static | static |
| Shimmer | loop | static | static |
| Accent change | 480 ms | instant | instant |
| Now Playing parallax | 0.12× drag | none | none |

Reduced motion still fades (opacity is not spatial motion). Motion Off means durations 0 — never "everything disappears".

### 7.7 Motion anti-patterns (banned)

- Animating `height`, `width`, `top`, `left`, `margin`, `padding`, `blurRadius`, `elevation`.
- `entering`/`exiting` layout animations on recycled `FlatList` rows.
- Staggered entrances on every section of a screen.
- Bounce on non-gesture transitions.
- Haptics on scroll, on every scrub tick, or more than once per action.
- Parallax on lyrics while reading.
- Confetti, sparkles, pulsing glows, breathing shadows.
- Any animation that can delay the user's first tap.

---

## 8. UX architecture

### 8.1 Navigation model

```
Root stack
├── Tabs (initial)                         ← peers, each keeps its own stack
│   ├── Library      → Album / Artist / Genre / Folder detail (push)
│   ├── Playlists    → Playlist detail (push) → Smart-playlist editor (push)
│   ├── Search       → results → detail (push)
│   └── Settings     → Customize (push), Audio, Library, Gestures, About (push)
├── NowPlaying (full-attention, above tabs, collapses back to the exact origin)
├── QueueSheet (transparent modal over NowPlaying or Tabs)
├── ScannerModal (bounded task with its own Cancel)
├── CarMode (full-screen modal, explicit Close)
└── TrackOptionsSheet (form sheet: play next, add to queue, favorite, tags, info)
```

Rules (adapted from the navigation laws, React Navigation equivalents):

1. **Push goes deeper, replace moves on.** Album → song info pushes. Import flow completes with replace back to Library.
2. **Presentation is meaning.** Now Playing is not a tab — it is a full-attention surface above the tabs, so Back returns to the library with its scroll position intact. The queue is a sheet, not a route: it is a short interruption over the current context.
3. **One-way doors leave the stack.** Onboarding (if ever added), purchase completion and import completion use `replace` — Back never re-enters a finished step.
4. **Back is blocked in exactly two cases:** a scan in progress with unsaved results (ask first), and an irreversible action in flight. In-screen state (expanded search, selection mode) consumes the first Back.
5. **Tabs are peers.** No slide between tabs. Re-tapping the active tab pops that tab's stack to root. Now Playing opened from Search closes back to Search.
6. **Deep links land with a real stack underneath** (an album link lands with Library under it, not as a root screen).

### 8.2 Information architecture

| Tab | Contains | Notes |
|---|---|---|
| **Library** | Segmented: Songs · Albums · Artists · Genres · Folders (user can hide/reorder) | Root, opens on last segment |
| **Playlists** | User playlists, smart playlists, last queue | "Save queue as playlist" lands here |
| **Search** | Full-screen search field, recent searches, results by type | Debounced 250 ms (Fuse.js) |
| **Settings** | Appearance/Customize, Playback, Library, Gestures, Storage, About | No account, no sync |

Folders is deliberately kept: `PROJECT_MASTER.md` calls for a raw filesystem view for power users. It is the last segment and can be disabled.

### 8.3 Global gesture map

| Gesture | Where | Effect | Visible equivalent |
|---|---|---|---|
| Swipe up | Mini player | Lift to Now Playing | Tap the mini player |
| Drag down | Now Playing (non-scroll regions) | Collapse to mini player | Chevron-down, Back |
| Horizontal swipe | Now Playing artwork | Next / previous track | Transport buttons |
| Long-press | Any song row | Track options sheet | Overflow "⋯" button on the row |
| Swipe left | Queue row | Remove from queue (undo toast) | "Remove" in track options |
| Long-press + drag | Queue row | Reorder | "Move up / Move down" in track options |
| Tap | Artwork on Now Playing | Nothing (no hidden toggles) | — |
| Double-tap | — | Not used | — |
| Edge swipe (system) | Everywhere | Back | Back |

Nothing is gesture-only. The Settings → Gestures page lists all of the above with toggles for the destructive ones (queue swipe-to-remove can be disabled).

### 8.4 Interaction rules (the "solid UX" contract)

- **One tap to play.** Any song row plays immediately and replaces the queue with that song's context (album, playlist, or current filtered list). Queue follows the visible list, not the whole library.
- **Never lose the queue.** Every mutation persists to MMKV within 300 ms; app kill restores track, position, shuffle, repeat and queue.
- **The mini player is always the truth.** If it says paused, it is paused. No optimistic play state before RNTP confirms.
- **No modal before content.** Nothing blocks the library on launch.
- **Playback errors are inline, not global.** The failing row and the mini player show the error; other tracks keep playing.
- **Every destructive action has undo** (queue clear, playlist delete, tag overwrite) — 4 s toast, no confirmation dialog for reversible things.
- **Confirmation only for irreversible + expensive:** removing files from the device, deleting a playlist with > 50 songs, clearing library index.
- **Search never blocks.** Results stream in; empty results explain the query and offer "Clear filters" when filters caused it.
- **Loading a list > 300 ms shows skeletons shaped like the final rows** (48 dp art + two text lines), never a centered spinner.
- **No pull-to-refresh for a local library.** Refresh means "Rescan", which lives in the Library overflow menu and Settings → Library.
- **Scans are cancellable, resumable and survive backgrounding**; progress is shown as `1,482 / 10,000 · Music/Albums/…`.
- **First-run** has exactly one hint (swipe up on the mini player), shown once, dismissible, never again.

### 8.5 Required states per screen

| Screen | Loading | Empty | Error | Other |
|---|---|---|---|---|
| Library | skeleton rows (6) | "No music yet" + Import | "Library couldn't load" + Retry | scanning banner, permission denied, filter empty |
| Search | inline spinner after 400 ms | "No results for "x"" + Clear filters | search index error + Rebuild index | recent searches, keyboard open |
| Playlists | skeleton cards | "No playlists yet" + Create | corrupted playlist + Repair | smart playlist needs rules |
| Now Playing | art placeholder + disabled controls | "Nothing playing" (never reachable from mini player) | "Can't play this file" + Locate / Remove | buffering (> 400 ms), sleep timer active, unsupported codec |
| Queue | skeleton 5 rows | "Queue is empty" + Play something | — | now-playing row pinned, drag active |
| Settings | instant | — | — | premium locked, changed-but-unsaved (none — instant apply) |
| Customize | instant (tokens local) | — | invalid imported theme + reason | clamped value notice, preview updating |
| Car Mode | — | "Nothing playing" + Open library | same inline error, larger | auto-launch on Bluetooth, screen-on |

### 8.6 Copy deck (source strings, i18n-ready keys)

| Context | String |
|---|---|
| Primary empty action | `Import music` |
| Secondary empty action | `Scan a folder` |
| Empty library title | `No music yet` |
| Empty library body | `Add a folder and Oxplayer will read the tags and artwork already in your files.` |
| Scanning title | `Scanning your library` |
| Scanning body | `{found} of {total} · {folder}` |
| Scan cancel | `Cancel scan` |
| Permission denied title | `Oxplayer can't read your music` |
| Permission denied body | `Allow music and audio access in Settings to import files.` |
| Permission action | `Open settings` |
| Play error title | `Can't play "{title}"` |
| Play error body | `The file may have moved or been deleted.` |
| Play error actions | `Locate file` · `Remove from library` |
| Search placeholder | `Search songs, albums, artists` |
| Search empty | `No results for "{query}"` |
| Search empty filtered | `No results in {filter}` · `Clear filter` |
| Queue empty | `Nothing up next` |
| Queue header | `Up next · {n} songs` |
| Queue actions | `Save as playlist` · `Clear` |
| Sleep timer | `Sleep timer` · `Stop after {duration}` |
| Sleep timer active | `Stopping in {time}` · `Cancel` |
| Now Playing context | `Playing from {source}` |
| Favorite | `Add to favorites` / `Remove from favorites` |
| Toast: scan done | `Added {n} songs` |
| Toast: queue cleared | `Queue cleared` · `Undo` |
| Toast: theme reset | `Theme reset to {preset}` · `Undo` |
| Customize clamped | `Adjusted for legibility` |
| Premium badge | `Premium` |

Voice rules: sentence case, no exclamation marks, no "Oops"/"Whoops"/"Uh oh", no emoji, numbers formatted for locale, actions named after what they do ("Import music", not "Get started").

---

## 9. Screen specifications

All wireframes are 360 × 800 dp, 4dp grid. Status bar (24 dp) and gesture inset (24 dp) excluded from the drawings.

### 9.1 Library (root, Songs)

```
┌──────────────────────────────────────────┐
│ Library                            ⋯     │  56 dp header, title 24/30
│ ┌──────────────────────────────────────┐ │
│ │ ⌕  Search songs, albums, artists     │ │  44 dp pill, surfaceSunken
│ └──────────────────────────────────────┘ │  8 gap
│ Songs  Albums  Artists  Genres  Folders  │  36 dp, scroll-x, label 13
│ ─────                                    │  2 dp accent underline, 90 ms slide
│ ┌──┐ Midnight City              3:42  ⋯ │  72 dp row, art 48 radius 12
│ │  │ M83 · Hurry Up, We're Dreaming      │  caption, textSecondary
│ └──┘                                     │
│ ┌──┐ Intro                      1:22  ⋯ │
│ │  │ The xx · xx                        │
│ └──┘                                     │
│        … 10,000 rows, virtualized …      │
│                                          │
│ ┌──────────────────────────────────────┐ │  64 dp glass mini player
│ │[44] Midnight City        ▶     ⏭     │ │  12 inset, radius 24
│ │     M83                              │ │  2 dp progress line
│ └──────────────────────────────────────┘ │  8 gap
│ ┌──────────────────────────────────────┐ │  64 dp glass tab bar
│ │  ♪       ≡        ⌕        ⚙         │ │  icons 24, labels 11
│ │ Library Playlists Search  Settings   │ │  12 inset, radius 28
│ └──────────────────────────────────────┘ │
└──────────────────────────────────────────┘
```

- Header is not a glass bar; it is `bg` and scrolls away with the content, leaving the segmented control pinned (opaque, 1dp bottom border when pinned).
- Segmented control: active = `textPrimary` + 2dp accent underline; inactive = `textSecondary`; underline animates 90 ms `out` (freq B, feedback only).
- Rows: `minHeight 72` (compact 60), art 48, title `bodyStrong`, meta `caption`. Trailing: duration `time` + overflow 40 dp target.
- Playing row: accent underlays a 3-bar indicator over the artwork, title in `accentText`, no background change (backgrounds are for selection, and rows are not multi-select).
- Selection mode exists only in the queue and playlist editors, not in the library.
- Content scrolls under the mini player and tab bar with 96 dp bottom padding (`contentInset`), so the last row is never covered.
- Tablet ≥ 600 dp: permanent two-pane — list left (360), detail right; mini player spans the right pane; tab bar becomes a left rail (icons + labels, glass tier 1 because nothing scrolls beneath a rail — use tint only, no blur).

### 9.2 Now Playing

```
┌──────────────────────────────────────────┐
│ ⌄       Playing from Hurry Up, We…    ⋯  │  56 dp; chevron 44 target
│                                          │
│ ┌──────────────────────────────────────┐ │  320 × 320, radius 16
│ │                                      │ │  art = ambient wash source
│ │              [artwork]               │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ Midnight City                      ♡     │  display 32/38 600
│ M83                            FLAC 24/96│  caption + quality chip
│                                          │
│ ──────────●──────────────────────────     │  4 dp track / 6 on grab
│ 1:12                              4:03   │  time 13 tabular
│                                          │
│   ⟲      ⏮       ( ▶ )      ⏭      ⟳    │  24 / 32 / 64 / 32 / 24
│                                          │
│  [ EQ ] [ Speed ] [ Sleep ] [ Lyrics ]   │  36 dp chips, scroll-x
│                                          │
│  Up next     Lyrics     Info             │  40 dp, indicator 2 dp
│  ────────                                │
│  1  Outro                       2:08  ≡ │  56 dp queue rows
│  2  Wait                        3:31  ≡ │
└──────────────────────────────────────────┘
```

- Background: ambient wash (§6.6) + bottom scrim. Chrome in `onGlassPrimary`? No — text sits directly on the wash over `bg` at 0.72, so it uses `textPrimary`/`textSecondary`. Only the control dock (§ below) is glass.
- **Control dock:** on devices ≥ 640 dp tall the transport row and scrubber sit on a tier-1 glass dock (radius 28, 20 dp side insets) to visually separate them from the tabs content. On short devices the dock flattens to transparent and the chips row moves into the tab strip's sticky header.
- Play button: 64 dp circle, `accent` fill, `onAccent` glyph. This is the single most prominent accent area on the screen — the "money" spend.
- Shuffle/repeat: `accent` icon + 3 dp dot beneath when active; otherwise `textSecondary`.
- Favorite: 24 dp, fills with `accent` + light haptic.
- Quality chip: `FLAC · 24-bit · 96 kHz`, `micro` on `surfaceElevated`, radius 8 — only shown when the format is lossless or the sample rate exceeds 48 kHz. Never for MP3 320.
- Progress: `surfaceSunken` track, `accent` fill; drag thumb 14 dp, grows to 20 on grab. `accessibilityValue` exposes `1:12 of 4:03`.
- Tabs: **Up next / Lyrics / Info** order is user-configurable; one tab minimum.
  - *Up next*: the queue, 56 dp rows, drag handle, now-playing row pinned at top of the sheet variant only.
  - *Lyrics*: centered lines, active line `textPrimary` 18/26 600, others `textDisabled`; tap a line to seek; auto-scroll smooth-linear; screen-reader mode replaces scrolling with a static list.
  - *Info*: file path (`ellipsizeMode="middle"`), format/bit depth/bitrate/sample rate, ReplayGain values, tag edit entry, "Locate file".
- Parallax: drag offset × 0.12 on the artwork and × 0.06 on the title block; disabled at Motion = Reduced/Off.
- Large-text mode (font scale > 1.3): art becomes 240 dp, title `title`, quality chip moves under the artist.
- Tablet: art left (min 420 dp), controls right column max 520 dp, tabs under the controls.

### 9.3 Mini player (all tabs)

- 64 dp tall, 12 dp insets, 8 dp above the tab bar, radius 24, glass tier per setting.
- Contents: art 44 (radius 12), title `label` 13/18 600, artist `micro` 11/14 `onGlassSecondary`, play/pause 40 dp, next 40 dp. No volume, no shuffle, no favorite — the mini player is a remote, not a control panel.
- Progress: 2 dp line flush to the bottom edge inside the clip, `accent`, no thumb.
- States: playing / paused / buffering (2 dp indeterminate line, not a spinner) / error (title becomes `Can't play this file`, trailing becomes a retry icon, tapping opens the error sheet) / hidden when the queue is empty.
- Tap anywhere except the buttons → Lift. Buttons stop propagation.
- Swipe up → Lift (threshold 24 dp or `vy < −500`).
- The mini player never covers the last row: list `contentInset.bottom` = 64 + 8 + 64 + 24.

### 9.4 Queue sheet

- Detents: 55% and 92%; drag handle 40 × 4; backdrop `scrim` 0.72 with 220 ms fade.
- Header: `Up next · 12 songs` (`headline`), trailing `Save as playlist` and overflow (`Clear`, `Shuffle queue`).
- Now-playing row pinned, `surfaceElevated`, 56 dp, accent 3-bar indicator.
- Rows 56 dp: index (time tabular, 28 dp wide), title/artist stacked, drag handle 40 dp. Swipe-left reveals a single `Remove` action; full swipe removes with undo toast.
- Empty: `Nothing up next` + `Play something` → closes sheet and focuses Library.
- Reorder: long-press 180 ms lifts the row (scale 1.02, `e3`), haptic medium on lift, `spring.flick` on drop.

### 9.5 Search

- Not a tab with a permanent field; the tab opens a focused field with the keyboard (deliberate: search is a destination, not a filter).
- Field: 44 dp pill, `surfaceSunken`, clear button 40 dp, `Cancel` text button only while focused.
- Before typing: recent searches (chips, max 6) + "Browse" shortcuts for artists/albums only if the library has > 50 items.
- Results: grouped `Songs / Albums / Artists / Playlists`, max 5 per group + `See all`. Debounce 250 ms; highlight matched substring in `accentText`, not a background.
- Query under 2 characters: no request, show recents.
- Screen reader: results announce `"Song, Midnight City, M83, 3 minutes 42 seconds"`.

### 9.6 Empty, scanning and error compositions

**Empty library**

```
        [ 96 dp monogram tile, no gradient ]
              No music yet                    title 24
   Add a folder and Oxplayer will read the      body, centered, max 280 dp
   tags and artwork already in your files.
        ( Import music )        Scan a folder   pill primary / text secondary
```
Centered vertically in the content area, not the screen (mini player and tab bar remain). No illustration.

**Scanning**

```
  ┌────────────────────────────────────────┐
  │ Scanning your library                  │  headline
  │ 4,182 of 10,000 · Music/Albums/…       │  caption, middle-ellipsis
  │ ███████████░░░░░░░░░░░░░░░░░           │  4 dp determinate
  │                            Cancel scan │  text button
  └────────────────────────────────────────┘
```
Pinned under the header, `surface` + `e1`, dismissible to a notification (progress continues). On completion it collapses to a toast: `Added 9,988 songs` with `Review problems` when > 0 files failed.

**Playback error** — appears in the failing row (warning icon replaces duration, title `textSecondary`) and in the mini player (title replaced). Tapping opens a sheet: cause, `Locate file`, `Remove from library`. Never a full-screen error, never a blocking dialog.

**Permission denied** — full content area: lock glyph (24 dp, `textSecondary`), title `Oxplayer can't read your music`, body with the exact permission name, primary `Open settings` (deep link), secondary `Choose a folder instead` (SAF picker).

### 9.7 Settings → Customize

See §11.7 for the full spec.

### 9.8 Car Mode

- Route: full-screen modal, launched from Settings or automatically on Bluetooth connect (off by default).
- Layout: 2 columns max, 72 dp targets, `title`/`display` type (24–32 sp), no glass (tier 0 forced), no artwork-derived accents (fixed high-contrast palette), no parallax, no queue drag.
- Contents: art 160 dp, title, one 96 dp play/pause, 72 dp previous/next, 3 quick playlists, "Open library" (disabled while driving prompt? no — no nagging).
- Screen stays on while Car Mode is foreground; brightness is not modified.
- Motion: 150 ms crossfade only. Back/Close always visible top-left 56 dp.
- Copy is short and imperative: `Play`, `Next`, `Previous`, `Exit car mode`.

---

## 10. Component inventory

| Component | File | Key rules |
|---|---|---|
| `ThemedText` | `core/theme/primitives/ThemedText.tsx` | only the 9 type tokens; no inline font sizes |
| `GlassSurface` | `…/GlassSurface.tsx` | tiers 0–3, radius from scale, one hairline highlight, no children pointer events on the backdrop |
| `PressableScale` | `…/PressableScale.tsx` | 0.97 press-in 90 ms, disables under Reduce Motion, never on rows |
| `Row` (`SongRow`) | `ui/.../components/SongRow.tsx` | 72 dp min, 48 art, ripple, overflow 40, memoized, no entrance animation |
| `SectionHeader` | `…/SectionHeader.tsx` | `headline`, optional trailing text action |
| `Segmented` | `…/Segmented.tsx` | pill container, 36 dp, 90 ms underline, scrollable, `accessibilityRole="tab"` |
| `Chip` | `…/Chip.tsx` | 32–36 dp, pill, one selected at a time per group |
| `Scrubber` | `…/Scrubber.tsx` | 4→6 dp, thumb 14→20, worklet drag, haptic once, `accessibilityValue` |
| `TransportControls` | `…/TransportControls.tsx` | 64 play, 32 skip, 24 shuffle/repeat, spacing 24 |
| `MiniPlayer` | `…/MiniPlayer.tsx` | glass tier token, 64 dp, progress 2 dp, Lift source measurement |
| `TabBar` | `…/TabBar.tsx` | 4 items, 64 dp, glass, active filled icon, labels always visible |
| `Sheet` | `…/Sheet.tsx` | detents, spring.sheet, scroll handoff, backdrop, drag-to-dismiss |
| `QueueDrawer` | `…/QueueDrawer.tsx` | pinned now-playing row, reorder, swipe remove |
| `Toast` | `…/Toast.tsx` | bottom above mini player, tier-1 glass, 4 s, one action max |
| `EmptyState` | `…/EmptyState.tsx` | glyph slot, title, body max 280 dp, 1 primary + 1 secondary action |
| `Artwork` | `…/Artwork.tsx` | 400 px max, `resizeMode="cover"`, radius token, placeholder monogram, `fadeDuration 150` |
| `QualityChip` | `…/QualityChip.tsx` | only lossless/Hi-Res, never a status color |
| `ProgressRail` | `…/ProgressRail.tsx` | determinate bar, `accent`, 4 dp, no shimmer |

Component rules: no component hardcodes a color, radius, duration or size — all come from `useTheme()` / `useMotion()`. Every component ships its disabled, pressed and loading states in the same file.

---

## 11. Dynamic UI: the customization system

The requirement is that **everything can be customized**. The honest engineering answer is: everything *visible* is data, resolved through a validation pipeline, with a small invariant floor that keeps the app usable. Customization is a range, not an infinite canvas — without a floor, personalization becomes a template generator that produces unreadable screens.

### 11.1 Four layers of change (keep these distinct)

| Layer | Who | What changes | Where |
|---|---|---|---|
| **Preset** | designers | a complete token set | `core/theme/tokens/presets/*.ts` |
| **Theme pack** | community | token overrides as JSON, no code | imported file, validated |
| **User theme** | end user | per-token overrides + layout modules | Settings → Customize, MMKV |
| **UI variant** | contributors | screens and component structure | `ui/variants/<name>/` |

### 11.2 What the user can change

| Area | Options | Default | Guardrail |
|---|---|---|---|
| Preset | Ink Dark, Ink Light, AMOLED*, Paper, High Contrast | Ink Dark (follows system scheme) | — |
| Accent source | Artwork*, 12 curated hues, custom hex | Artwork* on new installs, Ivory fallback | text variant auto-adjusted to 4.5:1 |
| App scheme | System / Dark / Light | System | — |
| Glass tier | Off / Tinted / Frosted / Clear | Frosted (API 31+) | tier 3 requires tier 2 verified on device |
| Glass strength | slider 0–100 → blur 8–28 dp | 70 (≈20 dp) | tint is fixed per tier; strength cannot lower it |
| Noise on glass | on / off | on | — |
| Border hairlines | on / off | on | forced on in High Contrast |
| Shape | radius multiplier 0.6–1.4, artwork radius 8–24 | 1.0 / 16 | floor 8, pills stay pills |
| Density | Comfortable / Compact | Comfortable | 60 dp row minimum |
| Type scale | 0.92 / 1.0 / 1.08 / 1.16 | 1.0 | × system font scale, clamp 2.0 |
| Font face | System (extensible) | System | — |
| Motion | Full / Reduced / Off, springiness 0–100 | Full | system Reduce Motion caps it |
| Haptics | on / off | on | off = zero haptic calls |
| Library segments | choose + reorder, min 1 | Songs, Albums, Artists, Genres, Folders | cannot remove all |
| Library list | list / grid (grid: 2–3 cols), art on/off | list, art on | grid art ≥ 120 dp |
| Row metadata | album, duration, format, bitrate, year (choose 0–2) | album · duration | overflow always visible |
| Now Playing art | Large / Medium / Compact | Large | — |
| Now Playing tabs | choose + reorder Up next / Lyrics / Info, min 1 | Up next, Lyrics, Info | — |
| Controls style | Classic row / Two-tier / Minimal | Classic | play button ≥ 56 dp always |
| Mini player | glass / solid, progress line on/off, art on/off | glass, line, art | height fixed 64 |
| Tab bar | items order (min 3, max 4), labels on/off, floating / edge-to-edge | 4 items, labels on, floating | icons always labeled for a11y |
| Artwork corner style | square / rounded / inset | rounded | never circular |
| Sort defaults per segment | title, artist, album, year, date added, duration | context default | — |

\* Premium per `PROJECT_MASTER.md` §1 gate (AMOLED, artwork-derived accent). See §16, decision 1 — this is an open decision, because a paid preset sits awkwardly next to a "customize everything" promise. Recommended: the **engine is free**; only the two presets/modules are gated, and the gate is a flag, not baked into the design.

### 11.3 What is intentionally fixed

These are design invariants, not missing features. The resolver enforces them and shows a small `Adjusted for legibility` note rather than refusing the user's choice.

1. Text contrast ≥ 4.5:1 (large text ≥ 3:1) against its actual ground.
2. Touch targets ≥ 48 dp, ≥ 8 dp apart.
3. Glass tint alpha never below the floor; glass never stacks.
4. Play button ≥ 56 dp and always reachable without scrolling.
5. Tab bar always has ≥ 3 items with accessible labels.
6. Semantic colors keep their meaning (error stays red-ish, success green-ish; hue may shift with the theme but the role does not).
7. Reduce Motion and Reduce Transparency always win over a theme.
8. Only one accent hue per screen, even if a theme pack defines several.
9. No animation may delay the first paint or the first tap.
10. Navigation grammar (tabs = peers, player = full-attention) is not themeable.

### 11.4 Schema

```ts
// src/core/theme/userTheme/schema.ts
export interface UserThemeV1 {
  v: 1;
  presetId: 'ink-dark' | 'ink-light' | 'amoled' | 'paper' | 'high-contrast';
  scheme: 'system' | 'dark' | 'light';
  accent:
    | { kind: 'artwork' }
    | { kind: 'static'; hex: string }
    | { kind: 'curated'; id: string };
  surface: {
    glass: 0 | 1 | 2 | 3;
    strength: number;        // 0..100
    noise: boolean;
    hairline: boolean;
  };
  shape: { radius: number; artworkRadius: number };  // 0.6..1.4, 8..24
  density: 'comfortable' | 'compact';
  type: { scale: number; face: 'system'; tabular: boolean };
  motion: { level: 0 | 1 | 2; springiness: number; haptics: boolean };
  layout: {
    library: {
      segments: Array<'songs' | 'albums' | 'artists' | 'genres' | 'folders'>;
      view: 'list' | 'grid';
      rowArt: boolean;
      rowMeta: Array<'album' | 'duration' | 'format' | 'bitrate' | 'year'>;
    };
    nowPlaying: {
      art: 'large' | 'medium' | 'compact';
      tabs: Array<'upNext' | 'lyrics' | 'info'>;
      controls: 'classic' | 'twoTier' | 'minimal';
    };
    mini: { style: 'glass' | 'solid'; progress: boolean; art: boolean };
    tabBar: { items: Array<'library' | 'playlists' | 'search' | 'settings'>; labels: boolean; floating: boolean };
  };
}
```

Plain JSON, no functions, no React nodes — required for export and for theme packs.

### 11.5 Resolver pipeline

```
preset tokens
   → user overrides (shape/density/type/motion multipliers applied to the scale)
   → accent resolution (artwork extraction → clamp S/L → derive accentText/onAccent/wash/muted)
   → guardrail clamp (contrast, targets, glass floor, one-accent)
   → frozen ThemeTokens object (useMemo, recomputed only on theme revision change)
   → Contexts
```

- **Split contexts.** `StaticThemeContext` (tokens, changes only on revision) and `MotionContext` (motion level) are separate. A color edit must not re-render a list of 10 000 rows.
- **Zustand + selector.** `useAccentColor()` subscribes to one string. Rows subscribe to `playingId` only.
- **Revision key.** Every commit increments `themeRevision`; derived caches (shadow styles, text styles) are keyed by it.
- **Perf rule:** no object literal in a render path from theme hooks — return stable references.

### 11.6 Guardrails in code

```ts
// src/core/theme/userTheme/guardrails.ts
export function clampAccentForText(hex: string, ground: string): string {
  // walk L in LAB until contrast ≥ 4.5, keep H and C
  // returns the closest passing color, never a different hue
}
```

- Unit-tested against every curated accent and both grounds.
- `assertContrast(tokens)` runs at module init in dev and in CI, not in release.
- If a theme pack fails validation, import is rejected with a specific reason (`accent too dark on bg: 2.1:1`), never silently corrected — silent correction teaches users the wrong mental model.

### 11.7 The Customize screen

```
┌──────────────────────────────────────────┐
│ ⌄  Customize                     Reset   │  56 dp
│ ┌──────────────────────────────────────┐ │  live preview, 240 dp
│ │        [ artwork 96 ]                │ │  reuses real components
│ │      Midnight City                   │ │
│ │      ──────●──────────               │ │
│ │        ⏮   ▶   ⏭                    │ │
│ └──────────────────────────────────────┘ │  pinned while scrolling? no
│ Theme                                    │  headline
│ [Ink Dark] [Ink Light]                   │  2-col cards, 4:5, art sample
│ [AMOLED  ⌁] [High Contrast]              │  lock badge on premium
│ Accent                                   │
│ ( Artwork )  ● ● ● ● ● ● ● ●  #EDEFF2    │  12 swatches + hex field
│ Glass                                    │
│ Off | Tinted | Frosted | Clear           │  segmented, shows cost hint
│ Strength ▁▁▁▁▁▁▁▂▂▂▂▂▂ 70              │  slider, floor marked
│ Shape · Density · Type · Motion           │  → each opens a sub-page
│ Layout                                  │
│ Now Playing / Library / Mini / Tabs       │  → sub-pages with reorder
│ [ Reset ]              [ Export theme ]   │  sticky footer
└──────────────────────────────────────────┘
```

- **Instant apply**, no Save button. Every change is visible in the preview in the same frame.
- **Live preview** is a real `MiniPlayer` + `NowPlayingControls` inside a fixed 240 dp card using sample content labeled as a preview (title `Midnight City`, artist `M83` — clearly demonstration data, not claimed real library content).
- **Preview sample** is always the currently playing track if one exists (better: it proves the change on real art).
- Glass strength changes are debounced 120 ms (avoids re-allocating blur surfaces on every slider frame).
- Reset is one tap + undo toast (`Theme reset to Ink Dark`).
- Sub-pages (Shape, Type, Motion, Layout) use standard push navigation, not nested sheets.
- Layout sub-pages use long-press drag with a visible handle; each row shows the target's live preview on the right (a miniature segmented control, a mini tab bar).
- Premium presets show a lock badge, can be *previewed* (tap-and-hold applies temporarily), and on release revert with a small `Premium` label. Previewing never opens a paywall from inside a drag gesture; the paywall is a tap on the badge.
- **Nothing in Customize is behind a modal.** If the user holds a locked preset, they see it working — that is the honest sales pitch.

### 11.8 Theme packs (community contribution)

```json
{
  "format": "oxplayer-theme",
  "version": 1,
  "name": "Night Bus",
  "author": "@handle",
  "base": "ink-dark",
  "overrides": {
    "colors.accent": "#7FD1B9",
    "radii.md": 14,
    "surface.glass": 2,
    "motion.level": 1
  }
}
```

- Import via document picker (offline, local file), validated against the schema + guardrails.
- Export writes the same shape with a `preview` field (base64 320 px PNG of the resulting Now Playing) so packs can be shared visually.
- Pack applies on top of a base preset, so a pack never needs to define every token.
- Packs cannot contain code, network references, fonts or images beyond the preview — keeps the app offline-safe and avoids a supply-chain surface.
- Docs live in `docs/theming.md`; the repo's existing contributor path (`ui/variants/`) stays for structural changes.

### 11.9 Data & persistence

| Data | Where | Notes |
|---|---|---|
| `UserThemeV1` | MMKV `ui.theme.v1` | synchronous read at boot, before first paint |
| Schema migrations | `userTheme/migrate.ts` | `v` bump + field defaults; never drop unknown keys (forward compat) |
| Album palette | DB `albums.palette` (JSON) + MMKV hash cache | LRU 200 |
| Recent searches | MMKV `search.recent` | max 6 |
| Last tab / scroll | MMKV `ui.lastRoute`, `ui.lastScroll` | restored after first paint |
| Gesture toggles | MMKV `ui.gestures.v1` | destructive gestures only |

Schema addition requires a WatermelonDB migration (`albums.palette`) — schedule it with the theme work, not as an afterthought.

---

## 12. Accessibility

Non-negotiable: this is a utility app used with headphones, one-handed, in the dark and in the car.

### 12.1 Screen reader

- Every control has `accessibilityRole`, `accessibilityLabel` and, where relevant, `accessibilityState` (`selected`, `disabled`, `checked`).
- The scrubber exposes `accessibilityValue={{ min: 0, max: duration, now: position, text: '1:12 of 4:03' }}` and supports `increment`/`decrement` (±5 s, ±15 s with the "adjustable" gesture).
- Song rows announce `"Song, Midnight City, M83, 3 minutes 42 seconds"`; the overflow says `"More options for Midnight City"`.
- The playing indicator is not the only cue: the row also has `accessibilityState={{ selected: true }}`.
- Lyrics: active line marked with `accessibilityLiveRegion="polite"` **only when the screen-reader lyrics mode is on** (static list), never while auto-scrolling.
- Sheets move focus to their title on open and return focus to the trigger on close.
- The custom `Sheet` must set `accessibilityViewIsModal` (iOS) / focus containment (Android) — otherwise TalkBack reaches the screen behind it.

### 12.2 Touch and contrast

- Minimum 48 × 48 dp targets; 40 dp icon buttons get `hitSlop` to 48.
- Contrast floors from §3/§6 enforced in tests.
- Focus/pressed states are visible on every interactive element; no hover-only affordances.
- Meaning is never color-only: playing state has an indicator, errors have an icon + text, selected tab has weight + underline.
- No text smaller than 11 sp, and 11 sp is used only for tab labels.

### 12.3 Text scaling

- All type uses `allowFontScaling` (default true), scale clamped to 2.0.
- Fixed-height rows become `minHeight`, **except** list rows where `getItemLayout` requires a fixed height. Resolution: `rowHeight = 72 * clamp(fontScale, 1, 1.55)` computed once at boot; `getItemLayout` uses that value; text stays `numberOfLines={1}` so it cannot overflow. Two-line titles are not supported at any scale (they break virtualization and truncation honesty).
- At font scale > 1.3: meta line collapses to one item, utility chips scroll, Now Playing art drops a size.
- No `adjustsFontSizeToFit` anywhere (it silently shrinks text).

### 12.4 Motion, transparency, haptics

- System Reduce Motion → motion capped at Reduced (§7.6).
- Reduce Transparency (mapped from the accessibility setting or the user's Glass = Off) → tier 0, serviceable without blur.
- Haptics toggle removes every haptic call, including the scrubber.
- Car Mode: no motion beyond 150 ms fades, no glass, 72 dp targets, 24 sp minimum labels.

### 12.5 Known platform limits (stated, not hidden)

- Media notification/lock-screen layout is system-controlled by RNTP/MediaSession; we control artwork, title, artist and action set only. A custom notification layout is out of scope for v1.
- Android blur behavior varies by OEM and API level; this is why tier 2 is a verified enhancement and tier 1 is a complete design, not a degraded stub.

---

## 13. Performance budgets

Design decisions must fit these, not the reverse.

| Budget | Target | Design consequence |
|---|---|---|
| Cold start | < 2 s to first painted list | no glass mount, no palette extraction, no animation before paint |
| List scroll | 60 fps at 10 000 rows | fixed row height, `getItemLayout`, no entrance animation, no per-row blur, one animated playing row |
| Concurrent glass surfaces | ≤ 2 | mini player + tab bar or dock + sheet |
| Blur | snapshot only, never during scroll | tier 1 while scrolling, tier 2 after 400 ms idle |
| Now Playing background | one 48 px image | ambient wash instead of runtime blur |
| Palette extraction | ≤ 600 ms, cached | keep previous accent until resolved |
| Artwork memory | 400 px max, LRU 200 | no full-resolution decodes in rows |
| Progress polling | 1 s, not 16 ms | scrubber animates between polls only while dragging |
| Animation properties | `transform`/`opacity` only | no layout, shadow, blur or `elevation` animation |
| Overdraw | ≤ 3 layers on any scrolling row | no shadows on rows, no nested backgrounds |
| Janky frames | < 1 % during a 10 s fling at 10 000 rows | measured with `adb shell dumpsys gfxinfo` |

**Adaptive degradation (local only, never reported):** if frame timing during a scroll exceeds 20 ms for 30 consecutive frames, glass drops to tier 1 for the session and a one-time `settings` note says `Reduced glass for smoother scrolling` with a "Try again" action. No telemetry leaves the device.

**Measurement protocol:** release build, slowest supported device (API 24–26 class), 10 000 generated tracks, 20 album artworks, headset connected, screen at 50% brightness. Record: cold start, fling jank %, Now Playing open time, queue reorder, theme switch. Evidence goes in the release checklist, not in marketing.

---

## 14. Implementation map

```
src/core/theme/
├── tokens/
│   ├── types.ts                 # ThemeTokens extended (backwards-compatible additions)
│   ├── motion.ts                # duration, easing, spring, frequency table constants
│   ├── glass.ts                 # tiers, tint alphas, hairline, noise
│   ├── accents.ts               # 12 curated accents + clamp helpers
│   └── presets/
│       ├── inkDark.ts  inkLight.ts  amoled.ts  paper.ts  highContrast.ts
├── userTheme/
│   ├── schema.ts                # UserThemeV1 + validator (no new dependency)
│   ├── defaults.ts
│   ├── resolver.ts              # preset → overrides → accent → clamp → frozen tokens
│   ├── guardrails.ts            # contrast + target + glass floors
│   ├── migrate.ts
│   └── pack.ts                  # import/export, reason strings
├── ThemeContext.tsx             # split providers, stable refs
├── useTheme.ts                  # selectors (useColors, useRadii, useGlass)
├── useMotion.ts                 # level-aware duration/spring accessors
├── primitives/
│   ├── ThemedText.tsx  GlassSurface.tsx  PressableScale.tsx
│   └── ThemedIcon.tsx           # Ionicons, 20/24/28/32
└── __tests__/
    ├── contrast.test.ts         # every text/ground pair ≥ threshold
    ├── guardrails.test.ts       # clamps, never throws on user input
    └── migrate.test.ts          # v1 theme never breaks on upgrade

src/ui/variants/default/
├── components/  (see §10)
├── screens/     LibraryScreen, NowPlayingScreen, QueueSheet, SearchScreen,
│                PlaylistsScreen, SettingsScreen, CustomizeScreen,
│                CarModeScreen, ArtistDetail, AlbumDetail, FolderScreen
├── navigation/  RootNavigator, tabs, presentation options
└── motion/      lift.ts (shared-value choreography), gestures.ts

assets/images/noise.png          # 64×64, 3% opacity tile, authored or credited
```

**Build order** (aligned with `PROJECT_MASTER.md` §10, no phase skipped):

| Week | Design work that must land |
|---|---|
| 1 | `tokens/` + `ThemeContext` + `ThemedText`, `ThemedIcon`, `PressableScale`; three presets; contrast tests |
| 2 | `GlassSurface` (tiers 0–1 only, tier 2 behind a flag); `Sheet` skeleton; navigation shell |
| 3 | Mini player (solid), `Lift` feasibility spike on real device, ambient wash |
| 4 | Error/empty states, mini player states, gesture map v1 |
| 8 | Now Playing full spec, Scrubber, transport, tabs |
| 9 | Queue sheet, reorder, undo, mini player polish |
| 11 | Tier 2 blur verified on API 30/34, adaptive degradation |
| 15 | AMOLED, artwork accent, `Customize` screen, user theme schema, packs |
| 20 | Premium badges, copy audit, accessibility sweep, motion audit |
| 21–24 | Real-device capture set, performance evidence, store screenshots from the real build |

---

## 15. Quality gates & verification

### 15.1 Per-screen definition of done

- [ ] Every state in §8.5 exists and is reachable by a test action, not just by an empty DB.
- [ ] Contrast assertions pass for the screen's actual grounds (including glass).
- [ ] TalkBack: every control reachable, labeled, and the reading order matches the visual order.
- [ ] Font scale 1.0 and 2.0 both render without clipped text or overlapping targets.
- [ ] Compact density and radius extremes (0.6× / 1.4×) do not break layout.
- [ ] Glass tier 0, 1 and 2 all usable; text remains legible at each.
- [ ] Motion at Full / Reduced / Off produces no dead-end state.
- [ ] The primary action is reachable one-handed in ≤ 2 taps from the root tab.
- [ ] 60 fps on the slowest device with 10 000 rows; no jank introduced by the screen's own animation.
- [ ] All strings come from the copy deck (§8.6); no literals in components.

### 15.2 Mechanical review (slash the slop)

Before any screen is called done, count: accent hues (1), radii outside the scale (0), emoji in chrome (0), gradients without the §6.7 reason (0), duplicate labels for one intent (0), glass layers (≤ 2), animated non-transform properties (0), undismissable sheets (0).

### 15.3 Verification receipt (honest status)

| Item | Status |
|---|---|
| Design contract written | yes — this file |
| UI implemented | **no** |
| Target image generated | **no** |
| Rendered screens compared | **no** |
| Device captures | **no** |
| Contrast math | computed (sRGB, this document) |
| Glass behaviour on device | unverified — requires API 30 + API 34 hardware |
| Spring feel | unverified — requires a release build on device |
| Artwork-derived accent on real covers | unverified — requires the extraction path |
| Screen-reader flow | unverified — requires TalkBack pass |

No visual-fidelity claim is made. The first implementation must capture 1080 × 2400 px (360 × 800 dp @3x) in light and dark for Library, Now Playing, Customize and Car Mode, at the states listed in §8.5, and compare against §9 before the design is treated as implemented.

---

## 16. Open decisions

| # | Decision | Why it matters | Recommendation |
|---|---|---|---|
| 1 | **Customization vs. premium gate.** `PROJECT_MASTER.md` gates AMOLED and artwork-derived accent behind the one-time unlock; the brief says everything is customizable. | If the engine is gated, "customize everything" is false. If nothing is gated, the paid tier loses two of its visible differentiators. | Engine + all layout/shape/type/motion free. Gate only the two *presets/modules* behind a flag (`entitlements`), with a 7-day preview. Decide before Week 15. |
| 2 | Bundled font face | Adds asset weight and a notices entry; Inter is proposed but not yet licensed-in-repo | Ship system-only for v1.0; revisit with a contributor. |
| 3 | `@react-native-community/blur` stability on API 31–34 | Determines whether tier 2 exists or the app is always tier 1 | Spike in Week 11; ship tier 1 as the complete design regardless. |
| 4 | Tab count and order | Customization allows reorder; the default set shapes first-run | 4 tabs as specified; validate with 5 testers before Week 8. |
| 5 | Grid view in the free tier | Grid is a meaningful library upgrade | Free (it is layout, not library logic). |
| 6 | Now Playing as a route vs. a tab | Route preserves context and matches full-attention rules | Route above tabs (this document). Changing it later is a navigation rewrite. |
| 7 | Sleep-timer countdown visibility | Always-visible countdown can feel like pressure | Show a small pill only in Now Playing and the queue header, not on the mini player. |
| 8 | Local A/B testing | No telemetry means no remote experiments | Explicitly out of scope. Design decisions come from 5–10 tester sessions. |

---

*This document owns look, motion, interaction and customization. When a visual decision conflicts with a product fact in `PROJECT_MASTER.md`, the product document wins and this file gets corrected. When it conflicts with a measurement in §13 or a floor in §11.3, the floor wins.*
