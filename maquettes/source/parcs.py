# Tous les parcs de métropole, au repère de public/nouveau/france.webp -> src/content/parcs.json
# Contours : IGN / INPN, service data.geopf.fr. Usage : python3 parcs.py <dossier contenant pnr.json et pn.json>
#   curl "https://data.geopf.fr/wfs/ows?service=WFS&version=2.0.0&request=GetFeature&typename=patrinat_pnr:pnr&outputformat=application/json&srsName=EPSG:4326" -o pnr.json
#   (idem avec patrinat_pn2:pn -> pn.json)
import json,math,re,sys,os
import numpy as np
G=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
X0,Y0=124,85;S=256*256
def P(lon,lat): return ((lon+180)/360*S-X0*256,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*S-Y0*256)
# les 12 parcs déjà placés gardent leur tracé et servent à retrouver l'origine de l'image
deja=json.loads(re.search(r'parcs=(\{.*\});',open(R+'/maquettes/source/parcs.js').read(),re.S)[1])
CLE={'Alpilles':'alp','Baronnies Provençales':'bar','Camargue':'cam','Luberon':'lub','Mont Ventoux':'ven','La Narbonnaise En Méditerranée':'nar','Préalpes D’Azur':'aza','Pyrénées Catalanes':'pyr','Queyras':'que','La Sainte-Baume':'bau','Verdon':'ver'}
def polys(g): return [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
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
def lire(f): return [x for x in json.load(open(f'{G}/{f}.json'))['features'] if x['properties']['territoire']=='METROP']
pnr,pn=lire('pnr'),lire('pn')
def boite(g):
  q=np.array([P(*c[:2]) for p in polys(g) for c in p[0]]);return q.min(0),q.max(0)
def bord(d): q=np.array(re.findall(r'(-?[\d.]+) (-?[\d.]+)',d),float);return q.min(0),q.max(0)
ec=[]
for f in pnr:
  k=CLE.get(f['properties']['nom_site'].strip())
  if k: a,b=boite(f['geometry']),bord(deja[k]['d']);ec+=[a[0]-b[0],a[1]-b[1]]
ec=np.array(ec);x0,y0=np.round(np.median(ec,0));print('origine',x0,y0,'écart max',np.abs(ec-[x0,y0]).max(0))
def nom(n):
  n=n.strip().replace("'",'’')
  for m in ('Et','Du','Des','De','La','En'): n=re.sub(rf'(?<=[ ]){m}(?= )',m.lower(),n)
  n=re.sub(r'(?<= )D’','d’',n)
  return {'Ecrins':'Écrins','Volcans d’Auvergne':'Volcans d’Auvergne','Oise-Pays de France':'Oise - Pays de France','Corbière-Fenouillèdes':'Corbières-Fenouillèdes'}.get(n,n)
res={}
for f,nat in [(f,0) for f in pnr]+[(f,1) for f in pn]:
  brut=f['properties']['nom_site'].strip();mn=f['properties']['id_mnhn']
  if nat and not mn.startswith('FR33'):continue # cœurs seulement, comme les Cévennes déjà placées
  if brut in CLE or brut=='Cévennes':continue
  s='';best=(0,0,0)
  for p in polys(f['geometry']):
    for r,ring in enumerate(p):
      q=[P(*c[:2]) for c in ring];a=np.array(q);A=abs(np.sum(a[:-1,0]*a[1:,1]-a[1:,0]*a[:-1,1]))/2
      if A<14:continue
      if r==0 and A>best[0]:best=(A,a[:,0].min()/2+a[:,0].max()/2-x0,a[:,1].min()/2+a[:,1].max()/2-y0)
      s+='M'+'L'.join(f'{x-x0:.0f} {y-y0:.0f}' for x,y in dp(q,.8))+'Z'
  if not s:print('trop petit',brut);continue
  res[mn.lower()]={'n':nom(brut),'nat':nat,'x':round(best[1]),'y':round(best[2]),'d':s}
for k,v in deja.items(): res[k]={'n':v['n'].replace("'",'’'),'nat':int(k=='cev'),'x':v['x'],'y':v['y'],'d':v['d']}
res=dict(sorted(res.items(),key=lambda kv:kv[1]['n'].replace('É','E')))
open(R+'/src/content/parcs.json','w').write(json.dumps(res,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(res),[v['n'] for v in res.values()])
