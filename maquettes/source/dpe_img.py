# images de la page DPE
from PIL import Image
I='/Users/louisgauvain/Desktop/eco2bat/maquettes/img/';T='/Users/louisgauvain/.claude/projects/-Users-louisgauvain-Desktop-eco2bat/2dbe9e5f-80b9-4a5d-b3b9-ebdd5be40ba9/tool-results/image-'
sv=lambda m,n,q=80:m.save(I+n,quality=q,method=6)
for k,f in enumerate(['ouverte','infrarouge','infrarouge-froid'],1):
  m=Image.open(I+f+'.webp').convert('RGB');sv(m.crop((1010,130,2160,1350)),f'dpe-{k}.webp')
sv(Image.open(T+'b60ea606664094f2a4d04e66fca98ab40c5407c5ea6e771652a835675b06247e.jpg').convert('RGB').crop((0,344,1817,2272)).resize((1150,1220),3),'dpe-4.webp')
sv(Image.open(T+'66e322910e48f288384f9c762b0b9aaac83142fbe8e3b6e36b5658e64e56ab45.jpg').convert('RGB').resize((1400,1751),3),'dpe-immeuble.webp',78)
hot,cold=[Image.open(I+f).convert('RGB') for f in('infrarouge.webp','infrarouge-froid.webp')]
b=(1010,130,1986,1350);w=488;h=hot.crop(b);h.paste(cold.crop(b).crop((w,0,976,1220)),(w,0));sv(h.resize((800,1000),3),'lien-audit.webp')
def cut(s,n,cx,cy,H):
  m=Image.open(I+s).convert('RGB');W=H*.8;x=min(max(0,cx-W/2),m.width-W);y=min(max(0,cy-H/2),m.height-H);sv(m.crop((int(x),int(y),int(x+W),int(y+H))).resize((800,1000),3),n)
cut('raison-renover.webp','lien-renovation.webp',980,640,960);cut('raison-chantier.webp','lien-mesures.webp',1020,620,1010)
