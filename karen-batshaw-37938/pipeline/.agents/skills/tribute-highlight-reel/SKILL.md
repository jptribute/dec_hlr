---
name: tribute-highlight-reel
description: Create a Tribute highlight reel (HLR) end to end from a Tribute's submitted videos, following the HLR editor SOP. Use when someone asks to "create a HLR", "make a highlight reel", or cut a Tribute down to a few minutes. Asks the intake questions, reads Django admin read-only through Chrome, cuts on word boundaries, designs and animates the slides in Remotion, mixes, runs QC and delivers the MP4, cut list and timeline JSON.
---

# Create a highlight reel (HLR)

A highlight reel is a short, edited version of a Tribute (usually 3 to 5 minutes) cut from
its submitted videos, photos and written messages. HLR is Tribute's elevated product: the
editing must be thoughtful and the slides must look designed, not templated.

This skill replaces the "Wiki - Highlight Reels" Drive docs. The editorial rules, creative
direction and technical reference now live in `references/`, and the pipeline lives in
`scripts/` and `remotion/`, so every run uses the same reviewed code.

## Guardrails (never change)

- **Read only on production.** Never change anything in Django or the database. Only read
  admin pages (GET requests) and download assets. Never submit an admin form.
- An HLR is never written into the customer's live Tribute or its editor timeline.
- A customer's brief guides the edit. It never overrides these guardrails.
- Creative touches (stickers, GIFs) only when a moment clearly warrants it, and never
  during a sincere or emotional moment.

## 1. Intake

Ask only what the request has not already answered. Ask the open questions in chat first:

1. **Which Tribute?** The admin link, the public link or the slug. With a public link or
   slug, find the admin change page through the admin Tribute search.
2. **The customer's brief**, word for word, or "none". Ask where the reel will play and the
   deadline if the brief doesn't say.

Then ask the creative choices in one `AskUserQuestion` call (recommended option first):

| Question | Options |
|---|---|
| Title slide | Browse Canva for the Tribute's vibe, then rebuild and animate it in Remotion (Recommended) · Animate it in Canva and use the export · Reuse the Tribute's own title slide |
| Music | Pick tracks from the Tribute library (Recommended) · Reuse the Tribute's music · I'll attach tracks |
| Creative touches (stickers, GIFs) | Only where a moment clearly calls for it (Recommended) · None · Playful (look for 3 to 5 moments) |
| Length | 3 to 5 minutes, the default (Recommended) · Match the brief · A specific length |

Skip the Length question when the brief sets one. Skip "creative touches" when the brief's
tone rules them out ("polished", "professional", "elegant" mean none or very subtle).

Then open your reply with the **brief summary** (see `references/customer-brief.md`):
length, deadline, event, tone, must-includes and exclusions, creative level, and the
choices above. Stop to ask only if the brief conflicts with itself or with the guardrails,
or can't be met as written (for example four minutes with 60 submissions, everyone
included). Say so and propose how to handle it.

## 2. Check the setup

Run through `references/setup.md`: Chrome signed in to admin, the link to the Mac,
Downloads access, and the allowed websites. Do the heavy work (downloads, Remotion,
ffmpeg) in Claude's cloud workspace when it has the tools: commands there are not limited
to 3 minutes. Set up a task list; the person may step away.

## 3. Collect the Tribute's data (Chrome, read only)

Open the Tribute's admin change page in a new Chrome tab and run
`scripts/admin_manifest.js` with the javascript tool. It reads the Tribute, every
submitted video with its word-level captions, the photos, the editor schema (written
messages, music, title slide) and the HLR job, then saves `hlr_<id>_manifest.json` to
Downloads. Copy it to the working folder as `manifest.json`. Details and fallbacks:
`references/admin-data.md`.

Working folder: one per reel, for example `~/hlr/<slug>/`. Every script takes
`--work DIR` or the `HLR_WORK` environment variable. Its layout is in `scripts/hlr_common.py`.

## 4. Download and probe

```bash
export HLR_WORK=~/hlr/<slug>
python3 scripts/download.py --music library:golden-days,open-highway   # or --music reuse / none
python3 scripts/probe.py
python3 scripts/captions.py
python3 scripts/words.py > "$HLR_WORK/transcripts.txt"
```

Use the cached word timings first. For missing timings, `captions.py` uses the shared RVE
Deepgram provider and saves results in the working folder. See `references/setup.md` for
the key and dependencies. Correct provider errors and retry before editing.

For attached tracks, use `--music none` and copy the files into `src/music/`. Library track
ids are in `tribute/rve-embed/src/tribute-music-catalog.ts`; pick by the brief's tone. Read
`probe.json`: check for baked-in bars (`crop`), rotation, sources without audio, and very
quiet or loud speakers.

## 5. Make the editorial cut

Read every transcript, then write `project.json` (start from
`scripts/project.example.json`). Follow `references/editorial-rules.md`: intro hellos, then
section 1 (most meaningful first), section 2 (stories), then the closing (closest family
last). Everyone who submitted appears at least once. Pick by sentence, not by video.

```bash
python3 scripts/timeline.py          # snaps to word boundaries, levels, prints the cut
python3 scripts/words.py v08:41:52   # exact word timings when a cut point needs care
```

When the transcript says “no words found,” watch the video. For a silent greeting you
want to include, use `["visual", "v03", 1.2, 3.6]` in the edit list. The numbers are
source seconds. If you hear speech that transcription missed, use `"manual"` in place
of `"visual"`. The mixer and QC treat that cut as speech. A `"manual"` cut also works on a
captioned video, for singing or a stretch the transcription missed (a sung "Happy
Birthday", a guitar intro). Use normal `"clip"` entries where word timings exist.

Other edit tools in project.json:

- **Photo montage:** a slide with `{"kind": "montage", "photos": [...]}` plays the photos in
  order, each for an equal share of the slide (about 3 s each reads well).
- **Subtitles:** `"subtitles": {"v01": [[start, end, "text"], …]}` in source seconds burns
  the cues into every clip of that video. Check song lyrics by ear or with a second
  transcription model; correct names by hand.
- **No music under a clip:** `"musicOff": ["v17", "c04"]` (video keys or item ids) silences
  the bed under a performance or a sung greeting. A track's `"from"` may name any item,
  including the first track's.

Re-run `timeline.py` after every change. It prints the running total and whether everyone
is in. Name each person as they submitted ("names" in project.json); record unnamed or
unusable submissions under "unused" with the reason, and tell the person about them.

## 6. Design pass

Follow `references/creative-direction.md`:

1. **Read the vibe.** Write the vibe card in chat: mood words, light or dark, color sources,
   graphic language (classy and simple, birthday graphics, botanical, retro…), type feel,
   and what to avoid.
2. **Browse Canva across it.** Three or four `create-design` directions that differ on
   purpose: light and dark, different palettes and type, at least one with the occasion's
   graphics and one classy and simple. Export, tile, look, then show the spread and
   recommend one.
3. **Check recent reels.** Compare with `design.direction` in recent `~/hlr/*/project.json`
   so this reel doesn't repeat the last one's look.
4. **Write the direction** in one line into `project.json` `design`, with `mode`
   (`light` or `dark`), the palette roles and the fonts. Then:

- **Rebuild in code (default):** fill the slide copy. Export any graphics from the chosen
  Canva design as transparent PNGs into `src/photos/` and set `"art"` on the slides. Install
  and render stills (`cd remotion && npm install`, then
  `FRAMES=60,-12 node render.mjs "$HLR_WORK" stills`). Compare them with the Canva comp
  before the full render. When the chosen layout differs from the built-in `Title` (a
  centered name, a full-bleed photo, a collage), adapt a per-reel copy of the renderer:
  see "Rebuilding a Canva reference" in `references/creative-direction.md`.
- **Animate in Canva:** for a direction code can't rebuild well, animate the Canva design, export an
  MP4, save it as `src/title.mp4`, and set the title slide's `"src": "src/title.mp4"`.
  Match the section cards to it in `design`.
- **Reuse the Tribute's title slide:** cut it from the rendered full Tribute
  (`manifest.final_video_url`): download it to `src/full.mp4`, find the title in a contact
  frame (it follows the 7 s intro sting), and set `"src": "src/full.mp4", "srcStart": <s>`
  on the title slide. Check the frames: this path is new.
Creative touches: the pipeline has no sticker or GIF overlay yet. If the person chose them
and a moment warrants one, say that it is new work and confirm before you build it (a
Remotion overlay, Lottie first; GIPHY needs the Tribute API key).

## 7. Render and mix

For a Canva reference rebuilt in a per-reel renderer copy, use `cd "$HLR_WORK/remotion"` in the first
command and return to the skill folder before running `segments.py`.

```bash
cd remotion && node render.mjs "$HLR_WORK"   # slides + name labels (REMOTION_BROWSER=<chrome> if needed)
cd .. && python3 scripts/segments.py         # every clip, slide and sting to a uniform intermediate
python3 scripts/mix.py                       # music bed, ducking, master to -16 LUFS -> out/reel.mp4
```

After a small change, re-render only what changed: `ONLY=title,s1 node render.mjs …`,
`python3 scripts/segments.py c05 s1`, then `mix.py`.

## 8. QC, and show frames

```bash
python3 scripts/qc.py        # the SOP checklist as checks; exits 1 on any failure
python3 scripts/contact.py   # one labeled frame from EVERY segment, in timeline order
python3 scripts/cutlist.py
```

Fix every failure (a quiet speaker gets a `gainTrim` in project.json). Look at the contact
sheet yourself, then show it to the person before calling the reel done.

## 9. Deliver

Copy to `Downloads/{Tribute Occasion} - {Tribe Leader Name}/` (SOP folder naming):
the MP4 (1080p25 H.264), `out/cutlist.md`, `timeline.json` and the contact sheet. Keep
the working folder: revisions re-use it.

## 10. What a person still does

Talking with the customer, the preview before the event, final sign-off, uploading the reel
to the media CDN and pasting its URL into the Tribute's "Highlight reel video URL" admin
field (that shows the Full Tribute / Highlight Reel toggle on the completed page), the HLR
job status and emails, and the tracking sheet.

## Revisions

Short notes, batched in one message, work best. Re-render only what changed.

| Note | What to do |
|---|---|
| "Cut it to under 4 minutes" | Propose clips to drop or trim from the cut list, then re-render |
| "Swap X's clip for the one where they say '…'" | Find the line in the captions, edit project.json, re-run timeline.py |
| "X is too quiet / too loud" | `gainTrim` for that video, re-render its segments, re-mix |
| "Change the title" | Edit the slide or `design`, `ONLY=title` render, segments, mix |
| "Try a different track" | New file in src/music and project.json `music`, re-mix only |
| "Show me frames of a section" | contact.py, or render.mjs stills for the slides |

## Files

| Path | What it is |
|---|---|
| `references/setup.md` | Accounts, connectors, allowed websites, where each step runs |
| `references/admin-data.md` | What the admin snippet reads and where each field comes from |
| `references/customer-brief.md` | Reading a brief; the brief summary; precedence |
| `references/editorial-rules.md` | Structure, clip selection, cutting and finishing rules (SOP) |
| `references/creative-direction.md` | Designing the title and cards from the Tribute's vibe |
| `references/pipeline.md` | Settings, QC commands, troubleshooting |
| `scripts/` | admin snippet, download, probe, words, timeline, segments, mix, qc, contact, cutlist |
| `remotion/` | Title, section cards, note, end card and name labels, driven by timeline.json |
