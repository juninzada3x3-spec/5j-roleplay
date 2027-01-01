import sys;sys.path.insert(0,'/home/claude/serra/5j/ferramentas/tatu3d')
from foto2tatu import *
def fumaca(h,w,tr,sem=3):
    """fumaça do charuto: fios que sobem ondulando"""
    F=np.zeros((h,w));r=np.random.default_rng(sem);yy,xx=np.mgrid[0:h,0:w]
    for (x0,y0,alt,larg,lado) in tr:
        t=np.linspace(0,1,900);x=x0*w+w*(.05*np.sin(t*7+r.random()*6)*t*larg*6+lado*t*t);y=(y0-alt*t)*h
        for k in range(5):
            dx=np.cumsum(r.normal(size=900))*w*.00035*(k+1)*t;ix=np.clip((x+dx+w*.006*(k-2)*t*4).astype(int),0,w-1);iy=np.clip(y.astype(int),0,h-1);np.add.at(F,(iy,ix),(1-t)**.6)
    F=nd.gaussian_filter(F,w/260)+.9*nd.gaussian_filter(F,w/75);return np.clip(F/np.percentile(F[F>0],99.3),0,1)
def figura(nome,L0=.0,ga=.62,fum=(),fundo=.0,**k):
    m=np.asarray(Image.open(f'/tmp/tt/{nome}0.png'),float)/255;A=m[...,3];L=m[...,:3].mean(2)/np.maximum(A,.02);h,w=A.shape
    L=np.clip(L,0,1);p,q=np.percentile(L[A>.5],[1,99]);L=np.clip((L-p)/(q-p),0,1)**ga;L=L*A+(1-A)
    M=np.clip(nd.gaussian_filter((A>.05).astype(float),w/500)*1.2,0,1)
    T=tatua(L,M,1024,k.get('gama',1.2),k.get('claro',.05),.6,.4).astype(float)/255;H,W=T.shape
    M2=np.asarray(Image.fromarray((A*255).astype('uint8')).resize((W,H)),float)/255
    # sombra esfumada em volta, que some na pele
    halo=nd.gaussian_filter(M2,W/28)*(1-M2)*fundo;no=nd.gaussian_filter(np.random.default_rng(4).normal(size=(H,W)),W/40);no/=no.std();halo*=np.clip(.75+.35*no,0,1.4)
    g=np.random.default_rng(9).normal(size=(H,W))*.10;T=np.maximum(T,np.clip(halo+g*np.sqrt(np.clip(halo,0,1)),0,1)*(halo>.01))
    if fum:
        F=fumaca(H,W,fum);T=T*(1-.85*F);T=np.maximum(T,.62*F*(1-M2)*(1-.5*halo))
    b=min(H,W)*.03;y,x=np.mgrid[0:H,0:W];T*=np.clip(np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y)/1.0)/b,0,1)
    fim=k.get('fim');
    if fim: T*=np.clip((fim-y/H)/.10+.25*no*((y/H)>fim-.12),0,1)
    return (np.clip(T,0,1)*255).astype('uint8')
if __name__=='__main__':
    n=sys.argv[1]
    C={'chefao':dict(ga=.80,fum=[(.285,.395,.37,.5,-.10),(.285,.395,.33,.7,.05)],fundo=1.0,fim=.97),'atirador':dict(ga=.66,fum=[(.45,.60,.5,.5,-.25),(.47,.60,.45,.6,-.12)],fundo=1.0,fim=.98)}.get(n,dict(fundo=.95))
    T=figura(n,**C);np.save(f'/tmp/tt/{n}.npy',T);grava(T,f'/tmp/tt/{n}.jpg');sobre_pele(T).save(f'/tmp/tt/{n}_p.jpg');print(T.shape)
