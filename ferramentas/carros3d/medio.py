# Refaz só a versão de média distância de motos já geradas: o detalhado e o de longe do arquivo ficam byte a byte como estão.
# uso: python medio.py centauro,falcao
import sys,os,json,base64,importlib,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import motos
def refaz(nm):
    arq=os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../jogo/hd_{nm}.js'); s=open(arq).read()
    ini=s.index('{"l":'); cab=s[:ini]; L,fim=json.JSONDecoder().raw_decode(s,s.index('[',ini)); velho=base64.b64decode(s.split('"b":"')[1].split('"')[0])
    M=importlib.import_module(motos.MODULO[nm]); c=M.CFG[nm]; m1=M.monta(nm,1)
    b=bytearray(); novo=[]
    def copia(q):
        o,nv,ni=q[3:]; t=12+nv*9; t+=t%2; t+=ni*2; t+=(-t)%4; p=len(b); b.extend(velho[o:o+t]); novo.append(q[:3]+[p,nv,ni])
    for q in L:
        if q[0] not in('medio','leve'): copia(q)
    T=0
    for v,f,n,mt,e in motos.longe(m1,8200,{'rodaF':(0,c['R'],c['zf']),'rodaT':(0,c['Rt'],c['zr'])},False,c):
        novo.append(['medio',motos.MAT.index(mt),e,*motos.pedaco(b,v,f,n)]); T+=len(f)*(2 if e else 1)
    for q in L:
        if q[0]=='leve': copia(q)
    txt=json.dumps(novo,separators=(',',':'))
    r=cab+'{"l":'+txt+',"tab":null,"b":"'+base64.b64encode(bytes(b)).decode()+'"};\n'
    open(arq,'w').write(r); print(nm,'médio',T,'triângulos; arquivo KB',os.path.getsize(arq)//1024)
for nm in sys.argv[1].split(','): refaz(nm)
