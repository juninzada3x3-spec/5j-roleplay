# Cenas grandes de costas e peito (e braço/perna), na pegada das fotos de referência: escuras, cheias, com raios e fumaça. Desenhos nossos.
from monta import *
from PIL import ImageDraw,ImageFont
PNG.update({'faixaolho':'faixa_olho','faixaboca':'faixa_boca','faixaouvido':'faixa_ouvido','venda':'anjo_venda','shh':'anjo_shh','carro':'carro20','revolver':'mao_revolver','dinheiro':'mao_dinheiro'})
import monta,os,sys
T_={}
def prep():
    """passa os renders novos para tinta, sem gravar no jogo (só as cenas prontas vão)"""
    sys.path.insert(0,'/tmp/tt');from conv import figura
    P=dict(venda=('anjo_venda',.66),shh=('anjo_shh',.66),guerreiro=('guerreiro',.66),faixaolho=('faixa_olho',.74),faixaboca=('faixa_boca',.74),faixaouvido=('faixa_ouvido',.74),coracao=('coracao',.85),pomba=('pomba',.7),maos=('maos',.66),revolver=('mao_revolver',.72),dinheiro=('mao_dinheiro',.72),jesus=('jesus',.7),palhaco=('palhaco',.72),carro=('carro20',.62),ponte=('ponte',.9),cidade=('cidade',.9),roleta=('roleta',.66),chefeso=('chefeso',.66))
    for n,(q,g) in P.items():T_[n]=figura(q,ga=g,fundo=0,gama=1.2).astype(float)/255
_ab=monta.ab
def ab2(n,cx=None):
    if n not in T_:return _ab(n,cx)
    a=T_[n];h,w=a.shape;return a if cx is None else a[int(cx[1]*h):int(cx[3]*h),int(cx[0]*w):int(cx[2]*w)]
monta.ab=ab2
def poeF(C,n,cx,cy,w,corte=None,sem=3,b=.06):
    """como a do monta, mas sem dar a volta na borda e com a beirada sumindo de verdade"""
    H,W=C.shape;a0=ab2(n);A=red(monta.alfa(n,a0.shape,corte),w*W);a=red(ab2(n,corte),w*W,A.shape[0]);h,l=A.shape;y,x=np.mgrid[0:h,0:l];d=np.minimum(np.minimum(x,l-1-x)/l,np.minimum(y,h-1-y)/l);B=masc(h,l,b if corte is None else .12,sem)*np.clip(d/.07,0,1)**1.3;A=nd.gaussian_filter(A,1.2)*B
    S=np.clip(nd.gaussian_filter(A,l/14)*1.25,0,1)*.98*B;X=np.arange(l)+int(cx*W-l/2);Y=np.arange(h)+int(cy*H-h/2);k=(Y>=0)&(Y<H);j=(X>=0)&(X<W);ix=np.ix_(Y[k],X[j]);A=A[k][:,j];C[ix]=np.maximum(C[ix],S[k][:,j])*(1-A)+a[k][:,j]*A
def raios(C,cx,cy,n,r1,f=.9,r0=.03,sem=1):
    """luz saindo de um ponto: clareia em gomos"""
    H,W=C.shape;y,x=np.mgrid[0:H,0:W];dx=x-cx*W;dy=y-cy*H;r=np.hypot(dx,dy)/W;a=np.arctan2(dy,dx);g=.5+.5*np.sin(a*n+.8*np.sin(a*3+sem));g=np.clip((g-.45)*5,0,1);L=g*np.clip(1-r/r1,0,1)**.7*np.clip((r-r0)/.02,0,1)+np.clip(1-r/(r0*2.4),0,1);C*=1-np.clip(L,0,1)*f
def molda(C,tipo):
    """contorno solto do fechamento: peito em forma de peitoral, costas inteiras"""
    H,W=C.shape;y,x=np.mgrid[0:H,0:W];u=(x/W-.5)*2;v=y/H;n=ruido(H,W,W/26,5,False)*.05+ruido(H,W,W/70,6,False)*.03
    if tipo=='peito':d=np.minimum(np.minimum((v-.11*np.exp(-(u/.24)**2))/.08,(1-v-.22*np.abs(u)**3.2)/.10),(1-np.abs(u))/.07)
    else:d=np.minimum(np.minimum((v-.10*np.abs(u)**4)/.05,(1-v)/.07),(1-np.abs(u)-.10*np.clip(v-.55,0,1))/.10)
    return C*np.clip(d+n*6*(d<1.5),0,1)
def acaba(C,n,tipo):
    C=np.clip(C,0,1)**.78;C=np.clip(C+.75*(C-nd.gaussian_filter(C,16)),0,1);C=C*C*(3-2*C)*.55+C*.45;return fim(molda(C,tipo),n,82)
def cruz2(C,cx,cy,t):
    """cruz trabalhada com pontas em folha"""
    H,W=C.shape;S=4;s=int(t*W);im=Image.new('L',(s,int(s*1.5)),0);d=ImageDraw.Draw(im);w,h=im.size;m=w/2;k=h*.36
    def folha(px,py,dx,dy,L,l):
        q=[(0,-l*.30),(L*.55,-l*.30),(L*.66,-l),(L*.80,-l*.42),(L,0),(L*.80,l*.42),(L*.66,l),(L*.55,l*.30),(0,l*.30)];d.polygon([(px+a*dx-b*dy,py+a*dy+b*dx) for a,b in q],fill=255)
    for dx,dy,L in((1,0,w*.48),(-1,0,w*.48),(0,-1,k*.98),(0,1,h*.63)):folha(m,k,dx,dy,L,w*.15)
    A=np.asarray(im,float)/255;y,x=np.mgrid[0:h,0:w];b=nd.distance_transform_edt(A>.5);som=np.clip(.10+.75*((x>m)*(y>k)+(x<m)*(y<k))*.55+.55*np.exp(-b/(w*.018)),0,1);X=int(cx*W-w/2);Y=int(cy*H-k);A=nd.gaussian_filter(A,.8);hal=np.clip(nd.gaussian_filter(A,w/14)*1.2,0,1)*.0
    C[Y:Y+h,X:X+w]=C[Y:Y+h,X:X+w]*(1-A)+som*A
def cartaz(C,cx,cy,w,ang=-7):
    W0=520;im=Image.new('L',(W0,700),38);d=ImageDraw.Draw(im);f=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',t);d.rectangle((10,10,W0-10,690),outline=200,width=5);d.text((W0/2,70),'PROCURADO',font=f(66),fill=245,anchor='mm');d.text((W0/2,132),'O CHEFÃO',font=f(38),fill=225,anchor='mm');a=ab2('chefeso',(.14,.02,.90,.80));a=red(a,400);h=min(440,a.shape[0]);im.paste(Image.fromarray((np.clip(a[:h]*.9+.08,0,1)*255).astype('uint8')),(60,165));d.rectangle((60,165,460,165+h),outline=210,width=4);d.text((W0/2,650),'R$ 1.000.000',font=f(46),fill=240,anchor='mm')
    g=np.asarray(im,float)/255;g=np.clip(g+ruido(700,W0,9,4,False)*.05,0,1);M=masc(700,W0,.03,7);M=(M>.5).astype(float);G=Image.fromarray((g*255).astype('uint8')).rotate(ang,expand=True,resample=Image.BICUBIC);N=Image.fromarray((M*255).astype('uint8')).rotate(ang,expand=True,resample=Image.BICUBIC);H,W=C.shape;l=int(w*W);k=int(l*G.height/G.width);g=np.asarray(G.resize((l,k),Image.LANCZOS),float)/255;m=np.asarray(N.resize((l,k),Image.LANCZOS),float)/255;X=int(cx*W-l/2);Y=int(cy*H-k/2);s=np.clip(nd.gaussian_filter(m,l/18)*1.1,0,1)*.9
    x0,x1=max(0,X),min(W,X+l);y0,y1=max(0,Y),min(H,Y+k);q=np.ix_(range(y0,y1),range(x0,x1));z=np.ix_(range(y0-Y,y1-Y),range(x0-X,x1-X));C[q]=np.maximum(C[q],s[z])*(1-m[z])+g[z]*m[z]
def escrito(C,t,cx,cy,w):
    H,W=C.shape;f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-BoldItalic.ttf',150);b=f.getbbox(t);im=Image.new('L',(b[2]+60,b[3]+60),0);ImageDraw.Draw(im).text((30,20),t,font=f,fill=255);l=int(w*W);a=np.asarray(im.resize((l,int(l*im.height/im.width)),Image.LANCZOS),float)/255;k=a.shape[0];X=int(cx*W-l/2);Y=int(cy*H-k/2);h=np.clip(nd.gaussian_filter(a,7)*3.5,0,1);q=C[Y:Y+k,X:X+l];C[Y:Y+k,X:X+l]=q*(1-h)*1.0*(1-a)+a*.97
def fumo(C,L,sem=3):
    from conv import fumaca
    F=fumaca(*C.shape,L,sem);C*=1-.80*F
def base(asp,sem,f=.95,W=1024):return np.clip(nuvem(int(W*asp),W,sem,f)*1.75,0,1)
def cenas():
    prep();R={};rs=(.10,0,.90,.82)
    C=base(1.35,201);raios(C,.5,.11,26,.42);cruz2(C,.5,.085,.20);poeF(C,'venda',.25,.37,.66,None,1,.09);poeF(C,'surdo',.76,.36,.66,None,2,.09);poeF(C,'shh',.5,.74,.86,None,3,.10);R['costasanjos']=acaba(C,'costasanjos','costas')
    C=base(1.35,211);poeF(C,'ponte',.48,.15,1.05,None,1,.10);poeF(C,'roleta',.20,.24,.58,None,2,.04);poeF(C,'chefeso',.73,.30,.66,None,3,.09);poeF(C,'revolver',.42,.47,.46,None,4,.05);cartaz(C,.17,.57,.32);poeF(C,'dinheiro',.70,.63,.46,None,5,.06);poeF(C,'carro',.44,.85,.86,None,6,.05);fumo(C,[(.60,.36,.30,.5,-.10),(.66,.36,.30,.6,.10),(.85,.96,.30,.7,.0)]);R['costascrime']=acaba(C,'costascrime','costas')
    C=base(1.30,221);raios(C,.5,.13,24,.85,.95);poeF(C,'guerreiro',.5,.47,1.34,(0,0,1,.78),1,.08);poeF(C,'pomba',.5,.83,.50,None,5,.06);poeF(C,'rosas',.15,.84,.40,rs,2);poeF(C,'rosas',.85,.84,.40,rs,3);R['guerreiro']=acaba(C,'guerreiro','costas')
    C=base(.70,231);poeF(C,'ponte',.40,.20,.80,None,1,.10);poeF(C,'roleta',.20,.36,.46,None,2,.04);poeF(C,'chefeso',.77,.46,.52,None,3,.08);poeF(C,'revolver',.45,.50,.36,None,4,.05);cartaz(C,.25,.72,.20);poeF(C,'dinheiro',.57,.76,.34,None,5,.06);fumo(C,[(.63,.52,.45,.5,-.08),(.68,.52,.45,.6,.06)]);R['peitocrime']=acaba(C,'peitocrime','peito')
    C=base(.62,241);poeF(C,'rosas',.09,.20,.34,rs,1);poeF(C,'rosas',.91,.20,.34,rs,2);poeF(C,'faixaolho',.22,.54,.50,None,3,.10);poeF(C,'faixaouvido',.78,.54,.50,None,4,.10);poeF(C,'faixaboca',.5,.57,.54,None,5,.10);R['peitofaixas']=acaba(C,'peitofaixas','peito')
    C=base(.68,251);poeF(C,'cidade',.19,.46,.50,None,1,.07);raios(C,.86,.20,18,.30,.7);escrito(C,'Fé',.84,.24,.20);poeF(C,'revolver',.80,.66,.44,None,2,.05);poeF(C,'palhaco',.5,.56,.64,None,3,.09);fumo(C,[(.90,.50,.40,.6,.02),(.16,.96,.5,.6,.05)]);R['peitopalhaco']=acaba(C,'peitopalhaco','peito')
    C=base(.64,261);raios(C,.5,.30,22,.60,.95);poeF(C,'pomba',.20,.36,.52,None,1,.06);poeF(C,'chora',.82,.44,.46,None,2,.10);poeF(C,'coracao',.5,.46,.34,None,3,.03);poeF(C,'maos',.5,.84,.56,None,4,.04);R['peitocoracao']=acaba(C,'peitocoracao','peito')
    C=base(.64,271);raios(C,.5,.30,26,.62,.95);poeF(C,'santa',.21,.56,.50,None,1,.08);poeF(C,'jesus',.79,.56,.54,None,2,.10);poeF(C,'coracao',.5,.52,.34,None,3,.03);poeF(C,'rosas',.5,.94,.26,rs,4);R['peitofamilia']=acaba(C,'peitofamilia','peito')
    if not os.environ.get('TUDO'):return R  # só peito e costas
    def volta(n,asp,L,sem,r=None):
        C=base(asp,sem)
        if r:raios(C,*r)
        for i,(o,x,y,w,*k) in enumerate(L):poeF(C,o,x,y,w,k[0] if k else None,sem+i)
        C=np.clip(C,0,1)**.80;C=np.clip(C+.55*(C-nd.gaussian_filter(C,14)),0,1);R[n]=fim(pontas(C,.035 if asp>1.5 else .05),n)
    volta('bracofaixas',1.8,[('rosas',0,.15,.5,rs),('relogio',0,.44,.46),('rosas',0,.72,.5,rs),('cruz',0,.93,.42),('faixaolho',.5,.17,.68),('faixaboca',.5,.45,.68),('faixaouvido',.5,.73,.68),('rosas',.5,.95,.5,rs)],301)
    volta('bracomafia',1.8,[('ponte',0,.14,.8),('ases',0,.40,.48),('carro',0,.62,.6),('roleta',0,.86,.5),('chefeso',.5,.17,.70),('revolver',.5,.45,.56),('dinheiro',.5,.68,.52),('palhaco',.5,.89,.60)],321)
    volta('bracojesus',1.8,[('rosas',0,.14,.5,rs),('pomba',0,.40,.66),('cruz',0,.66,.46),('rosas',0,.90,.5,rs),('jesus',.5,.18,.72),('coracao',.5,.47,.48),('santa',.5,.74,.62),('maos',.5,.94,.56)],341,(.5,.44,24,.5))
    volta('coxaguerreiro',.95,[('rosas',0,.80,.44,rs),('pomba',0,.28,.56),('guerreiro',.5,.52,.80)],361,(.5,.30,24,.55))
    volta('coxamafia',.95,[('ponte',0,.30,.7),('roleta',.02,.75,.42),('carro',.5,.82,.62),('chefeso',.5,.36,.58)],381)
    volta('canelajesus',1.15,[('cruz',0,.30,.46),('rosas',0,.78,.48,rs),('jesus',.5,.30,.66),('coracao',.5,.76,.42)],401,(.5,.66,24,.45))
    volta('canelafaixas',1.15,[('rosas',0,.28,.5,rs),('relogio',0,.76,.46),('faixaboca',.5,.30,.70),('shh',.5,.77,.62)],421)
    def mao(n,o,cx):
        C=nuvem(922,768,7,.85)*masc(922,768,.30,5,True);a=ab2(o,cx);poeF(C,o,.5,.5,min(.98,1.16*a.shape[1]/a.shape[0]),cx,4);R[n]=fim(C*masc(922,768,.20,6,True),n)
    mao('mpalhaco','palhaco',(.20,.04,.80,.72));mao('mcoracao','coracao',(.0,.0,1,1));mao('mjesus','jesus',(.14,.14,.90,.80));mao('mshh','shh',(.10,.08,.90,.85))
    C=nuvem(512,1024,9,.85)*masc(512,1024,.16,3,True);raios(C,.5,.35,24,.40);poeF(C,'pomba',.20,.5,.42,None,1);poeF(C,'pomba',.80,.5,.42,None,2);poeF(C,'coracao',.5,.55,.34,None,3);R['pcoracao']=fim(C,'pcoracao');return R
if __name__=='__main__':
    R=cenas();S=Image.new('RGB',(2100,2100),(176,120,88));x=y=0;mh=0
    for n,T in R.items():
        i=sobre_pele(T);i.thumbnail((700,700))
        if x+i.width>2100:x=0;y+=mh+4;mh=0
        S.paste(i,(x,y));x+=i.width+5;mh=max(mh,i.height)
    S.crop((0,0,2100,y+mh)).save('/tmp/tt/q5.jpg')
