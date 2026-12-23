# Editorial rules

How the editor SOP becomes structure, clip selection and finishing rules. These are the
defaults; a customer's brief can change length, tone, emphasis and creative level.

## Output

- 1920x1080, 25 fps, H.264 MP4, AAC audio.
- Delivered to `Downloads/{Tribute Occasion} - {Tribe Leader Name}/` with a cut list, the
  timeline JSON and the contact sheet.
- 3 to 5 minutes including Tribute's intro (7 s) and outro (10 s) stings, unless the brief
  sets a length.

## Structure

Every reel follows the SOP's four parts. Section themes adapt to the occasion and to what
people actually talked about.

| Part | Target | What goes here |
|---|---|---|
| Intro | 25 to 35 s | Quick hellos and congratulations. Quickest and funniest first. End on one or two clips that set up section 1 |
| Section 1 | 1 to 3 min | "What you mean to us": impact, gratitude, character. Most meaningful clip first. Build from specific to personal |
| Section 2 | 1 to 3 min | Stories and favorite memories. Put related stories next to each other. End on a clip that looks forward |
| Closing | 35 to 45 s | Wishes, jokes, "I love you"s. Closest family last. The final clip is the emotional landing |

Between parts, use a section card (4 s) whose title fits the occasion. In the edit list,
put the `section` marker **before** its card, so the card belongs to the section it opens.
If the Tribute has strong photos or a written message, give them a moment before the
closing: a photo bed under the closing card, a montage of about 12 s, or a message slide of
about 7 s. When no family submitted, the closest colleagues or friends close.

Adapt section themes to the occasion:

- Birthday: wishes, then memories, then the year ahead.
- Retirement: what you meant to us, behind the work, the next chapter.
- Memorial: who they were, stories, what they leave behind.
- Wedding: the couple, stories, advice and wishes.

## Choosing clips

- Work from the transcripts (word-level captions). Pick by sentence, not by video.
- Clips are 3 to 10 seconds of the very best moments. One standout story can run longer
  (up to about 30 s) if it is the best thing in the Tribute.
- Everyone who submitted appears at least once. Strong contributors can appear two or
  three times.
- If someone's best line is a hello or a congratulations, put them in the intro or closing.
- Arrange for cadence, like one long sentence: each clip answers or builds on the one
  before.
- A clip may start mid-sentence when the setup is long and the payoff is clear on its own.
- Skip false starts, filler, and lines that only make sense with context the viewer won't
  have. Avoid two clips in a row that make the same point with the same words.
- Note any mild language or sensitive line that might not suit the room, and ask.

## Cutting

- Cut on word boundaries: start 0.18 s before the first word and end 0.38 s after the last,
  never overlapping a neighboring word (timeline.py does this).
- Never include a stray word from the next sentence at the end of a clip ("So," "And,"
  "Take care"): only words that start inside the range are kept.

## Finishing

| Item | Rule |
|---|---|
| Speaker levels | Measure **each clip's own** loudness and set its gain to reach -16 LUFS. Whole-video loudness is not enough: a clip from a quiet stretch stays quiet. QC flags any clip whose speech median is under -20 LUFS; give that video a `gainTrim` |
| Audio edges | 50 ms fade in, 140 ms fade out on every clip, so there are no pops |
| Vertical or odd-sized video | Centered on a blurred, slightly darkened copy of itself. Crop bars baked into the file first |
| Name labels | Each person's name on their first appearance, for about 3.5 s, as submitted |
| Music | Tribute library tracks (or the Tribute's own, or uploads), gain-matched, ducked about 19 dB under speech, up on slides, smooth ramps, crossfade at a section card, faded out before the outro sting |
| Slides | Title about 5 s, section cards 4 s (5 s with a photo bed), message about 7 s, end card about 3.5 s |
| Intro and outro | Tribute's own stings from the repo |

## QC checklist (automated, then human review)

| SOP item | Check |
|---|---|
| Length within range | Total vs. target (qc.py) |
| Each person has at least one clip | Against the submitter list (timeline.py, qc.py) |
| No audio glitches | Silences over 0.7 s, fades on every edge, limiter |
| No black screens | Black frames over 0.6 s across the reel; a bar check on every source (probe.py) |
| Every speaker audible | Loudness per clip after the render; flag under -20 LUFS during speech |
| Looks right | Contact sheet with one frame from **every** segment, in timeline order, each tile labeled with its number, name, start time, length and section |
| Still human | Customer conversation, deadline and preview, final sign-off, order wrap-up |
