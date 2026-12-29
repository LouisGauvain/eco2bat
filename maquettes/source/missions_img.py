# images des pages de mission
from PIL import Image
I='/Users/louisgauvain/Desktop/eco2bat/maquettes/img/';T='/Users/louisgauvain/.claude/projects/-Users-louisgauvain-Desktop-eco2bat/2dbe9e5f-80b9-4a5d-b3b9-ebdd5be40ba9/tool-results/image-'
G=dict(tourisme='350a75f05571cde0c2ba42919c8a89a916d05123cfe588835ffa04f345296466',chantier='2a8c79e26c134fbdfbab4bebb1d7e6fb8ab4e0335639506745a562f54e94cd66',immeuble='66e322910e48f288384f9c762b0b9aaac83142fbe8e3b6e36b5658e64e56ab45')
sv=lambda m,n,q=80:m.save(I+n,quality=q,method=6)
o=lambda n:Image.open(I+n).convert('RGB');g=lambda n:Image.open(T+G[n]+'.jpg').convert('RGB')
def sq(m,n,cx,cy,H):
  W=H*1150/1220;x=min(max(0,cx-W/2),m.width-W);y=min(max(0,cy-H/2),m.height-H);sv(m.crop((int(x),int(y),int(x+W),int(y+H))).resize((1150,1220),3),n)
sq(o('raison-vendre.webp'),'vue-visite.webp',960,562,1125);sq(o('raison-renover.webp'),'vue-isolant.webp',980,562,1125);sq(o('raison-chantier.webp'),'vue-porte.webp',1060,562,1125);sq(o('raison-patrimoine.webp'),'vue-mairie.webp',900,562,1125)
sv(o('nuit.webp').crop((1010,130,2160,1350)),'vue-nuit.webp');sv(o('matin.webp').crop((1010,130,2160,1350)),'vue-matin.webp')
sq(g('immeuble'),'vue-facade.webp',900,900,1700);sv(g('tourisme').resize((1400,1751),3),'grand-hotel.webp',76)
c=g('chantier');sv(c.crop((0,620,1817,620+1022)).resize((2000,1125),3),'tete-chantier.webp')
h,k=o('infrarouge.webp'),o('infrarouge-froid.webp');x=1548;h.paste(k.crop((x,0,2400,1350)),(x,0));sv(h,'tete-audit.webp')
sv(o('dpe-1.webp').crop((87,0,1063,1220)).resize((800,1000),3),'lien-dpe.webp')
