# photos Gemini de l'utilisateur -> maquettes/img/client-*.webp
from PIL import Image
T='/Users/louisgauvain/.claude/projects/-Users-louisgauvain-Desktop-eco2bat/2dbe9e5f-80b9-4a5d-b3b9-ebdd5be40ba9/tool-results/image-'
O='/Users/louisgauvain/Desktop/eco2bat/maquettes/img/client-'
for n,f in dict(tourisme='350a75f05571cde0c2ba42919c8a89a916d05123cfe588835ffa04f345296466',chantier='2a8c79e26c134fbdfbab4bebb1d7e6fb8ab4e0335639506745a562f54e94cd66',notaire='b60ea606664094f2a4d04e66fca98ab40c5407c5ea6e771652a835675b06247e',copro='66e322910e48f288384f9c762b0b9aaac83142fbe8e3b6e36b5658e64e56ab45').items():
  m=Image.open(T+f+'.jpg').convert('RGB');print(n,m.size);m.resize((800,1000),Image.LANCZOS).save(O+n+'.webp',quality=80,method=6)
