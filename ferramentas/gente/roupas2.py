# segunda leva de roupas: peças novas feitas em cima das peças do MakeHuman (CC0) e do contorno do corpo
from roupas import *
from scipy.spatial import ConvexHull
from scipy.ndimage import gaussian_filter
OS={g:{q[0]:np.array(q[2],float) for q in d.ESQ[g]['ossos']} for g in 'hm'}
def une(l):
    """junta camadas (cada uma com seu 'fl') sem misturar as emendas"""
    o=0;T=[];G={};s=0
    for i,F in enumerate(l): T.append(F['T']+o);o+=len(F['P'])
    for a in ('P','uv','ref','w','cor'): G[a]=np.concatenate([F[a] for F in l])
    G['fl']=np.concatenate([np.broadcast_to(np.asarray(F.get('fl',0),float),(len(F['P']),)) for F in l]);G['oc']=np.concatenate([np.broadcast_to(np.asarray(F.get('oc',232),float),(len(F['P']),)) for F in l])
    G['ilha']=np.concatenate([F['ilha']%1000+i*1000 for i,F in enumerate(l)]);G['comp']=np.concatenate([F['comp']%1000+i*1000 for i,F in enumerate(l)]);sk=[]
    for F in l: u,q=np.unique(F['sk'],return_inverse=True);sk.append(q.ravel()+s);s+=len(u)
    G['sk']=np.concatenate(sk);G['T']=np.vstack(T);return G
def subdiv(F):
    T=F['T'];m=len(T);n=len(F['P']);e=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,inv=np.unique(e,axis=0,return_inverse=True);inv=inv.ravel();a,b=u[:,0],u[:,1];G={}
    _,sk=np.unique(F['sk'],return_inverse=True);sk=sk.ravel().astype(np.int64);A=np.minimum(sk[a],sk[b]);B=np.maximum(sk[a],sk[b])
    for k,v in F.items():
        if k in('T','ref','w'): continue
        if k in('P','uv','cor','oc'): z=(v[a]+v[b])/2
        elif k=='sk': v=sk;z=(A+1)*(len(sk)+7)*8+B+10**9
        else: z=v[a]
        G[k]=np.concatenate([v,z])
    R=np.c_[F['ref'][a],F['ref'][b]];W=np.c_[F['w'][a],F['w'][b]]/2;R2=np.zeros((len(a),3),int);W2=np.zeros((len(a),3))
    for i in range(len(a)):
        q={}
        for r,w in zip(R[i],W[i]): q[r]=q.get(r,0)+w
        t=sorted(q.items(),key=lambda x:-abs(x[1]))[:3]
        while len(t)<3: t.append((t[0][0],0))
        s=sum(x[1] for x in t);s=s if abs(s)>.2 else 1
        for j,(r,w) in enumerate(t): R2[i,j]=r;W2[i,j]=w/s
    G['ref']=np.concatenate([F['ref'],R2]);G['w']=np.concatenate([F['w'],W2]);i0,i1,i2=inv[:m]+n,inv[m:2*m]+n,inv[2*m:]+n
    G['T']=np.vstack([np.c_[T[:,0],i0,i2],np.c_[i0,T[:,1],i1],np.c_[i2,i1,T[:,2]],np.c_[i0,i1,i2]]);return G
def naManga(g,P):
    """0 no tronco, 1 no braço; e a medida ao longo do braço"""
    s=OS[g]['braE'];e=OS[g]['antE'];u=(e-s)[:2]/np.linalg.norm((e-s)[:2]);x=np.abs(P[:,0])-s[0];y=P[:,1]-s[1];b=x*u[0]+y*u[1];per=np.abs(x*u[1]-y*u[0]);return ss(.0,.045,b)*ss(.125,.100,per),b,per
def cortaManga(F,g,q):
    """corta a manga a uma fração q do braço (1 = cotovelo)"""
    L=np.linalg.norm((OS[g]['antE']-OS[g]['braE'])[:2]);m,b,per=naManga(g,F['P']);return corta(F,np.where((np.abs(F['P'][:,0])<.13)|(per>.125),1,L*q-b))
def cava(F,g,xs,y0=None,baixa=.145):
    """tira as mangas: xs é a largura no ombro"""
    o=OS[g]['braE'];y0=o[1]-(baixa if g=='h' else baixa-.01);x=np.abs(F['P'][:,0]);y=F['P'][:,1];return corta(F,(xs-x)+ss(y0+.045,y0-.035,y)*(.235-xs if g=='h' else .205-xs))
def abre(F,g,w):
    """abre a frente: w(y) é a meia largura da abertura"""
    l=[]
    for s in(1,-1): A=corta(F,F['P'][:,0]*s+1e-7);P=A['P'];fr=P[:,2]>OS[g]['col3'][2]+.03;l.append(corta(A,np.where(fr,P[:,0]*s-w(P[:,1]),1.)))
    return cola2(l)
def cola2(l):
    """junta dois pedaços que se encostam: pontos iguais voltam a ser um só para a luz"""
    G={a:np.concatenate([F[a] for F in l]) for a in l[0] if a!='T'};o=0;T=[]
    for F in l: T.append(F['T']+o);o+=len(F['P'])
    G['T']=np.vstack(T);_,sk=np.unique(G['P'].round(5),axis=0,return_inverse=True);G['sk']=sk.ravel();return G
def pesReto(F,g,y0,ate=.26):
    """barra da calça na mesma altura em volta de cada perna"""
    P=F['P'].copy();c=OS[g]['peE'];s=np.sign(P[:,0]);an=(np.arctan2(np.abs(P[:,0])-c[0],P[:,2]-c[2])/(2*np.pi)+.5)*20
    for q in(1,-1):
        m=(s==q)&(P[:,1]<ate);h=np.array([P[m&(np.floor(an)%20==i),1].min() if (m&(np.floor(an)%20==i)).any() else np.nan for i in range(20)]);ok=~np.isnan(h);h=np.interp(np.arange(20),np.where(ok)[0],h[ok],period=20);f=an-.5;i=np.floor(f).astype(int);f=f-i;hv=h[i%20]*(1-f)+h[(i+1)%20]*f;k=np.clip((P[:,1]-hv)/(ate-hv),0,1);y=y0+(ate-y0)*k;P[m,1]=y[m]
    F=dict(F);F['P']=P;return F
def interna(g,alto=0,manga=None):
    F=tee(g);F=barra(F,g,Y[g](.965 if g=='h' else 1.0)+alto);F=limpa_axila(F,g)
    if manga is not None: F=cortaManga(F,g,manga)
    m,b,per=naManga(g,F['P']);O=F['P'];F=cola(F,g,.0065);F=lisas(F,2);F['P']=F['P']*(1-m[:,None])+O*m[:,None];F=barra(F,g,Y[g](.965 if g=='h' else 1.0)+alto);F=empurra(F,g,.0042);F=dict(F);F['fl']=np.ones(len(F['P']));return F
def porFora(F,I,folga=.006,alc=.05):
    """empurra a peça de fora para nunca entrar na de dentro"""
    N=normais(I);kd=cKDTree(I['P'])
    for _ in range(2):
        D,j=kd.query(F['P'],k=4);w=1/(D+2e-3);w/=w.sum(1,keepdims=True);b=(I['P'][j]*w[:,:,None]).sum(1);n=(N[j]*w[:,:,None]).sum(1);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);h=((F['P']-b)*n).sum(1);e=np.maximum(0,folga-h)*(D[:,0]<alc)*(h>-.04);F=dict(F);F['P']=F['P']+n*e[:,None]
    return F
def anel(F,g,n=56):
    P,inv=soldado(F);t=inv[F['T']];k=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,ct=np.unique(k,axis=0,return_counts=True);b=np.unique(u[ct==1]);q=P[b];q=q[(np.abs(q[:,0])<(.13 if g=='h' else .115))&(q[:,1]>CY[g]-.30)];c=np.array([0,0,q[:,2].mean()]);th=np.arctan2(q[:,0],q[:,2]-c[2]);o=np.argsort(th);q=q[o];th=th[o];ang=np.linspace(-np.pi,np.pi,n);L=np.stack([np.interp(ang,th,q[:,e],period=2*np.pi) for e in range(3)],1)
    for _ in range(3): L[1:-1]=(L[:-2]+L[1:-1]*2+L[2:])/4
    return ang,L,c
def voltaK(ang,corte):
    """pontos da gola começando de um lado da abertura e terminando do outro, passando por trás"""
    if corte<=0: return list(range(len(ang)))
    return [i for i in range(len(ang)) if ang[i]>=corte]+[i for i in range(1,len(ang)) if ang[i]<=-corte]
_pc={}
def pescoco(g):
    """raio do pescoço por altura e ângulo"""
    if g in _pc: return _pc[g]
    B,ix,kd,N,T=corpo(g);W=d.base[g][3];O=list(d.base[g][4]);fora=[i for i,n in enumerate(O) if n in('queixo',) or n[:3] in('bra','ant','mao','cla')];P=B[ix][W[ix][:,fora].sum(1)<.35];ys=np.linspace(CY[g]-.23,CY[g]-.09,15);cz=OS[g]['pesc'][2]+.004;nt=36;R=np.full((len(ys),nt),np.nan)
    for i,y in enumerate(ys):
        q=P[(np.abs(P[:,1]-y)<.011)&(np.abs(P[:,0])<.10)];a=np.arctan2(q[:,0],q[:,2]-cz);r=np.hypot(q[:,0],q[:,2]-cz)
        for j in range(nt):
            t=(j+.5)/nt*2*np.pi-np.pi;m=np.abs(np.arctan2(np.sin(a-t),np.cos(a-t)))<.16
            if m.any(): R[i,j]=np.percentile(r[m],60)
    for i in range(len(ys)):
        ok=~np.isnan(R[i]);R[i]=np.interp(np.arange(nt),np.where(ok)[0],R[i][ok],period=nt)
    R=gaussian_filter(R,(.8,1.2),mode=('nearest','wrap'))
    def f(y,a):
        i=np.clip((y-ys[0])/(ys[1]-ys[0]),0,len(ys)-1.001);j=((a+np.pi)/(2*np.pi)*nt-.5)%nt;i0=int(i);j0=int(j);fi=i-i0;fj=j-j0;return (R[i0,j0]*(1-fj)+R[i0,(j0+1)%nt]*fj)*(1-fi)+(R[i0+1,j0]*(1-fj)+R[i0+1,(j0+1)%nt]*fj)*fi
    _pc[g]=(f,cz);return _pc[g]
def malha(V,nu,nv,F,g,fl=0,fecha=False,vira=None,uv=None,oc=232):
    """grade nu x nv de pontos vira peça presa no corpo pelo ponto mais perto da roupa F"""
    V=np.asarray(V,float).reshape(-1,3);T=[]
    for i in range(nu-1+(1 if fecha else 0)):
        for j in range(nv-1): a=i*nv+j;b=((i+1)%nu)*nv+j;T+=[[a,b,b+1],[a,b+1,a+1]]
    T=np.array(T);kd=cKDTree(F['P']);_,q=kd.query(V);ce=np.argmin(np.linalg.norm(F['P']-np.array([0,CY[g]-.42,.12]),axis=1));u0=F['uv'][ce] if uv is None else np.array(uv);U=np.array([u0+np.array([(i/max(1,nu-1)-.5)*.10,(j/max(1,nv-1)-.5)*.05]) for i in range(nu) for j in range(nv)])
    G=dict(P=V,uv=U,T=T,ref=F['ref'][q],w=F['w'][q],ilha=np.full(len(V),99),comp=np.full(len(V),99),cor=F['cor'][q],fl=np.full(len(V),float(fl)),oc=np.full(len(V),float(oc)));_,sk=np.unique(V.round(5),axis=0,return_inverse=True);G['sk']=sk.ravel()
    if vira is not None:
        N=normais(G)
        if (N*(V-vira(V))).sum()<0: G['T']=G['T'][:,::-1]
    return G
def golaAlta(F,g,alt=.050,folga=.011,corte=0.,fl=0,esp=.0045,frente=.85):
    """gola em pé, justa no pescoço, com avesso"""
    ang,L,c=anel(F,g,72);R,cz=pescoco(g);k=voltaK(ang,corte);V=[];nv=9
    for i in k:
        a=ang[i];w=abs(a)/np.pi;b=L[i];h=alt*(frente+(1-frente)*w);yt=b[1]+h+(1-w)*.006;yt=min(yt,CY[g]-.112+.03*w);r=np.array([np.sin(a),0,np.cos(a)]);rt=R(yt,a)+folga;top=np.array([r[0]*rt,yt,cz+r[2]*rt]);
        for j,(t,o) in enumerate([(-.10,.001),(.18,.004),(.45,.005),(.75,.003),(.96,.001),(1.0,-esp*.5),(.95,-esp),(.6,-esp*1.1),(.2,-esp*1.2)]): s=t*t*(3-2*t)*.55+t*.45;p=b*(1-t)+top*t;p[0]=b[0]*(1-s)+top[0]*s;p[2]=b[2]*(1-s)+top[2]*s;V.append(p+r*o)
    fecha=corte<=0;return malha(V,len(k),nv,F,g,fl,False,lambda V:np.c_[V[:,0]*0,V[:,1],V[:,0]*0+cz])
def golaDobrada(F,g,corte,alt=.026,aba=.052,ponta=.020,fl=0):
    ang,L,c=anel(F,g,72);R,cz=pescoco(g);k=voltaK(ang,corte);V=[]
    for i in k:
        a=ang[i];w=(abs(a)-corte)/(np.pi-corte);b=L[i];r=np.array([np.sin(a),0,np.cos(a)]);yt=b[1]+alt*(.8+.4*w);rt=max(R(min(yt,CY[g]-.12),a)+.014,np.hypot(b[0],b[2]-cz)-.012);top=np.array([r[0]*rt,yt,cz+r[2]*rt]);ab=aba*(1-.12*w)+ponta*np.exp(-w*9);ds=.030+.012*w
        P=[b-r*.004,b*.4+top*.6+r*.003,top,top+r*.006+np.array([0,.002,0]),top+r*(.006+ds*.45)+np.array([0,-ab*.42,0]),top+r*(.006+ds*.8)+np.array([0,-ab*.75,0]),top+r*(.004+ds)+np.array([0,-ab,0]),top+r*(.000+ds)+np.array([0,-ab+.002,0])];V+=P
    # a aba encosta na roupa: não entra nela
    V=np.array(V);kd=cKDTree(F['P']);N=normais(F);_,q=kd.query(V);h=((V-F['P'][q])*N[q]).sum(1);j=np.arange(len(V))%8;m=(j>=4)&(h<.005);V[m]+=N[q][m]*(.005-h[m])[:,None];return malha(V,len(k),8,F,g,fl,False,None)
def acertaVira(G,F):
    """vira a malha para o lado de fora da roupa"""
    N=normais(G);kd=cKDTree(F['P']);_,q=kd.query(G['P']);NF=normais(F)[q]
    if (N*NF).sum()<0: G=dict(G);G['T']=G['T'][:,::-1]
    return G
def gomos(F,g,passo=.062,amp=.012,fundo=.02):
    P=F['P'];N=normais(F);m,b,per=naManga(g,P);y0=P[:,1].min();st=(P[:,1]-y0-fundo)/passo;sa=(b-.045)/passo;f=lambda s:np.abs(np.sin(np.pi*s))**.62
    a=f(st)*(1-m)+f(sa)*m;jun=np.exp(-((b-.030)/.020)**2)*(per<.125)*(np.abs(P[:,0])>.12);a=a*(1-.85*jun);hem=ss(fundo*1.1,fundo*.5,P[:,1]-y0)*(1-m);a=a*(1-hem);L=np.linalg.norm((OS[g]['maoE']-OS[g]['braE'])[:2]);pun=ss(L-.055,L-.035,b)*m;a=a*(1-pun)
    F=dict(F);F['P']=P+N*(amp*(a-.35))[:,None];F['oc']=np.clip(95+150*np.maximum(a,np.maximum(hem,pun)*.75),0,240);return F
def mangaL(g): return comp('male_casualsuit02',g,True)
def fecho(F): F=dict(F);F['fl']=F.get('fl',np.zeros(len(F['P'])));return F
def limpaT(F,g): return limpa_axila(F,g)
def solta2(F,g,n,hem=.0,ate=None):
    N=normais(F);y=F['P'][:,1];m,b,per=naManga(g,F['P']);k=ss(CY[g]-.16,CY[g]-.32,y);return move(F,N,n*(.30+.70*np.maximum(k,m)))
# ---------- partes de cima ----------
def puffer(g):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,.017),g,Y[g](.925));F=subdiv(F);F=empurra(F,g,.013);F=gomos(F,g);F=empurra(F,g,.007);G=golaAlta(F,g,.058,.017,0,0,.012);return une([bainha_(F),G])
def bainha_(F,l=.012):
    fl=F.get('fl');oc=F.get('oc');F=dict(F);F['fl']=np.zeros(len(F['P'])) if fl is None else np.asarray(fl,float);F['oc']=np.full(len(F['P']),232.) if oc is None else np.asarray(oc,float);return bainha(F,l)
def coletep(g):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,.019),g,Y[g](.930));F=subdiv(F);F=empurra(F,g,.015);F=gomos(F,g,.066,.013);I=interna(g);F=cava(F,g,.172 if g=='h' else .146,baixa=.165);F=porFora(empurra(F,g,.010),I,.008);G=golaAlta(F,g,.052,.019,0,0,.012);I=corta(I,CY[g]-.176-I['P'][:,1]);return une([bainha_(F),G,I])
def cortavento(g):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,.015),g,Y[g](.915));F=empurra(F,g,.0075);G=golaAlta(F,g,.060,.013,0,0,.006);return une([bainha_(F),G])
def aberta(g,folga=.010,alto=.93,w=None,gola='dobrada',manga=None):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,folga),g,Y[g](alto));F=subdiv(F);es=1 if g=='h' else .9;w=w or (lambda y:(.030+.022*ss(1.15,.95,y/es)+.012*ss(1.38,1.46,y/es))*es)
    I=interna(g,0,.42);F=porFora(empurra(F,g,.0095),I,.0075)
    if manga: F=cortaManga(F,g,manga)
    F=abre(F,g,w);l=[bainha_(F,.016)]
    if gola=='dobrada': l.append(acertaVira(golaDobrada(F,g,.62),F))
    elif gola: l.append(golaAlta(F,g,.030,.014,.60,0,.006))
    return une(l+[I])
def capuzAberto(F,g,corte=.42):
    """capuz caído nas costas que afina e fecha dos dois lados da abertura"""
    ang,L,c=anel(F,g,72);k=voltaK(ang,corte);m=12;es=1. if g=='h' else .9;V=[]
    for i in k:
        q=abs(ang[i]);w=ss(.25,.95,q/np.pi);af=.10+.90*ss(corte-.02,corte+.42,q);r=np.array([np.sin(ang[i]),0,np.cos(ang[i])]);dob=1+.10*np.sin(ang[i]*9)*w;a=(.013+.017*w)*es*dob*af;h=(.017+.040*w)*es*af;ce=L[i]+r*(a*.55-.004)+np.array([0,h*.30-.030*w,0])
        for j in range(m): f=j/(m-1)*2*np.pi;rr=np.cos(f);y=np.sin(f);V.append(ce+r*(a*rr*(1+.35*w*max(0,-y))-.010*w*y)+np.array([0,h*y-.105*es*w*w*max(0,-y)**1.5,0])-r*.010*w*max(0,-y))
    G=malha(V,len(k),m,F,g);ce=np.array(V).reshape(len(k),m,3).mean(1);a_=np.array(V)-np.repeat(ce,m,0)
    if (normais(G)*a_).sum()<0: G['T']=G['T'][:,::-1]
    return G
def moletomz(g):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,.011),g,Y[g](.925));I=interna(g,0,.42);F=porFora(empurra(F,g,.0090),I,.0075);C=capuzAberto(F,g);es=1 if g=='h' else .9;F=subdiv(F);A=abre(F,g,lambda y:(.022+.020*ss(1.15,.95,y/es)+.018*ss(1.36,1.45,y/es))*es);return une([bainha_(A,.016),C,I])
def over(g):
    F=mangaL(g);F=limpaT(F,g);F=cortaManga(F,g,1.02);F=solta2(F,g,.021);F=barra(F,g,Y[g](.862));F=lisas(F,1);return bainha_(empurra(F,g,.007))
def regatal(g):
    F=fonte_tee_h(g);F=limpaT(F,g);F=solta2(F,g,.012);F=barra(F,g,Y[g](.875));F=subdiv(F);F=cava(F,g,.158 if g=='h' else .134,baixa=.175);return bainha_(empurra(F,g,.007))
def tricot(g):
    F=limpaT(mangaL(g),g);F=barra(solta2(F,g,.013),g,Y[g](.935));F=empurra(F,g,.007);return une([bainha_(F),golaAlta(F,g,.052,.010,0,0,.007)])
def alca_(F,g,xs,larg,yf,yb,y0=None):
    P=F['P'];x=np.abs(P[:,0]);y=P[:,1];z=OS[g]['col3'][2]+.01;fr=P[:,2]>z;ye=np.where(fr,yf+.010*np.cos(np.clip(x/.09,0,1)*np.pi)*-1,yb);alc=np.where(y>ye-.01,larg-np.abs(x-xs),-1.);o=OS[g]['braE'];yc=o[1]-.135;cav=(.118-x)+ss(yc+.055,yc-.030,y)*.090;return corta(F,np.maximum(np.minimum(ye-y,cav),np.where(y>ye-.012,alc,-1.)))
def alcinha(g): F=limpaT(tee(g),g);F=barra(F,g,Y[g](.99));F=subdiv(subdiv(F));F=alca_(F,g,.072,.0085,1.274,1.222);return bainha_(empurra(F,g,.0045),.006)
def topfit(g): F=comp('female_sportsuit01',g,True);F=subdiv(subdiv(F));F=alca_(F,g,.066,.017,1.285,1.255);return bainha_(empurra(F,g,.0042),.006)
# ---------- contorno do corpo para saias e vestidos ----------
_rc={}
def contorno(g,nt=112):
    if (g,nt) in _rc: return _rc[(g,nt)]
    B,ix,kd,N,T=corpo(g);W=d.base[g][3];O=list(d.base[g][4]);br=[i for i,n in enumerate(O) if n[:3] in('bra','ant','mao','ind','med','ane','min','pol')];P=B[ix][W[ix][:,br].sum(1)<.3];ys=np.arange(.04,1.34,.01);cz=OS[g]['quadril'][2]+.004;th=np.linspace(-np.pi,np.pi,nt,endpoint=False);U=np.stack([np.sin(th),np.cos(th)],1);R=np.zeros((len(ys),nt))
    for i,y in enumerate(ys):
        q=P[np.abs(P[:,1]-y)<.013][:,[0,2]]-[0,cz];q=np.vstack([q,q*[-1,1]]);h=ConvexHull(q);n=h.equations[:,:2];o=-h.equations[:,2];a=n@U.T;R[i]=np.where(a>1e-6,o[:,None]/np.maximum(a,1e-6),9).min(0)
    R=gaussian_filter(R,(1.5,1.5),mode=('nearest','wrap'));_rc[(g,nt)]=(ys,th,cz,R);return _rc[(g,nt)]
def tubo(g,y0,y1,folga,abre_=0.,cai=.0,ny=20,nt=112,pregas=None,yq=None,fl=0,taper=.35,barraOnda=0.):
    """pano em volta do corpo de y0 (cima) até y1 (barra); folga(y) em metros; abre_ é quanto alarga por metro abaixo do quadril"""
    ys,th,cz,R=contorno(g,nt);yq=yq or Y[g](.93);yy=np.linspace(y0,y1,ny);V=[];r=None
    for i,y in enumerate(yy):
        k=np.clip((y-ys[0])/.01,0,len(ys)-1.001);k0=int(k);q=R[k0]*(1-k+k0)+R[k0+1]*(k-k0)+folga(y)
        if r is not None: q=np.maximum(q,r-(yy[i-1]-y)*taper)
        r=q.copy();w=max(0,yq-y);s=q+w*abre_*(1-.18*np.cos(2*th))
        if pregas: n,amp=pregas;s=s+amp*(.25+min(1,w/.12)*.75)*np.where(True,np.cos(n*th),0)
        yb=y+(np.sin(th*3)*barraOnda*(i/(ny-1))**2)
        V.append(np.stack([np.sin(th)*s,np.full(nt,1.)*yb,cz+np.cos(th)*s],1))
    V=np.array(V).transpose(1,0,2).reshape(-1,3);n=len(V);T=[]
    for i in range(nt):
        for j in range(ny-1): a=i*ny+j;b=((i+1)%nt)*ny+j;T+=[[a,b,b+1],[a,b+1,a+1]]
    B,ix,kd,N,_=corpo(g);W=d.base[g][3];O=list(d.base[g][4]);br=[i for i,q in enumerate(O) if q[:3] in('bra','ant','mao','ind','med','ane','min','pol','cla')];ok=ix[(W[ix][:,br].sum(1)<.02)];kt=cKDTree(B[ok]);D,q=kt.query(V,k=3);w=1/(D+1e-3);w/=w.sum(1,keepdims=True);ref=ok[q];yc=Y[g](.80);E=ok[(B[ok][:,0]>.02)&(B[ok][:,1]<yc+.06)];Di=ok[(B[ok][:,0]<-.02)&(B[ok][:,1]<yc+.06)];_,qe=cKDTree(B[E]).query(V);_,qd=cKDTree(B[Di]).query(V);sL=ss(-.085,.085,V[:,0]);b=V[:,1]<yc+.05
    ref[b]=np.c_[E[qe],Di[qd],E[qe]][b];w[b]=np.c_[sL,1-sL,sL*0][b];return dict(P=V,uv=np.c_[np.repeat(np.linspace(0,1,nt),ny),np.tile(np.linspace(1,0,ny),nt)],T=orienta(V,np.array(T),cz),ref=ref,w=w,ilha=np.full(n,98),comp=np.full(n,98),cor=np.full((n,3),120.),sk=np.arange(n),fl=np.full(n,float(fl)),oc=np.full(n,232.))
def orienta(V,T,cz):
    N=aom.normais(V,T);return T if (N*(V-np.array([0,0,cz])*[0,0,1]-V*[0,1,0])).sum()>0 else T[:,::-1]
def shortDeBaixo(g,fl=1): F=short('m') if g=='m' else short(g);F=filtra(F,F['comp']==[k for k in np.unique(F['comp']) if (F['comp']==k).sum()>300][0]);F=corta(F,1.000-F['P'][:,1]) if g=='m' else F;F=cola(F,g,.0022);F=dict(F);F['fl']=np.full(len(F['P']),float(fl));return F
def saiap(g): S=tubo(g,1.010,.655,lambda y:.0070,.30,ny=15,nt=168,pregas=(28,.0080),yq=.93);return une([bainha_(S,.008),shortDeBaixo(g)])
def saiar(g): S=tubo(g,1.010,.600,lambda y:.0070,.42,ny=16,nt=120,pregas=(9,.010),yq=.95);return une([bainha_(S,.008),shortDeBaixo(g)])
def saial(g): S=tubo(g,1.010,.150,lambda y:.0070,.17,ny=26,nt=120,pregas=(11,.0085),yq=.93);return une([bainha_(S,.008),shortDeBaixo(g)])
def vest(g,cima,y1,abre_,pregas,folga=.0060,ny=22,nt=120,cinto=1):
    yc=1.030;T=corta(cima,cima['P'][:,1]-yc);S=tubo(g,yc+.012,y1,lambda y:folga,abre_,ny=ny,nt=nt,pregas=pregas,yq=1.0 if abre_>.2 else .93);l=[bainha_(empurra(T,g,.0045),.006),bainha_(S,.008)]
    if cinto: l.append(tubo(g,yc+.020,yc-.012,lambda y:.0100,0,ny=4,nt=112,fl=1))
    return une(l+[shortDeBaixo(g,0)])
def cimaAlca(g): return alca_(subdiv(subdiv(limpaT(tee(g),g))),g,.072,.0085,1.274,1.222)
def vestido(g): return vest(g,cimaAlca(g),.660,.03,None,.0070,20,96,0)
def vestidor(g): return vest(g,cimaAlca(g),.610,.44,(9,.010))
def vestidol(g): return vest(g,cimaAlca(g),.120,.18,(11,.0085),.0065,28)
def vestidom(g): return vest(g,limpaT(tee(g),g),.640,.34,(8,.009))
def sobretudo(g):
    F=jaqueta(g);F=limpaT(F,g);k=np.abs(F['P'][:,0]);cl=np.isin(F['comp'],[c for c in np.unique(F['comp']) if np.abs(F['P'][F['comp']==c][:,0]).max()<.17]);F=dict(F);F['fl']=cl.astype(float);I=filtra(F,cl);A=filtra(F,~cl);A=solta(A,.006,g,.36 if g=='h' else .33);A=empurra(A,g,lambda P:.006+.012*ss(Y[g](.95),Y[g](.70),P[:,1]));I=barra(I,g,Y[g](.955)) if False else I;return une([bainha_(A),bainha_(empurra(I,g,.0045))])
def mola(g):
    F=fonte('shoes06',g);F=dict(F);P=F['P'].copy();y=P[:,1];P[:,1]=np.where(y<.022,np.maximum(y,0)*(.036/.022),np.where(y<.090,.036+(y-.022)*(.090-.036)/(.090-.022),y));c=OS[g]['peE'];s=np.sign(P[:,0]);w=ss(.040,.030,P[:,1])*.055;P[:,0]+=(np.abs(P[:,0])-c[0])*w*s;P[:,2]+=(P[:,2]-.05)*w*.8;F['P']=P;return F
PE2={'mola':mola}
TOP2={'puffer':puffer,'coletep':coletep,'cortavento':cortavento,'aberta':aberta,'bomber':lambda g:aberta(g,.013,.945,None,'alta'),'moletomz':moletomz,'over':over,'regatal':regatal,'tricot':tricot,'abertac':lambda g:aberta(g,.010,.925,None,'dobrada',.72),'sobretudo':sobretudo,'alcinha':alcinha,'topfit':topfit,'vestido':vestido,'vestidor':vestidor,'vestidol':vestidol,'vestidom':vestidom}
SOF={'alcinha','topfit','vestido','vestidor','vestidol','vestidom','saiap','saiar','saial','pantalona','flare'}
# ---------- partes de baixo ----------
def pernas_(F,g,n,y0,y1,dentro=.35):
    """alarga a perna em volta do eixo dela, menos por dentro da coxa"""
    P=F['P'];N=normais(F).copy();N[:,1]*=.15;s=np.sign(P[:,0]);inn=np.clip(-N[:,0]*s,0,1);return move(F,N,n*ss(y1,y0,P[:,1])*(1-(1-dentro)*inn))
def dobras(F,g,y1=.20,amp=.007,passo=.034):
    """sobra de pano em cima do pé"""
    P=F['P'];N=normais(F);w=ss(y1,.10,P[:,1]);f=np.sin(P[:,1]/passo*2*np.pi+np.sin(np.arctan2(P[:,2]+.02,np.abs(P[:,0])-.10)*1.5)*1.6);return move(F,N,amp*w*f)
def baggy(g):
    F=fonte('male_casualsuit06',g);F=comp('male_casualsuit06',g,False);F=pernas_(F,g,.030,Y[g](.72),Y[g](.96));F=lisas(F,1);F=subdiv(F);F=dobras(F,g,.24,.0065,.045);F=pesReto(F,g,.030);return bainha_(empurra(F,g,.0045))
def cargob(g): F=cargo(g);F=corta(F,F['P'][:,1]-Y[g](.500));F=pernas_(F,g,.013,Y[g](.60),Y[g](.90));return bainha_(empurra(F,g,.0045))
def jort(g): F=comp('male_casualsuit06',g,False);F=corta(F,F['P'][:,1]-Y[g](.440));F=pernas_(F,g,.030,Y[g](.62),Y[g](.94));F=lisas(F,1);return bainha_(empurra(F,g,.0045))
def abreBarra(F,g,y0,k,pot=1.4):
    P=F['P'].copy();c=OS[g]['peE'];q=OS[g]['coxaE'];kn=OS[g]['pernaE'];s=np.sign(P[:,0]);y=P[:,1];t=np.clip((y-c[1])/(kn[1]-c[1]),0,1);ax=c[0]*(1-t)+kn[0]*t;az=c[2]*(1-t)+kn[2]*t;w=np.clip((y0-y)/(y0-.06),0,1)**pot*k;P[:,0]+=(np.abs(P[:,0])-ax)*w*s;P[:,2]+=(P[:,2]-az)*w;P[:,0]=np.where(s*P[:,0]<.004,s*.004,P[:,0]);F=dict(F);F['P']=P;return F
def pantalona(g): F=lisas(pernas_(lisas(social(g),14),g,.012,Y[g](.60),Y[g](.92)),4);F=abreBarra(F,g,.80,.95,.9);F=pesReto(F,g,.022);return bainha_(empurra(F,g,.0045))
def flare(g): F=jeans(g) if g=='m' else social(g);F=abreBarra(F,g,.42,1.05,1.1);F=pesReto(F,g,.026);return bainha_(empurra(F,g,.0050))
def cola(F,g,off):
    B,ix,kd,N,T=corpo(g);D,j=kd.query(F['P'],k=3);w=1/(D+1e-4);w/=w.sum(1,keepdims=True);F=dict(F);F['P']=(B[ix[j]]*w[:,:,None]).sum(1)+(N[ix[j]]*w[:,:,None]).sum(1)*off;return F
def termica(g):
    S=short(g) if g=='h' else short('m');A=empurra(S,g,.0075);A=dict(A);A['fl']=np.zeros(len(A['P']));S2=social(g);S2=corta(S2,S2['P'][:,1]-Y[g](.505));S2=corta(S2,Y[g](.80)-S2['P'][:,1]);S2=cola(S2,g,.0030);S2['fl']=np.ones(len(S2['P']));return une([bainha_(A),bainha_(S2,.004)])
def jardineira(g):
    F=fonte('male_worksuit01',g);ks=[k for k in np.unique(F['comp']) if k!=[q for q in np.unique(F['comp']) if (F['comp']==q).sum()>700 and F['P'][F['comp']==q][:,1].min()>.9][0]];F=filtra(F,np.isin(F['comp'],ks));yb=Y[g](1.08);F=empurra(F,g,lambda P:.0045+.0135*ss(yb-.03,yb+.04,P[:,1]));return bainha_(F)
def corrida(g):
    F=lisas(social(g),2);F=pernas_(F,g,.012,Y[g](.60),Y[g](.95));P=F['P'].copy();pe=OS[g]['peE'];w=ss(.22,.09,P[:,1])*.20;s=np.sign(P[:,0]);P[:,0]+=(pe[0]*s-P[:,0])*w;P[:,2]+=(pe[2]-P[:,2])*w;F=dict(F);F['P']=P;F=corta(F,P[:,1]-.055);return bainha_(empurra(F,g,.0045))
BASE2={'baggy':baggy,'cargob':cargob,'jort':jort,'pantalona':pantalona,'flare':flare,'termica':termica,'jardineira':jardineira,'corrida':corrida,'saiap':saiap,'saiar':saiar,'saial':saial}
TX2={'puffer':'c02','coletep':'','cortavento':'c02','aberta':'','bomber':'','moletomz':'','over':'c02','regatal':'c06','tricot':'c02','abertac':'','sobretudo':'c05','alcinha':'','topfit':'','vestido':'','vestidor':'','vestidol':'','vestidom':'','baggy':'c06','cargob':'wor','jort':'c06','pantalona':'ter','termica':'','jardineira':'wor','corrida':'ter','saiap':'','saiar':'','saial':''}
