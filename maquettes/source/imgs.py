import base64,sys
O=sys.argv[1]; f=['nuit','infrarouge','sans-toit','ouverte','matin','infrarouge-froid']; r={}
for n in [a+b for a in f for b in('','-m')]+['toit','olivier']: r[n]='data:image/webp;base64,'+base64.b64encode(open(f'{O}/img/{n}.webp','rb').read()).decode()
import json; open(f'{O}/img/photos.js','w').write('window.PHOTOS='+json.dumps(r)+';')
