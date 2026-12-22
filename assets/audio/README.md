# Bundled audio samples

`sample.mp3` and `sample.m4a` are tiny self-generated sine-tone clips created by
the Oxplayer project for offline playback testing. They contain no third-party
audio or attribution requirements and are dedicated to the public domain /
redistributable under the project's MIT license.

- `sample.mp3` — 440 Hz sine tone, ~20 seconds, ~160 KB
- `sample.m4a` — 660 Hz sine tone, ~20 seconds, ~161 KB

## Regeneration

```bash
ffmpeg -y -f lavfi -i "sine=frequency=440:duration=20" \
  -af "afade=t=in:st=0:d=0.5,afade=t=out:st=19.5:d=0.5" \
  -ac 1 -ar 44100 -codec:a libmp3lame -b:a 64k assets/audio/sample.mp3
ffmpeg -y -f lavfi -i "sine=frequency=660:duration=20" \
  -af "afade=t=in:st=0:d=0.5,afade=t=out:st=19.5:d=0.5" \
  -ac 1 -ar 44100 -codec:a aac -b:a 64k assets/audio/sample.m4a
```
