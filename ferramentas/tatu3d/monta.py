# Composições: trio, mão, pescoço e fechamentos que dão a volta no braço e na perna, feitos com as figuras prontas de jogo/tatu_*.jpg
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foto2tatu import *
J=os.path.dirname(os.path.abspath(__file__))+'/../../jogo/tatu_'
def ab(n,cx=None):
    a=np.asarray(Image.open(J+n+'.jpg').convert('L'),float)/255;h,w=a.shape
    return a if cx is None else a[int(cx[1]*h):int(cx[3]*h),int(cx[0]*w):int(cx[2]*w)]
PNG={'mudo':'anjo_boca','surdo':'anjo_ouvido','cego':'anjo_olho','chora':'anjo_chora','rosas':'rosa','lavagem':'maquina','ases':'cartas','pistola':'revolver'}
def alfa(n,shape,cx=None):
    """onde a figura existe mesmo (vem do render); sem render, a tinta diz"""
    p=f'/tmp/tt/{PNG.get(n,n)}0.png'
    a=np.asarray(Image.open(p).split()[3].resize((1024,round(1024*shape[0]/shape[1]))),float)/255 if os.path.exists(p) else np.ones(shape);h,w=a.shape;a=nd.grey_erosion(a,5)
    return a if cx is None else a[int(cx[1]*h):int(cx[3]*h),int(cx[0]*w):int(cx[2]*w)]
def red(a,w,h=None):
    h=h or round(a.shape[0]*w/a.shape[1]);return np.asarray(Image.fromarray((a*255).clip(0,255).astype('uint8')).resize((int(w),int(h)),Image.LANCZOS),float)/255
def ruido(h,w,s,sem,volta=True):
    r=np.random.default_rng(sem).normal(size=(h,w));r=nd.gaussian_filter(r,s,mode=('reflect','wrap') if volta else 'reflect');return r/r.std()
def nuvem(h,w,sem=1,f=.55):
    """fundo esfumado, com redemoinhos, para nada ficar solto"""
    n=ruido(h,w,w/9,sem)*.6+ruido(h,w,w/20,sem+1)*.35;y,x=np.mgrid[0:h,0:w];dx=ruido(h,w,w/12,sem+2)*w/16;dy=ruido(h,w,w/12,sem+3)*w/16
    o=np.abs(nd.map_coordinates(ruido(h,w,w/26,sem+4),[np.clip(y+dy,0,h-1),(x+dx)%w],order=1,mode='wrap'));c=np.clip(.52+.20*n-.42*np.clip(1-o*1.7,0,1),0,1)*f;g=np.random.default_rng(sem+9).normal(size=(h,w))*.05;return np.clip(c+g*np.sqrt(c),0,1)
def masc(h,w,b=.16,sem=3,el=False):
    y,x=np.mgrid[0:h,0:w]
    if el:d=(1-np.sqrt(((x/w-.5)*2)**2+((y/h-.5)*2)**2))/b
    else:d=np.minimum(np.minimum(x,w-1-x)/(b*w),np.minimum(y,h-1-y)/(b*min(w,h)))
    return np.clip(d+.30*ruido(h,w,w/24,sem,False)*(d<1.4),0,1)
def poe(C,a,cx,cy,w,b=.15,el=False,sem=3):
    H,W=C.shape;a=red(a,w*W);h,l=a.shape;M=masc(h,l,b,sem,el);X=(np.arange(l)+int(cx*W-l/2))%W;Y=np.arange(h)+int(cy*H-h/2);k=(Y>=0)&(Y<H);ix=np.ix_(Y[k],X);C[ix]=C[ix]*(1-M[k])+a[k]*M[k]
def poeF(C,n,cx,cy,w,corte=None,sem=3,b=.06):
    """põe a figura recortada, com a sombra dela por trás e as pontas sumindo"""
    H,W=C.shape;a0=ab(n);A=red(alfa(n,a0.shape,corte),w*W);a=red(ab(n,corte),w*W,A.shape[0]);h,l=A.shape;B=masc(h,l,b,sem) if corte is None else masc(h,l,.12,sem);A=nd.gaussian_filter(A,1.2)*B
    S=np.clip(nd.gaussian_filter(A,l/16)*1.15,0,1)*.95*B;X=(np.arange(l)+int(cx*W-l/2))%W;Y=np.arange(h)+int(cy*H-h/2);k=(Y>=0)&(Y<H);ix=np.ix_(Y[k],X);g=np.maximum(C[ix],S[k]);C[ix]=g*(1-A[k])+a[k]*A[k]
def pontas(C,t=.05,sem=8):
    H,W=C.shape;y=np.arange(H)[:,None]/H;return C*np.clip(np.minimum(y,1-y)/t+.35*ruido(H,W,W/22,sem)*(np.minimum(y,1-y)<t*1.6),0,1)
def fim(C,n,q=83): T=(np.clip(C,0,1)*255).astype('uint8');grava(T,J+n+'.jpg',q);print(n,T.shape,round(T.shape[0]/T.shape[1],3));return T
def tudo():
    R={}
    C=pontas(nuvem(1664,640,5,.75)*masc(1664,640,.22,2),.06)
    for i,n in enumerate(('mudo','surdo','cego')):poeF(C,n,.5,.82-.31*i,1.06,None,i,.10)
    R['trio']=fim(C,'trio')
    def mao(n,o,cx,ex=()):
        C=nuvem(922,768,7,.8)*masc(922,768,.30,5,True);
        for k in ex:poe(C,*k)
        a=ab(o,cx);poeF(C,o,.5,.5,min(.98,1.16*a.shape[1]/a.shape[0]),cx,4);R[n]=fim(C*masc(922,768,.20,6,True),n)
    mao('mcatrina','catrina',(.24,.0,.76,.60));mao('mmedusa','medusa',(.14,.0,.86,.80));mao('mrosa','rosas',(.16,.02,.84,.74));mao('mrelogio','relogio',(.10,.10,.90,.78))
    C=np.zeros((922,768));poe(C,ab('rosas'),.5,.70,.80,.15);poe(C,ab('olho'),.5,.28,1.0,.16,True);R['molho']=fim(np.maximum(C,0)*masc(922,768,.20,6,True),'molho')
    C=np.zeros((512,1024));poe(C,ab('asas'),.5,.5,1.0,.05);R['pasas']=fim(C,'pasas')
    C=np.zeros((512,1024));
    for x,w,y in((.17,.40,.55),(.83,.40,.55),(.5,.50,.5)):poe(C,ab('rosas',(.12,0,.88,.80)),x,y,w,.18,True)
    R['prosas']=fim(C,'prosas');C=np.zeros((512,1024));poe(C,ab('olhar'),.5,.5,1.0,.14);R['polhar']=fim(C,'polhar')
    def volta(n,asp,L,sem):
        W=1024;C=nuvem(int(W*asp),W,sem,.86)
        for i,(o,x,y,w,*r) in enumerate(L):poeF(C,o,x,y,w,r[0] if r else None,sem+i)
        C=np.clip(C,0,1)**.82;C=np.clip(C+.55*(C-nd.gaussian_filter(C,14)),0,1);R[n]=fim(pontas(C,.035 if asp>1.5 else .05),n)
    rs=(.10,0,.90,.82)
    volta('bracocrime',1.8,[('rosas',0,.16,.52,rs),('mascaras',.0,.42,.58),('relogio',.02,.70,.46),('rosas',.0,.93,.5,rs),('chefao',.5,.20,.66),('lavagem',.5,.54,.58),('pistola',.48,.76,.56),('ases',.5,.93,.50)],11)
    volta('bracofe',1.8,[('rosas',0,.14,.5,rs),('cruz',0,.40,.50),('rosas',.0,.64,.5,rs),('relogio',.02,.86,.44),('santa',.5,.19,.70),('chora',.5,.51,.66),('cruz',.5,.75,.46),('rosas',.5,.94,.52,rs)],31)
    volta('bracoanjos',1.8,[('asas',0,.10,.7),('rosas',0,.33,.5,rs),('relogio',0,.58,.46),('rosas',.0,.86,.5,rs),('cego',.5,.17,.66),('surdo',.5,.45,.66),('mudo',.5,.73,.66),('rosas',.5,.94,.5,rs)],51)
    volta('coxacrime',.95,[('rosas',0,.80,.44,rs),('bandido',.10,.40,.42),('ninja',.90,.40,.42),('rosas',.0,.84,.44,rs),('palhaca',.5,.47,.60)],71)
    volta('coxafe',.95,[('rosas',0,.80,.44,rs),('freira',.10,.40,.42),('catrina',.90,.40,.42),('rosas',.0,.84,.44,rs),('santa',.5,.47,.60)],91)
    volta('canelacrime',1.15,[('mascaras',.0,.30,.52),('relogio',.0,.74,.44),('lavagem',.5,.34,.58),('pistola',.5,.78,.58)],111)
    volta('canelafe',1.15,[('cruz',.0,.32,.48),('rosas',.0,.78,.48,rs),('chora',.5,.32,.64),('medusa',.5,.76,.56)],131)
    return R
if __name__=='__main__':
    R=tudo();S=Image.new('RGB',(2000,1500),(176,120,88));x=y=0
    for n,T in R.items():
        i=sobre_pele(T);i.thumbnail((330,490));
        if x+i.width>2000:x=0;y+=500
        S.paste(i,(x,y));x+=i.width+5
    S.save('/tmp/tt/q4.jpg')
