"""Join the segments, lay the music bed with ducking, master, and encode the reel.

    python3 mix.py --work DIR [out.mp4]      default out: <work>/out/reel.mp4

Music (timeline `music.tracks`, in order): the first track starts under the first item after
the intro sting; each later track starts at the item named by its `from` (usually a section
card) and crossfades with the one before. Every track is gain-matched to `openLufs` and
skips a soft lead-in (`skipSec`, default 0.3 s). The bed sits fully up on slides, ducks by
`duckDb` under speech with short ramps, goes silent under `off` items (project `musicOff`),
and fades out before the outro sting. The first track may also name a `from` item. No tracks:
speech and stings only.

The master is limited at -1 dBFS and aimed at -16 LUFS integrated: after the first encode
the script measures the reel and, if it is more than 0.4 LU off, re-encodes once with the
correction. Writes work/mixinfo.json (segment times and music) for qc.py and contact.py.
"""
import re
import subprocess
import sys

from hlr_common import load, save, work_dir

WORK = work_dir()
W = WORK / 'work'
tl = load(WORK / 'timeline.json')
segs = load(W / 'segs.json')
out = sys.argv[1] if len(sys.argv) > 1 else str(WORK / 'out' / 'reel.mp4')
(WORK / 'out').mkdir(exist_ok=True)
mus = tl['music']

(W / 'list.txt').write_text(''.join(f"file '{s['file']}'\n" for s in segs))
r = subprocess.run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', str(W / 'list.txt'), '-c', 'copy', str(W / 'program.mkv')],
                   capture_output=True, text=True)
if r.returncode:
    sys.exit(r.stderr[-1500:])

t = 0.0
for s in segs:
    s['a'] = t
    t += s['dur']
    s['b'] = t
T = t
by_id = {s['id']: s for s in segs}
mstart = next(s['a'] for s in segs if s['type'] != 'sting')
outro = by_id.get('sting_outro')
mend = by_id[mus['endAt']]['a'] if mus.get('endAt') else (outro['a'] if outro else T)

# Ducking envelope over the whole bed: up on slides, ducked under speech, and silent under
# any item listed in `musicOff` (for example a song someone sings, or a guitar performance).
OPEN, DUCK = 1.0, 10 ** (mus['duckDb'] / 20)
off = set(mus.get('off') or [])


def level(s):
    return 0.0 if s['id'] in off else DUCK if s['type'] == 'speech' else OPEN


bed = [s for s in segs if mstart <= s['a'] < mend]
first = level(bed[0]) if bed else OPEN
pts = [(mstart, 0.0), (mstart + (1.0 if first else 0.0), first)]
prev = first
for s in bed[1:]:
    cur = level(s)
    if cur < prev:  # down: finish the ramp as the item starts
        r = 1.2 if cur == 0 else mus['rampDownSec']
        pts += [(max(pts[-1][0], s['a'] - r), prev), (s['a'], cur)]
    elif cur > prev:  # up: ramp in after the item starts
        r = 1.0 if prev == 0 else mus['rampUpSec']
        pts += [(s['a'], prev), (s['a'] + r, cur)]
    prev = cur
pts += [(max(pts[-1][0], mend - 1.6), prev), (mend - 0.1, 0.0)]
# Optional second bed region after the song, for example under a closing card (`resumeAt` item id).
if mus.get('resumeAt') and mus['resumeAt'] in by_id:
    r0, r1 = by_id[mus['resumeAt']]['a'], (outro['a'] if outro else T)
    pts += [(r0, 0.0), (r0 + 1.5, OPEN), (r1 - 1.6, OPEN), (r1 - 0.1, 0.0)]
pts = sorted(pts)
expr = '0'
for (t0, g0), (t1, g1) in reversed(list(zip(pts, pts[1:]))):
    if t1 > t0:
        expr = f"if(lt(t,{t1:.3f}),{g0:.4f}+({g1 - g0:.4f})*(t-{t0:.3f})/{t1 - t0:.3f},{expr})"
expr = f"if(lt(t,{pts[0][0]:.3f}),0,{expr})"


def lufs(path):
    err = subprocess.run(['ffmpeg', '-nostats', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])


XF = mus.get('crossfadeSec', 2.5)
tracks = mus['tracks']
starts = [by_id[tracks[0]['from']]['a'] if tracks and tracks[0].get('from') else mstart] + [by_id[tr['from']]['a'] for tr in tracks[1:]]
inputs, chains, labels, info = [], [], [], []
for i, tr in enumerate(tracks):
    path = WORK / 'src' / 'music' / tr['file']
    gain = mus['openLufs'] - lufs(path)
    a = starts[i]
    b = (starts[i + 1] + XF) if i + 1 < len(tracks) else T
    length = b - a
    skip = tr.get('skipSec', 0.3)
    fades = (f",afade=t=in:st=0:d={XF}" if i > 0 else '') + (f",afade=t=out:st={length - XF:.3f}:d={XF}" if i + 1 < len(tracks) else '')
    inputs += ['-i', str(path)]
    ms = int(a * 1000)
    chains.append(f"[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={skip}:{skip + length:.3f},asetpts=PTS-STARTPTS,"
                  f"volume={gain:.2f}dB{fades},adelay={ms}|{ms},apad=whole_dur={T:.3f}[m{i}]")
    labels.append(f'[m{i}]')
    info.append({**tr, 'start': round(a, 3), 'end': round(b, 3), 'gainDb': round(gain, 2)})


def encode(master_gain):
    if tracks:
        fc = ';'.join(chains) + ';' + ''.join(labels) + f"amix=inputs={len(tracks)}:duration=longest:dropout_transition=0:normalize=0," \
             f"volume='{expr}':eval=frame[bed];[0:a]apad=whole_dur={T:.3f}[prog];[prog][bed]amix=inputs=2:duration=first:" \
             f"dropout_transition=0:normalize=0,volume={master_gain:.2f}dB,aresample=192000,alimiter=limit={mus['masterLimiter']}:level=false,aresample=48000[aout]"
    else:
        fc = f"[0:a]apad=whole_dur={T:.3f},volume={master_gain:.2f}dB,aresample=192000,alimiter=limit={mus['masterLimiter']}:level=false,aresample=48000[aout]"
    (W / 'fc.txt').write_text(fc)
    r = subprocess.run(['ffmpeg', '-y', '-i', str(W / 'program.mkv'), *inputs, '-filter_complex_script', str(W / 'fc.txt'),
                        '-map', '0:v', '-map', '[aout]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p',
                        '-r', '25', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{T:.3f}', out],
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-1500:])
    return lufs(out)


gain = 0.0
measured = encode(gain)
if abs(measured - mus['targetLufs']) > 0.4:
    gain = mus['targetLufs'] - measured
    measured = encode(gain)
print(f'ok {out}  {T:.2f}s  {measured:.1f} LUFS (master {gain:+.1f} dB)')
save(W / 'mixinfo.json', {'segments': [{k: s[k] for k in ('id', 'type', 'section', 'a', 'b')} for s in segs],
                          'music': info, 'masterGainDb': round(gain, 2), 'start': mstart, 'end': mend})
