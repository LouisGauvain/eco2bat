# Carte des parcs : relief (tuiles Terrarium) + contours IGN -> img/france.webp + src/parcs.js
import json,math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
G='/private/tmp/claude-501/s/482938307288/scratchpad/geo/';OUT='/Users/louisgauvain/Desktop/eco2bat/maquettes/img/'
X0,Y0=124,85;N=11*256;S=256*256
def P(lon,lat): return ((lon+180)/360*S-X0*256,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*S-Y0*256)
z=np.zeros((N,N),np.float32)
for i in range(11):
  for j in range(11):
    a=np.asarray(Image.open(f'{G}t/{X0+i}_{Y0+j}.png').convert('RGB')).astype(np.float32)
    z[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
z=np.clip(z,0,None)
gy,gx=np.gradient(z);k=1/110
sh=(1+(gx*k+gy*k))/np.sqrt(1+(gx*k)**2+(gy*k)**2)
def polys(g): return [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
regs=json.load(open(G+'regions.geojson'))['features']
m=Image.new('L',(N*2,N*2));d=ImageDraw.Draw(m);bx=[]
for f in regs:
  if f['properties']['nom']=='Corse' and '--corse' in sys.argv: continue
  for p in polys(f['geometry']):
    q=[P(*c[:2]) for c in p[0]];bx+=q;d.polygon([(x*2,y*2) for x,y in q],fill=255)
m=m.filter(ImageFilter.MaxFilter(3)).resize((N,N),Image.LANCZOS)
h=np.clip(z/2600,0,1)[...,None]**.7
col=np.array([222,232,220])*(1-h)+np.array([252,252,250])*h
t=np.clip(1+(sh-1)*.55,.45,1.12)[...,None]
t=t**np.array([1.1,.95,.8]);im=Image.fromarray(np.clip(col*t,0,255).astype(np.uint8)).convert('RGBA');im.putalpha(m)
x0,y0=int(min(p[0] for p in bx))-20,int(min(p[1] for p in bx))-20;x1,y1=int(max(p[0] for p in bx))+20,int(max(p[1] for p in bx))+20
im.crop((x0,y0,x1,y1)).save(OUT+'france.webp',quality=62,method=6)
def dp(p,e):
  if len(p)<3:return p
  keep=[0,len(p)-1];st=[(0,len(p)-1)];a=np.array(p)
  while st:
    i,j=st.pop()
    if j-i<2:continue
    u=a[j]-a[i];L=math.hypot(*u);w=a[i+1:j]-a[i]
    D=np.abs(u[0]*w[:,1]-u[1]*w[:,0])/L if L>1e-6 else np.hypot(w[:,0],w[:,1])
    b=int(D.argmax())
    if D[b]>e:b+=i+1;keep.append(b);st+=[(i,b),(b,j)]
  return [p[i] for i in sorted(keep)]
W={'Alpilles':('alp','Alpilles'),'Baronnies Provençales':('bar','Baronnies'),'Camargue':('cam','Camargue'),'Luberon':('lub','Luberon'),'Mont Ventoux':('ven','Mont-Ventoux'),'La Narbonnaise En Méditerranée':('nar','Narbonnaise'),'Préalpes D’Azur':('aza',"Préalpes d'Azur"),'Pyrénées Catalanes':('pyr','Pyrénées catalanes'),'Queyras':('que','Queyras'),'La Sainte-Baume':('bau','Sainte-Baume'),'Verdon':('ver','Verdon')}
F=[(W[f['properties']['nom'].strip()],f) for f in json.load(open(G+'pnr.json'))['features'] if f['properties']['nom'].strip() in W]
F+=[(('cev','Cévennes'),f) for f in json.load(open(G+'pn.json')).get('features',[])]
res={}
for (i,n),f in F:
  s='';best=(0,0,0)
  for p in polys(f['geometry']):
    for r,ring in enumerate(p):
      q=[P(*c[:2]) for c in ring];a=np.array(q);A=abs(np.sum(a[:-1,0]*a[1:,1]-a[1:,0]*a[:-1,1]))/2
      if A<14:continue
      if r==0 and A>best[0]:best=(A,a[:,0].min()/2+a[:,0].max()/2-x0,a[:,1].min()/2+a[:,1].max()/2-y0)
      s+='M'+'L'.join(f'{x-x0:.1f} {y-y0:.1f}' for x,y in dp(q,.45))+'Z'
  if i in res:res[i]['d']+=s
  else:res[i]={'n':n,'x':round(best[1]),'y':round(best[2]),'d':s}
c=P(5.6053,43.1748)
json.dump
open('src/parcs.js','w').write('export const size='+json.dumps([x1-x0,y1-y0])+',ciotat='+json.dumps([round(c[0]-x0),round(c[1]-y0)])+',parcs='+json.dumps(res,ensure_ascii=False)+';\n')
print(x1-x0,y1-y0,len(res),{k:(v['x'],v['y'],len(v['d'])) for k,v in res.items()})
