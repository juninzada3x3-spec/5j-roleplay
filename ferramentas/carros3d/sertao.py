# Sertão 1100: moto grande de aventura, dois cilindros. Desenho próprio
import sys; from monta import *
R,RT,ZF,ZR=.345,.325,.82,-.76; YB=.885; LF,LT=.092,.150; PV=(0,1.115,.32)
class M:
    def __init__(s): s.partes={}; s.roda={}
    poe=Carro.poe; abre=Carro.abre; tri=Carro.tri; conta=Carro.conta
    def sol(s,parte,mat,F,lo,hi,h,alvo,lados=0,fora=0.):
        v,f,n=solido(F,lo,hi,h,alvo); s.poe(parte,mat,v+n*fora,f,n,lados)
def elip(x,y,z,c,t,q=2.4): return ((np.abs((x-c[0])/t[0])**q+np.abs((y-c[1])/t[1])**q+np.abs((z-c[2])/t[2])**q)**(1/q)-1)*min(t)
X=np.linspace
def linha(ps,k=5): return suave(ps,k)
# ---------- carenagem ----------
tt=curva([(-.22,.918),(-.12,.945),(0,1.015),(.10,1.075),(.22,1.095),(.34,1.080),(.44,1.035)]); tb=curva([(-.22,.865),(0,.845),(.20,.850),(.44,.930)]); tw=curva([(-.22,.070),(-.10,.092),(0,.125),(.12,.172),(.24,.188),(.34,.172),(.44,.120)])
def tanque(x,y,z):
    a,b,w=tt(z),tb(z),tw(z); c=(a+b)/2+.012; h=(a-b)/2+.006; f=((np.abs(x)/w)**2.7+(np.abs(y-c)/h)**2.5)**(1/2.6)-1; f=f*np.minimum(w,h)
    f=smax(f,-(np.sqrt((z+.02)**2*.55+(y-.90)**2)*0+ (np.abs(x)-(w-.012)))*0-9,.01); return smax(smax(f,z-.44,.05),-.215-z,.03)
SH=[(.655,.985),(.560,1.040),(.400,1.045),(.235,.985),(.110,.905),(.120,.800),(.205,.660),(.300,.600),(.345,.625),(.395,.760),(.520,.850),(.660,.900)]
def xs(y,z): return .240-.60*np.maximum(z-.24,0)**2-.45*np.maximum(.24-z,0)**2-.30*(y-.84)**2+.014*ss(-.012,.012,y-(.845+.32*(z-.20)))
def aba(x,y,z): e=np.abs(np.abs(x)-xs(y,z))-.0075; return smax(e,poli(SH,z,y,.018),.005)
def nariz(x,y,z):
    f=elip(x,y,z,(0,.945,.540),(.162,.092,.175),3.0); f=smax(f,z-(.712-1.5*x*x-.75*np.maximum(y-.935,0)-.35*np.maximum(.935-y,0)-.35*np.abs(x)),.014); f=smax(f,y-(1.020-.42*(z-.50)),.02); return f
FL=[(.014,.945),(.140,.978),(.148,.948),(.104,.904),(.014,.902)]
def narizF(x,y,z): return smax(nariz(x,y,z),-np.maximum(poli(FL,np.abs(x),y,.008),-nariz(x,y,z)-.028),.006)
def banco(x,y,z):
    top=np.where(z>-.33,.892+.10*np.maximum(z+.08,0)**1.5+.35*np.maximum(-.20-z,0)**2,.945+.02*np.sin((z+.33)*5))+0*x; top=.892+.050*ss(-.30,-.375,z)+.030*ss(-.02,.08,z)-.012*ss(-.66,-.76,z); w=.088+.075*ss(.06,-.20,z)-.030*ss(-.45,-.76,z)
    f=smax(np.abs(x)-w-.02*(.90-y),y-(top-.35*np.abs(x)**2.2*2.0),.035); f=smax(f,(.850+.040*ss(-.28,-.40,z))-y,.012); return smax(smax(f,z-.07,.03),-.745-z,.04)
def rabeta(x,y,z):
    w=.092-.045*ss(-.40,-.90,z); a=.900+.050*ss(-.30,-.60,z); b=.800+.095*ss(-.25,-.72,z); return smax(smax(np.abs(x)-w-.10*(y-.86),y-a,.02),smax(b-y,smax(z+.10,-.885-z+.35*x*x,.02),.02),.02)
def motor(x,y,z):
    f=cx(x,y,z,(0,.430,-.075),(.300,.215,.400),.055); f=smin(f,cx(x,y,z,(0,.535,-.170),(.250,.140,.240),.045),.03)
    c,s=np.cos(.20),np.sin(.20); zz=(z-.030)*c-(y-.50)*s; yy=(z-.030)*s+(y-.50)*c; g=cx(x,yy,zz,(0,.105,.0),(.286,.190,.176),.022); g=g+.0035*np.cos(yy*2*np.pi/.024)*(yy>.03)*(yy<.17); f=smin(f,g,.012); f=smin(f,cx(x,yy,zz,(0,.245,.0),(.312,.092,.205),.028),.008); f=smin(f,cx(x,yy,zz,(0,.312,.0),(.276,.052,.150),.022),.006); return f
def disco(x,y,z,c,r,a,b,k=.012): d=np.sqrt((y-c[0])**2+(z-c[1])**2)-r; return smax(d,smax(x-b,a-x,.002),k)
def monta(h=.006):
    c=M(); P=c.poe; S=c.sol; h2=h
    # tanque: duas cores, com joelheira preta
    v,f=malha(tanque,(0,.80,-.24),(.22,1.12,.47),h2); v=assenta(tanque,v,2); jo=lambda x,y,z:np.maximum(poli([(-.24,.83),(.115,.83),(.055,.955),(-.045,.965),(-.24,.93)],z,y,.02),.03-x); a,b=corta(v,f,jo)
    for (v,f),mt,al in((a,'preto',500),(b,'pint',1500)): v,f=simplifica(v,f,al); P('corpo',mt,v,f,normais(tanque,v),1)
    # abas laterais: pintura em cima, preto embaixo
    v,f=malha(aba,(.06,.58,.09),(.28,1.06,.68),.0055); v=assenta(aba,v,2); a,b=corta(v,f,lambda x,y,z:y-(.775+.30*(z-.24)))
    for (v,f),mt,al in((a,'preto',800),(b,'pint',2600)): v,f=simplifica(v,f,al); P('corpo',mt,v,f,normais(aba,v,.0015),1)
    P('corpo','cinza',*fita([(xs(A([.915+.05*k]),A([.50-.22*k]))[0]+.008,.915+.05*k,.50-.22*k) for k in X(0,1,7)],.010,.006,6),lados=1)
    # frente: farol duplo com contorno aceso
    v,f=malha(narizF,(0,.84,.38),(.18,1.06,.72),.0055); v=assenta(narizF,v,2); a,b=corta(v,f,lambda x,y,z:nariz(x,y,z)+.010); b1,b2=corta(*b,lambda x,y,z:np.maximum(y-.905-.10*x,-9.))
    for (v,f),mt,al in((a,'pretob',500),(b1,'preto',400),(b2,'pint',900)): v,f=simplifica(v,f,al); P('corpo',mt,v,f,normais(narizF,v),1)
    P('corpo','cromo',*torno([(.029,.004),(.026,.014),(.022,.004)],22,'z',(.070,.928,.640)),lados=1); P('corpo','farol',*torno([(.0225,.002),(.019,.012),(.011,.018),(.0005,.020)],20,'z',(.070,.928,.640)),lados=1)
    P('corpo','lz',*fita([(x,y,.700-1.5*x*x-.35*x-.75*max(y-.935,0)) for x,y in linha([(.018,.940),(.060,.951),(.100,.962),(.134,.969)],4)],.007,.010,6),lados=1)
    P('corpo','preto',*fita(linha([(.0,.862,.690),(0,.872,.61),(0,.90,.52)],4),[.02]*0 or .11,.012,8,3,cima=(1,0,0)))
    # para-brisa
    nx,ny=15,9; V=[];Fc=[]
    for j in range(ny):
        t=j/(ny-1)
        for i in range(nx): u=i/(nx-1)*2-1; w=mis(.150,.112,t**1.4); x=u*w; V.append([x,1.015+t*.335-.050*u*u*(.3+.7*t),.600-.215*t-.6*x*x-.03*t*t])
    for j in range(ny-1):
        for i in range(nx-1): a=j*nx+i; Fc+=[[a,a+1,a+nx+1],[a,a+nx+1,a+nx]]
    P('corpo','vidro',A(V),A(Fc)); 
    for s in(-1,1): P('corpo','preto',*fita([(s*.045,.99,.52),(s*.045,1.10,.505),(s*.045,1.17,.485)],.016,.008,6,cima=(1,0,0)))
    # banco e rabeta
    S('corpo','preto',banco,(-.19,.83,-.78),(.19,.99,.10),.0075,1500); v,f=malha(rabeta,(0,.78,-.92),(.13,.97,-.06),.0055); v=assenta(rabeta,v,2); a,b=corta(v,f,lambda x,y,z:np.maximum(z+.845,np.abs(y-.918)-.022)); 
    for (v,f),mt,al in((a,'lant',120),(b,'pint',900)): v,f=simplifica(v,f,al); P('corpo',mt,v,f,normais(rabeta,v),1)
    P('corpo','lled',*fita([(x,.918,-.887+.35*x*x) for x in X(-.045,.045,5)],.006,.006,6))
    # bagageiro, alças, placa
    P('corpo','preto',*tubo(linha([(.098,.925,-.44),(.124,.950,-.55),(.122,.966,-.75),(.075,.970,-.90),(0,.970,-.925)],5),.0105,8),lados=1); 
    for z in(-.80,-.88): P('corpo','preto',*fita([(x,.968,z) for x in X(-.115,.115,3)],.020,.010,6,cima=(0,0,1)))
    P('corpo','preto',*fita(linha([(0,.885,-.86),(0,.80,-.955),(0,.70,-1.000)],4),.060,.012,8,3,cima=(1,0,0))); P('corpo','seta',*caixa((.085,.835,-.905),(.050,.026,.030),.010,2),lados=1); P('corpo','preto',*fita([(.0,.835,-.905),(.07,.835,-.905)],.010,.010,6),lados=1)
    # motor
    S('corpo','cinza',motor,(-.17,.31,-.29),(.17,.87,.17),.0062,4200)
    S('corpo','aco',lambda x,y,z:disco(x,y,z,(.430,-.135),.088,.145,.176),(.14,.33,-.24),(.18,.53,-.03),.0055,500); S('corpo','aco',lambda x,y,z:disco(-x,y,z,(.425,-.105),.100,.145,.180),(-.185,.31,-.22),(-.14,.54,.01),.0055,500); S('corpo','aco',lambda x,y,z:disco(-x,y,z,(.445,.055),.055,.140,.168),(-.175,.38,-.01),(-.135,.51,.12),.0055,250)
    for cy,cz,r,sx in((.430,-.135,.076,.176),(.425,-.105,.088,-.180)):
        for i in range(7): a=2*np.pi*i/7+.2; P('corpo','preto',*torno([(.0055,0),(.0055,.004),(.0005,.0045)],7,'x',(0,0,0)) if 0 else torno([(.0055,0),(.0055,np.sign(sx)*.004),(.0005,np.sign(sx)*.0045)],7,'x',(sx,cy+np.cos(a)*r,cz+np.sin(a)*r)))
    P('corpo','preto',*caixa((0,.288,.02),(.215,.010,.42),.004,2)); S('corpo','cinza',lambda x,y,z:smax(np.abs(((z-.02)/.27)**2*.05+y-.279+0*x-.10*np.maximum(z-.14,0)*1.6)-.006,smax(np.abs(x)-.112,np.abs(z-.02)-.24,.02),.01),(-.15,.22,-.25),(.15,.36,.29),.007,500)
    # radiadores com telas
    P('corpo','preto',*caixa((.128,.735,.235),(.130,.230,.030),.008,2),lados=1)
    for i in range(9): P('corpo','aco',*caixa((.128,.640+i*.024,.252),(.118,.004,.004),.001,1),lados=1)
    # quadro
    q=lambda ps,r=.0165,mt='preto',l=1,n=9: P('corpo',mt,*tubo(linha(ps,5),r,n),lados=l)
    q([(.022,1.085,.300),(.085,.985,.200),(.118,.860,.030),(.120,.700,-.120),(.112,.480,-.235)],.018); q([(.020,.985,.330),(.090,.760,.285),(.120,.470,.235),(.112,.300,.140),(.108,.290,-.120),(.112,.420,-.235)],.0155); q([(.112,.800,-.060),(.108,.835,-.300),(.098,.872,-.600),(.070,.895,-.840)],.0135,'cinza'); q([(.116,.560,-.190),(.112,.700,-.330),(.100,.850,-.560)],.0125,'cinza')
    P('corpo','cinza',*torno([(.030,-.085),(.030,.085)],16,'y',(0,1.03,.318)))
    # protetor de motor
    q([(.120,.640,.255),(.215,.655,.255),(.272,.600,.205),(.262,.470,.180),(.150,.345,.150)],.0125); q([(.268,.560,.195),(.262,.585,.02),(.150,.600,-.10)],.0110)
    # balança, corrente, amortecedor
    S('corpo','aco',lambda x,y,z:smax(np.abs(np.abs(x)-(.082+.020*ss(-.30,-.55,z)))-.017,poli([(-.19,.500),(-.19,.405),(-.34,.355),(-.74,.292),(-.815,.300),(-.815,.352),(-.72,.375),(-.42,.470)],z,y,.015),.010),(-.13,.28,-.83),(.13,.52,-.18),.0065,1200)
    P('corpo','aco',*caixa((0,.440,-.335),(.18,.055,.05),.015,2)); P('corpo','cromo',*torno([(.014,-.130),(.014,.130)],14,'x',(0,RT,ZR))); P('corpo','cinza',*torno([(.022,.110),(.022,.128),(.012,.133)],6,'x',(0,RT,ZR)),lados=1)
    P('corpo','lant',*tubo([(np.cos(t*2*np.pi*7)*.036,.52+t*.215,-.300+t*.055+np.sin(t*2*np.pi*7)*.036) for t in X(0,1,85)],.0062,6)); P('corpo','cinza',*tubo([(0,.47,-.310),(0,.60,-.280),(0,.77,-.235)],.018,10)); P('corpo','preto',*tubo([(0,.72,-.250),(0,.80,-.228)],.030,12))
    for a,b in(((.102,.462,-.17),(.102,RT+.094,ZR)),((.102,.392,-.17),(.102,RT-.094,ZR))): P('corpo','preto',*fita([a,b],.016,.012,4,8.))
    P('corpo','cinza',*torno([(.094,.098),(.098,.102),(.094,.106)],34,'x',(0,RT,ZR))); P('corpo','preto',*fita([(.112,.500,-.24),(.112,.482,-.50),(.112,.452,-.72)],.052,.005,6,cima=(0,1,0)))
    # escape
    for x0 in(-.065,.065): P('corpo','aco',*tubo(linha([(x0,.735,.150),(x0,.700,.232),(x0*.95,.560,.262),(x0*.8,.380,.225),(x0*.5-.02,.302,.10),(-.045,.300,-.05)],6),.0195,10))
    P('corpo','aco',*tubo(linha([(-.045,.300,-.04),(-.085,.315,-.18),(-.150,.420,-.315),(-.175,.560,-.430),(-.180,.625,-.480)],6),.0235,10)); D=A([-.010,.175,-.330]); D/=np.linalg.norm(D); a=A([-.180,.615,-.465])
    P('corpo','cinza',*tubo([a,a+D*.02,a+D*.05,a+D*.33,a+D*.365,a+D*.37],[.026,.050,.056,.056,.048,.030],18)); P('corpo','pretob',*tubo([a+D*.335,a+D*.385],[.057,.050],18)); P('corpo','preto',*fita([a+D*.07+A([-.055,.01,0]),a+D*.30+A([-.055,.01,0])],.050,.006,8,cima=(0,1,.5))); P('corpo','fresta',*tubo([a+D*.371,a+D*.373],[.024,.0235],14))
    # pedaleiras, descanso, pedais
    for z,y,x1 in((-.08,.305,.215),(-.50,.450,.200)): P('corpo','preto',*fita([(.115,y,z),(x1,y,z)],.022,.040,8,4),lados=1)
    P('corpo','cinza',*fita(linha([(.115,.45,-.42),(.125,.44,-.47),(.128,.445,-.52)],4),.030,.008,6),lados=1); P('corpo','cinza',*fita(linha([(.150,.300,-.06),(.158,.310,.03),(.150,.335,.085)],4),.012,.010,6)); P('corpo','cinza',*fita(linha([(-.150,.300,-.06),(-.160,.300,.04),(-.150,.305,.085)],4),.012,.010,6)); P('corpo','preto',*tubo(linha([(.130,.300,-.02),(.170,.20,-.06),(.205,.055,-.115),(.235,.020,-.125)],4),.0095,7))
    # malas de alumínio
    for s,e in((1,.0),(-1,.075)):
        t=(.150-(.02 if s<0 else 0),.300,.380); ce=(s*(.300+e*.35),.700,-.640); P('corpo','aco',*caixa(ce,t,.018,3)); P('corpo','preto',*caixa((ce[0],ce[1]+.158,ce[2]),(t[0]+.012,.030,t[2]+.014),.010,2))
        for z in(-.80,-.48): P('corpo','preto',*caixa((ce[0]+s*(t[0]/2+.004),ce[1]+.08,z),(.012,.080,.026),.004,1))
        for zz in(-1,1):
            for yy in(-1,1): P('corpo','preto',*caixa((ce[0],ce[1]+yy*.125,ce[2]+zz*(t[2]/2-.022)),(t[0]+.008,.055,.052),.012,2))
        P('corpo','preto',*tubo([(s*.105,.86,-.55),(s*.200,.84,-.58),(s*(.225+e*.35),.80,-.62)],.0095,7))
    frente(c); rodasM(c); return c
def frente(c):
    P=lambda mt,*q,**k: c.poe('guidao',mt,*q,**k); a=A([.345,.82]); t=A([1.150,.335]); at=lambda k:a+(t-a)*k; tx=.098
    # garfo invertido dourado
    P('cromo',*tubo([(tx,*at(.015)),(tx,*at(.42))],.0215,14),lados=1); P('liga',*tubo([(tx,*at(.36)),(tx,*at(.375)),(tx,*at(.40)),(tx,*at(1.03))],[.0275,.0315,.0290,.0290],16),lados=1); P('cinza',*caixa((tx,.342,.822),(.040,.085,.060),.012,2),lados=1); P('preto',*fita([(tx-.004,.42,.865),(tx-.004,.60,.800)],.050,.010,8,cima=(1,0,0)),lados=1)
    for k,l in((.80,.052),(.985,.040)): y,z=at(k); P('cinza',*caixa((0,y,z-.018),(.262,l*.62,.085),.012,2))
    P('cromo',*torno([(.012,-.115),(.012,.115)],12,'x',(0,.345,.82))); P('cinza',*torno([(.019,.100),(.019,.122),(.010,.125)],6,'x',(0,.345,.82)),lados=1)
    # pinças de freio
    P('pretob',*caixa((.080,.462,.700),(.046,.115,.058),.014,2),lados=1); P('cromo',*caixa((.104,.462,.700),(.004,.060,.022),.001,1),lados=1)
    # paralama
    f=lambda x,y,z: smax(smax(np.abs(np.sqrt((y-.345)**2+(z-.82)**2)-(.383-.55*np.abs(x)**2*4.5))-.0042,np.abs(x)-.062,.006),smax(np.arctan2(z-.82,y-.345)-(.66-3.2*x*x),-1.02-np.arctan2(z-.82,y-.345),.01)*.38,.006)
    c.sol('guidao','pint',f,(-.08,.42,.38),(.08,.80,1.24),.0055,1500)
    P('preto',*fita(linha([(.074,.600,.905),(.098,.560,.815),(.098,.520,.790)],4),.040,.008,6,cima=(0,0,1)),lados=1)
    # mesa, guidão, manoplas, manetes, protetores de mão
    g=linha([(0,1.215,.315),(.070,1.215,.315),(.150,1.232,.322),(.240,1.245,.312),(.330,1.232,.290),(.440,1.212,.262)],5); P('cinza',*tubo(g[:-7],.0130,10),lados=1); P('cinza',*caixa((.040,1.185,.318),(.030,.060,.045),.008,2),lados=1)
    h=[g[i] for i in range(len(g)-8,len(g))]; P('preto',*tubo(h,[.0172,.0182,.0172,.0182,.0172,.0182,.0172,.0165],12),lados=1); P('preto',*caixa((.312,1.236,.300),(.055,.040,.046),.010,2),lados=1); P('cinza',*torno([(.0165,0),(.0165,.018),(.010,.022)],12,'x',tuple(g[-1])),lados=1)
    P('cinza',*fita(linha([(.300,1.232,.335),(.350,1.226,.352),(.430,1.208,.335),(.470,1.200,.315)],4),.013,.007,6),lados=1); P('pretob',*caixa((-.262,1.285,.345),(.052,.042,.048),.012,2))
    def mao(x,y,z): z0=.392-2.2*np.maximum(np.abs(x-.38)-.03,0)**2-1.1*(y-1.215)**2; return smax(np.abs(z-z0)-.0045,poli([(.265,1.255),(.300,1.290),(.440,1.275),(.492,1.225),(.480,1.165),(.330,1.150),(.270,1.185)],x,y,.02),.006)
    c.sol('guidao','preto',mao,(.25,1.13,.29),(.51,1.31,.42),.006,500,lados=1); P('preto',*tubo(linha([(.462,1.208,.262),(.500,1.212,.300),(.480,1.215,.360),(.380,1.215,.388),(.270,1.222,.350)],5),.0080,7),lados=1)
    # painel e retrovisores
    P('pretob',*caixa((0,1.225,.420),(.215,.128,.022),.012,2)); P('preto',*fita([(0,1.17,.40),(0,1.10,.36)],.05,.02,8,cima=(1,0,0))); P('preto',*tubo(linha([(.262,1.248,.312),(.300,1.330,.318),(.345,1.385,.305)],4),.0062,7),lados=1)
    def esp(x,y,z): return cx(x,y,z,(.378,1.402,.302),(.128,.078,.040),.018)+.0
    c.sol('guidao','preto',esp,(.30,1.35,.27),(.46,1.46,.34),.005,500,lados=1); P('cromo',*caixa((.378,1.402,.2805),(.108,.060,.003),.0012,1),lados=1)
    for s in(-1,1): P('preto',*tubo(linha([(s*.255,1.232,.335),(s*.16,1.19,.415),(s*.08,1.10,.40),(s*.05,.99,.345)],5),.0048,5))
    P('preto',*tubo(linha([(-.262,1.262,.355),(-.17,1.18,.430),(-.11,.98,.440),(-.112,.70,.62),(-.095,.52,.69)],6),.0045,5))
def roda1(R,L,n=34,disc=1,cor=0):
    w=[]; y=L/2; r0=R*.755; add=lambda q,mt,ang=30: w.append((*nplano(*q,ang=ang),mt)); ar=X(-1.25,1.25,11); cw=y*1.0; per=[(r0*1.0,-y*.60)]+[(R-.048+np.cos(t)*.0445 if 0 else r0+(R-r0-.006)*np.cos(t*.92)**.62,np.sin(t)/np.sin(1.25)*y*1.02) for t in ar]+[(r0*1.0,y*.60)]
    add(torno(per,44,'x'),'pneu')
    # borrachudo: gomos alternados
    N=30 if L<.12 else 28
    for i in range(N):
        for k,(x0,tw) in enumerate(((0,.030),(.44,.026),(.80,.020)) if L<.12 else((0,.038),(.42,.040),(.80,.030))):
            for s in((1,) if k==0 else(1,-1)):
                a=2*np.pi*(i+.5*(k%2)+(.25*s if k else 0))/N; xx=s*x0*y; dr=(r0+(R-r0-.006)*np.cos(np.arcsin(min(1,abs(xx)/y/1.02*np.sin(1.25)))*.92)**.62); v,f=caixa((0,0,0),(tw,.016,2*np.pi*R/N*.56),0,1); an=s*(abs(xx)/y)**2*.75; ca,sa=np.cos(-an),np.sin(-an); v=np.stack([v[:,0]*ca-v[:,1]*sa+xx,v[:,0]*sa+v[:,1]*ca+dr,v[:,2]],1); ca,sa=np.cos(a),np.sin(a); v=np.stack([v[:,0],v[:,1]*ca-v[:,2]*sa,v[:,1]*sa+v[:,2]*ca],1); w.append((*nplano(v,f,30),'pneu'))
    add(torno([(r0*.93,-y*.55),(r0*1.01,-y*.62),(r0*1.035,-y*.60),(r0*1.01,-y*.56),(r0*.985,-y*.40),(r0*.965,-y*.20),(r0*.965,y*.20),(r0*.985,y*.40),(r0*1.01,y*.56),(r0*1.035,y*.60),(r0*1.01,y*.62),(r0*.93,y*.55),(r0*.915,y*.2),(r0*.915,-y*.2),(r0*.93,-y*.55)],44,'x'),'liga')
    add(torno([(.0005,-y*.9-.01),(.030,-y*.9-.01),(.034,-y*.80),(.048,-y*.62),(.030,-y*.40),(.028,0),(.030,y*.40),(.048,y*.62),(.034,y*.80),(.030,y*.9+.01),(.0005,y*.9+.01)],22,'x'),'cinza')
    for i in range(n):
        s=1 if i%2 else -1; d=1 if (i//2)%2 else -1; a=2*np.pi*i/n; b=a+d*.55; add(tubo([(s*y*.58,np.cos(b)*.045,np.sin(b)*.045),(s*y*.18,np.cos(a)*r0*.925,np.sin(a)*r0*.925)],.0022,3),'cromo',90)
    for s in((1,-1) if disc==1 else(-1,)):
        r1=.150 if disc==1 else .125; x=s*(y*.62+.026 if disc==1 else y*.62+.012); add(torno([(r1*.74,x-.0022),(r1,x-.0022),(r1,x+.0022),(r1*.74,x+.0022),(r1*.74,x-.0022)],44,'x'),'aco')
        for i in range(6): a=2*np.pi*i/6; add(fita([(x,np.cos(a)*.046,np.sin(a)*.046),(x,np.cos(a+.22)*r1*.78,np.sin(a+.22)*r1*.78)],.018,.005,6,cima=(0,-np.sin(a),np.cos(a))),'liga')
        for i in range(20): a=2*np.pi*i/20; q=r1*(.82+.10*(i%2)); add(torno([(.0045,x+s*.0024),(.0005,x+s*.0026)],6,'x',(0,np.cos(a)*q,np.sin(a)*q)),'fresta')
    return w
def rodasM(c):
    c.EIXOS=(('rodaF',R,ZF),('rodaT',RT,ZR)); c.roda={'rodaF':roda1(R,LF,36,1),'rodaT':roda1(RT,LT,36,2)}
CAM=[((2.2,1.35,3.0),(0,.74,.05),58),((5.2,.95,0),(0,.74,.02),72),((-2.4,1.45,-3.0),(0,.74,-.08),58),((.5,1.15,3.6),(0,.80,.2),60)]
if __name__=='__main__':
    c=monta(float(sys.argv[1])); 
    for k,z,r in(('rodaF',ZF,R),('rodaT',ZR,RT)):
        print(k,sum(len(q[1]) for q in c.roda[k]))
        for v,f,n,mt in c.roda[k]: c.poe('rodas',mt,v+A([0,r,z]),f,n)
    print(c.tri()); print(c.conta()[:14]); previa(c.abre(),sys.argv[2],CAM,cor=(.50,.012,.012))
