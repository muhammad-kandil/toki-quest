import json, os, sys
from PIL import Image, ImageDraw, ImageFont
Q='/tmp/claude-0/s/330041142925/scratchpad/qa'; OUT='/home/user/toki-quest/docs/quest/qa/sheets'
os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.jpg'): os.remove(os.path.join(OUT,f))
A=json.load(open(Q+'/analysis.json'))
font=ImageFont.load_default(size=15)
cfgs=[('en',390),('ar',390),('en',360),('ar',360)]
order=['E','W','V1','V2','V3','V4','V5','V7','Rc1','Rc2','Rc3','Rmo','R75','R50']
def typ(b): return b['id'].split('-',2)[2]
first_desc={}; index={}; tier={}
beats=sorted(A,key=lambda b:(order.index(b['id'].split('-')[0]),b['id']))
for b in beats:
    t=typ(b); flags=any(b['res'][k] for k in ['1','2','3','4','5','6','9','10','12'])
    d=(b.get('desc') or '')
    if b.get('rush'): tier[b['id']]='rush'; continue
    if t.startswith(('say','cap')) and d in first_desc and not flags: tier[b['id']]='dup:'+first_desc[d]; continue
    first_desc.setdefault(d,b['id'])
    tier[b['id']]='A' if (flags or t.startswith(('decide','c2-','c3-','c4-','results','campus','corridor','resume','HANG'))) else 'B'
def img(b,lang,w,tw):
    p=f'{Q}/shots/{b["id"].split("-")[0]}/{lang}-{w}/{b["id"]}.jpg'
    if os.path.exists(p):
        im=Image.open(p).convert('RGB'); s=tw/im.width; return im.resize((tw,int(im.height*s)),Image.LANCZOS)
    im=Image.new('RGB',(tw,int(tw*(844 if w==390 else 640)/w)),(70,0,0)); ImageDraw.Draw(im).text((20,100),'NO SHOT',fill='white',font=font); return im
def build(group,tw,name):
    rows=[]; H=0
    for b in group:
        ims=[img(b,l,w,tw) for l,w in cfgs]; rh=max(i.height for i in ims)+24; rows.append((b,ims,rh)); H+=rh
    sheet=Image.new('RGB',(tw*4+15,H),(20,20,24)); d=ImageDraw.Draw(sheet); y=0
    for b,ims,rh in rows:
        d.text((4,y+3),f'{b["id"]}  {(b.get("desc") or "")[:100]}',fill=(255,230,120),font=font)
        for i,(im,(l,w)) in enumerate(zip(ims,cfgs)):
            x=i*(tw+5); sheet.paste(im,(x,y+24)); d.rectangle([x,y+24,x+80,y+40],fill=(0,0,0)); d.text((x+3,y+25),f'{l.upper()} {w}',fill='white',font=font)
        y+=rh
    sheet.save(f'{OUT}/{name}',quality=78,optimize=True)
    for b,_,_ in rows: index[b['id']]=name
for plan in order:
    for T,per,tw,pre in (('A',2,292,'A'),('B',4,188,'B')):
        L=[b for b in beats if b['id'].split('-')[0]==plan and tier[b['id']]==T]
        for i in range(0,len(L),per): build(L[i:i+per],tw,f'{plan}-{pre}{i//per+1:02d}.jpg')
json.dump({'index':index,'tier':tier},open(Q+'/sheet_index.json','w'))
print('sheets',len(set(index.values())),'tierA',sum(1 for v in tier.values() if v=='A'),'tierB',sum(1 for v in tier.values() if v=='B'),'dup',sum(1 for v in tier.values() if v.startswith('dup')),'rush',sum(1 for v in tier.values() if v=='rush'))
