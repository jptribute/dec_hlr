"""Contact sheet: one frame from EVERY segment, in timeline order, each tile labeled with its
number, speaker or slide, start time, length and section. A sampled sheet hides clips, so
the reviewer could not confirm the whole cut.

    python3 contact.py --work DIR [reel.mp4] [out.jpg]
    defaults: <work>/out/reel.mp4 -> <work>/out/qc/contact_sheet.jpg

First appearances are grabbed 1.8 s in so the name label shows; slides near their end, once
the animation has settled.
"""
import subprocess, sys, io
from PIL import Image, ImageDraw, ImageFont

from hlr_common import load, work_dir

WORK = work_dir()
reel = sys.argv[1] if len(sys.argv) > 1 else str(WORK / 'out' / 'reel.mp4')
out = sys.argv[2] if len(sys.argv) > 2 else str(WORK / 'out' / 'qc' / 'contact_sheet.jpg')
(WORK / 'out' / 'qc').mkdir(parents=True, exist_ok=True)
tl = load(WORK / 'timeline.json'); info = load(WORK / 'work' / 'mixinfo.json')
IT={i['id']:i for i in tl['items']}
def font(size):
    for path in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf'):
        try: return ImageFont.truetype(path, size)
        except OSError: pass
    return ImageFont.load_default()
f1=font(17); f2=font(14)
SEC={s['id']: s.get('title') or s['id'] for s in tl.get('sections', [])}
tiles=[]
for n,s in enumerate(info['segments']):
    it=IT[s['id']]; d=s['b']-s['a']
    off=min(1.8,d/2) if it['type']=='clip' and it['showNameLabel'] else (min(3.5,d*0.7) if it['type']=='slide' else d/2)
    t=s['a']+off
    png=subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.2f}','-i',reel,'-frames:v','1','-vf','scale=480:270','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    im=Image.open(io.BytesIO(png)).convert('RGB')
    tile=Image.new('RGB',(480,322),(18,18,18)); tile.paste(im,(0,0)); dr=ImageDraw.Draw(tile)
    if it['type']=='clip': name=it['label']+(' (label)' if it['showNameLabel'] else '')
    elif it['type']=='slide': name='Slide: '+(it['props'].get('title') or {'title':'Title','message':'Note','end':'End card'}.get(it['props'].get('kind'), it['id']))
    else: name='Tribute '+it['id'].split('_')[1]+' sting'
    tc=f"{int(s['a']//60)}:{s['a']%60:04.1f}"
    dr.text((8,276),f"{n+1}. {name}"[:44],font=f1,fill=(240,235,220))
    dr.text((8,300),f"{tc}  ·  {d:.1f}s  ·  {SEC.get(it['section'],it['section'])}",font=f2,fill=(170,180,170))
    tiles.append(tile)
cols=4; rows=(len(tiles)+cols-1)//cols
sheet=Image.new('RGB',(cols*480+(cols+1)*6,rows*322+(rows+1)*6),(0,0,0))
for i,t in enumerate(tiles): sheet.paste(t,(6+(i%cols)*486,6+(i//cols)*328))
sheet.save(out,quality=86); print(len(tiles),'tiles',sheet.size)
