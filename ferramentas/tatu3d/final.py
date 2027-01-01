import sys;sys.path.insert(0,'/home/claude/serra/5j/ferramentas/tatu3d')
from foto2tatu import *
J='/home/claude/serra/5j/jogo/tatu_'
T={n:np.load(f'/tmp/tt/{n}.npy') for n in('chefao','atirador','ceia','anjos')}
h,w=T['atirador'].shape;T['atirador']=T['atirador'][int(h*.07):int(h*.88),int(w*.11):int(w*.90)]
def some(a,de):
    h,w=a.shape;y=np.arange(h)[:,None]/h;n=nd.gaussian_filter(np.random.default_rng(6).normal(size=(h,w)),w/30);n/=n.std();return (a*np.clip((1-y)/(1-de)+.25*n*(y>de-.05),0,1)*np.clip((1-y)/.04,0,1)).astype('uint8')
T['atirador']=some(T['atirador'],.80);T['ceia']=some(T['ceia'],.78)
def red(a,W):return np.asarray(Image.fromarray(a).resize((W,round(a.shape[0]*W/a.shape[1])),Image.LANCZOS),float)
W=1024;H=int(W*1.3);F=np.zeros((H,W));a=red(T['anjos'],900);c=red(T['ceia'],1024);ha=a.shape[0];F[20:20+ha,62:962]=a[:,:];y=H-c.shape[0]-60
# a base dos anjos some em nuvem antes da mesa
yy=np.arange(H)[:,None];no=nd.gaussian_filter(np.random.default_rng(2).normal(size=(H,W)),26);no/=no.std();F*=np.clip((y+70-yy)/170+.22*no*(yy>y-200),0,1);F[y:y+c.shape[0]]=np.maximum(F[y:y+c.shape[0]],c)
T['fe']=F.astype('uint8')
for n,t in T.items():
    if n=='ceia':pass
    grava(t,J+n+'.jpg',84);print(n,t.shape,round(t.shape[0]/t.shape[1],3))
sobre_pele(T['fe']).save('/tmp/tt/fe_p.jpg')
