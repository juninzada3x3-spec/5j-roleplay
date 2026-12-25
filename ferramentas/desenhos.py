# Junta os programas de desenho gravados (GRAVA5J) em jogo/desenhos.js, para o jogo preparar todos enquanto abre.
# uso: python3 ferramentas/desenhos.py gravado1.json gravado2.json ...   (cada um é uma lista de [vertice, fragmento])
import sys,json,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','jogo','desenhos.js');vistos={};
for a in sys.argv[1:]:
    for v,f in json.load(open(a,encoding='utf-8')): vistos.setdefault(v+'\0'+f,(v,f))
P=sorted(vistos.values(),key=lambda q:-len(q[1]));idx={};L=[];p=[]
def lin(t):
    r=[]
    for l in t.split('\n'):
        if l not in idx: idx[l]=len(L);L.append(l)
        r.append(idx[l])
    return r
for v,f in P: p.append([lin(v),lin(f)])
s='// Gerado por ferramentas/desenhos.py: o texto dos programas de desenho, em linhas sem repetir.\nvar DESENHOS_D = '+json.dumps({'l':L,'p':p},ensure_ascii=False,separators=(',',':'))+';\n'
open(R,'w',encoding='utf-8').write(s);print(len(P),'programas,',len(L),'linhas,',len(s)//1024,'KB; os maiores:',[len(f) for v,f in P[:6]])
