# Pipeline reference

## Steps

| Step | Script | Output |
|---|---|---|
| Collect admin data | `scripts/admin_manifest.js` (Chrome) | `manifest.json` |
| Download media | `scripts/download.py` | `src/videos`, `src/photos`, `src/music` |
| Probe sources | `scripts/probe.py` | `probe.json` |
| Fill missing word timings | `scripts/captions.py` | `hlr-captions.json` (local results keyed by video ID and source) |
| Read transcripts | `scripts/words.py` | stdout |
| Editorial cut | write `project.json`, run `scripts/timeline.py` | `timeline.json` |
| Graphics | `remotion/render.mjs` | `gfx/<slide>.mp4`, `gfx/label_<key>.mov` |
| Segments | `scripts/segments.py` | `work/*.mkv`, `work/segs.json` |
| Mix and encode | `scripts/mix.py` | `out/reel.mp4`, `work/mixinfo.json` |
| QC | `scripts/qc.py`, `scripts/contact.py` | `out/qc/report.txt`, `out/qc/contact_sheet.jpg` |
| Cut list | `scripts/cutlist.py` | `out/cutlist.md` |

`timeline.json` is the source of truth: clips with word-snapped trims and gains, sections,
slides with their props, name labels, the music bed and the design. It is shaped so it can
later be written into a test Tribute's editor (never the customer's live Tribute).

## Settings

Output: 1920x1080, 25 fps, H.264 (`-preset veryfast -crf 20`), yuv420p, AAC 192 kbps at
48 kHz, `+faststart`. Intermediates: H.264 CRF 17 with PCM audio in MKV, so joins are
sample-accurate.

Clip snapping: in point is the first word's start minus 0.18 s, but no earlier than the
previous word's end plus 0.04 s. Out point is the last word's end plus 0.38 s, but no later
than the next word's start minus 0.06 s. Only words that start inside the requested range
count. Times are frame-aligned.

Video: 16:9 sources scale to 1920x1080. Other shapes sit centered on a blurred, darkened
copy of themselves (boxblur 40:2, brightness -0.08). Baked-in bars are cropped first.

Subtitles: project `subtitles` cues become an alpha overlay per clip (`gfx/subs_<clip id>.mov`),
bottom center, over the name label layer.

Montage slides: landscape photos fill the frame with a slow push and pan; portrait and square
photos sit as tilted prints on a blurred copy of themselves. Crossfade 14 frames.

Name labels: bottom left, first clip only, in at 0.25 s, out by about 3.6 s (shorter clips
shorten it). Rendered as ProRes 4444 with alpha and overlaid by ffmpeg.

Speech: 70 Hz high-pass, static gain to -16 LUFS from the clip's own loudness (clamped
-12 to +16 dB, plus any `gainTrim`), limiter at 0.89, 50 ms fade in, 140 ms fade out.

Stings: the repo's 7 s intro and 10 s outro, at 25 fps, audio normalized to -17 LUFS.

Music: each track gain-matched to -18 LUFS, a 0.3 s lead-in skipped, fully up on slides,
ducked 19 dB under speech (0.6 s ramp down, 0.7 s up), 2.5 s crossfade at the next track's
item, faded out before the outro sting. Master limiter at 0.89 (-1 dBFS, headroom for the AAC encode); mix.py re-encodes once with
a correction if the reel lands more than 0.4 LU from -16 LUFS.

Graphics: Remotion 4.0.424 (the version `tribute/rve` uses), fonts from Google Fonts by
family name, fade from and to black at slide edges. Set `REMOTION_BROWSER` to a local
Chrome or Chromium (in Claude's cloud workspace, the Playwright Chromium) to skip the
browser download. A full render of the graphics takes about 10 minutes on 2 cores.

## QC commands (what qc.py runs)

```bash
ffmpeg -i reel.mp4 -vf blackdetect=d=0.6:pix_th=0.08 -an -f null -     # black frames
ffmpeg -i reel.mp4 -af silencedetect=n=-45dB:d=0.7 -vn -f null -        # silences
ffmpeg -i reel.mp4 -af ebur128=peak=true -vn -f null -                  # loudness
ffmpeg -ss 3 -t 8 -i source.mp4 -vf cropdetect=limit=24:round=2:reset=0 -an -f null -   # bars
```

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| A clip is too quiet in QC | The clip came from a quiet stretch of the video | `gainTrim` for that video (dB), re-run timeline, segments for that clip, mix |
| A stray word at the end of a clip | The out point was past the next word's start | Tighten the range; only words starting inside it count |
| Black bars on a clip | Bars baked into the source | probe.py `crop`; timeline.py crops before the blur fill |
| Title sounds empty | The track starts soft | Raise `skipSec` on that track |
| Text sits off-center or wraps badly | Copy too long for the block | Shorten the copy or widen the block, render stills again |
| Slides shake | Whole-pixel motion | Remotion only; never ffmpeg zoompan |
| Fonts fall back | Not a Google Font name, or fonts.googleapis.com blocked | Use the exact family name; check allowed websites |
| A command times out on the Mac shell | 3-minute limit | Run the step in the cloud workspace, or split it |
| Downloads blocked | Allowed websites not set, or an old chat | Check setup.md and start a new chat, or download through Chrome |
| The javascript tool result is cut off | It truncates around 1,000 characters | Keep data in the downloaded manifest, not the return value |
