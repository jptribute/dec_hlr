# Setup and requirements

## Before every run

| # | Requirement | Where |
|---|---|---|
| 1 | Claude desktop app open on the Mac, and the chat linked to the computer | Claude desktop app |
| 2 | Tribute repo folder connected to the chat (this skill lives in it) | Folder picker |
| 3 | Downloads folder access approved when Claude asks | Approval prompt |
| 4 | Chrome running with the Claude in Chrome extension, signed in to Django admin | Chrome |
| 5 | Site approvals for tribute.co (and canva.com when Canva is used) | Approval prompt |
| 6 | A new chat for each Tribute | Claude |

## One-time settings (claude.ai)

Settings > Capabilities > Create and edit files: turn on **Use the internet while making
files**. Keep "Standard download sites" (covers npm and PyPI) and add:

| Website | Used for |
|---|---|
| tribute-production-encode.b-cdn.net | Submitted videos |
| *.tribute.co | Photos, the cover, the music library, rendered videos |
| api.deepgram.com | Missing word timings only |
| fonts.googleapis.com, fonts.gstatic.com | Google Fonts for the slides |
| *.giphy.com, *.lottiefiles.com, lottie.host | Creative touches, when used |
| storage.googleapis.com | Chrome for Remotion, if the workspace has no Chromium |

Settings apply only to chats started after the change.

## Connectors

- **Claude in Chrome:** required. Admin is read through the signed-in browser.
- **Canva:** recommended. The design pass browses Canva for the Tribute's vibe (a spread of
  directions), then rebuilds the chosen one in code; or it animates a Canva title.
  Generating a design puts it in the Canva account: tell the person.

## Where each step runs

| Step | Where | Why |
|---|---|---|
| Reading admin | Chrome (Claude in Chrome) | Needs the staff sign-in |
| Moving the manifest and deliverables | The link to the Mac (Downloads) | The person's files |
| Downloads, probing, Remotion, ffmpeg, QC | Claude's cloud workspace | Chromium, ffmpeg and npm; no 3-minute command limit; 2 CPU cores, so the full render takes about 15 minutes |
| Small edits to the working files | Either | |

The Mac shell is a sandboxed Linux VM with ffmpeg, Python and Node, limited to about
3 minutes per command and unable to delete files. It works for single steps, but long
renders belong in the cloud workspace.

Repo files the pipeline uses: `tribute/static/renderer/tribute_intro_jingle_video_7s.mp4`
and `tribute_outro_jingle_video_10s.mp4` (stings), and
`tribute/rve-embed/src/tribute-music-catalog.ts` (the music library). Remotion is pinned
to 4.0.424, the version `tribute/rve` uses.

For the caption fallback, make `DEEPGRAM_API_KEY` available as a secret in the shell
that runs `captions.py`. Keep it out of chat, Chrome, manifests and project files.
The fallback imports `tribute/deepgram_captions.py` from the checkout and needs the
Python packages `requests` and `structlog`. The repo virtual environment includes both.
It uses RVE's default model, or `DEEPGRAM_MODEL` if set. Cached-only runs need no key.
