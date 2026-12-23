"""Write the cut list the editor and the customer read: every item with its reel time,
source in and out points, gain and the line spoken, plus who appears and for how long.

    python3 cutlist.py --work DIR [out.md]      default: <work>/out/cutlist.md
"""
import sys

from hlr_common import load, tc, work_dir

WORK = work_dir()
out = sys.argv[1] if len(sys.argv) > 1 else str(WORK / 'out' / 'cutlist.md')
tl = load(WORK / 'timeline.json')
mix = load(WORK / 'work' / 'mixinfo.json') if (WORK / 'work' / 'mixinfo.json').exists() else {}
SEC = {s['id']: s.get('title') or s['id'] for s in tl.get('sections', [])}
SEC.setdefault('open', 'Open')

tracks = mix.get('music') or tl['music']['tracks']
music = ', then '.join(f"{t.get('title', t['file'])}" for t in tracks) or 'none'
L = [f"# Cut list: {tl['occasion']}", '',
     f"Tribute {tl['tributeId']} · {tc(tl['durationSec'])} total · 1920x1080 · 25 fps · H.264/AAC", '']
if tl['design'].get('direction'):
    L.append(f"Design: {tl['design']['direction']}.")
L += [f"Music: {music}. Ducked {abs(tl['music']['duckDb'])} dB under speech.",
      'Speech: every clip leveled to -16 LUFS (gain shown per clip). Vertical and odd-sized sources sit on a blurred fill.', '']
cur = None
for it in tl['items']:
    if it['section'] != cur:
        cur = it['section']
        L += ['', f"## {SEC.get(cur, cur)}", '', '| Reel time | Item | Source in–out | Gain | Line |', '|---|---|---|---|---|']
    if it['type'] == 'clip':
        nm = it['label'] + (' (name label)' if it['showNameLabel'] else '')
        if it['text']:
            line = f"“{it['text']}”"
        else:
            line = 'Visual (timed by editor)' if it.get('visualOnly') else 'Speech (timed by editor)'
        L.append(f"| {tc(it['start'])} | {nm} · {it['video']} | {it['trimStart']:.2f}–{it['trimEnd']:.2f} s | {it['audio']['gainDb']:+.1f} dB | {line} |")
    else:
        props = it.get('props', {})
        desc = {'sting': 'Tribute sting', 'slide': 'Slide'}[it['type']]
        extra = props.get('title') or props.get('text') or ' '.join(props.get('name_lines', [])) or props.get('line1') or it.get('src', '')
        L.append(f"| {tc(it['start'])} | **{desc}: {it['id']}** ({it['duration']:.1f} s) | | | {extra} |")
people = {}
for it in tl['items']:
    if it['type'] == 'clip':
        people.setdefault(it['label'], []).append(it['duration'])
L += ['', '## Everyone included', '', '| Contributor | Clips | Screen time |', '|---|---|---|']
for k, v in sorted(people.items()):
    L.append(f"| {k} | {len(v)} | {sum(v):.1f} s |")
for u in tl.get('unusedSubmissions', []):
    L.append(f"\nNot used: video {u['videoId']} ({u['video']}). {u['reason']}.")
open(out, 'w').write('\n'.join(L) + '\n')
print(f'wrote {out}')
