# gera os dados dos personagens: corpo, formas de rosto, cílios, cabelos e desenhos de sobrancelha
import numpy as np, json, sys, os, zlib, base64
from mh import *; from junta import ESQ, jt; import ajusta; from ajusta import encaixa; from proxy import *; import atlas
DY=-.022  # cabeça um pouco mais baixa: pescoço menos comprido
for g in 'hm': ESQ[g]['olho'][1]+=DY
FORMA={'h':lambda i='young',r=(.42,.36,.22):[(n,w) for n,w in macro('h',i,'averagemuscle','averageweight',r)][:3]+[(f'macrodetails/universal-male-{i}-averagemuscle-averageweight',.55),(f'macrodetails/universal-male-{i}-maxmuscle-averageweight',.45)],
       'm':lambda i='young',r=(.42,.36,.22):macro('m',i,'averagemuscle','averageweight',r)[:3]+[(f'macrodetails/universal-female-{i}-averagemuscle-averageweight',.85),(f'macrodetails/universal-female-{i}-maxmuscle-averageweight',.15)]}
MOR=[] # (nome, vetor completo em metros)
base={}
for g in 'hm': V=soma(V0,FORMA[g]());R,L,W,o=encaixa(g,V);base[g]=(V,R,L,W,o)
V,RH,LH,W,O=base['h']
ic=O.index('cab');iq=O.index('queixo');ip=O.index('pesc')
cab=np.clip(W[:,ic]+W[:,iq]+W[:,ip]*.5,0,1)[:,None]
def dif(g,l):
    R2=encaixa(g,soma(V0,l))[0];return R2-base[g][1]
s0=np.linalg.det(LH[np.argmax(W[:,ic])])**(1/3)
# traços e idade (só cabeça e pescoço; corpo não muda)
suav=lambda d:d*(cab*cab*(3-2*cab))
MOR+= [('tracoA',suav(dif('h',FORMA['h'](r=(1,0,0))))),('tracoB',suav(dif('h',FORMA['h'](r=(0,1,0))))),('tracoC',suav(dif('h',FORMA['h'](r=(0,0,1))))),('idade',suav(dif('h',FORMA['h']('old'))))]
def alv(*ns):
    D=np.zeros_like(V0)
    for n in ns:
        w=1
        if isinstance(n,tuple): n,w=n
        i,d=alvo(n);D[i]+=d*w
    return np.einsum('vij,vj->vi',LH,D)
LR=lambda a:[a.replace('#','l'),a.replace('#','r')] if '#' in a else [a]
SL=[ # nome, grupo, rótulo, alvo menos, alvo mais
 ('rLarg','rosto','Largura do rosto','head/head-scale-horiz-decr','head/head-scale-horiz-incr'),('rAlt','rosto','Altura do rosto','head/head-scale-vert-decr','head/head-scale-vert-incr'),('rGord','rosto','Rosto cheio','head/head-fat-decr','head/head-fat-incr'),
 ('testa','rosto','Altura da testa','forehead/forehead-scale-vert-decr','forehead/forehead-scale-vert-incr'),('testaF','rosto','Testa para a frente','forehead/forehead-trans-backward','forehead/forehead-trans-forward'),('temp','rosto','Têmporas','forehead/forehead-temple-decr','forehead/forehead-temple-incr'),
 ('maca','rosto','Maçã do rosto','cheek/#-cheek-bones-decr','cheek/#-cheek-bones-incr'),('macaA','rosto','Altura da maçã','cheek/#-cheek-trans-down','cheek/#-cheek-trans-up'),('boch','rosto','Bochecha','cheek/#-cheek-volume-decr','cheek/#-cheek-volume-incr'),
 ('mand','rosto','Mandíbula','chin/chin-bones-decr','chin/chin-bones-incr'),('qLarg','rosto','Largura do queixo','chin/chin-width-decr','chin/chin-width-incr'),('qAlt','rosto','Altura do queixo','chin/chin-height-decr','chin/chin-height-incr'),('qFr','rosto','Queixo para a frente','chin/chin-prominent-decr','chin/chin-prominent-incr'),('qFuro','rosto','Furo no queixo','chin/chin-cleft-decr','chin/chin-cleft-incr'),('papada','rosto','Papada','neck/neck-double-decr','neck/neck-double-incr'),
 ('oTam','olhos','Tamanho','eyes/#-eye-scale-decr','eyes/#-eye-scale-incr'),('oAb','olhos','Abertura','eyes/#-eye-height2-decr','eyes/#-eye-height2-incr'),('oAbD','olhos','Abertura no canto de dentro','eyes/#-eye-height1-decr','eyes/#-eye-height1-incr'),('oAbF','olhos','Abertura no canto de fora','eyes/#-eye-height3-decr','eyes/#-eye-height3-incr'),('oDist','olhos','Distância entre os olhos','eyes/#-eye-trans-in','eyes/#-eye-trans-out'),('oY','olhos','Altura','eyes/#-eye-trans-down','eyes/#-eye-trans-up'),('oCF','olhos','Canto de fora','eyes/#-eye-corner2-down','eyes/#-eye-corner2-up'),('oCD','olhos','Canto de dentro','eyes/#-eye-corner1-down','eyes/#-eye-corner1-up'),('oFundo','olhos','Olho fundo','eyes/#-eye-push2-out','eyes/#-eye-push2-in'),('oPalp','olhos','Pálpebra','eyes/#-eye-eyefold-concave','eyes/#-eye-eyefold-convex'),('oPuxa','olhos','Dobra puxada','eyes/#-eye-epicanthus-out','eyes/#-eye-epicanthus-in'),('oBolsa','olhos','Bolsa embaixo','eyes/#-eye-bag-decr','eyes/#-eye-bag-incr'),
 ('sY','sobrancelha','Altura','eyebrows/eyebrows-trans-down','eyebrows/eyebrows-trans-up'),('sAng','sobrancelha','Inclinação','eyebrows/eyebrows-angle-down','eyebrows/eyebrows-angle-up'),('sOsso','sobrancelha','Osso da sobrancelha','eyebrows/eyebrows-trans-backward','eyebrows/eyebrows-trans-forward'),
 ('nTam','nariz','Tamanho','nose/nose-volume-decr','nose/nose-volume-incr'),('nLarg','nariz','Largura','nose/nose-scale-horiz-decr','nose/nose-scale-horiz-incr'),('nComp','nariz','Comprimento','nose/nose-scale-vert-decr','nose/nose-scale-vert-incr'),('nFr','nariz','Para a frente','nose/nose-scale-depth-decr','nose/nose-scale-depth-incr'),('nPonte','nariz','Largura em cima','nose/nose-width1-decr','nose/nose-width1-incr'),('nMeio','nariz','Largura no meio','nose/nose-width2-decr','nose/nose-width2-incr'),('nAsa','nariz','Abas do nariz','nose/nose-width3-decr','nose/nose-width3-incr'),('nPonta','nariz','Ponta para cima','nose/nose-point-down','nose/nose-point-up'),('nPontaL','nariz','Largura da ponta','nose/nose-point-width-decr','nose/nose-point-width-incr'),('nCurva','nariz','Curva','nose/nose-curve-concave','nose/nose-curve-convex'),('nOsso','nariz','Osso do nariz','nose/nose-hump-decr','nose/nose-hump-incr'),('nY','nariz','Altura','nose/nose-trans-down','nose/nose-trans-up'),('nNar','nariz','Narinas','nose/nose-nostrils-width-decr','nose/nose-nostrils-width-incr'),
 ('bLarg','boca','Largura','mouth/mouth-scale-horiz-decr','mouth/mouth-scale-horiz-incr'),('bY','boca','Altura','mouth/mouth-trans-down','mouth/mouth-trans-up'),('bSup','boca','Lábio de cima','mouth/mouth-upperlip-height-decr','mouth/mouth-upperlip-height-incr'),('bInf','boca','Lábio de baixo','mouth/mouth-lowerlip-height-decr','mouth/mouth-lowerlip-height-incr'),('bSupV','boca','Volume em cima','mouth/mouth-upperlip-volume-decr','mouth/mouth-upperlip-volume-incr'),('bInfV','boca','Volume embaixo','mouth/mouth-lowerlip-volume-decr','mouth/mouth-lowerlip-volume-incr'),('bCanto','boca','Cantos da boca','mouth/mouth-angles-down','mouth/mouth-angles-up'),('bArco','boca','Arco do lábio','mouth/mouth-cupidsbow-decr','mouth/mouth-cupidsbow-incr'),('bRiso','boca','Marca do sorriso','mouth/mouth-laugh-lines-out','mouth/mouth-laugh-lines-in'),('bFr','boca','Para a frente','mouth/mouth-scale-depth-decr','mouth/mouth-scale-depth-incr'),
 ('eTam','orelhas','Tamanho','ears/#-ear-scale-decr','ears/#-ear-scale-incr'),('eAba','orelhas','Orelha de abano','ears/#-ear-wing-decr','ears/#-ear-wing-incr'),('eLobo','orelhas','Lóbulo','ears/#-ear-lobe-decr','ears/#-ear-lobe-incr')]
FMT=[('oval','Oval','head/head-oval'),('redondo','Redondo','head/head-round'),('quadrado','Quadrado','head/head-square'),('retang','Retangular','head/head-rectangular'),('triang','Triangular','head/head-triangular'),('triinv','Coração','head/head-invertedtriangular'),('losango','Losango','head/head-diamond')]
for n,_,_,a,b in SL: MOR+=[(n+'-',alv(*LR(a))),(n+'+',alv(*LR(b)))]
for n,_,a in FMT: MOR.append(('f_'+n,alv(a)))
E_='expression/units/caucasian/'
MOR+=[('pisca',alv(E_+'eye-left-closure',E_+'eye-right-closure')),('sorri',alv(E_+'mouth-corner-puller')),('bravo',alv(E_+'eyebrows-left-down',E_+'eyebrows-right-down'))]
# corpo: magro, gordo, forte, fraco (um jogo por sexo)
for g,s in (('h','male'),('m','female')):
    b0=FORMA[g]();f0=[(n,w) for n,w in b0 if 'universal' not in n]
    for n,mu,pe in (('magro','averagemuscle','minweight'),('gordo','averagemuscle','maxweight'),('forte','maxmuscle','averageweight'),('fraco','minmuscle','averageweight')): MOR.append((g+'_'+n,dif(g,f0+[(f'macrodetails/universal-{s}-young-{mu}-{pe}',1)])))
# quais pontos entram
PX={}
CAB=['short01','short02','short03','short04','bob01','bob02','long01','ponytail01','braid01']
for c in CAB: PX['c_'+c]=mhclo(f'full/hair/{c}/{c}.mhclo')
for i in (1,2,4): PX[f'cil{i}']=mhclo(f'full/eyelashes/eyelashes0{i}/eyelashes0{i}.mhclo')
usa=np.zeros(len(V0),bool);usa[[v for q in atlas.FB for v in q]]=1
for c in PX.values(): usa[c['ref'].ravel()]=1
FONTES=['male_casualsuit01','male_casualsuit02','male_casualsuit03','male_casualsuit04','male_casualsuit05','male_casualsuit06','male_elegantsuit01','male_worksuit01','female_casualsuit01','female_casualsuit02','female_elegantsuit01','female_sportsuit01','shoes01','shoes02','shoes03','shoes06']
for c in FONTES: usa[mhclo(f'full/clothes/{c}/{c}.mhclo')['ref'].ravel()]=1
OLH=[sorted({v for q,g in zip(F0,G0) if g==f'helper-{l}-eye' for v in q}) for l in 'lr']
for l in OLH: usa[l]=1
novo=-np.ones(len(V0),int);novo[usa]=np.arange(usa.sum());nb=int(usa.sum());print('pontos',nb)
B=[];M={'nb':nb,'arr':{}}
def grava(n,a): a=np.ascontiguousarray(a);
def grava(n,a):
    a=np.ascontiguousarray(a);b=a.tobytes()
    while sum(map(len,B))%4: B.append(b'\0')
    M['arr'][n]=[str(a.dtype),sum(map(len,B)),int(a.size)];B.append(b)
def sep(a): return a  # colunas separadas comprimem melhor
E0,ES=-.8,2.65/65535
for g in 'hm': grava('P_'+g,np.round((base[g][1][usa].T-E0)/ES).astype(np.uint16))
Wu=W[usa];k=np.argsort(-Wu,1)[:,:4];w=np.take_along_axis(Wu,k,1);w=np.round(w/w.sum(1,keepdims=True)*255);w[:,0]=255-w[:,1:].sum(1);k[w==0]=0;grava('J',k.T.astype(np.uint8));grava('W',w.T.astype(np.uint8))
nm=[o_.rstrip('ED') if o_[-1] in 'ED' else o_ for o_ in O];dom=[nm[i] for i in Wu.argmax(1)];y=base['h'][1][usa][:,1];x=abs(base['h'][1][usa][:,0])
seg=[]
for d,yy in zip(dom,y):
    s=7 if d in('cab','queixo') else 1 if d=='bra' else 2 if d=='ant' else 6 if d[:3] in('mao','ind','med','ane','min','pol') else 3 if d=='coxa' else 4 if d=='perna' else 5 if d in('pe','dedo') else 0
    if s==0 and yy<1.0: s=3
    if s==4 and yy<.115: s=5
    seg.append(s)
grava('S',np.array(seg,np.uint8))
p,u,i=tri(atlas.FB,atlas.FTB);grava('rb',novo[p].astype(np.uint16));grava('ruv',np.round(atlas.UV[u].T*65535).astype(np.uint16));I0=i.astype(np.uint32)
np.savez('/tmp/corpo_lod.npz',P=base['h'][1][p].astype(np.float32),U=atlas.UV[u].astype(np.float32),I=I0)
json.dump({'P':np.round(base['h'][1][p],5).ravel().tolist(),'U':np.round(atlas.UV[u],5).ravel().tolist(),'I':I0.tolist(),'cab':(np.array(seg)[novo[p]]==7).astype(int).tolist()},open('/tmp/corpo_lod.json','w'))
import subprocess;subprocess.run(['node','lod.js'],check=True);LD=json.load(open('/tmp/corpo_lods.json'))
for q,l in enumerate(LD): grava(f'I{q}',np.array(l,np.uint16))
for q,l in enumerate(OLH): grava(f'olho{q}',novo[np.array(l)].astype(np.uint16))
# oclusão por vértice (cavidades): raios na malha
import ao
for g in 'hm':
    a=ao.calc(base[g][1],atlas.FB);grava('O_'+g,np.round(a[usa]*255).astype(np.uint8))
M['mor']=[]
for n,D in MOR:
    d=D[usa];m=np.abs(d).max(1)>4e-5;ix=np.where(m)[0];q=d[m];s=float(np.abs(q).max()) if len(q) else 0
    f=np.int16 if s>.012 else np.int8;t=32767 if f==np.int16 else 127
    grava('mi_'+n,np.diff(ix,prepend=0).astype(np.uint16));grava('md_'+n,np.round(q.T/max(s,1e-9)*t).astype(f));M['mor'].append([n,len(ix),s/t]);print(n,len(ix),round(s*1000,1),end=' | ')
print()
M['desl']=[[a,b,c] for a,b,c,_,_ in SL];M['fmt']=[[a,b] for a,b,_ in FMT];M['E0']=E0;M['ES']=ES;M['esq']={g:{'C':[ESQ[g]['C'][0],ESQ[g]['C'][1]+DY,ESQ[g]['C'][2]],'olho':ESQ[g]['olho']} for g in 'hm'};M['px']={}
PLD={}
# cabelos e cílios: presos em três pontos do corpo + deslocamento
for n,c in PX.items():
    q=poe(c,V);R=c['ref'];w=c['w'];dx=q-(V[R]*w[:,:,None]).sum(1);Lm=np.einsum('ij,ijkl->ikl',w,LH[R]);of=np.einsum('ikl,il->ik',Lm,dx);a,b,t=tri(c['f'],c['ft'])
    s=float(np.abs(of).max());grava('pr_'+n,novo[R].T.astype(np.uint16));grava('pw_'+n,np.round(np.clip(w[:,:2],-3,3).T*8192).astype(np.int16));grava('po_'+n,np.round(of.T/s*32767).astype(np.int16));grava('pv_'+n,a.astype(np.uint16));uv=np.c_[c['t'][b][:,0],c['t'][b][:,1]];grava('pu_'+n,np.round(np.clip(uv,0,1).T*65535).astype(np.uint16));grava('pi_'+n,t.astype(np.uint16));PLD[n]=(((R0:=(RH[R]*w[:,:,None]).sum(1)+of))[a],t);M['px'][n]=[s/32767,len(R),len(a),len(t)];print(n,len(a),len(t)//3,'uv',uv.min().round(2),uv.max().round(2))
json.dump({k:{'P':np.round(p,5).ravel().tolist(),'I':t.tolist()} for k,(p,t) in PLD.items() if k[0:2]=='c_'},open('/tmp/px_lod.json','w'));subprocess.run(['node','lod2.js'],check=True)
for k,(l1,l2) in json.load(open('/tmp/px_lods.json')).items(): grava('pi1_'+k,np.array(l1,np.uint16));grava('pi2_'+k,np.array(l2,np.uint16))
# sobrancelhas: desenhadas direto na pele
M['sob']=[]
for i in range(1,13):
    c=mhclo(f'full/eyebrows/eyebrow{i:03d}/eyebrow{i:03d}.mhclo')
    # ponto do corpo -> lugar no desenho novo
    if i==1:
        b2u=np.full((len(V0),2),np.nan)
        for q,ft in zip(atlas.FB,atlas.FTB):
            for a_,b_ in zip(q,ft): b2u[a_]=atlas.UV[b_]
    # direção para fora do rosto não conta; acerta pela posição mais perto na pele
    from scipy.spatial import cKDTree
    if i==1: ix=np.array(sorted({v for q in atlas.FB for v in q}));ix=ix[(W[ix,ic]>.9)];tr=cKDTree(V[ix])
    q=poe(c,V);d,j=tr.query(q,k=4);wj=1/(d+1e-4)**2;wj/=wj.sum(1,keepdims=True);uu=(b2u[ix[j]]*wj[:,:,None]).sum(1)
    a,b,t=tri(c['f'],c['ft']);grava(f'su{i}',np.round(uu[a].T*65535).astype(np.uint16));grava(f'st{i}',np.round(c['t'][b].T*65535).astype(np.uint16));grava(f'si{i}',t.astype(np.uint16));M['sob'].append([len(a),len(t)])
raw=b''.join(B);co=zlib.compressobj(9,zlib.DEFLATED,-15);z=co.compress(raw)+co.flush();print('bruto',len(raw)>>10,'KB  apertado',len(z)>>10,'KB');json.dump(M,open('/tmp/gente_meta.json','w'),ensure_ascii=False,separators=(',',':'));open('/tmp/gente.bin','wb').write(z)
