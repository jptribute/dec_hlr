"""Build timeline.json, the reel's source of truth, from project.json.

    python3 timeline.py --work DIR

project.json holds the editorial decisions (see project.example.json): the edit list, the
display names, slide copy, music and the design direction. This script snaps every clip to
word boundaries from the captions, measures each clip's own loudness for leveling, decides
full-frame vs blurred fill from the probe, and lays the items end to end. It prints the cut
with running times; re-run it after every editorial change.

Clip snapping (references/editorial-rules.md): in point 0.18 s before the first word that
starts inside the range (no earlier than 0.04 s after the previous word), out point 0.38 s
after the last such word (no later than 0.06 s before the next word), frame-aligned.
"""
import math
import re
import subprocess

from hlr_common import FPS, caption_manifest, captions_ready, load, save, tc, work_dir

WORK = work_dir()
M, _ = caption_manifest(WORK)
P = load(WORK / 'project.json')
PR = {p['key']: p for p in load(WORK / 'probe.json')}
V = {v['key']: v for v in M['videos']}
STING = {'intro': ('tribute_intro_jingle_video_7s.mp4', 7.0), 'outro': ('tribute_outro_jingle_video_10s.mp4', 10.0)}
SLIDE_KIND = {'title': 'title', 'message': 'message', 'end': 'end'}  # anything else is a section card (or set props.kind)
TARGET_LUFS = -16.0


def words(k):
    if not captions_ready(V[k]):
        raise SystemExit(f'{k}: run captions.py before editing this clip.')
    return [w for c in V[k]['captions'] for w in c['words']]


def snap(k, a, b):
    ws = words(k)
    inside = [i for i, w in enumerate(ws) if a - 0.05 <= w['startMs'] / 1000 <= b - 0.03]
    if not inside:
        raise SystemExit(f'{k} {a}-{b}: no words start in this range (python3 words.py {k}:{a}:{b})')
    i0, i1 = inside[0], inside[-1]
    s = ws[i0]['startMs'] / 1000 - 0.18
    e = ws[i1]['endMs'] / 1000 + 0.38
    if i0 > 0:
        s = max(s, ws[i0 - 1]['endMs'] / 1000 + 0.04)
    if i1 + 1 < len(ws):
        e = min(e, ws[i1 + 1]['startMs'] / 1000 - 0.06)
    s = max(0.0, s)
    e = min(e, float(V[k]['duration']) - 0.04)
    return round(s * FPS) / FPS, round(e * FPS) / FPS, ' '.join(w['word'] for w in ws[i0:i1 + 1])


def clip_lufs(k, s, d):
    err = subprocess.run(['ffmpeg', '-nostats', '-ss', f'{s:.3f}', '-t', f'{d:.3f}', '-i', str(WORK / 'src' / V[k]['file']),
                          '-af', 'ebur128', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
    found = re.findall(r'I:\s+(-?[\d.]+) LUFS', err)
    return float(found[-1]) if found else None


def photo_aspect(name):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                          '-of', 'csv=p=0', str(WORK / 'src' / 'photos' / name)], capture_output=True, text=True).stdout
    w, h = (int(x) for x in out.strip().split(',')[:2])
    return round(w / h, 3)


def framing(pr):
    """'full' for 16:9 (after cropping bars), else 'blurfill'; and the crop, if any."""
    w, h = pr['w'], pr['h']
    if abs(pr.get('rot') or 0) in (90, 270):
        w, h = h, w
    crop = pr.get('crop')
    if crop:
        cw, ch, cx, cy = (int(x) for x in crop.split(':'))
        if (cw, ch, cx, cy) == (w, h, 0, 0):
            crop = None
        else:
            w, h = cw, ch
    return ('full' if abs(w / h - 16 / 9) < 0.02 else 'blurfill'), crop


items, sections, seen = [], [], set()
t, section = 0.0, 'open'
for e in P['edl']:
    kind = e[0]
    if kind == 'section':
        section = e[1]
        sections.append({'id': section, 'title': P.get('sections', {}).get(section, section), 'start': round(t, 3)})
        continue
    if kind == 'sting':
        src, d = STING[e[1]]
        items.append({'type': 'sting', 'id': f'sting_{e[1]}', 'src': src, 'start': round(t, 3), 'duration': d, 'section': section})
    elif kind == 'slide':
        props = dict(P['slides'][e[1]])
        props.setdefault('kind', SLIDE_KIND.get(e[1], 'section'))
        if props['kind'] == 'montage' and 'aspects' not in props:
            props['aspects'] = [photo_aspect(p) for p in props['photos']]
        items.append({'type': 'slide', 'id': e[1], 'start': round(t, 3), 'duration': float(e[2]), 'section': section, 'props': props})
    elif kind in ('clip', 'visual', 'manual', 'broll'):
        k = e[1]
        # Optional 5th element: {"noLabel": true} keeps the label for this video's next clip (e.g. a nat pop).
        opts = e[4] if len(e) > 4 and isinstance(e[4], dict) else {}
        if kind != 'clip':
            # A visual cut is for wordless sources. A manual cut may also take a captioned
            # source, for speech or singing the transcription missed (a song, a guitar intro).
            if kind == 'visual' and words(k):
            # broll: a timed picture-only cut (audio muted, no label), allowed on any source.
                raise SystemExit(f'{k}: use a word-snapped clip for a captioned source.')
            start, end = e[2:4]
            duration = PR[k]['dur']
            if not 0 <= start < end <= duration:
                raise SystemExit(f'{k}: timed cut must be within the source (0–{duration} s).')
            s = round(start * FPS) / FPS
            en = min(round(end * FPS), math.floor(duration * FPS)) / FPS
            if en <= s:
                raise SystemExit(f'{k}: timed cut must include at least one frame.')
            text = ''
        else:
            s, en, text = snap(k, e[2], e[3])
        d = round(en - s, 3)
        fit, crop = framing(PR[k])
        # Optional punch-in for vertical or two-person sources: [cx, cy, wFrac, aspect] picks a window
        # wFrac of the (bar-cropped) width, aspect w/h, centred on (cx, cy) as fractions of the frame.
        # Per clip via opts {"frame": [...]}, or per video via project "frame": {"v03": [...]}.
        spec = opts.get('frame', P.get('frame', {}).get(k))
        if spec:
            cx, cy, wf, aspect = spec
            pw, ph = PR[k]['w'], PR[k]['h']
            if abs(PR[k].get('rot') or 0) in (90, 270):
                pw, ph = ph, pw
            bw, bh, bx, by = (int(x) for x in crop.split(':')) if crop else (pw, ph, 0, 0)
            fw = min(bw, round(bw * wf / 2) * 2)
            fh = min(bh, round(fw / aspect / 2) * 2)
            fw = min(fw, round(fh * aspect / 2) * 2)
            fx = bx + max(0, min(bw - fw, round(bw * cx - fw / 2)))
            fy = by + max(0, min(bh - fh, round(bh * cy - fh / 2)))
            crop = f'{fw}:{fh}:{fx}:{fy}'
            fit = 'full' if abs(fw / fh - 16 / 9) < 0.02 else 'blurfill'
        lufs = clip_lufs(k, s, d)
        trim = P.get('gainTrim', {}).get(k, 0)
        gain = 0.0 if lufs is None or kind in ('visual', 'broll') else round(max(-12.0, min(16.0 + max(trim, 0), TARGET_LUFS - lufs + trim)), 1)  # a positive gainTrim also lifts the cap
        items.append({
            'type': 'clip', 'id': f'c{len(items):02d}', 'video': k, 'videoId': V[k]['id'], 'submitter': V[k]['name'],
            'label': P['names'].get(k) or V[k]['name'] or k, 'src': V[k]['video_url'],
            'trimStart': s, 'trimEnd': en, 'start': round(t, 3), 'duration': d, 'text': text, 'section': section,
            'visualOnly': kind in ('visual', 'broll'), 'muted': kind == 'broll',
            'showNameLabel': kind != 'broll' and not opts.get('noLabel') and k not in seen and k not in P.get('noLabel', []), 'fit': fit, 'crop': crop,
            'audio': {'sourceLufs': PR[k]['lufs'], 'clipLufs': lufs, 'targetLufs': TARGET_LUFS, 'gainDb': gain, 'trimDb': trim,
                      'highpassHz': 70, 'limiter': 0.89, 'fadeInMs': min(50, round(d * 1000)),
                      'fadeOutMs': min(P.get('fadeOutMs', {}).get(k, 140), round(d * 1000))},
        })
        # Burned-in subtitles: project `subtitles` holds [start, end, text] cues in source
        # seconds per video; the clip keeps the cues inside its trim, in clip seconds.
        cues = [[round(max(0.0, a - s), 3), round(min(d, b - s), 3), txt]
                for a, b, txt in P.get('subtitles', {}).get(k, []) if b > s and a < en]
        if cues:
            items[-1]['subtitles'] = cues
        if kind != 'broll' and not opts.get('noLabel'):
            seen.add(k)
    else:
        raise SystemExit(f'unknown edit list entry {e}')
    t += items[-1]['duration']
for i, s in enumerate(sections):
    s['end'] = sections[i + 1]['start'] if i + 1 < len(sections) else round(t, 3)

T = round(t, 3)
named = [k for k, v in V.items() if v['name']]
tl = {
    'schema': 'tribute-hlr-timeline', 'version': 1,
    'tributeId': M['tribute_id'], 'occasion': M['occasion'], 'recipient': M['recipients_name'],
    'fps': FPS, 'width': 1920, 'height': 1080, 'durationSec': T, 'durationInFrames': round(T * FPS),
    'design': {**P.get('design', {}), 'nameLabel': {'position': 'bottom-left', 'inSec': 0.25, 'outSec': 3.6}},
    'sections': sections, 'items': items,
    'music': {'tracks': P.get('music', []), 'openLufs': -18, 'duckDb': -19, 'rampDownSec': 0.6, 'rampUpSec': 0.7,
              'crossfadeSec': 2.5, 'masterLimiter': P.get('masterLimiter', 0.89), 'targetLufs': -16,
              # Item id where the bed fades out (for example a song clip near the end); default the outro sting.
              'endAt': P.get('musicEndAt'), 'resumeAt': P.get('musicResumeAt'),
              # Items with no music under them (a performance, a sung greeting): project
              # `musicOff` lists item ids or video keys (every clip of that video).
              'off': [i['id'] for i in items if i['id'] in P.get('musicOff', []) or i.get('video') in P.get('musicOff', [])]},
    'unusedSubmissions': [{'video': k, 'videoId': V[k]['id'], 'reason': r} for k, r in P.get('unused', {}).items()],
}
save(WORK / 'timeline.json', tl)

print('TOTAL', tc(T))
used = {i['video'] for i in items if i['type'] == 'clip'}
# Count people, not videos: someone who sent two takes is in when either take is used.
people = {}
for k in named:
    people.setdefault(V[k]['name'].strip().casefold(), []).append(k)
# A person whose every video is recorded under `unused` (with a reason) was left out on purpose.
excused = set(P.get('unused', {}))
missing = [' / '.join(f"{k} {V[k]['name']}" for k in keys) for keys in people.values()
           if not used.intersection(keys) and not set(keys) <= excused]
print('everyone in:', 'yes' if not missing else f'NO, missing {missing}')
for i in items:
    if i['type'] == 'clip':
        print(f"{tc(i['start'])} {i['label'][:22]:<22} {i['duration']:5.2f}s {i['audio']['gainDb']:+5.1f}dB  {i['text'][:80]}")
    else:
        print(f"{tc(i['start'])} [{i['id']}] {i['duration']}s")
