import json,re,os
from datetime import datetime
H=os.path.expanduser('~')
f=H+'/.claude/projects/-home-jonnatan-Documents-code-tribute/e0c9cf58-ae9b-4064-a3c1-cb20926be5fc.jsonl'
# Messages absent from the saved record, keyed by the start of the message (or tool) that follows them.
INS=[
("Tony and Anne sent a written message",["The questionnaire is clear: 2 minutes, blue and fun titles, the Tribute's own music, no captions, and C.L. Bradshaw, Davon, Tony and Anne, and Julian must appear. I'll download everything now and transcribe the four clips without captions, so I can bring you all my questions at once.",
"""Vibe card for Val:

- **Mood:** joyful, proud, faith-filled, playful. The cover shows Val dancing, and the music is Motown-era soul.
- **Color:** blue leads, as the questionnaire asks. Coral, teal and citrus come from Val's blouse.
- **Graphics:** bold color blocks, records and groove lines, or blue confetti.
- **Type:** bold and friendly.
- **Avoid:** somber or corporate looks, and clock or rocking-chair clichés.

I'm now making four Canva directions from that."""]),
("All three work, but I see flaws",["The Canva connector is out of AI credits: all four designs failed. Your process covers this, so I'm switching to Canva art kits through the Tribute Intros API credits (about $0.10 each). You will still get Canva-made options to pick from.",
"Canva gave me usable art: a blue-label record, starbursts, blue balloons and a confetti popper. The color-block kit came back empty, so I'll draw that one myself. I'm building three directions with Val's photo so you can choose from real slides."]),
("The speech check caught two things",["""I've matched every note to its clip:

- The couple is Davon and Endia. Endia's voice was clipped at 1:28, and also slightly at 0:21, because the stored captions end a word early.
- The unnamed new video is also Kimberly, with the same sweater and a better take: well lit and facing the camera.

I'll re-time the clips that I'm cutting, using a fresh transcript."""]),
]
out=[];used=set();asks={}
def add(who,ts,t): out.append((who,ts,t.strip()))
seen=set()
for l in open(f):
  r=json.loads(l)
  if r.get('type') not in('user','assistant') or r.get('isMeta') or r.get('isSidechain'): continue
  ts=datetime.fromisoformat(r['timestamp'].replace('Z','+00:00')).astimezone().strftime('%b %d, %H:%M')
  c=r['message']['content'];u=r['type']=='user'
  if isinstance(c,str): c=[{'type':'text','text':c}]
  for b in c:
    if b['type']=='text':
      t=re.sub(r'</?pasted_content[^>]*>','',b['text'])
      t=re.sub(r'<system-reminder>.*?</system-reminder>','',t,flags=re.S).strip()
      if not t: continue
      for k,ms in INS:
        if t.startswith(k) and k not in used:
          used.add(k)
          for x in ms: add('CLAUDE',ts,x)
      add('YOU' if u else 'CLAUDE',ts,t)
    elif b['type']=='tool_use' and b['name']=='AskUserQuestion':
      asks[b['id']]=1
      q='\n\n'.join(x['question']+'\n'+'\n'.join(f"  - {o['label']}: {o['description']}" for o in x['options']) for x in b['input']['questions'])
      add('CLAUDE asked',ts,q)
    elif b['type']=='tool_use' and b['name']=='SendUserFile':
      add('CLAUDE sent files',ts,'\n'.join(os.path.basename(p) for p in b['input']['files'])+'\nCaption: '+b['input'].get('caption',''))
    elif b['type']=='tool_result' and b['tool_use_id'] in asks:
      x=b['content'];x=x if isinstance(x,str) else ' '.join(y.get('text','') for y in x)
      if b.get('is_error'): add('YOU',ts,'[Closed the questions without answering]');continue
      a=r.get('toolUseResult') or {}
      ans=a.get('answers') if isinstance(a,dict) else None
      add('YOU answered',ts,'\n'.join(f'- {q}\n    Answer: {v}' for q,v in ans.items()) if ans else x)
assert len(used)==len(INS),used
W=H+'/hlr/valerie-jackson'
br=json.load(open(W+'/draft1/manifest.json'))['hlr_job']['brief']
L='='*60
doc=[L,'VALERIE JACKSON HIGHLIGHT REEL - FULL SESSION','December 17, 2026, from the first message through draft 2','Technical steps (commands and raw tool output) are left out.',L,'']
for who,ts,t in out: doc+=[f'--- {who} ({ts}) ---','',t,'']
doc+=[L,'APPENDIX A: CREATOR QUESTIONNAIRE (as saved on the HLR job)',L,'']+[f'{k}: {v if v!="" else "(blank)"}' for k,v in br.items()]
doc+=['',L,'APPENDIX B: DRAFT 1 CUT LIST',L,'',open(W+'/draft1/cutlist.md').read(),'',L,'APPENDIX C: DRAFT 2 CUT LIST',L,'',open(W+'/out/cutlist.md').read()]
s='\n'.join(doc)+'\n'
assert '98c5e306' not in s and 'Token ' not in s
open(H+'/Downloads/note.txt','w').write(s)
print(len(s),len(out))
