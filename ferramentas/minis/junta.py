# junta as fotinhas (listas [id, dataURL]) em uma folha por categoria: jogo/mini_<cat>.jpg e jogo/minis.js. uso: junta.py lista.json... ; cats.json = {id: cat}
import json,sys,base64,io,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); cat=json.load(open(sys.argv[1])); im=[]
for f in sys.argv[2:]: im+=json.load(open(f))
C={}
for k,u in im: C.setdefault(cat[k],[]).append((k,u))
C2={}
for c,l in C.items():
    S=Image.new('RGB',(96*16,96*((len(l)+15)//16)),(86,93,104))
    for i,(k,u) in enumerate(l): S.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))),((i%16)*96,(i//16)*96))
    S.save(f'{R}/jogo/mini_{c}.jpg',quality=80,optimize=True,progressive=True); C2[c]=' '.join(k for k,_ in l)
js='''// Fotinhas das roupas, tiradas do próprio modelo do jogo (ferramentas/minis). Cada folha só baixa quando a categoria aparece na tela
var MINIS = (() => { const F = %s, onde = new Map(), linhas = {}; for (const c in F) { const l = F[c].split(' '); linhas[c] = Math.ceil(l.length / 16); l.forEach((k, i) => onde.set(k, [c, i])); }
  const estilo = (id, t = 54) => { const q = onde.get(id); return q ? `width:${t}px;height:${t}px;border-radius:9px;border-color:rgba(255,255,255,.28);background:url(jogo/mini_${q[0]}.jpg) ${-(q[1] %% 16) * t}px ${-Math.floor(q[1] / 16) * t}px/${16 * t}px ${linhas[q[0]] * t}px no-repeat;background-origin:border-box` : ''; };
  const d0 = ROUPAS.duas; ROUPAS.duas = r => estilo(r.id) || d0(r); return { estilo, tem: id => onde.has(id) }; })();
'''%json.dumps(C2)
open(f'{R}/jogo/minis.js','w',encoding='utf8').write(js); print({c:len(v.split()) for c,v in C2.items()}, sum(os.path.getsize(f'{R}/jogo/mini_{c}.jpg') for c in C2)//1024,'KB')
