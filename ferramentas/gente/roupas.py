# roupas: peças do MakeHuman (CC0) separadas, cortadas e ajustadas nos dois corpos; desenho do tecido em relevo + brilho, cor escolhida no jogo
import numpy as np, cv2, os, json, sys
import dados as d
from proxy import *; from mh import *
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
import ao as aom
CY={'h':1.65,'m':1.548-.022}; Y={'h':lambda y:y,'m':lambda y:y*(1.548/1.672)}
_f={}
def fonte(c,g):
    k=(c,g)
    if k in _f: return _f[k]
    q=mhclo(f'full/clothes/{c}/{c}.mhclo');V,R,L,W,o=d.base[g];x=poe(q,V);dx=x-(V[q['ref']]*q['w'][:,:,None]).sum(1);Lm=np.einsum('ij,ijkl->ikl',q['w'],L[q['ref']]);x=(R[q['ref']]*q['w'][:,:,None]).sum(1)+np.einsum('ikl,il->ik',Lm,dx)
    p,u,t=tri(q['f'],q['ft']);t=t.reshape(-1,3)
    # ilhas do desenho
    n=len(p);e=np.vstack([t[:,[0,1]],t[:,[1,2]]]);ui=np.unique(q['t'].round(5),axis=0,return_inverse=True)[1]
    uu=ui[u];_,il=connected_components(coo_matrix((np.ones(len(e)),(uu[e[:,0]],uu[e[:,1]])),(uu.max()+1,)*2),False)
    _,co=connected_components(coo_matrix((np.ones(len(e)),(p[e[:,0]],p[e[:,1]])),(len(x),)*2),False)
    img=cv2.imread(f'full/clothes/{c}/{c}_diffuse.png');uv=q['t'][u];H,Wd=img.shape[:2];sm=cv2.GaussianBlur(img,(0,0),6);cor=sm[np.clip(((1-uv[:,1])*H).astype(int),0,H-1),np.clip((uv[:,0]*Wd).astype(int),0,Wd-1)].astype(float)
    _f[k]=dict(P=x[p],uv=uv,T=t,ref=q['ref'][p],w=q['w'][p],ilha=il[uu],comp=co[p],cor=cor,sk=p);return _f[k]
def filtra(F,m):
    """fica só com os triângulos em que os três pontos passam"""
    t=F['T'];k=m[t].all(1);t=t[k];us,inv=np.unique(t,return_inverse=True);G={a:b[us] for a,b in F.items() if a!='T'};G['T']=inv.reshape(-1,3);return G
def corta(F,f):
    """corta a malha onde f=0 e fica com f>0"""
    P=[];n=len(F['P']);dic={};ex=[];T=[]
    def meio(a,b):
        k=(min(a,b),max(a,b))
        if k not in dic: a_,b_=k;t=f[a_]/(f[a_]-f[b_]);dic[k]=n+len(ex);ex.append((a_,b_,t))
        return dic[k]
    for q in F['T']:
        s=f[q]>0
        if s.all(): T.append(q);continue
        if not s.any(): continue
        pol=[]
        for i in range(3):
            a,b=q[i],q[(i+1)%3]
            if f[a]>0: pol.append(a)
            if (f[a]>0)!=(f[b]>0): pol.append(meio(a,b))
        for i in range(1,len(pol)-1): T.append([pol[0],pol[i],pol[i+1]])
    G={}
    for a,b in F.items():
        if a=='T': continue
        if not ex: G[a]=b;continue
        A=np.array([e[0] for e in ex]);B=np.array([e[1] for e in ex]);t=np.array([e[2] for e in ex])
        if a in('P','uv','cor'): z=b[A]*(1-t[:,None])+b[B]*t[:,None]
        elif a=='sk': z=np.array([len(b)*9+i for i in range(len(ex))]) if False else np.array([-1-hash((min(F['sk'][i],F['sk'][j]),max(F['sk'][i],F['sk'][j])))%(1<<40) for i,j in zip(A,B)])
        else: z=np.where((t<.5)[:,None] if b.ndim>1 else t<.5,b[A],b[B])
        G[a]=np.concatenate([b,z])
    G['T']=np.array(T);return filtra(G,np.ones(len(G['P']),bool))
def junta_(l):
    o=0;T=[];G={}
    for i,F in enumerate(l): T.append(F['T']+o);o+=len(F['P'])
    for a in l[0]:
        if a!='T': G[a]=np.concatenate([F[a] if a not in('ilha','comp','sk') else np.where(F[a]<0,F[a]-i*7,F[a]+i*100000) for i,F in enumerate(l)])
    G['T']=np.vstack(T);return G
def soldado(F):
    """malha sem emendas de desenho, para normais e bordas"""
    _,inv=np.unique(F['sk'],return_inverse=True);n=inv.max()+1;P=np.zeros((n,3));P[inv]=F['P'];return P,inv
def normais(F):
    P,inv=soldado(F);return aom.normais(P,inv[F['T']])[inv]
def move(F,N,q): F=dict(F);F['P']=F['P']+N*np.asarray(q).reshape(-1,1);return F
_kd={}
def corpo(g):
    if g not in _kd: B=d.base[g][1];ix=np.unique(np.array(d.atlas.FB));T=np.array([t for q in d.atlas.FB for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))]);N=aom.normais(B,T);_kd[g]=(B,ix,cKDTree(B[ix]),N,T)
    return _kd[g]
def empurra(F,g,folga):
    B,ix,kd,N,T=corpo(g);D,j=kd.query(F['P'],k=3);w=1/(D+1e-4);w/=w.sum(1,keepdims=True);b=(B[ix[j]]*w[:,:,None]).sum(1);n=(N[ix[j]]*w[:,:,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);h=((F['P']-b)*n).sum(1);fo=folga(F['P']) if callable(folga) else folga;e=np.maximum(0,fo-h)*(h>-.04);F=dict(F);F['P']=F['P']+n*e[:,None];return F
def bainha(F,larg=.012):
    """dobra para dentro nas bordas abertas, para o pano ter espessura"""
    P,inv=soldado(F);t=inv[F['T']];e=np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);o=np.vstack([F['T'][:,[0,1]],F['T'][:,[1,2]],F['T'][:,[2,0]]]);k=np.sort(e,1);_,ii,ct=np.unique(k,axis=0,return_inverse=True,return_counts=True);b=ct[ii.ravel()]==1
    N=normais(F);G={a:v.copy() for a,v in F.items()};bo=o[b];us,iv=np.unique(bo,return_inverse=True);n=len(F['P']);iv=iv.reshape(-1,2)
    # direção para dentro da peça: média dos vizinhos
    viz=np.zeros((len(P),3));c=np.zeros(len(P));np.add.at(viz,e[:,0],P[e[:,1]]);np.add.at(c,e[:,0],1);np.add.at(viz,e[:,1],P[e[:,0]]);np.add.at(c,e[:,1],1);dr=viz/c[:,None]-P;dr=dr[inv[us]];dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9)
    for a in F:
        if a!='T': G[a]=np.concatenate([F[a],F[a][us]])
    G['P'][n:]=F['P'][us]+dr*larg-N[us]*.0035;G['sk'][n:]=-(5<<41)-F['sk'][us];q=np.array([[x[0],n+y[1],x[1]] for x,y in zip(bo,iv)]+[[x[0],n+y[0],n+y[1]] for x,y in zip(bo,iv)]);G['T']=np.vstack([F['T'],q]);return G
def lisas(F,it): # alisa a malha (deixa a peça mais solta)
    P,inv=soldado(F);t=inv[F['T']];n=len(P);e=np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);k=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,ct=np.unique(k,axis=0,return_counts=True);fixo=np.zeros(n,bool);fixo[u[ct==1].ravel()]=1
    for _ in range(it): s=np.zeros((n,3));c=np.zeros(n);np.add.at(s,e[:,0],P[e[:,1]]);np.add.at(s,e[:,1],P[e[:,0]]);np.add.at(c,e[:,0],1);np.add.at(c,e[:,1],1);P=np.where(fixo[:,None],P,P*.5+s/c[:,None]*.5)
    F=dict(F);F['P']=P[inv];return F
def relaxa(F,w,it,borda=True):
    """alisa só onde w>0 (um valor por ponto); a borda aberta alisa ao longo dela mesma"""
    P,inv=soldado(F);t=inv[F['T']];n=len(P);W=np.zeros(n);W[inv]=w;k=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,ct=np.unique(k,axis=0,return_counts=True);u=u[u[:,0]!=u[:,1]] if False else u;b=np.zeros(n,bool);be=u[ct==1];b[be.ravel()]=1
    ei=u[~(b[u[:,0]]|b[u[:,1]])|~(b[u[:,0]]&b[u[:,1]])];
    for _ in range(it):
        s_=np.zeros((n,3));c=np.zeros(n)
        for A,B in((u[:,0],u[:,1]),(u[:,1],u[:,0])): m=~b[A];np.add.at(s_,A[m],P[B[m]]);np.add.at(c,A[m],1)
        for A,B in((be[:,0],be[:,1]),(be[:,1],be[:,0])): np.add.at(s_,A,P[B]);np.add.at(c,A,1)
        q=np.maximum(c,1);P=np.where((c>0)[:,None],P+(s_/q[:,None]-P)*(W*.6)[:,None],P)
    F=dict(F);F['P']=P[inv];return F
def axila(g): o=d.ESQ[g]['ossos'];b=np.array([q[2] for q in o if q[0]=='braE'][0]);return np.array([b[0]-.005,b[1]-.115,b[2]])
def limpa_axila(F,g,it=14):
    a=axila(g);P=F['P'];dd=np.sqrt((np.abs(P[:,0])-a[0])**2+((P[:,1]-a[1])*.9)**2+((P[:,2]-a[2])*.55)**2);return relaxa(F,ss(.11,.045,dd),it)
def barra(F,g,alvo,ate=None,frente=0.):
    """barra da blusa na mesma altura em toda a volta"""
    P=F['P'].copy();cz=d.ESQ[g]['ossos'][0][2][2];tr=(np.abs(P[:,0])<.30)&(P[:,1]<Y[g](1.22));b,L=braco(g,P);tr&=~((np.abs(P[:,0])>.20)&(P[:,1]>Y[g](1.12)));an=(np.arctan2(P[:,0],P[:,2]-cz)/(2*np.pi)+.5)*36;h=np.full(36,np.nan)
    for i in range(36):
        m=tr&(np.floor(an)%36==i)
        if m.any(): h[i]=P[m,1].min()
    ok=~np.isnan(h);h=np.interp(np.arange(36),np.where(ok)[0],h[ok],period=36);h=(np.roll(h,1)+np.roll(h,-1)+h*2)/4
    f=an-.5;i=np.floor(f).astype(int);f=f-i;hv=h[i%36]*(1-f)+h[(i+1)%36]*f;top=ate or Y[g](1.20);al=alvo-frente*np.cos((an/36-.5)*2*np.pi)*.5;k=np.clip((P[:,1]-hv)/(top-hv),0,1);y=al+(top-al)*k;m=tr&(P[:,1]<top);P[m,1]=y[m];F=dict(F);F['P']=P
    w=np.where(tr,ss(al+.05,al+.01,P[:,1]),0);return relaxa(F,w,6)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def braco(g,P):
    o=d.ESQ[g]['ossos'];s=np.array([q[2] for q in o if q[0]=='braE'][0]);e=np.array([q[2] for q in o if q[0]=='antE'][0]);m=np.array([q[2] for q in o if q[0]=='maoE'][0]);u=(e-s)[:2];L=np.linalg.norm(u);u/=L;return (np.abs(P[:,0])-s[0])*u[0]+(P[:,1]-s[1])*u[1],L
def perna(P): return P[:,1]
# --------- peças ---------
def cor_azul(F): c=F['cor'];return c[:,0]>c[:,2]*1.12
def ilhas(F,f): # decide por ilha
    m=np.zeros(len(F['P']),bool)
    for k in np.unique(F['ilha']): s=F['ilha']==k;m[s]=f(F,s)
    return m
TOP={};BASE={};PE={}
def tee(g): F=fonte('male_casualsuit06',g) if g=='h' else fonte('female_casualsuit02',g);k=F['comp'][np.argmax(F['P'][:,1])];return barra(filtra(F,F['comp']==k),g,Y[g](.925 if g=='h' else .985))
def camisa(g): F=fonte('male_casualsuit01',g);m=ilhas(F,lambda F,s:F['cor'][s,0].mean()>F['cor'][s,2].mean()*1.15 and F['P'][s,1].mean()>1.0);return filtra(F,m)
def calcaR(g): F=fonte('male_casualsuit01',g);m=ilhas(F,lambda F,s:not(F['cor'][s,0].mean()>F['cor'][s,2].mean()*1.15 and F['P'][s,1].mean()>1.0));return filtra(F,m)
def comp(c,g,alto): F=fonte(c,g);ks=np.unique(F['comp']);k=max(ks,key=lambda k:(F['comp']==k).sum()*(1 if (F['P'][F['comp']==k][:,1].mean()>.95)==alto else 0));return filtra(F,F['comp']==k)
def regata(g):
    F=tee(g);o=[q[2] for q in d.ESQ[g]['ossos'] if q[0]=='braE'][0];x=np.abs(F['P'][:,0]);y=F['P'][:,1];xs=.150 if g=='h' else .122;y0=o[1]-(.150 if g=='h' else .140);F=corta(F,(xs-x)+ss(y0+.045,y0-.035,y)*(.075 if g=='h' else .070));F=corta(F,np.where(y_(F)>y0-.05,1.,1.));return F
def y_(F): return F['P'][:,1]
def curta(F,g,q=.60):
    b,L=braco(g,F['P']);o=d.ESQ[g]['ossos'];s=np.array([q_[2] for q_ in o if q_[0]=='braE'][0]);e=np.array([q_[2] for q_ in o if q_[0]=='antE'][0]);u=(e-s)[:2]/np.linalg.norm((e-s)[:2]);x=np.abs(F['P'][:,0])-s[0];y=F['P'][:,1]-s[1];per=np.abs(x*u[1]-y*u[0]);return corta(F,L*q-b+np.where((np.abs(F['P'][:,0])<.12)|(per>.115),1,0))
def solta(F,n,g,hem=0,al=0):
    N=normais(F);y=F['P'][:,1];b,L=braco(g,F['P']);k=ss(CY[g]-.17,CY[g]-.34,y);F=move(F,N,n*(.35+.65*k));P=F['P'].copy();ym=P[:,1].min();tr=np.abs(P[:,0])<.24;w=np.where(tr,ss(ym+.34,ym,P[:,1]),0);P[:,1]-=w*hem;F['P']=P;return F
def capuz(F,g):
    """capuz caído nas costas e os dois cordões, presos nos pontos da gola"""
    P,inv=soldado(F);t=inv[F['T']];k=np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,ct=np.unique(k,axis=0,return_counts=True);b=np.unique(u[ct==1]);q=P[b];q=q[(np.abs(q[:,0])<.13)&(q[:,1]>CY[g]-.30)];c=np.array([0,0,q[:,2].mean()]);th=np.arctan2(q[:,0],q[:,2]-c[2]);o=np.argsort(th);q=q[o];th=th[o]
    n=56;m=12;ang=np.linspace(-np.pi,np.pi,n);L=np.stack([np.interp(ang,th,q[:,e],period=2*np.pi) for e in range(3)],1)
    for _ in range(3): L[1:-1]=(L[:-2]+L[1:-1]*2+L[2:])/4
    V=[];U=[];i0=F['P'][:,2]*0+1;ce=np.argmin(np.linalg.norm(F['P']-np.array([0,CY[g]-.42,.12]),axis=1));u0=F['uv'][ce]
    es=1. if g=='h' else .9
    for i in range(n):
        w=ss(.25,.95,abs(ang[i])/np.pi);r=np.array([np.sin(ang[i]),0,np.cos(ang[i])]);dob=1+.10*np.sin(ang[i]*9)*w;a=(.013+.017*w)*es*dob;h=(.017+.040*w)*es
        ce_=L[i]+r*(a*.55-.004)+np.array([0,h*.30-.030*w,0])
        for j in range(m):
            f=j/(m-1)*2*np.pi;rr=np.cos(f);y=np.sin(f);p=ce_+r*(a*rr*(1+.35*w*max(0,-y))-.010*w*y)+np.array([0,h*y-.105*es*w*w*max(0,-y)**1.5,0])-r*.010*w*max(0,-y);V.append(p);U.append(u0+np.array([(i/n-.5)*.16,(j/m-.5)*.10]))
    T=[]
    for i in range(n-1):
        for j in range(m-1): a_=i*m+j;T+= [[a_,a_+m,a_+m+1],[a_,a_+m+1,a_+1]]
    fl=[0]*len(V);k0=len(V)
    # cordões
    for sx in(-1,1):
        x0=.032*es*sx;fr=q[np.argmin(np.abs(q[:,0]-x0)-q[:,2]*.5)];yt=fr[1]-.006;mm=F['P'];
        for i in range(9):
            y=yt-i*.0165*es;x=x0*(1+.05*i*.3);near=mm[(np.abs(mm[:,0]-x)<.035)&(np.abs(mm[:,1]-y)<.03)&(mm[:,2]>0)];z=(near[:,2].max() if len(near) else fr[2])+(.0035 if i else .010);r=.0026 if i<8 else .0034
            for j in range(6): f=j/5*2*np.pi;V.append(np.array([x+np.cos(f)*r,y,z+np.sin(f)*r]));U.append(u0);fl.append(1)
        for i in range(8):
            for j in range(5): a_=k0+i*6+j;T+=[[a_,a_+6,a_+7],[a_,a_+7,a_+1]]
        k0=len(V)
    V=np.array(V);T=np.array(T);kd=cKDTree(F['P']);_,j=kd.query(V);G={'P':V,'uv':np.array(U),'T':T,'ref':F['ref'][j],'w':F['w'][j],'ilha':np.full(len(V),99),'comp':np.where(np.array(fl)>0,98,99),'cor':F['cor'][j]}
    _,G['sk']=np.unique(V.round(5),axis=0,return_inverse=True);G['sk']=G['sk'].ravel()
    # vira para fora
    N=normais(G);c2=np.array([0,V[:n*m,1].mean(),c[2]]);a_=V[:n*m]-np.repeat(V[:n*m].reshape(n,m,3).mean(1),m,0)
    if (N[:n*m]*a_).sum()<0: G['T'][:(n-1)*(m-1)*2]=G['T'][:(n-1)*(m-1)*2][:,::-1]
    N=normais(G);a_=V[n*m:]-np.repeat(V[n*m:].reshape(-1,6,3).mean(1),6,0)
    if (N[n*m:]*a_).sum()<0: G['T'][(n-1)*(m-1)*2:]=G['T'][(n-1)*(m-1)*2:][:,::-1]
    return G
def moletom(g):
    F=solta(comp('male_casualsuit02',g,True),.012,g,0);F=barra(F,g,Y[g](.925));return junta_([F,capuz(F,g)])
def jaqueta(g): F=fonte('male_casualsuit05',g);return filtra(F,F['comp']!=[k for k in np.unique(F['comp']) if F['P'][F['comp']==k][:,1].min()<.3][0])
def jaleco(g): F=solta(jaqueta(g),.004,g,.24 if g=='h' else .22);return F
def terno(g): return comp('male_elegantsuit01',g,True)
TOP={'camiseta':tee,'regata':regata,'polo':lambda g:curta(comp('male_casualsuit03' if g=='h' else 'female_elegantsuit01',g,True),g),'camisa':camisa if 1 else None,'botao':lambda g:comp('male_casualsuit03' if g=='h' else 'female_elegantsuit01',g,True),'moletom':moletom,'jaleco':jaleco,'time':tee,'larga':lambda g:barra(solta(fonte_tee_h(g),.014,g),g,Y[g](.865)),'jaqueta':jaqueta,'manga':lambda g:barra(comp('male_casualsuit02',g,True),g,Y[g](.935)),'terno':terno,'cropped':lambda g:comp('female_sportsuit01',g,True)}
def fonte_tee_h(g): F=fonte('male_casualsuit06',g);k=F['comp'][np.argmax(F['P'][:,1])];return filtra(F,F['comp']==k)
def jeans(g): return comp('male_casualsuit06',g,False) if g=='h' else comp('female_casualsuit01',g,False)
def social(g): return comp('male_elegantsuit01',g,False)
def alarga_(F,g,n,y0,y1): N=normais(F);N=N.copy();N[:,1]*=.2;return move(F,N,n*ss(y1,y0,F['P'][:,1]))
def cargo(g): F=fonte('male_worksuit01',g);ks=np.unique(F['comp']);k=[k for k in ks if F['P'][F['comp']==k][:,1].min()<.3][0];F=filtra(F,F['comp']==k);return corta(F,Y[g](1.072)-F['P'][:,1])
def tactel(g): F=social(g);F=corta(F,F['P'][:,1]-Y[g](.545));F=lisas(F,2);return alarga_(F,g,.020,Y[g](.56),Y[g](.90))
def bermuda(g): F=jeans('h') if g=='h' else comp('male_casualsuit06',g,False);F=corta(F,F['P'][:,1]-Y[g](.515));return alarga_(F,g,.014,Y[g](.52),Y[g](.86))
def short(g):
    if g=='m': F=fonte('female_casualsuit02',g);k=[k for k in np.unique(F['comp']) if (F['comp']==k).sum()>400 and F['P'][F['comp']==k][:,1].max()<1.05][0];return filtra(F,F['comp']==k)
    F=social(g);F=corta(F,F['P'][:,1]-.690);F=lisas(F,2);return alarga_(F,g,.018,.70,.92)
def jogger(g):
    F=lisas(social(g),3);P=F['P'].copy();o=d.ESQ[g]['ossos'];pe=np.array([q[2] for q in o if q[0]=='peE'][0]);w=ss(.24,.09,P[:,1])*.38;s=np.sign(P[:,0]);P[:,0]+=(pe[0]*s-P[:,0])*w;P[:,2]+=(pe[2]-P[:,2])*w;F=dict(F);F['P']=P;return corta(F,P[:,1]-.075)
def saia(g):
    F=fonte('female_elegantsuit01',g);k=[k for k in np.unique(F['comp']) if F['P'][F['comp']==k][:,1].min()<.7][0];F=filtra(F,F['comp']==k);P=F['P'].copy();hm=np.median(P[P[:,1]<np.percentile(P[:,1],12),1]);print('saia barra',hm);P[:,1]=np.maximum(P[:,1],hm);F['P']=P;F=relaxa(F,ss(hm+.06,hm+.01,P[:,1]),4);return empurra(F,g,lambda P:.004+.010*ss(hm+.22,hm+.10,P[:,1]))
BASE={'jeans':jeans,'rasgado':calcaR,'social':social,'cargo':cargo,'bermuda':bermuda,'tactel':tactel,'short':short,'legging':lambda g:comp('female_sportsuit01',g,False),'jogger':jogger,'saia':saia}
PE={'sapato':'shoes01','tenis':'shoes06','casual':'shoes02','mocassim':'shoes03'}
def raios(P,N,V,T,alc):
    import ctypes,subprocess
    so='/tmp/raio.so'
    if not os.path.exists(so):
        open('/tmp/raio.c','w').write(r'''#include <math.h>
void raio(double*P,double*N,int n,double*V,int*T,int nt,double alc,unsigned char*o){for(int i=0;i<n;i++){double*p=P+3*i,*d=N+3*i;o[i]=0;for(int t=0;t<nt&&!o[i];t++){double*a=V+3*T[t*3],*b=V+3*T[t*3+1],*c=V+3*T[t*3+2];if(fabs(a[1]-p[1])>.22)continue;double e1[3],e2[3],h[3],s[3],q[3];for(int k=0;k<3;k++){e1[k]=b[k]-a[k];e2[k]=c[k]-a[k];s[k]=p[k]-d[k]*.020-a[k];}h[0]=d[1]*e2[2]-d[2]*e2[1];h[1]=d[2]*e2[0]-d[0]*e2[2];h[2]=d[0]*e2[1]-d[1]*e2[0];double D=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(fabs(D)<1e-14)continue;D=1/D;double u=D*(s[0]*h[0]+s[1]*h[1]+s[2]*h[2]);if(u<-1e-3||u>1.001)continue;q[0]=s[1]*e1[2]-s[2]*e1[1];q[1]=s[2]*e1[0]-s[0]*e1[2];q[2]=s[0]*e1[1]-s[1]*e1[0];double v=D*(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]);if(v<-1e-3||u+v>1.001)continue;double t_=D*(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2]);if(t_>0&&t_<alc+.020)o[i]=1;}}}''');subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',so,'/tmp/raio.c','-lm'],check=True)
    l=ctypes.CDLL(so);dp=ctypes.POINTER(ctypes.c_double);P=np.ascontiguousarray(P,float);N=np.ascontiguousarray(N,float);V=np.ascontiguousarray(V,float);T=np.ascontiguousarray(T,np.int32);o=np.zeros(len(P),np.uint8);l.raio(P.ctypes.data_as(dp),N.ctypes.data_as(dp),len(P),V.ctypes.data_as(dp),T.ctypes.data_as(ctypes.POINTER(ctypes.c_int)),len(T),ctypes.c_double(alc),o.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)));return o
def cobre(F,g,alc=.09,margem=2):
    B,ix,kd,N,T=corpo(g);o=np.zeros(len(B),bool);y=F['P'][:,1];m=(B[ix,1]>y.min()-.02)&(B[ix,1]<y.max()+.02);q=ix[m];o[q]=raios(B[q],N[q],F['P'],F['T'],alc)>0
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])
    for _ in range(margem): r=o.copy();r[e[~o[e[:,1]],0]]=0;r[e[~o[e[:,0]],1]]=0;o=r
    return o
