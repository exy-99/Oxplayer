---

## MVP (Version 1.0) — Build These First
*Realistic for a solo beginner. Ship this before anything else.*

| # | Feature | Details |
|---|---------|---------|
| 1 | **Manual File Import** | User picks folders/files via document picker. No auto-scanning yet. |
| 2 | **MP3/AAC/FLAC Playback** | Background audio with play/pause, skip, previous, seek. |
| 3 | **Basic Metadata Display** | Read ID3 tags (title, artist, album, artwork) via `jsmediatags`. |
| 4 | **Library Browsing** | Artist → Album → Song view + Folder view (raw file structure). |
| 5 | **Now Playing Screen** | Full-screen album art, basic controls, scrubber, current queue. |
| 6 | **Queue Management** | Play next, add to queue, clear queue. |
| 7 | **Search** | Debounced search across title/artist/album. |
| 8 | **Dark Mode / Light Mode** | Basic theme toggle. |
| 9 | **Sleep Timer** | Fixed-duration timer that pauses playback. |
| 10 | **Persistent Playback State** | Remember last song + position after app restart. |
| 11 | **Lock Screen / Notification Controls** | Standard media notification via `react-native-track-player`. |

---

## Phase 2 — Premium Polish (The "Worth Paying For" Tier)

_Gate these behind a one-time purchase or subscription._

| #   | Feature                                 | Details                                                                         |
| --- | --------------------------------------- | ------------------------------------------------------------------------------- |
| 12  | **Lossless Format Support**             | WAV, ALAC, DSD, OGG, Opus.                                                      |
| 13  | **10-Band Parametric EQ**               | Custom presets + per-genre presets. (Native module required)                    |
| 14  | **Gapless Playback**                    | Seamless transitions for live albums.                                           |
| 15  | **Crossfade**                           | User-configurable duration between tracks.                                      |
| 16  | **Auto-Tagging & Artwork Fetch**        | Fetch correct metadata + album art from MusicBrainz/Last.fm.                    |
| 17  | **Synced Lyrics**                       | LRC file support + auto-fetch from LrcLib. Highlight current line.              |
| 18  | **Smart Playlists**                     | Auto-generated: Recently Added, Most Played, Never Played, Forgotten Favorites. |
| 19  | **Dynamic Theming**                     | Accent colors extracted from album art. AMOLED pure black mode.                 |
| 20  | **Advanced Queue**                      | Save queue as playlist, drag-to-reorder, persistent across crashes.             |
| 21  | **ReplayGain / Loudness Normalization** | Consistent volume across tracks.                                                |
| 22  | **Playback Speed & Pitch Shift**        | 0.5x–2.0x speed with optional pitch correction.                                 |
| 23  | **Sleep Timer with Fade-Out**           | Gradually lowers volume before stopping.                                        |
| 24  | **No Ads**                              | Remove banner ads from free tier.                                               |

---

## Phase 3 — Power User Tools (Retention Drivers)

_For users who live in your app. Keeps them from switching._

| #   | Feature                        | Details                                                      |
| --- | ------------------------------ | ------------------------------------------------------------ |
| 25  | **Full Library Auto-Scan**     | Background indexing of device storage with progress bar.     |
| 26  | **Duplicate Finder**           | Detect and merge duplicate tracks across folders.            |
| 27  | **Missing Metadata Scanner**   | Highlight tracks with no art/genre/year; batch-fix.          |
| 28  | **Custom Tags & Grouping**     | User-defined categories: Mood, Vibe, Season, Workout.        |
| 29  | **Playlist Import/Export**     | M3U, PLS, JSON formats.                                      |
| 30  | **Stats & Listening History**  | Play counts, skip counts, total listening time.              |
| 31  | **Last.fm Scrobbling**         | Queue offline plays; batch-submit when online.               |
| 32  | **Car Mode**                   | Simplified high-contrast UI for driving.                     |
| 33  | **Bluetooth/Headset Controls** | Custom actions for double/triple-tap.                        |
| 34  | **Data Backup**                | Export library DB + settings to cloud (iCloud/Google Drive). |

---

## Phase 4 — Differentiators (The "Wow" Factor)

_These make you stand out from Poweramp, BlackPlayer, etc._

| #   | Feature                      | Details                                                                   |
| --- | ---------------------------- | ------------------------------------------------------------------------- |
| 35  | **"Magic Mix" Smart Queue**  | Auto-generate endless queue based on genre/energy/tempo of current track. |
| 36  | **Collaborative Playlists**  | Local network or link-based queue sharing for parties.                    |
| 37  | **Folder Watch / Auto-Sync** | Monitor a download folder and auto-import new music.                      |
| 38  | **iOS/Android Widgets**      | Home screen mini-player. (Requires native Swift/Kotlin code)              |
| 39  | **Wearable Support**         | True offline playback on Apple Watch / Wear OS.                           |
| 40  | **CarPlay / Android Auto**   | Full dashboard integration. (Complex native bridging)                     |

---

## Quick Reference: Free vs. Premium Gate

| Free Tier          | Premium Tier                             |
| ------------------ | ---------------------------------------- |
| Manual file import | Auto-scan entire device                  |
| MP3/AAC only       | FLAC, ALAC, WAV, DSD, OGG                |
| Basic 3-band EQ    | 10-band parametric EQ                    |
| 2 smart playlists  | Unlimited smart playlists + custom rules |
| Manual tagging     | Auto-tagging + artwork fetch             |
| Static lyrics      | Synced lyrics + auto-fetch               |
| Fixed sleep timer  | Custom timer + fade-out                  |
| Light/Dark theme   | AMOLED black + dynamic art colors        |
| Banner ads         | No ads                                   |
| Basic queue        | Advanced queue + drag reorder            |

---

**My recommendation**: Cut everything below #15 for your first release. Ship an MVP with 1–15, get real users, then use their feedback to decide which Phase 2 features to build next.
