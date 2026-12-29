import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S='/private/tmp/claude-501/-Users-louisgauvain-Desktop-eco2bat/2dbe9e5f-80b9-4a5d-b3b9-ebdd5be40ba9/images/';O=sys.argv[1]
k=2720/2576; L=lambda n:Image.open(S+f'{n}.jpg').convert('RGB'); A=lambda i:np.asarray(i).astype(float)
nuit,toit,ouv=L(1),L(7),L(4); w,h=nuit.size
def poly(pts,blur=0,grow=0):
    m=Image.new('L',(w,h));ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in pts],fill=255)
    if grow:m=m.filter(ImageFilter.MaxFilter(grow))
    if blur:m=m.filter(ImageFilter.GaussianBlur(blur))
    return A(m)/255
# décalage exact du toit entre les deux images
a,b=A(nuit.convert('L')),A(toit.convert('L')); x0,x1=int(1450*k),int(1750*k); p=a[int(490*k):int(560*k),x0:x1]
best=min(((np.abs(p-b[int(490*k)-d:int(490*k)-d+p.shape[0],x0+e:x1+e]).mean(),d,e) for d in range(225,270) for e in range(-6,7))); print('decalage',best)
# plaque sans toit : le ciel de la photo de nuit remplace le toit flottant
R=[(1190,440),(1285,205),(1755,235),(1755,185),(1838,185),(1838,250),(1940,265),(2132,388),(1805,494),(1500,470)]
m=poly(R,4,9)[...,None]; n=A(nuit); xa,xb=int(1285*k),int(1945*k)
for y in range(int(415*k),int(500*k)): # efface faîtage et cheminée de la photo de nuit
    c0,c1=n[y,xa-14:xa-2].mean(0),n[y,xb+4:xb+14].mean(0); t=np.linspace(0,1,xb-xa)[:,None]; n[y,xa:xb]=c0*(1-t)+c1*t
rng=np.random.default_rng(1); n[int(415*k):int(500*k),xa:xb]+=rng.normal(0,2.2,(int(500*k)-int(415*k),xb-xa,1))
plate=A(toit)*(1-m)+n*m
# calque du toit : matte par différence avec la plaque
d=np.abs(A(toit)-plate).max(2); al=np.clip((d-16)/26,0,1)*poly(R,0,5)
mi=Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)); 
solid=poly([(1300,218),(1415,338),(2105,385),(1925,278)]); al=np.maximum(A(mi)/255,solid)
roof=np.dstack([A(toit),al*255]).clip(0,255).astype('uint8')
bx=(int(1185*k),int(180*k),int(2140*k),int(500*k)); roof=Image.fromarray(roof,'RGBA').crop(bx)
# feuillage de l'olivier devant la façade : identique dans les deux photos
s=np.abs(A(nuit)-A(ouv)).max(2); s=A(Image.fromarray(s.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))); fa=np.clip((34-s)/16,0,1)*poly([(1440,740),(1500,740),(1500,1110),(1440,1110)],3)
fx=(int(1430*k),int(730*k),int(1510*k),int(1120*k)); ol=Image.fromarray(np.dstack([A(ouv),fa*255]).clip(0,255).astype('uint8'),'RGBA').crop(fx)
P=Image.fromarray(plate.clip(0,255).astype('uint8')); P.save('../plate.png'); 
for i,nm in((nuit,'nuit'),(L(2),'infrarouge'),(P,'sans-toit'),(ouv,'ouverte'),(L(9),'matin'),(L(3),'infrarouge-froid')):
    for W,sf in((2400,''),(1500,'-m')): i.resize((W,W*9//16),Image.LANCZOS).save(f'{O}/img/{nm}{sf}.webp',quality=76,method=5)
for i,nm in((roof,'toit'),(ol,'olivier')):
    i.resize((round(i.width*2400/w),round(i.height*2400/w)),Image.LANCZOS).save(f'{O}/img/{nm}.webp',quality=80,method=5)
print('toit',[v/w if q%2==0 else v/h for q,v in enumerate(bx)],'olivier',[v/w if q%2==0 else v/h for q,v in enumerate(fx)])
import base64
def g(i):
    q=A(i.resize((160,90),Image.BOX)); return base64.b64encode(bytes((.55*q[...,0]+.45*q[...,1]).clip(0,255).astype('uint8').ravel())).decode()
open('src/heat.js','w').write(f"export const hot='{g(L(2))}';\nexport const cold='{g(L(3))}';\n")
t=Image.new('RGB',(1500,1500)); q=P.crop((int(1150*k),int(150*k),int(2200*k),int(700*k))).resize((1500,786)); t.paste(q,(0,0)); bg=Image.new('RGB',roof.size,(255,0,200)); bg.paste(roof,(0,0),roof); t.paste(bg.resize((1500,503)),(0,790)); t.save('../k1.png')
ouv.crop((int(1440*k),int(600*k),int(2100*k),int(1180*k))).resize((1980,1740)).save('../k2.png')
