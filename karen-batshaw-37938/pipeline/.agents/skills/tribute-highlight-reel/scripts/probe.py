"""Probe every source: size, rotation, fps, duration, loudness and baked-in bars.

    python3 probe.py --work DIR      writes probe.json
"""
import json, re, subprocess
from concurrent.futures import ThreadPoolExecutor

from hlr_common import load, save, work_dir

WORK = work_dir()
m = load(WORK / 'manifest.json')
def probe(v):
    f=str(WORK/'src'/v['file'])
    j=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',f]))
    vs=[s for s in j['streams'] if s['codec_type']=='video'][0]
    rot=0
    for sd in vs.get('side_data_list',[]):
        if 'rotation' in sd: rot=sd['rotation']
    rot=int(vs.get('tags',{}).get('rotate',rot) or 0)
    has_a=any(s['codec_type']=='audio' for s in j['streams'])
    dur=float(j['format']['duration'])
    lufs=None
    if has_a:
        e=subprocess.run(['ffmpeg','-nostats','-i',f,'-af','ebur128','-vn','-f','null','-'],capture_output=True,text=True).stderr
        lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
    t=min(3,dur/3)
    c=subprocess.run(['ffmpeg','-ss',str(t),'-t','8','-i',f,'-vf','cropdetect=limit=24:round=2:reset=0','-an','-f','null','-'],capture_output=True,text=True).stderr
    cr=re.findall(r'crop=(\d+:\d+:\d+:\d+)',c)
    return dict(key=v['key'],name=v['name'],w=vs['width'],h=vs['height'],rot=rot,fps=vs.get('r_frame_rate'),dur=round(dur,2),lufs=lufs,crop=cr[-1] if cr else None)
with ThreadPoolExecutor(4) as ex: res=list(ex.map(probe,m['videos']))
save(WORK/'probe.json',res)
for r in res: print(r)
