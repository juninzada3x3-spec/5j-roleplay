# Gera jogo/hd_<carro>.js. uso: python exporta.py [malha em metros] [carro,carro]. Lista e materiais ficam em jogo/carrosHD.js
import sys,base64,importlib,struct,json,os; sys.path.insert(0,'.'); from monta import *
MAT=['pint','vidro','pretob','preto','cromo','aco','cinza','fresta','farol','lz','lant','lled','seta','re','pneu','liga','freio','seg','couro','alum','titan','ouro','mot','giroA','giroB']; H=float(sys.argv[1]) if len(sys.argv)>1 else .008; CARROS=sys.argv[2].split(',') if len(sys.argv)>2 else ['amazonas','gaivota','sertao']; import geral; from estilos import EST
def pedaco(b,v,f,n):
    # posições em décimos de milímetro com sinal, normais em 1 byte, triângulos em 2 bytes
    o=len(b); assert len(v)<65536; p=np.round(v/.0001).astype(np.int32); lo=p.min(0); q=(p-lo); assert q.max()<65536,(q.max()); b+=struct.pack('<3i',*lo.tolist()); b+=q.astype('<u2').tobytes(); m=np.round(n*127).astype(np.int8); b+=m.tobytes(); 
    if len(b)%2: b+=b'\0'
    b+=f.astype('<u2').tobytes(); 
    while len(b)%4: b+=b'\0'
    return [o,len(v),len(f)*3]
def leve(c):
    # versão de longe: junta por material, tira o miúdo e simplifica
    g={}
    ro=[(v+A([0,r,z]),f,n,mt,0) for k,r,z in c.EIXOS for v,f,n,mt in c.roda[k]] if isinstance(c.roda,dict) else [(v+A([c.XR,c.R,z]),f,n,mt,1) for z in c.EIXOS for v,f,n,mt in c.roda]; moto=isinstance(c.roda,dict)
    for k,l in {**c.partes,'rodas':ro}.items():
        for v,f,n,mt,e in l:
            t=v.max(0)-v.min(0)
            if mt=='fresta' or not moto and mt=='aco' or np.sort(t)[1]<(.012 if moto else .05) and np.sort(t)[2]<(.2 if moto else .30): continue
            mt={'pretob':'preto','cinza':'preto','cromo':'cromo','lled':'lant'}.get(mt,mt); g.setdefault((mt,1 if e else 0),[]).append((v,f))
    o=[]
    for (mt,e),l in g.items():
        v,f=junta(*l); r={'pint':.13,'vidro':.35,'liga':.10,'pneu':.16,'preto':.10}.get(mt,.22); 
        # solda os vértices para simplificar sem abrir buracos
        key,inv=np.unique(np.round(v,4),axis=0,return_inverse=True); inv=inv.ravel(); v,f=limpa(key,inv[f]); v,f=simplifica(v,f,max(60,int(len(f)*r))); v,f,n=nplano(v,f,50); o.append((v,f,n,mt,e))
    return o
out=[]
for nm in CARROS:
    if nm in EST: c=geral.monta(nm,EST[nm],H); geral.rodas(c); tb=geral.tabela(c.d)
    else: M=importlib.import_module(nm); c=M.monta(.0055) if nm=='sertao' else M.monta(H); hasattr(M,'rodas') and M.rodas(c); tb=None
    c.partes.pop('rodas',None); b=bytearray(); L=[]; T=0
    for k,l in c.partes.items():
        # junta por material e espelho, para ler rápido
        g={}
        for v,f,n,mt,e in l: g.setdefault((mt,e),[]).append((v,f,n))
        for (mt,e),q in g.items():
            i=0
            while i<len(q):
                j=i; nv=0
                while j<len(q) and nv+len(q[j][0])<65000: nv+=len(q[j][0]); j+=1
                v,f=junta(*[(a,d) for a,d,_ in q[i:j]]); n=np.vstack([w for _,_,w in q[i:j]]); L.append([k,MAT.index(mt),e,*pedaco(b,v,f,n)]); T+=len(f)*(2 if e else 1); i=j
    for rn,rl in (c.roda.items() if isinstance(c.roda,dict) else [('roda',c.roda)]):
        g={}
        for v,f,n,mt in rl: g.setdefault(mt,[]).append((v,f,n))
        for mt,q in g.items(): v,f=junta(*[(a,d) for a,d,_ in q]); n=np.vstack([w for *_,w in q]); L.append([rn,MAT.index(mt),0,*pedaco(b,v,f,n)]); T+=len(f)*(4 if rn=='roda' else 1)
    tl=0
    for v,f,n,mt,e in leve(c): L.append(['leve',MAT.index(mt),e,*pedaco(b,v,f,n)]); tl+=len(f)*(2 if e else 1)
    print(nm,'triângulos',T,'de longe',tl,'KB',len(b)//1024)
    # um arquivo por carro: o jogo só baixa quando o carro aparece
    l=str(L).replace(chr(39),chr(34)).replace(' ',''); t=json.dumps(tb,separators=(',',':')) if tb else 'null'
    open(f'../../jogo/hd_{nm}.js','w').write('// Carro esculpido, feito por ferramentas/carros3d/exporta.py. Não editar.\n(typeof CARROS_HD !== "undefined" ? CARROS_HD : require("./carrosHD.js")).'+nm+' = {"l":'+l+',"tab":'+t+',"b":"'+base64.b64encode(bytes(b)).decode()+'"};\n')
