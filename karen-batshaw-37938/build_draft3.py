import json
p=json.load(open('draft1/project.json'))
PUNCH={"frame":[0.5,0.45,0.82,0.5625]}
C=lambda k,a,b,*o:["clip",k,a,b,*o]
p['targetSec']=1050; p['toleranceSec']=45
p['names'].update({"v25":"Judy","v26":"Elissa Batshaw Clair","v12":"Elissa Batshaw Clair",
 "v27":"Joel","v28":"Evelyn","v29":"No name (granddaughter wish)","v30":"No name (niece)"})  # v28 named by the customer in the editor
p['noLabel']=["v12","v29","v30"]
p['sections']={"intro":"Intro hellos","s1":"Chapter I: What you mean to us","s2":"Chapter II: Friends for life",
 "s3":"Chapter III: The author we admire","s4":"Chapter IV: Stories we treasure","closing":"Chapter V: Here's to the next chapter"}
p['edl']=[["sting","intro"],["slide","title",5.0],["section","intro"],
 C("v03",0.24,4.10),C("v10",0.56,2.26),C("v28",0.48,2.10),C("v13",1.12,4.66),C("v09",0.80,7.46),C("v14",2.00,5.78),C("v17",1.36,4.74),C("v06",13.52,26.84),
 ["section","s1"],["slide","s1",4.0],
 C("v20",3.60,16.68),C("v05",3.84,22.23),C("v04",18.98,44.04),C("v10",14.79,27.54),C("v30",10.48,30.49),C("v05",80.50,99.70),C("v06",96.51,114.88),
 C("v27",1.04,4.58),C("v27",9.76,18.64,{"frame":[0.5,0.42,0.8,0.75]}),C("v27",26.48,36.32),
 C("v20",61.20,86.17),
 C("v05",200.78,215.03),C("v26",3.52,45.76),
 ["section","s2"],["slide","s2",4.0],
 C("v18",1.04,10.98),C("v25",1.04,29.68),C("v22",3.76,18.45),C("v22",43.19,60.92,PUNCH),C("v16",1.84,16.41),
 C("v25",40.32,78.83),C("v13",5.12,35.52),C("v19",9.20,21.30),C("v19",60.23,73.41),C("v25",90.72,105.70),
 ["section","s3"],["slide","s3",4.0],
 C("v12",1.28,14.10),C("v04",107.39,131.63),C("v18",11.36,32.52),C("v12",31.66,44.55),C("v24",25.16,31.44),C("v15",22.62,38.77),C("v14",34.90,49.41),
 ["section","s4"],["slide","s4",4.0],
 C("v30",30.87,58.72),
 C("v08",36.45,46.45),C("v08",55.15,66.02,PUNCH),C("v08",101.50,134.35),C("v15",2.80,21.77),C("v02",6.48,21.32),C("v11",18.52,39.65),
 C("v07",25.94,50.73),
 C("v08",155.41,160.40),C("v08",182.88,198.82,PUNCH),C("v08",203.36,216.69),C("v08",233.06,245.87,PUNCH),C("v08",254.57,260.43),
 ["slide","montage",9.0],
 ["section","closing"],["slide","s5",4.0],
 ["manual","v23",4.5,26.5],C("v20",95.93,118.74),C("v18",42.05,49.19),C("v07",71.14,79.31),C("v27",39.20,49.80),C("v25",106.56,112.02),C("v30",64.83,82.50),C("v11",55.79,61.01),C("v09",70.00,81.53),C("v14",53.30,56.84),
 C("v24",31.44,35.38),C("v29",0.40,23.32),C("v05",311.89,323.91),C("v20",124.61,132.63),C("v08",262.10,281.47),
 ["slide","end",3.5],["sting","outro"]]
s=p['slides']
def card(n,w,t): return {"kind":"section","numeral":n,"kicker":f"Chapter {w}","title":t,"art":"greek_key.png"}
s['s1']=card("I","one","What you mean to us"); s['s2']=card("II","two","Friends for life"); s['s3']=card("III","three","The author we admire")
s['s4']=card("IV","four","Stories we treasure"); s['s5']=card("V","five","Here's to the next chapter")

def idof(k,a): # item id of the edl entry for video k starting at a
    n=0
    for e in p['edl']:
        if e[0]=='section': continue
        if e[0] in('clip','manual') and e[1]==k and abs(e[2]-a)<.01: return f'c{n:02d}'
        n+=1
    raise KeyError((k,a))
p['music']=[{"file":"57_full_human-evolution_0178.mp3","title":"Human Evolution"},
 {"file":"Open_Highway_128k.mp3","title":"Open Highway","from":idof("v06",96.51)},
 {"file":"Silver_Lakes_128k.mp3","title":"Silver Lakes","from":"s2","skipSec":2.7},
 {"file":"184_full_good-people_0151.mp3","title":"Good People","from":idof("v13",5.12)},
 {"file":"116_full_where-we-go-2_0152.mp3","title":"Where We Go","from":"s3"},
 {"file":"212_full_hello-sunshine_0191.mp3","title":"Hello Sunshine","from":"s4"},
 {"file":"Desert_Sky_128k.mp3","title":"Desert Sky","from":idof("v08",155.41),"skipSec":0.7},
 {"file":"Water_Lily_128k.mp3","title":"Water Lily","from":"montage"},
 {"file":"Golden_Days_128k.mp3","title":"Golden Days","from":idof("v20",95.93)}]
p.setdefault('gainTrim',{})['v12']=p.get('gainTrim',{}).get('v12',0)+1.0  # QC: 0.2 dB too quiet at 8:21
json.dump(p,open('project.json','w'),indent=2,ensure_ascii=False)
