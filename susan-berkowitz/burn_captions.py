"""Burn captions into this reel (susan-berkowitz) from the selected clips' word timings.

    python3 burn_captions.py            writes out/captions.ass and out/reel_captioned.mp4

Each spoken clip's words (manifest captions plus hlr-captions.json) are offset by the clip's
trimmed start and placed at the clip's actual start in the mix (work/mixinfo.json). B-roll and
visual cuts get no captions. One line per cue, bottom center, below the name labels.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

WORK = Path(__file__).resolve().parent
sys.path.insert(0, str(Path('/home/jonnatan/Documents/code/tribute/.agents/skills/tribute-highlight-reel/scripts')))
from hlr_common import caption_manifest  # noqa: E402

M, _ = caption_manifest(WORK)
V = {v['key']: v for v in M['videos']} if 'key' in M['videos'][0] else {f'v{i + 1:02d}': v for i, v in enumerate(M['videos'])}
tl = json.load(open(WORK / 'timeline.json'))
mix = json.load(open(WORK / 'work' / 'mixinfo.json'))
seg_start = {s['id']: s['a'] for s in mix['segments']}

# Proofread names and mishearings (word-level, punctuation kept).
FIX = {
    'Alisa,': 'Elisa,', 'Alisa': 'Elisa', "Alisa's": "Elisa's",
    'Puddum.': 'Punim.',
}
PHRASE_FIX = [
    (r"\bDavid's, Elisa, and Jennifer's\b", "David's, Elisa's and Jennifer's"),
    # v06: name unclear; left out until the organizer confirms it after draft 1.
    (r'Happy birthday, Sula\.', 'Happy birthday.'),
    (r'\bnineteen sixty\b', '1960'), (r'\bsixty six\b', 'sixty-six'), (r'\bGlendale And\b', 'Glendale and'),
    (r'\baunt Susan\b', 'Aunt Susan'), (r'\bmom mom\b', 'Mom Mom'), (r'\bconstant confidence\b', 'constant confidante'),
]
MAX_CHARS = 44


def words_for(item):
    k = item['video']
    ws = [w for c in V[k]['captions'] for w in c['words']]
    a, b = item['trimStart'], item['trimEnd']
    t0 = seg_start[item['id']]
    out = []
    for w in ws:
        s = w['startMs'] / 1000
        if a - 0.05 <= s < b - 0.03:
            text = FIX.get(w['word'], w['word'])
            out.append((t0 + s - a, t0 + min(w['endMs'] / 1000, b) - a, text))
    # Join number words that a cue break could split ("nineteen" + "sixty." -> "1960.").
    for i in range(len(out) - 1):
        if out[i][2] == 'nineteen' and out[i + 1][2].startswith('sixty'):
            out[i + 1] = (out[i][0], out[i + 1][1], '1960' + out[i + 1][2][5:])
            out[i] = None
    out = [w for w in out if w]
    if out and out[-1][2] == 'organized':  # Harvey's clip ends here; close the sentence
        out[-1] = (*out[-1][:2], 'organized.')
    return out, t0 + (b - a)


def cues(ws, clip_end):
    res, cur = [], []
    for i, w in enumerate(ws):
        line = ' '.join(x[2] for x in cur + [w])
        gap = cur and w[0] - cur[-1][1] > 0.6
        if cur and (len(line) > MAX_CHARS or gap):
            res.append(cur)
            cur = []
        cur.append(w)
        if re.search(r'[.?!]$', w[2]) and len(' '.join(x[2] for x in cur)) > 18:
            res.append(cur)
            cur = []
    if cur:
        res.append(cur)
    out = []
    for i, c in enumerate(res):
        start = c[0][0] - 0.05
        end = c[-1][1] + 0.25
        nxt = res[i + 1][0][0] if i + 1 < len(res) else clip_end
        end = min(end, nxt - 0.02, clip_end - 0.04)
        text = ' '.join(x[2] for x in c)
        for pat, rep in PHRASE_FIX:
            text = re.sub(pat, rep, text)
        out.append((max(start, 0), max(end, start + 0.5), text))
    return out


def ts(t):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f'{int(h)}:{int(m):02d}:{s:05.2f}'


all_cues = []
for it in tl['items']:
    if it['type'] != 'clip' or it.get('visualOnly'):
        continue
    ws, end = words_for(it)
    cs = cues(ws, end)
    if cs:
        s0, e0, t = cs[0]
        cs[0] = (s0, e0, t[:1].upper() + t[1:])
    all_cues += cs

ass = WORK / 'out' / 'captions.ass'
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat,46,&H00FFFFFF,&H00FFFFFF,&H50000000,&H50000000,0,0,0,0,100,100,0.5,0,3,14,0,2,80,80,26,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(ass, 'w') as fh:
    fh.write(head)
    for s, e, t in all_cues:
        fh.write(f'Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{t}\n')
print(len(all_cues), 'cues ->', ass)

if '--no-burn' not in sys.argv:
    src, dst = WORK / 'out' / 'reel.mp4', WORK / 'out' / 'reel_captioned.mp4'
    r = subprocess.run(['ffmpeg', '-y', '-i', str(src), '-vf', f"ass={ass}:fontsdir={WORK / 'fonts'}",
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', str(dst)],
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])
    print('burned ->', dst)
