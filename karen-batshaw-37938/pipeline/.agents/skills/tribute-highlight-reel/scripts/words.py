"""Read the transcripts: the editorial cut is made from these.

    python3 words.py --work DIR              every video's captions, one line per caption
    python3 words.py --work DIR v08:41:52    word-level timings for v08 between 41 s and 52 s
"""
import sys

from hlr_common import caption_manifest, captions_ready, work_dir

WORK = work_dir()
M, _ = caption_manifest(WORK)
for video in M['videos']:
    if not captions_ready(video):
        sys.exit(f"{video['key']}: run captions.py before reading transcripts.")
V = {v['key']: v for v in M['videos']}

if len(sys.argv) > 1:
    key, a, b = sys.argv[1].split(':')
    for c in V[key]['captions']:
        for w in c['words']:
            if float(a) <= w['startMs'] / 1000 <= float(b):
                print(f"{w['startMs'] / 1000:7.2f} {w['endMs'] / 1000:7.2f}  {w['word']}")
else:
    for v in M['videos']:
        print(f"\n### {v['key']} {v['name'] or '(no name)'} ({v['duration']}s)")
        if not v['captions']:
            print('(no words found; watch this video for a possible timed cut)')
        for c in v['captions']:
            ws = c['words']
            if ws:
                print(f"[{ws[0]['startMs'] / 1000:6.2f}-{ws[-1]['endMs'] / 1000:6.2f}] " + ' '.join(w['word'] for w in ws))
