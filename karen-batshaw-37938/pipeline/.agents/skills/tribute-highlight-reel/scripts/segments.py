"""Render every timeline item to a uniform intermediate (H.264 CRF 17 + PCM in MKV).

    python3 segments.py --work DIR            every item
    python3 segments.py --work DIR c05 s1     only those item ids; reuse the rest

Stings come from the repo (tribute/static/renderer), loudness-normalized to -17 LUFS.
Slides come from <work>/gfx/<id>.mp4 (Remotion), or from the slide's `src` (a Canva export
or a title cut from the full Tribute), letterboxed to 1920x1080 and silent. Clips are cut
at their snapped trims, cropped of baked-in bars, put on a blurred fill when not 16:9, given
the name label overlay on first appearance, and leveled (high-pass, static gain to -16 LUFS,
limiter, edge fades). Writes work/segs.json for mix.py.
"""
import json, subprocess, os, sys
from concurrent.futures import ThreadPoolExecutor

from hlr_common import STINGS, load, save, work_dir

WORK = work_dir(); ROOT = str(WORK); W = f'{ROOT}/work'; os.makedirs(W, exist_ok=True)
tl = load(WORK / 'timeline.json')
# Optional per-video color fix, e.g. "grade": {"v33": "eq=gamma=1.3:brightness=0.02"} (ffmpeg filters).
GRADE = load(WORK / 'project.json').get('grade', {}) if (WORK / 'project.json').exists() else {}
ENC=['-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r','25','-c:a','pcm_s16le','-ar','48000','-ac','2']
only=set(sys.argv[1:])
def run(cmd):
    r=subprocess.run(cmd,capture_output=True,text=True)
    if r.returncode: raise RuntimeError(' '.join(cmd)+'\n'+r.stderr[-2500:])
def job(n,it):
    out=f'{W}/{n:02d}_{it["id"]}.mkv'
    if only and it['id'] not in only and os.path.exists(out): return out
    d=it['duration']
    if it['type']=='sting':
        run(['ffmpeg','-y','-i',f'{STINGS}/{it["src"]}','-vf','scale=1920:1080,fps=25,format=yuv420p,setsar=1',
             '-af','loudnorm=I=-17:TP=-1.5:LRA=11,aresample=48000','-t',f'{d}',*ENC,out])
    elif it['type']=='slide':
        src = it['props'].get('src')
        src = str(WORK / src) if src else f'{ROOT}/gfx/{it["id"]}.mp4'
        start = ['-ss', str(it['props']['srcStart'])] if it['props'].get('srcStart') is not None else []
        run(['ffmpeg','-y',*start,'-i',src,'-f','lavfi','-t',f'{d}','-i','anullsrc=r=48000:cl=stereo',
             '-map','0:v','-map','1:a','-vf','scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=25,format=yuv420p,setsar=1',
             '-t',f'{d}',*ENC,out])
    else:
        src=f'{ROOT}/src/videos/{it["video"]}.mp4'; s=it['trimStart']; a=it['audio']
        pre=''
        if it['crop']:
            cw,ch,cx,cy=it['crop'].split(':'); pre=f'crop={cw}:{ch}:{cx}:{cy},'
        if GRADE.get(it['video']): pre+=GRADE[it['video']]+','
        if it['fit']=='full': v=f"[0:v]{pre}scale=1920:1080,setsar=1[base]"
        else: v=(f"[0:v]{pre}split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,"
                 f"boxblur=40:2,eq=brightness=-0.08[bg];[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,setsar=1[base]")
        inputs=['-ss',f'{s:.3f}','-t',f'{d:.3f}','-i',src]
        layers=[]
        if it['showNameLabel']: layers.append(f'{ROOT}/gfx/label_{it["video"]}.mov')
        if it.get('subtitles'): layers.append(f'{ROOT}/gfx/subs_{it["id"]}.mov')
        cur='base'
        for i,path in enumerate(layers, 1):
            inputs+=['-i',path]
            v+=f";[{i}:v]format=yuva444p10le,setpts=PTS-STARTPTS[o{i}];[{cur}][o{i}]overlay=0:0:eof_action=pass:format=auto[l{i}]"
            cur=f'l{i}'
        v+=f";[{cur}]fps=25,format=yuv420p[v]"
        if a.get('clipLufs') is None or it.get('muted'):  # no audio stream: silence, so the joins stay uniform
            af=f"anullsrc=r=48000:cl=stereo,atrim=0:{d:.3f}[a]"
        else: af=(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f={a['highpassHz']},volume={a['gainDb']:.1f}dB,"
            f"alimiter=limit={a['limiter']}:level=false,afade=t=in:st=0:d={a['fadeInMs']/1000},"
            f"afade=t=out:st={d-a['fadeOutMs']/1000:.3f}:d={a['fadeOutMs']/1000},apad[a]")
        run(['ffmpeg','-y',*inputs,'-filter_complex',v+';'+af,'-map','[v]','-map','[a]','-t',f'{d:.3f}',*ENC,out])
    return out
items=tl['items']
with ThreadPoolExecutor(2) as ex: outs=list(ex.map(lambda p: job(*p), enumerate(items)))
segs=[]
for o,it in zip(outs,items):
    dd=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o]))
    segment_type = it['type']
    if segment_type == 'clip':
        segment_type = 'visual' if it.get('visualOnly') else 'speech'
    segs.append({'file':o,'type':segment_type,'id':it['id'],'section':it['section'],'dur':dd})
save(WORK/'work'/'segs.json',segs); print('segments',len(segs),'sum',round(sum(s['dur'] for s in segs),2))
