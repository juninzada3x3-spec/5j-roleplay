# Peças de moto para os modeladores (centauro.py, sertao.py...). Desenho nosso, sem marca nem cópia de peça de fábrica.
# x: lado (+ esquerda), y: altura, z: frente. q (qualidade): 2 = de perto, 1 = média distância, 0 = longe.
import numpy as np
from scipy.interpolate import PchipInterpolator
import bpy
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
from base import A, torno, tubo, suave, fita, caixa, nplano, junta, espelha, mis

def unit(v): v=A(v,float); return v/max(np.linalg.norm(v),1e-9)
def X(a,b,n): return np.linspace(a,b,n)

class Moto:
    def __init__(s,q=2,warp=None):
        s.q=q; s.pneus={}; s.partes={}; s.roda={'rodaF':[],'rodaT':[]}; s.warp=warp; s.lados=0
        # s.lados=1: tudo o que for feito agora ganha a cópia espelhada (o arquivo guarda uma vez só)
    def n(s,a,b=None,c=None):
        # quantos segmentos usar em cada nível de qualidade
        b=max(4,a//2) if b is None else b; c=max(3,a//4) if c is None else c
        return (c,b,a)[s.q]
    def poe(s,parte,mat,v,f,n=None,lados=0,ang=35):
        if not len(f): return
        if n is None: v,f,n=nplano(v,f,ang)
        lados=lados or s.lados
        if parte in('rodaF','rodaT'): s.roda[parte].append((v,f,n,mat,lados)); return
        if s.warp and parte=="corpo":
            v=s.warp(v)
        s.partes.setdefault(parte,[]).append((v,f,n,mat,lados))
    # ---------- formas ----------
    def faixa(s,parte,mat,la,lb,bojo=0.,nz=24,nv=6,lados=1,vinco=50,fora=None):
        # superfície entre duas linhas de estilo (listas de pontos 3D); bojo: barriga no meio
        nz=s.n(nz,max(6,nz//2),max(4,nz//6)); nv=s.n(nv,max(2,nv//2),1); a=curva3(la,nz+1); b=curva3(lb,nz+1)
        t=X(0,1,nv+1); P=a[:,None,:]*(1-t[None,:,None])+b[:,None,:]*t[None,:,None]
        if bojo:
            tz=np.gradient(P,axis=0); tv=np.gradient(P,axis=1); nr=np.cross(tz,tv); nr/=np.maximum(np.linalg.norm(nr,axis=2),1e-9)[...,None]
            ref=A(fora if fora is not None else (0.,.6,0.)); c=P-np.stack([P[...,0]*0+ref[0],P[...,1]*0+ref[1],P[...,2]],2)
            sg=np.sign((nr*c).sum()) or 1.; P=P+nr*sg*(bojo*np.sin(np.pi*t))[None,:,None]
        v=P.reshape(-1,3); f=[]
        for i in range(nz):
            for j in range(nv):
                k=i*(nv+1)+j; f+=[[k,k+nv+1,k+nv+2],[k,k+nv+2,k+1]]
        f=A(f); tr=v[f]; c=tr.mean(1); nf=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]); ref=A(fora if fora is not None else (0.,.6,0.))
        d=c-np.stack([c[:,0]*0+ref[0],c[:,0]*0+ref[1],c[:,2]],1)
        if (nf*d).sum()<0: f=f[:,::-1]
        s.poe(parte,mat,v,f,lados=lados,ang=vinco)
    def painel(s,parte,mat,pol,fx,furos=(),b=.004,esp=.006,passo=.052,lados=1,lado=1):
        # chapa de carenagem: contorno em (z,y), superfície x=fx(z,y), borda chanfrada e furos de verdade
        passo*=(3.2,1.8,1)[s.q]; b=b if s.q==2 else 0
        loops=[densa(pol,passo)]+[densa(h,passo*.6) for h in furos]
        if b: ins=[recua(l,b if i==0 else -b) for i,l in enumerate(loops)]
        else: ins=loops
        P2,F=triangula(ins,passo)
        V=[[float(fx(p[0],p[1])),p[1],p[0]] for p in P2]; Fs=[list(t) for t in F]
        for li,(l,q) in enumerate(zip(loops,ins)):
            m=len(l); base=len(V)
            for p in q: V.append([float(fx(p[0],p[1])),p[1],p[0]])
            for p in l: V.append([float(fx(p[0],p[1]))-lado*b*.9,p[1],p[0]])
            for p in l: V.append([float(fx(p[0],p[1]))-lado*(b+esp),p[1],p[0]])
            aneis=([0,1,2] if b else [1,2])
            for k0,k1 in zip(aneis,aneis[1:]):
                for i in range(m):
                    j=(i+1)%m; a0=base+k0*m+i; a1=base+k0*m+j; c0=base+k1*m+i; c1=base+k1*m+j
                    Fs+=[[a0,c0,c1],[a0,c1,a1]]
        s.poe(parte,mat,A(V),A(Fs),lados=lados,ang=38)
    def solido(s,parte,mat,pol,x0,x1,b=.005,lados=0,furos=(),passo=.06):
        # peça maciça vista de lado (balança, quadro, motor, pinça): contorno em (z,y), espessura em x, quinas chanfradas
        fa=x0 if callable(x0) else (lambda z,y,v=x0: v); fb=x1 if callable(x1) else (lambda z,y,v=x1: v)
        passo*=(3,1.8,1)[s.q]; b=b if s.q==2 else 0
        loops=[densa(pol,passo)]+[densa(h,passo*.5) for h in furos]
        ins=[recua(l,b if i==0 else -b) for i,l in enumerate(loops)] if b else loops
        P2,F=triangula(ins,passo); n=len(P2)
        V=[[fa(*p),p[1],p[0]] for p in P2]+[[fb(*p),p[1],p[0]] for p in P2]
        Fs=[list(t) for t in F]+[[i+n for i in t][::-1] for t in F]
        for l,q in zip(loops,ins):
            m=len(l); base=len(V)
            for p in q: V.append([fa(*p),p[1],p[0]])
            if b:
                for p in l: V.append([fa(*p)+b,p[1],p[0]])
                for p in l: V.append([fb(*p)-b,p[1],p[0]])
            else:
                for p in l: V.append([fa(*p),p[1],p[0]])
                for p in l: V.append([fb(*p),p[1],p[0]])
            for p in q: V.append([fb(*p),p[1],p[0]])
            aneis=(0,1,2,3) if b else (1,2)
            for k0,k1 in zip(aneis,aneis[1:]):
                for i in range(m):
                    j=(i+1)%m; a0=base+k0*m+i; a1=base+k0*m+j; c0=base+k1*m+i; c1=base+k1*m+j
                    Fs+=[[a0,c0,c1],[a0,c1,a1]]
        v=A(V,float); f=A(Fs); s.poe(parte,mat,v,f,lados=lados,ang=40)
    def tubo(s,parte,mat,ps,r,n=10,lados=0,k=4,tampa=True):
        k=min(k,3)
        n=min(n,{0:5,1:6,2:8,3:16}[int(np.searchsorted((.0065,.012,.022),(max(r) if hasattr(r,'__len__') else r),'right'))])
        n=s.n(n,max(5,n//2+1),3); k=(1,max(2,k//2),k)[s.q]; P=suave(ps,k) if len(ps)>2 else A(ps,float)
        if len(ps)<=2 and hasattr(r,'__len__'): P=A(ps,float)
        R=r if not hasattr(r,'__len__') else np.interp(X(0,1,len(P)),X(0,1,len(r)),r)
        v,f=tubo(P,R,n); s.poe(parte,mat,v,f,lados=lados,ang=50)
        if tampa and s.q==2:
            for i,j in((0,1),(len(P)-1,len(P)-2)):
                ring=v[i*n:(i+1)*n]; c=P[i]; V=np.vstack([ring,c]); F=A([[a,(a+1)%n,n] for a in range(n)])
                if np.dot(np.cross(V[1]-V[0],V[n]-V[0]),P[i]-P[j])<0: F=F[:,::-1]
                s.poe(parte,mat,V,F,lados=lados,ang=20)
    def torno(s,parte,mat,per,n=24,eixo='x',c=(0,0,0),lados=0,ang=35):
        n=s.n(n,max(8,n//2),max(6,n//4))
        if s.q==0 and len(per)>4: per=[per[i] for i in np.unique(np.linspace(0,len(per)-1,4).round().astype(int))]
        s.poe(parte,mat,*torno(per,n,eixo,c),lados=lados,ang=ang)
    def cil(s,parte,mat,c,r,h,eixo='x',n=24,b=.004,lados=0):
        # cilindro fechado com quina chanfrada, centrado em c
        b=min(b,r*.4,h*.4); h2=h/2; n=min(n,8 if r<.012 else 12 if r<.022 else 18 if r<.045 else n)
        s.torno(parte,mat,[(.0004,-h2),(r-b,-h2),(r,-h2+b),(r,h2-b),(r-b,h2),(.0004,h2)],n,eixo,c,lados)
    def caixa(s,parte,mat,c,t,r=.006,lados=0,rot=0.,giro=0.):
        if s.q==0: r=0
        v,f=caixa((0,0,0),t,r,1)
        if rot: co,si=np.cos(rot),np.sin(rot); v=np.stack([v[:,0],v[:,1]*co-v[:,2]*si,v[:,1]*si+v[:,2]*co],1)
        if giro: co,si=np.cos(giro),np.sin(giro); v=np.stack([v[:,0]*co+v[:,2]*si,v[:,1],-v[:,0]*si+v[:,2]*co],1)
        s.poe(parte,mat,v+A(c),f,lados=lados,ang=35)
    def fita(s,parte,mat,ps,la,al,n=8,qq=3.,cima=(0,1,0),lados=0,k=5):
        k=(1,2,k)[s.q]; P=suave(ps,k) if len(ps)>2 else A(ps,float); n=s.n(n,6,4)
        lr=lambda l: np.interp(X(0,1,len(P)),X(0,1,len(l)),l) if hasattr(l,'__len__') else l
        la,al=lr(la),lr(al)
        s.poe(parte,mat,*fita(P,la,al,n,qq,cima),lados=lados,ang=40)
    def parafuso(s,parte,p,eixo=(1,0,0),r=.007,mat='aco',lados=0):
        # 5 lados bastam nesse tamanho
        # cabeça sextavada com arruela: só de perto
        if s.q<2: return
        d=unit(eixo); a=unit(np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0))); b=np.cross(d,a); p=A(p,float)
        V=[];F=[]
        for rr,h in((r*1.30,0),(r*.92,.0055)):
            for i in range(6): an=i*np.pi/3; V.append(p+d*h+(a*np.cos(an)+b*np.sin(an))*rr)
        for i in range(6): j=(i+1)%6; F+=[[i,j,6+j],[i,6+j,6+i]]
        V.append(p+d*.0068)
        for i in range(6): F.append([6+i,6+(i+1)%6,12])
        s.poe(parte,mat,A(V),A(F),lados=lados,ang=28)

def curva3(pts,n):
    P=A(pts,float)
    if len(P)==2: return P[0]+(P[1]-P[0])*X(0,1,n)[:,None]
    d=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=1),1e-6))]
    return np.stack([PchipInterpolator(d,P[:,i])(X(0,d[-1],n)) for i in range(3)],1)
def densa(pol,passo):
    P=A(pol,float); o=[]
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)]; k=max(1,int(np.ceil(np.linalg.norm(b-a)/passo)))
        for j in range(k): o.append(a+(b-a)*j/k)
    a=A(o); x,y=a[:,0],a[:,1]
    if (x*np.roll(y,-1)-np.roll(x,-1)*y).sum()<0: a=a[::-1]
    return a
def recua(l,d):
    # encolhe (d>0) ou engorda (d<0) um contorno anti-horário
    e=np.roll(l,-1,0)-l; e/=np.maximum(np.linalg.norm(e,axis=1),1e-9)[:,None]; n=np.stack([-e[:,1],e[:,0]],1); n0=np.roll(n,1,0)
    k=np.maximum(1+(n*n0).sum(1),.6); return l+(n+n0)/k[:,None]*d
def dentro(p,l):
    x,y=p; a=l; b=np.roll(l,-1,0); m=(a[:,1]>y)!=(b[:,1]>y)
    if not m.any(): return False
    xi=a[m,0]+(y-a[m,1])*(b[m,0]-a[m,0])/(b[m,1]-a[m,1]); return (xi>x).sum()%2==1
def triangula(loops,passo):
    V=[]; E=[]
    for l in loops:
        n0=len(V); m=len(l); V+=[Vector((float(p[0]),float(p[1]))) for p in l]; E+=[(n0+i,n0+(i+1)%m) for i in range(m)]
    tudo=np.vstack(loops); lo=loops[0].min(0); hi=loops[0].max(0); linha=0
    y=lo[1]+passo*.5
    while y<hi[1]:
        x=lo[0]+passo*(.5 if linha%2 else 1)
        while x<hi[0]:
            p=A((x,y))
            if dentro(p,loops[0]) and not any(dentro(p,h) for h in loops[1:]) and np.linalg.norm(tudo-p,axis=1).min()>passo*.45: V.append(Vector((float(x),float(y))))
            x+=passo
        y+=passo*.87; linha+=1
    r=delaunay_2d_cdt(V,E,[],0,1e-7)
    P=A([[v.x,v.y] for v in r[0]]); F=[]
    for t in r[2]:
        c=P[list(t)].mean(0)
        if dentro(c,loops[0]) and not any(dentro(c,h) for h in loops[1:]): F.append(list(t))
    # orienta para a normal apontar a +x (z,y formam a vista do lado esquerdo)
    for t in F:
        a,b,c=P[t]
        if (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0: t.reverse()
    return P,F
def tabela(est):
    # superfície x(z,y) a partir de estações: {z: [(y,x),...]}
    zs=sorted(est); ys=X(min(p[0] for l in est.values() for p in l),max(p[0] for l in est.values() for p in l),90)
    cols=[]
    for z in zs:
        l=sorted(est[z]); Y=A([p[0] for p in l]); V=A([p[1] for p in l]); cols.append(PchipInterpolator(Y,V)(np.clip(ys,Y[0],Y[-1])))
    M=A(cols); zf=X(zs[0],zs[-1],160); G=A([PchipInterpolator(zs,M[:,j])(zf) for j in range(len(ys))]).T
    def f(z,y):
        i=np.clip((z-zf[0])/(zf[-1]-zf[0])*(len(zf)-1),0,len(zf)-1.001); j=np.clip((y-ys[0])/(ys[-1]-ys[0])*(len(ys)-1),0,len(ys)-1.001)
        i0=int(i); j0=int(j); u=i-i0; v=j-j0
        return float((G[i0,j0]*(1-v)+G[i0,j0+1]*v)*(1-u)+(G[i0+1,j0]*(1-v)+G[i0+1,j0+1]*v)*u)
    return f

# ---------- rodas ----------
def pneu(m,nm,R,L,r0,perfil=1.):
    # r0: raio do aro. perfil redondo de moto: o meio da banda é o ponto mais alto. perfil: quanto o ombro cai (1 = rua)
    y=L/2; alt=R-r0; queda=min(alt*.92,y*.62*perfil); m.pneus[nm]=(R,y,r0,alt,queda)
    # só o lado de fora (x>0); o outro é o espelho
    per=[]
    for a in X(0.,1.,(2,4,8)[m.q]): per.append((R-queda*(1-np.cos(a*np.pi/2)**.75 if a<.999 else 1.),a*y*.975))
    per+=[(R-queda,y*.985),(r0+(alt-queda)*.55,y*1.0),(r0+.010,y*.90),(r0*1.015,y*.86),(r0*.985,y*.70)]
    m.torno(nm,'pneu',per,40,ang=50,lados=1)
    if m.q==2: m.torno(nm,'preto',[(r0+.022,y*.985),(r0+.027,y*1.004),(r0+.032,y*.99)],40,ang=60,lados=1)
def aro(m,nm,R,L,r0,faixa='seg'):
    y=L/2; w=y*.74
    per=[(r0*.872,0),(r0*.875,w*.5),(r0*.90,w-.006),(r0*.955,w+.004),(r0*1.035,w),(r0*1.035,w-.007),(r0*.995,w-.010),(r0*.975,w-.018),(r0*.93,w*.55),(r0*.915,0)]
    m.torno(nm,'liga',per,40,ang=40,lados=1)
    if m.q: m.torno(nm,faixa,[(r0*.975,w+.0052),(r0*.935,w+.0062)],40,ang=50,lados=1)
def cubo(m,nm,L,r=.048):
    y=L/2
    m.torno(nm,'liga',[(r*.64,0),(r*.70,y*.20),(r,y*.34),(r*.80,y*.42),(r*.75,y*.60),(.0004,y*.60)],24,lados=1)
def roda_palitos(m,nm,R,L,r0,n=7,giro=0.):
    pneu(m,nm,R,L,r0); aro(m,nm,R,L,r0); cubo(m,nm,L,.056); y=L/2
    for i in range(n):
        a=2*np.pi*i/n+giro
        def p(r,da,x): return (x,np.cos(a+da)*r,np.sin(a+da)*r)
        if m.q==0: m.fita(nm,'liga',[p(.03,0,0),p(r0*.9,0,0)],.034,.02,cima=(0,-np.sin(a),np.cos(a))); continue
        # palito: base larga, afina no meio e abre de novo no aro, com uma nervura
        ps=[p(.040,0,0),p(r0*.40,.03,0),p(r0*.66,.05,0),p(r0*.89,.055,0)]
        m.fita(nm,'liga',ps,[.052,.030,.024,.040]*1 if False else list(np.interp(X(0,1,len(suave(ps,(1,2,5)[m.q]))),[0,.35,.75,1],[.050,.027,.023,.044])),list(np.interp(X(0,1,len(suave(ps,(1,2,5)[m.q]))),[0,1],[.034,.022])),8,3.2,cima=(0,-np.sin(a+.04),np.cos(a+.04)))
        m.fita(nm,'preto',[p(r0*.25,.018,.0165),p(r0*.70,.052,.0125)],.006,.004,6,cima=(0,-np.sin(a),np.cos(a)),lados=1)
    # porca do eixo e bico de encher
    m.torno(nm,'aco',[(.030,y*.60),(.028,y*.60+.010),(.016,y*.60+.012),(.015,y*.60+.022),(.0004,y*.60+.024)],10,ang=25,lados=1)
    m.cil(nm,'aco',(.012,-np.cos(.4)*r0*.85,-np.sin(.4)*r0*.85),.0045,.022,'x',8)
def roda_raiada(m,nm,R,L,r0,n=36,perfil=.8,cravo=False):
    pneu(m,nm,R,L,r0,perfil); aro(m,nm,R,L,r0,'preto'); cubo(m,nm,L,.062); y=L/2
    n=n if m.q==2 else (12 if m.q==1 else 7)
    for i in range(n):
        s=1 if i%2 else -1; d=1 if (i//2)%2 else -1; a=2*np.pi*i/n; b=a+d*.62
        m.tubo(nm,'aco' if m.q==2 else 'cromo',[(s*y*.34,np.cos(b)*.060,np.sin(b)*.060),(s*y*.12,np.cos(a)*r0*.90,np.sin(a)*r0*.90)],.0028 if m.q==2 else .005,6,tampa=False)
        if m.q==2: m.cil(nm,'cromo',(s*y*.13,np.cos(a)*r0*.875,np.sin(a)*r0*.875),.0048,.012,'x',6,.001)
    if cravo and m.q==2:
        # gomos do pneu de uso misto
        for i in range(36):
            a=2*np.pi*i/36; m.caixa(nm,'pneu',(0,np.cos(a)*(R-.001),np.sin(a)*(R-.001)),(.032,.012,.028),0,rot=a)
            aa=a+np.pi/36; m.caixa(nm,'pneu',(y*.52,np.cos(aa)*(R-.010),np.sin(aa)*(R-.010)),(.028,.012,.028),0,lados=1,rot=aa)
    m.torno(nm,'aco',[(.028,y*.60),(.026,y*.6+.012),(.0004,y*.6+.016)],10,ang=25,lados=1)
def disco(m,nm,x,r,ri,s=1):
    # disco de freio flutuante: pista furada + centro em estrela + botões
    nseg=(12,20,28)[m.q]; cir=lambda rr,k,a0=0: [(np.cos(2*np.pi*i/k+a0)*rr,np.sin(2*np.pi*i/k+a0)*rr) for i in range(k)]
    furos=[cir(ri,nseg)]
    if m.q==2:
        rm=(r+ri)/2
        for i in range(14):
            a=2*np.pi*i/14; rr=rm+(.009 if i%2 else -.007)*(r-ri)/.035; furos.append([(np.cos(a)*rr+np.cos(t)*.0048,np.sin(a)*rr+np.sin(t)*.0048) for t in X(0,2*np.pi,5)[:-1]])
    m.solido(nm,'aco',cir(r,nseg),x-.0025,x+.0025,.0008,furos=furos,passo=.05)
    if m.q:
        k=6; pol=[]
        for i in range(k):
            a=2*np.pi*i/k
            for da,rr in((-.16,ri+.006),(.16,ri+.006),(.36,ri*.60),(.69,ri*.60)): pol.append((np.cos(a+da)*rr,np.sin(a+da)*rr))
        m.solido(nm,'preto',pol,x-s*.007,x-s*.002,.0012,furos=[cir(ri*.40,18)] if m.q==2 else [])
        for i in range(k):
            a=2*np.pi*i/k; m.cil(nm,'cromo',(x,np.cos(a)*(ri+.003),np.sin(a)*(ri+.003)),.0085,.010,'x',8,0); m.parafuso(nm,(x+s*.004,np.cos(a+.5)*ri*.50,np.sin(a+.5)*ri*.50),(s,0,0),.005)
def coroa(m,nm,x,r,dentes=30,mat='alum'):
    if m.q==2:
        pol=[]
        for i in range(dentes):
            a=2*np.pi*i/dentes; d=2*np.pi/dentes
            for da,rr in((0,r-.006),(.34,r+.005),(.70,r-.006)): pol.append((np.cos(a+da*d)*rr,np.sin(a+da*d)*rr))
        furos=[]
        for i in range(6):
            a=2*np.pi*i/6; furos.append([(np.cos(a+t)*rr,np.sin(a+t)*rr) for t,rr in((.08,r*.50),(.20,r*.78),(.55,r*.80),(.80,r*.74),(.66,r*.50))])
        furos.append([(np.cos(t)*r*.28,np.sin(t)*r*.28) for t in X(0,2*np.pi,15)[:-1]])
    else: pol=[(np.cos(t)*r,np.sin(t)*r) for t in X(0,2*np.pi,(9,21)[m.q])[:-1]]; furos=[]
    m.solido(nm,mat,pol,x-.0035,x+.0035,.0012,furos=furos,passo=.06)
    if m.q==2:
        for i in range(6): a=2*np.pi*(i+.9)/6; m.parafuso(nm,(x+.004,np.cos(a)*r*.39,np.sin(a)*r*.39),(1,0,0),.006)
def corrente(m,parte,x,c0,r0,c1,r1):
    # corrente em volta do pinhão (c0, r0) e da coroa (c1, r1), c=(z,y)
    c0=A(c0,float); c1=A(c1,float); d=c1-c0; L=np.linalg.norm(d); base=np.arctan2(d[1],d[0]); al=np.arccos(np.clip((r0-r1)/L,-1,1))
    pts=[]
    for a in X(base+al,base+2*np.pi-al,16): pts.append(c0+A((np.cos(a),np.sin(a)))*r0)
    for a in X(base-al,base+al,28): pts.append(c1+A((np.cos(a),np.sin(a)))*r1)
    pts.append(pts[0]); P=A(pts); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    at=lambda q: A((np.interp(q%s[-1],s,P[:,0]),np.interp(q%s[-1],s,P[:,1])))
    if m.q<2:
        m.fita(parte,'preto',[(x,p[1],p[0]) for p in (at(q) for q in X(0,s[-1],(20,44)[m.q]))],.016,.012,4,8.,cima=(0,0,1) if False else (1,0,0),k=1); return
    N=int(round(s[-1]/.0195)); passo=s[-1]/N
    for i in range(N):
        a=at(i*passo); b=at((i+1)*passo); c=(a+b)/2; ang=np.arctan2(b[1]-a[1],b[0]-a[0])
        m.caixa(parte,'aco' if i%2 else 'preto',(x,c[1],c[0]),(.019 if i%2 else .013,.0125,passo*1.22),0,rot=-ang)

# ---------- freio ----------
def pinca(m,parte,x,ce,eixo,mat='freio',L=.125,H=.056,lados=1):
    # pinça radial: ce=(z,y) do centro, eixo=(z,y) do centro da roda (a pinça acompanha o disco)
    ce=A(ce,float); u=unit(ce-A(eixo,float)); t=A((-u[1],u[0]))
    P=lambda a,b: tuple(ce+t*a*L/2+u*b*H/2)
    pol=[P(-1,-.55),P(-.62,-1),P(.62,-1),P(1,-.55),P(.96,.55),P(.55,1),P(-.55,1),P(-.96,.55)]
    m.solido(parte,mat,pol,x-.019,x+.019,.007,lados=lados)
    if m.q==2:
        m.solido(parte,'preto',[P(-.55,-.35),P(.55,-.35),P(.55,.42),P(-.55,.42)],x+.019,x+.0225,.0015,lados=lados)
        for a in(-.74,.74): p=P(a,.05); m.parafuso(parte,(x+.019,p[1],p[0]),(1,0,0),.0075,lados=lados)
        p=P(.2,1.0); m.cil(parte,'ouro',(x,p[1]+.004,p[0]),.006,.016,'y',10,.001,lados=lados)
