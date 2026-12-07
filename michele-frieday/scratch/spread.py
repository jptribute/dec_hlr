import json,subprocess,shutil,os,sys
W=os.path.expanduser('~/hlr/michele-frieday')
D={
 'harbor':{"mode":"dark","direction":"Harbor at dusk","palette":{"bg":"#143640","bgDeep":"#0a1c23","text":"#e9dcc0","accent":"#c9a45c","highlight":"#d8b673","muted":"#9fb3b5"},"fonts":{"display":"Raleway","body":"Raleway"},"art":{"title":"art/harbor_frame.svg","s1":"art/harbor_card.svg"}},
 'toast':{"mode":"light","direction":"A toast","palette":{"bg":"#fbf6ee","bgDeep":"#efe3d2","text":"#5a1a26","accent":"#b8924f","highlight":"#9e2b3a","muted":"#8a6f6a"},"fonts":{"display":"Bodoni Moda","body":"Jost"},"art":{"title":"art/toast_title.svg","s1":"art/toast_title.svg"}},
 'water':{"mode":"dark","direction":"Open water","palette":{"bg":"#1a3483","bgDeep":"#0a1433","text":"#f2f4fb","accent":"#ff7a59","highlight":"#ff9a6e","muted":"#a9b6dd"},"fonts":{"display":"Outfit","body":"Outfit"},"art":{"title":"art/water_title.svg","s1":"art/water_title.svg"}},
}
tl=json.load(open(f'{W}/timeline.json'))
orig=json.dumps(tl)
for k,d in D.items():
  t=json.loads(orig); art=d.pop('art'); t['design']=d
  for it in t['items']:
    if it.get('type')=='slide' and it['id'] in art: it['props']['art']=art[it['id']]
  json.dump(t,open(f'{W}/timeline.json','w'))
  r=subprocess.run(['node','render.mjs',W,'stills'],cwd=f'{W}/remotion',env={**os.environ,'ONLY':'title,s1','FRAMES':'-12'},capture_output=True,text=True)
  if r.returncode: print(r.stderr[-2000:]); break
  for fn in os.listdir(f'{W}/qc/stills'):
    if not fn.startswith('spread_'): shutil.move(f'{W}/qc/stills/{fn}',f'{W}/qc/stills/spread_{k}_{fn}')
open(f'{W}/timeline.json','w').write(orig)
print(sorted(os.listdir(f'{W}/qc/stills')))
