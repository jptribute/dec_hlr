"""Automated QC: the SOP checklist as checks. Prints a report and exits 1 on any failure.

    python3 qc.py --work DIR [reel.mp4]      default reel: <work>/out/reel.mp4

Checks: format (1920x1080, 25 fps, H.264/AAC), length against project.json `targetSec`
(± `toleranceSec`, default ±15 s; else the 3 to 5 minute default), everyone who submitted
appears, black frames over 0.6 s, silences over 0.7 s, integrated loudness near -16 LUFS,
and every clip's speech loudness (median momentary, flag under -20 LUFS). Baked-in bars are
checked per source in probe.py and handled in timeline.py. Writes out/qc/report.txt.
"""
import re
import statistics
import subprocess
import sys

from hlr_common import load, tc, work_dir

WORK = work_dir()
R = sys.argv[1] if len(sys.argv) > 1 else str(WORK / 'out' / 'reel.mp4')
info = load(WORK / 'work' / 'mixinfo.json')
tl = load(WORK / 'timeline.json')
P = load(WORK / 'project.json')
M = load(WORK / 'manifest.json')
lines, failures = [], []


def check(ok, text):
    lines.append(f"{'PASS' if ok else 'FAIL'}  {text}")
    if not ok:
        failures.append(text)


def ff(args):
    return subprocess.run(['ffmpeg', '-nostats', '-i', R, *args, '-f', 'null', '-'], capture_output=True, text=True).stderr


import json
pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', R]))
v = next(s for s in pr['streams'] if s['codec_type'] == 'video')
a = next(s for s in pr['streams'] if s['codec_type'] == 'audio')
dur = float(pr['format']['duration'])
check(v['codec_name'] == 'h264' and (v['width'], v['height']) == (1920, 1080) and v['r_frame_rate'] == '25/1' and a['codec_name'] == 'aac',
      f"format {v['codec_name']} {v['width']}x{v['height']} {v['r_frame_rate']} / {a['codec_name']} {a['sample_rate']} Hz")

if P.get('targetSec'):
    lo, hi = P['targetSec'] - P.get('toleranceSec', 15), P['targetSec'] + P.get('toleranceSec', 15)
else:
    lo, hi = 180, 300
check(lo <= dur <= hi, f"length {tc(dur)} (target {tc(lo)} to {tc(hi)})")

# Count people, not videos: someone who sent two takes appears when either take is used.
used = {i['video'] for i in tl['items'] if i['type'] == 'clip'}
people = {}
for v_ in M['videos']:
    if v_['name'].strip():
        person = people.setdefault(v_['name'].strip().casefold(), {'name': v_['name'].strip(), 'used': False})
        person['used'] |= v_['key'] in used
# A person whose every video is recorded under `unused` (with a reason) was left out on purpose.
excused = {u['video'] for u in tl.get('unusedSubmissions', [])}
for v_ in M['videos']:
    if v_['name'].strip():
        person = people[v_['name'].strip().casefold()]
        person['excused'] = person.get('excused', True) and v_['key'] in excused
missing = [p['name'] for p in people.values() if not p['used'] and not p.get('excused')]
check(not missing, f"everyone appears: {len(people) - len(missing)} of {len(people)}" + (f", missing {missing}" if missing else ''))
for u in tl.get('unusedSubmissions', []):
    lines.append(f"NOTE  not used: {u['video']} ({u['videoId']}) {u['reason']}")

bl = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', ff(['-vf', 'blackdetect=d=0.6:pix_th=0.08', '-an']))
check(not bl, 'no black frames over 0.6 s' + (f': {bl}' if bl else ''))
sil = re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', ff(['-af', 'silencedetect=n=-45dB:d=0.7', '-vn']))
# An editor-selected visual may be silent. Check the rest of each detected
# interval, including any silence that spills into an adjacent speech clip.
unexpected = []
for start, end in sil:
    cursor, stop = float(start), float(end)
    for segment in info['segments']:
        if segment['type'] != 'visual' or segment['b'] <= cursor or segment['a'] >= stop:
            continue
        if segment['a'] - cursor >= 0.7:
            unexpected.append((cursor, segment['a']))
        cursor = min(stop, segment['b'])
    if stop - cursor >= 0.7:
        unexpected.append((cursor, stop))
check(not unexpected, 'no unexpected silences over 0.7 s' + (f': {unexpected}' if unexpected else ''))

e = ff(['-af', 'ebur128=peak=true', '-vn'])
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)
check(abs(I + 16) <= 1.0, f"loudness {I:.1f} LUFS integrated (target -16)")
peak = float(pk[-1]) if pk else 0.0
check(peak <= -0.3, f"true peak {peak:.1f} dBFS (at most -0.3, so the AAC encode doesn't clip)")

mom = [(float(t), float(m)) for t, m in re.findall(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+)', e)]
items = {i['id']: i for i in tl['items']}
meds, quiet = [], []
for s in info['segments']:
    if s['type'] != 'speech':
        continue
    vals = [m for t, m in mom if s['a'] + 0.4 <= t <= s['b'] - 0.2 and m > -70]
    med = statistics.median(vals) if vals else -99
    meds.append(med)
    if med < -20:
        quiet.append(f"{items[s['id']]['label']} at {tc(s['a'])} ({med:.1f}); add a gainTrim for {items[s['id']]['video']}")
if meds:
    check(not quiet, f"every speaker audible: clip medians {min(meds):.1f} to {max(meds):.1f} LUFS" + (f"; quiet: {quiet}" if quiet else ''))
else:
    lines.append('NOTE  no speech clips to measure')

report = '\n'.join(lines)
(WORK / 'out' / 'qc').mkdir(parents=True, exist_ok=True)
(WORK / 'out' / 'qc' / 'report.txt').write_text(report + '\n')
print(report)
print('\nQC', 'PASSED' if not failures else f'FAILED ({len(failures)})')
sys.exit(1 if failures else 0)
