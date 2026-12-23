# Collecting a Tribute's data from admin

Everything comes from Django admin pages, read with GET requests in the person's
signed-in Chrome. Nothing is written. (The `/api/v2/videoeditor/<uuid>/` endpoint is not
reliable for this.)

## The snippet

Open the Tribute's admin change page in a new tab, then run `scripts/admin_manifest.js`
with Claude in Chrome's javascript tool (paste the file's contents as the code). It saves
`hlr_<id>_manifest.json` to the browser's Downloads folder and returns a one-line summary.

The data travels as a file because the javascript tool truncates results after about
1,000 characters, and word-level captions for a Tribute run to hundreds of kilobytes.
From Downloads, copy the file into the working folder (stage it from the Mac when the
work runs in the cloud workspace).

## What it reads

| Data | Admin page | Fields |
|---|---|---|
| Tribute | `tribute/tribute/<id>/change/` | occasion, recipients_name, tribute_type, mode, slug, welcome_message, welcome_video_url, theme (fontId, isDark, colorId, themeId, coverImage), metadata, highlight_reel_video_url, the rendered video URL, creator |
| Submitted videos | `tribute/video/?tribute__id__exact=<id>&all=` | the list, then each video |
| Each video | `tribute/video/<video_id>/change/` | name, accepted, active, flagged, is_intro, video_url (CDN MP4), duration, description, `metadata.rve_captions.captions[].words[]` (word, startMs, endMs, confidence) |
| Photos | `tribute/uploadedpicture/?tribute__id__exact=<id>&all=` | submitter, URL |
| Editor schema | `tribute/tributevideoeditorschema/?tribute__id__exact=<id>` | `rve_schema` (overlays: text = written messages, image, video, sound = music; customMusic) and the legacy `schema` |
| HLR job | `tribute/highlightreeljob/?tribute__id__exact=<id>` | status, needed_by, project_notes, internal_notes, review and final links |

## Things to watch for

- The reader marks completed RVE caption lists, including empty ones. Old exports
  with an empty list cannot distinguish missing captions from confirmed silence.
  Re-export these when possible. Otherwise the fallback checks them once per reel.
  A line-only transcript also needs word timings. A failed request stays retryable.
  Review a confirmed wordless video before including it as a visual cut.
- **Unnamed or silent submissions** (for example a designed card with no audio and no name):
  record them under `unused` in project.json with the reason, and tell the person. Use
  an unnamed submission only when the person says so. A named silent greeting can use a visual cut.
- **Photos carry EXIF rotation.** download.py applies it.
- **Submitted videos vary:** landscape and vertical, sometimes with bars baked into a 16:9
  file. probe.py checks each one.
- **Customer data stays out of the repo.** Working folders live outside it.

## Fallback

If the cloud workspace can't reach a media host (allowed websites not set), download the
files through Chrome into Downloads and stage them. It works, but it is slower.
