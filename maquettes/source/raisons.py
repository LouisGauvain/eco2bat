# Les quatre photos de « Quatre raisons de nous appeler » -> img/raison-*.webp (2000 px) et -m (1100 px)
from PIL import Image
S='/Users/louisgauvain/.claude/projects/-Users-louisgauvain-Desktop-eco2bat/2dbe9e5f-80b9-4a5d-b3b9-ebdd5be40ba9/tool-results/image-'
O='/Users/louisgauvain/Desktop/eco2bat/maquettes/img/raison-'
for n,f in {'vendre':'92bd996465f7ec39d4b8708abfcbe479bacf058a425b5a37ab94611b466a957d','renover':'18ea606c11c07d81b6b8b7228060b1d1149be39c9ea3e240ee06dc989c6d2306','chantier':'76e762e20502b71e68e93938b6334de25c82582e9a97cb76acc0dfc7035087d3','patrimoine':'b10b1c8e211091890379b7da7065c0aa4a07932da825fe313799f8786eb3e63e'}.items():
  i=Image.open(S+f+'.jpg').convert('RGB');print(n,i.size)
  for w,s in ((2000,''),(1100,'-m')): i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).save(f'{O}{n}{s}.webp',quality=74,method=5)
