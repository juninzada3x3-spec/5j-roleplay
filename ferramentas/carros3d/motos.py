# Gera jogo/hd_<moto>.js. uso: python motos.py centauro,falcao [--previa pasta]
import sys,base64,json,importlib,os,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import torno,A,junta,limpa,simplifica,nplano,espelha,np
from monta import previa,CORES
MAT=['pint','vidro','pretob','preto','cromo','aco','cinza','fresta','farol','lz','lant','lled','seta','re','pneu','liga','freio','seg','couro','alum','titan','ouro','mot','giroA','giroB']
CORES.update(seg=((.55,.56,.58),.25,.1,1),couro=((.012,.012,.013),.6,0,0),alum=((.42,.44,.46),.34,1,0),titan=((.26,.21,.17),.30,1,0),ouro=((.55,.34,.06),.28,1,0),mot=((.035,.037,.040),.42,.5,0),giroA=((.6,.02,.02),.1,0,1),giroB=((.02,.05,.6),.1,0,1))
MODULO=dict(centauro='centauro',falcao='centauro',vesper='centauro',sertao='trilheira',alta='trilheira',policial='trilheira',escolta='trilheira',arara='jaguara',trilha250='enduro',noturna7='urbanas',noturna6='urbanas',noturna9='urbanas',popular='urbanas',carioca='urbanas',beira='urbanas')
def pedaco(b,v,f,n):
    o=len(b); assert len(v)<65536; p=np.round(v/.0001).astype(np.int32); lo=p.min(0); q=(p-lo); assert q.max()<65536; b+=np.array(lo,'<i4').tobytes(); b+=q.astype('<u2').tobytes(); b+=np.round(n*127).astype(np.int8).tobytes()
    if len(b)%2: b+=b'\0'
    b+=f.astype('<u2').tobytes()
    while len(b)%4: b+=b'\0'
    return [o,len(v),len(f)*3]
def grupos(m):
    g={}
    for k,l in m.partes.items():
        for v,f,n,mt,e in l: g.setdefault((k,mt,e),[]).append((v,f,n))
    for k,l in m.roda.items():
        for v,f,n,mt,e in l: g.setdefault((k,mt,e),[]).append((v,f,n))
    return g
def solda(v,f,n):
    # junta vértices no mesmo lugar com quase a mesma normal (arquivo bem menor, mesmo reflexo)
    key=np.hstack([np.round(v/.0002),np.round(n*3.0)]).astype(np.int64); _,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    soma=np.zeros((len(i),3)); np.add.at(soma,inv,n); soma/=np.maximum(np.linalg.norm(soma,axis=1),1e-9)[:,None]; f=inv[f]
    f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; u,g=np.unique(f,return_inverse=True); return v[i][u],g.reshape(-1,3),soma[u]
def lotes(q):
    i=0
    while i<len(q):
        j=i; nv=0
        while j<len(q) and (j==i or nv+len(q[j][0])<65000): nv+=len(q[j][0]); j+=1
        v,f=junta(*[(a,d) for a,d,_ in q[i:j]]); n=np.vstack([w for _,_,w in q[i:j]]); yield v,f,n; i=j
def roda_longe(R,L,n=14):
    # roda de longe: pneu redondo e um disco na cor da roda (sem simplificar, senão vira um sextavado)
    y=L/2; o=[]
    for mt,per in(('pneu',[(R*.72,-y*.8),(R*.96,-y),(R,0),(R*.96,y),(R*.72,y*.8)]),('liga',[(R*.73,y*.7),(R*.62,y*.5),(R*.60,y*.5)]),('liga',[(R*.60,-y*.5),(R*.62,-y*.5),(R*.73,-y*.7)]),('preto',[(R*.60,y*.45),(.001,y*.5)]),('preto',[(.001,-y*.5),(R*.60,-y*.45)])):
        o.append((mt,*nplano(*torno(per,n,'x'),ang=60)))
    return o
def pneu_medio(R,y,r0,alt,queda,n=32):
    # pneu da média distância: 32 lados no contorno (não passa pela simplificação, que o deixava sextavado)
    per=[(r0*.985,y*.70),(r0+.010,y*.90),(R-queda,y*.985),(R-queda*.30,y*.70),(R,0)]
    per=[(r,-x) for r,x in per]+[(r,x) for r,x in per[-2::-1]]
    return nplano(*torno(per,n,'x'),ang=60)
def longe(m,alvo,eixos,rapido,cfg=None):
    # junta tudo (rodas no lugar) por material e simplifica até o tamanho pedido
    TROCA={'fresta':'preto','pretob':'preto','cinza':'preto','couro':'preto','lled':'lant'}
    if rapido: TROCA.update(cromo='aco',alum='aco',titan='aco',ouro='aco',mot='preto',freio='preto',farol='farol')
    g={}
    todos=[(v,f,n,mt,e) for k,l in m.partes.items() for v,f,n,mt,e in l]+[(v+A(eixos[k]),f,n,mt,e) for k,l in m.roda.items() for v,f,n,mt,e in l if not rapido]
    for v,f,n,mt,e in todos:
        if not rapido and mt=='pneu': continue
        t=np.sort(v.max(0)-v.min(0))
        if rapido and (t[2]<.07 or t[1]<.018 and t[2]<.22): continue
        g.setdefault((TROCA.get(mt,mt),1 if e else 0),[]).append((v,f))
    o=[]
    if rapido:
        for k,L_ in(('rodaF',cfg['Lf']),('rodaT',cfg['Lt'])):
            for mt,v,f,n in roda_longe(eixos[k][1],L_): o.append((v+A(eixos[k]),f,n,mt,0))
    if not rapido:
        for k in('rodaF','rodaT'):
            v,f,n=pneu_medio(*m.pneus[k]); o.append((v+A(eixos[k]),f,n,'pneu',0)); alvo-=len(f)
        alvo+=600   # o médio fica em ~8,6 mil (o limite é 9 mil)
    bruto=sum(len(f)*(2 if e else 1) for (mt,e),l in g.items() for v,f in l); k=min(1.,alvo/max(bruto,1))
    for (mt,e),l in g.items():
        v,f=junta(*l); key,inv=np.unique(np.round(v,4),axis=0,return_inverse=True); inv=inv.ravel(); v,f=limpa(key,inv[f])
        if not len(f): continue
        # de longe, a lataria pintada quase não é simplificada (senão o tanque fica furado); o resto é que emagrece
        v,f=simplifica(v,f,max(24,int(len(f)*(max(k,.9) if rapido and mt in('pint','seg') else k*.6 if rapido else k))))
        if len(f): v,f,n=solda(*nplano(v,f,50)); o.append((v,f,n,mt,e))
    return o
def gera(nm,pasta=None):
    t0=time.time(); M=importlib.import_module(MODULO[nm]); m2=M.monta(nm,2); m1=M.monta(nm,1); m0=M.monta(nm,0); c=M.CFG[nm]
    eixos={'rodaF':(0,c['R'],c['zf']),'rodaT':(0,c['Rt'],c['zr'])}
    b=bytearray(); L=[]; T=0
    for (k,mt,e),q in grupos(m2).items():
        for v,f,n in lotes([solda(*p) for p in q]): L.append([k,MAT.index(mt),e,*pedaco(b,v,f,n)]); T+=len(f)*(2 if e else 1)
    tam={}
    for nome,m,alvo,rap in(('medio',m1,8200,False),('leve',m0,1100,True)):
        tam[nome]=0
        for v,f,n,mt,e in longe(m,alvo,eixos,rap,c): L.append([nome,MAT.index(mt),e,*pedaco(b,v,f,n)]); tam[nome]+=len(f)*(2 if e else 1)
    s=str(L).replace(chr(39),chr(34)).replace(' ','')
    arq=os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../jogo/hd_{nm}.js')
    open(arq,'w').write('// Moto esculpida, feita por ferramentas/carros3d/motos.py. Não editar.\n(typeof CARROS_HD !== "undefined" ? CARROS_HD : require("./carrosHD.js")).'+nm+' = {"l":'+s+',"tab":null,"b":"'+base64.b64encode(bytes(b)).decode()+'"};\n')
    print(nm,'triângulos de perto',T,'médio',tam['medio'],'longe',tam['leve'],'arquivo KB',os.path.getsize(arq)//1024,'s',round(time.time()-t0,1))
    if pasta: foto(m2,c,pasta+'/'+nm+'.jpg',COR.get(nm,((.62,.64,.66),(.01,.09,.42))))
    return m2
COR=dict(trilha250=((.55,.012,.012),(.62,.62,.6)),centauro=((.62,.63,.63),(.006,.09,.58)),falcao=((.55,.012,.012),(.012,.012,.014)),vesper=((.15,.025,.25),(.010,.010,.012)),sertao=((.55,.012,.012),(.012,.025,.06)),arara=((.72,.35,.006),(.012,.018,.022)),alta=((.05,.09,.16),(.5,.5,.52)),policial=((.78,.78,.76),(.018,.030,.07)),escolta=((.006,.007,.008),(.012,.012,.014)))
CAM=[((5.0,.72,.02),(0,.62,.02),85),((2.25,1.30,2.75),(0,.62,.02),68),((-2.5,1.35,-2.6),(0,.62,-.05),68),((.0,.92,5.0),(0,.66,0),110)]
def foto(m,c,saida,cor,cams=CAM,tam=(960,640),am=20):
    partes={}
    for k,l in m.partes.items():
        for v,f,n,mt,e in l:
            partes.setdefault(k,[]).append((v,f,n,mt))
            if e: v2,f2=espelha(v,f); partes[k].append((v2,f2,n*A([-1,1,1]),mt))
    for k,e in(('rodaF',(0,c['R'],c['zf'])),('rodaT',(0,c['Rt'],c['zr']))):
        partes[k]=[]
        for v,f,n,mt,l in m.roda[k]:
            partes[k].append((v+A(e),f,n,mt))
            if l: v2,f2=espelha(v,f); partes[k].append((v2+A(e),f2,n*A([-1,1,1]),mt))
    CORES['seg']=(cor[1],.22,.1,1); previa(partes,saida,cams,cor=cor[0],tam=tam,am=am)
if __name__=='__main__':
    pasta=sys.argv[sys.argv.index('--previa')+1] if '--previa' in sys.argv else None
    for nm in sys.argv[1].split(','): gera(nm,pasta)
