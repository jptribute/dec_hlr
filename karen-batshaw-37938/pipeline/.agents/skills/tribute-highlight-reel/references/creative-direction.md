# Creative direction

HLR is the elevated product. Solid editing alone isn't enough. A great reel also has
upscale, designed, animated slides (especially the title) and, only where a moment
warrants it, a creative touch. HLRs have their own design language: never reuse the
concierge (RVE) templates.

## Title slide: design it from the vibe

### Inputs

- Tribute type and occasion, the welcome message, the customer's brief (its tone words set
  the ceiling; see customer-brief.md).
- The cover image (`theme.coverImage`, often a GIPHY GIF) and the theme (isDark, colorId,
  themeId, fontId). The theme is a good starting palette and type choice.
- The emotional tone of the videos: funny, heartfelt, solemn.
- Photos of the recipient.

### The recipient's photo

- Use the recipient's photo from the title slide or the cover image, if one exists.
- Otherwise pick the clearest, warmest solo photo from the uploads.
- If the cover isn't the recipient, lean into it for direction: a colorful, fun cover gets
  a colorful, fun title (bold color, playful type, energetic motion; the GIF can be a
  layer). A serious or realistic cover gets something restrained and cinematic (muted
  palette, serif type, a slow push-in, soft light). Pull the palette from the cover.

### 1. Read the Tribute's vibe

Before you open Canva, write a short **vibe card** in chat. It names what this Tribute feels
like, so the Canva search starts from the Tribute and not from a habit.

| Line | Where it comes from |
|---|---|
| Mood words (three to five) | The videos' tone (funny, heartfelt, rowdy, formal), the welcome message, the brief's tone words |
| Light or dark | The cover and theme (`isDark`), the photos (sunny backyard vs. candlelit dinner), the event (a daytime party vs. an evening memorial). Either is fine; say which fits and why |
| Color sources | Real colors sampled from the cover, the theme, the Tribute's own title slide and cards (in the rendered full Tribute), the photos, the season |
| Graphic language | What the Tribute already uses or invites: clean and classy, birthday graphics (balloons, confetti, streamers), botanical, retro, sporty, nautical, collegiate, hand-drawn, photo collage |
| Type feel | Classic serif, modern sans, script accent, bold display, typewriter |
| Avoid | What would feel wrong here (for example "no balloons: it is now a memorial", or "not too somber: this family is loud and funny") |

Example for a 50th birthday with a GIPHY confetti cover and a fun, teasing set of videos:
"Playful, bright, warm; light field; hot pink, tangerine and sunshine yellow from the cover;
birthday graphics (confetti, balloons) used with taste; bold rounded display + clean sans;
avoid anything somber or corporate."

### 2. Browse Canva across the vibe

Search Canva for the vibe, not for an occasion template. Run three or four `create-design`
briefs (16:9 presentation, pages for the title, a section card and the end card, so each
direction shows a small system, not one slide). Each brief is a **different reading of the
same vibe card**, and says in words what makes it different:

- At least one light and one dark direction, unless the vibe card rules one out.
- At least one that leans into the occasion's graphics (balloons and confetti for a birthday,
  a golf course for a golfer, a stage for a performer) and one that is classy and simple
  (type, color and the photo only).
- Different palettes, not one palette in two shades. Name the colors and where they came from.
- Different type: for example a classic serif, a bold modern sans, a script accent.

Example spread for the 50th birthday above: (a) "confetti pop": white field, scattered
pink/orange/yellow confetti, bold rounded type; (b) "sunset party": tangerine-to-pink
gradient, white type, one balloon cluster; (c) "classy fifty": cream field, big pink serif
"50", thin gold rule, no graphics; (d) "after dark": deep plum, neon pink script name.

Export each as PNGs (`export-design`), tile them, and look at them yourself. Then show the
spread to the person with a recommendation and the reason. Generated designs are saved to
the Canva account: say so, so they can delete the ones not used.

### 3. Check against recent reels

Compare the chosen direction with the last few HLRs (`design.direction` in each
`~/hlr/*/project.json`). If the field color, the type pairing or the mood matches a recent
reel, pick another direction from the spread or push this one further. Two reels that both
land on a dark green field with a serif name have failed this check, even if each looks good.
The palette in `project.example.json` and the code's `DEFAULT_DESIGN` are placeholders: never
ship them unchanged.

### 4. Rebuild the chosen direction in code

Canva sets the direction; Remotion builds the reel's slides from it, so they animate and match
the section cards, labels and end card.

- **Palette and mode:** set `design.mode` to `"light"` or `"dark"` and fill the palette roles
  (below). In light mode, `bg`/`bgDeep` are the light field and `text` is dark.
- **Graphics (art layers):** when the direction uses graphics (balloons, confetti, a
  botanical frame, streamers), export just the graphics from Canva as a transparent PNG
  (`export-design` with `transparent_background`, or remove the background in Canva), save
  it in `src/photos/`, and set `"art": "<file>.png"` on the slide (title, section, message,
  note, end). The art sits above the field and below the text, with a gentle fade and drift.
  Keep it off the text area: check the stills.
- **Canva as the slide itself:** if a direction can't be rebuilt well in code (complex
  illustration, many layered graphics), animate it in Canva and use the export as the
  slide's `src` (see "Title options").

### 5. Commit to a direction

Write it in one line before building, for example "Deep forest green, cream and
terracotta; Playfair Display + Montserrat; slow cinematic push, soft warm light,
letter-staggered reveals" (an example only). Put it in project.json `design.direction`, with
`design.mode`, the palette roles and fonts:

| Role | Used for |
|---|---|
| `bg`, `bgDeep` | The field (radial gradient), overlays, label panel (light colors in light mode) |
| `text` | Names, titles, the note |
| `accent` | Rules, the portrait frame, the quote mark, the label bar |
| `highlight` | Kickers, numerals, the warm light |
| `muted` | Sublines, secondary kickers |

Fonts are any Google Font family names (`fonts.display`, `fonts.body`). Choose for the
vibe, not by default.

### Design moves

- The honoree with depth: a framed portrait with a slow push-in; optionally cut the person
  out of the photo (Canva background removal) for parallax.
- Animated type: the name builds in letter by letter from behind a mask, not a generic fade.
- The cover as a layer: a playful GIF can be the backdrop, a frame or a texture.
- Restraint for serious Tributes: fewer elements, slower motion, more negative space.

Section cards, name labels, the note slide and the end card follow the same direction.
A section card can sit over the Tribute's photos (a slow crossfade under a dark overlay).

### Checks

- The text block is centered and balanced. Nothing busy behind text.
- No orphaned word on its own line (shorten the copy or widen the block).
- Motion is smooth (Remotion renders sub-pixel; never ffmpeg zoompan).
- Labels and text are readable on a big screen when the reel plays at an event.

## Title options

| Option | How |
|---|---|
| Browse Canva, then rebuild in Remotion (default) | Browse Canva across the vibe (steps 1 to 4 above), choose one direction and rebuild it as an animated Remotion title: the built-in `Title` with `design` and `art`, or a per-reel copy of the renderer for a custom layout (below) |
| Animate in Canva | Look at or create a design with the Canva connector, animate it, export an MP4, set the title slide's `src`. Picking a template isn't designing from the vibe: adapt it. The output is a flat video outside the timeline schema |
| Reuse the Tribute's title | Cut it from the rendered full Tribute (`src` + `srcStart`), checked against a frame |

The default path is the Canva spread above, rebuilt in code. A generated Canva design is
saved to the account; tell the person so they can delete it.

### Rebuilding a Canva reference

Use this when the chosen design's layout differs from the built-in `Title`. Record the chosen
design’s name or link in the reel’s working folder. Identify what
makes it work: where the eye goes first, how the portrait is cropped, and how the type
and spacing balance the image. Rebuild those elements with the Tribute’s own copy and
photos. Animate them separately: for example, draw the portrait frame as the photo
slowly pushes in, then reveal the name. Carry the palette and type into the section cards.

Copy the skill’s `remotion/` folder to `$HLR_WORK/remotion/` once for this reel. Adapt
`src/Title.tsx` in that copy. Use `kind: "title"` and omit `src` on each rebuilt slide
so the renderer uses the composition. After editing `project.json`, rerun
`scripts/timeline.py` from the skill folder.

Run the Remotion commands from the reel’s copy for stills, the full render and revisions.
Install its dependencies there, compare a settled still with the reference, and play the
rendered title to check the timing and readability of the reveal.

## Creative touches: stickers, GIFs, Lottie

Only when it feels warranted. Many Tributes need none. Don't reach. The brief sets the
ceiling: "polished", "professional" or "elegant" means none or something very subtle;
"fun", "lighthearted" or "roast" leaves room for more.

Good triggers come from the transcripts and footage: a family singing Happy Birthday (a
party hat tracked to each singer's head), a punchline (sunglasses dropping onto the
speaker's face), a specific image in a story (one small, well-timed nod). Keep it to a
handful per reel at most. Never during a sincere or emotional moment.

Tracking uses face landmarks (MediaPipe) for each face's position, size and tilt per
frame. Source stickers from a curated, approved set per occasion (LottieFiles, GIPHY
transparent stickers), and check each asset's license and GIPHY's attribution terms: the
reel is a paid product.

**Status:** the pipeline has no sticker overlay yet. Building one is new work: a Remotion
overlay component driven by timeline items, Lottie first.
