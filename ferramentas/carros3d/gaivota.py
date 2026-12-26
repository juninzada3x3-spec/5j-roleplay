# Gaivota GTS: hatch esportivo rebaixado. Desenho próprio
import sys; from monta import *
ZF,ZR,R=1.31,-1.32,.332; yR=R
capo=curva([(-2.2,1.02),(-1.2,.985),(0,.945),(.9,.925),(1.1,.905),(1.5,.845),(1.8,.775),(2.0,.715),(2.15,.65)])
larg=curva([(-2.15,.800),(-1.9,.868),(-1.5,.902),(-1.0,.906),(0,.902),(1.0,.904),(1.5,.900),(1.8,.878),(2.15,.82)])
perf=curva([(.10,-.075),(.18,-.040),(.28,-.012),(.42,.000),(.58,.000),(.72,-.010),(.775,-.006),(.82,-.026),(.90,-.052),(1.05,-.100)])
frz=curva([(.10,1.98),(.17,2.055),(.28,2.095),(.42,2.105),(.52,2.095),(.60,2.070),(.68,2.030),(.76,1.96),(.85,1.85)])
trz=curva([(.10,-1.92),(.20,-2.02),(.34,-2.070),(.50,-2.075),(.58,-2.050),(.62,-2.035),(.80,-2.030),(.92,-2.000),(1.02,-1.93)])
def arco(y,z,zc,n=2.25): return (np.abs(z-zc)**n+(np.maximum(y-yR,0)+np.maximum(yR-y,0)*.35)**n)**(1/n)
def lat(x,y,z):
    f=x-(larg(z)+perf(y)); f=f+.015*ss(.26,.36,y)*(1-ss(.60,.74,y))*ss(-.95,-.75,z)*(1-ss(.72,.95,z))
    # vinco que sobe para trás
    l=.700+.030*(.9-z)/1.8; f=f-.007*np.where(y<l,np.exp(-(l-y)/.016),np.exp(-(y-l)/.075))*ss(-1.9,-1.6,z)*(1-ss(.9,1.3,z))
    for zc in(ZF,ZR): d=arco(y,z,zc); f=f-.026*ss(.50,.385,d)*ss(.18,.34,y)
    return f
def bow(ax): return .235*np.power(cl(ax/.90),2.5)+.13*ss(.62,.90,ax)**2
def bowT(ax): return .120*np.power(cl(ax/.90),2.6)+.14*ss(.66,.90,ax)**2
def corpo(x,y,z):
    ax=np.abs(x); f=lat(ax,y,z); fr=(z-(frz(y)-bow(ax)))*.95
    topo=y-(capo(z)-.060*np.power(ax/.88,2.4)*ss(.8,1.4,z)+.013*ss(.34,.42,ax)*(1-ss(.62,.78,ax))*ss(.95,1.2,z)*(1-ss(1.6,1.95,z))); tr=-(z-(trz(y)+bowT(ax))); base=.155-y
    g=smax(f,topo*.96,.070); g=smax(g,fr,.11); g=smax(g,tr,.09); return smax(g,base,.04)
def vidF(ax,y): return 1.020-(y-.925)*1.70-.17*ax*ax
def ladoC(y): t=(y-.95)/.40; return .850-.165*t-.050*t*t
def vidT(y): return -1.955+(np.maximum(y-.98,-.3))*.66
def cabine(x,y,z):
    ax=np.abs(x); f=(ax-ladoC(y))*.93; fr=(z-vidF(ax,y))*.51; tr=-(z-(vidT(y)+.12*ax*ax))*.83; topo=y-(1.412-.050*(ax/.66)**2.4-np.where(z>-.10,.052*((z+.10)/.80)**2,.058*((z+.10)/1.50)**2))
    g=smax(f,topo,.085); g=smax(g,fr,.052); g=smax(g,tr,.075); return smax(g,.75-y,.02)
def F0(x,y,z): return smin(corpo(x,y,z),cabine(x,y,z),.035)
FA=[(.50,.655),(.50,.590),(.60,.570),(.80,.600),(.95,.660),(.95,.735),(.80,.712),(.62,.678)]; GR=[(-.1,.650),(.485,.650),(.485,.596),(-.1,.590)]; BO=[(-.1,.500),(.50,.500),(.60,.255),(.50,.215),(-.1,.215)]; CA=[(.665,.470),(.80,.490),(.835,.300),(.69,.250)]
def cava(f,f0,P,ax,y,prof,lim,r=.015,k=.010): return smax(f,-np.maximum(np.maximum(poli(P,ax,y,r),-f0-prof),lim),k)
def F(x,y,z):
    ax=np.abs(x); f0=F0(x,y,z); f=f0
    for zc in(ZF,ZR): f=smax(f,-np.maximum(arco(y,z,zc)-.372,.52-ax),.010)
    f=cava(f,f0,FA,ax,y,.030,1.40-z); f=cava(f,f0,GR,ax,y,.035,1.6-z); f=cava(f,f0,BO,ax,y,.080,1.6-z,.03); f=cava(f,f0,CA,ax,y,.050,1.5-z,.02)
    f=cava(f,f0,[(-.1,.430),(.52,.430),(.60,.165),(-.1,.10)],ax,y,.035,z+1.8,.02); f=cava(f,f0,[(-.1,.735),(.27,.735),(.25,.600),(-.1,.600)],ax,y,.018,z+1.8,.015); return f
PF=[(.985,.185),(1.000,.40),(.985,.86),(.900,.955),(.330,1.330),(.105,1.372),(.085,.95),(.065,.185)]
PT=[(.057,.185),(.077,.95),(.097,1.372),(-.62,1.352),(-.94,1.185),(-1.02,.985),(-1.00,.80),(-.985,.68),(-.93,.50),(-.90,.185)]
VF=[(.855,.985),(.318,1.302),(.160,1.322),(.140,.985)]; VT=[(.020,.988),(.040,1.325),(-.56,1.305),(-.800,1.180),(-.875,1.020)]; VQ=[(-.965,1.035),(-.905,1.165),(-1.09,1.150),(-1.27,1.060)]
LA=[(.40,.905),(.95,.925),(.95,.795),(.86,.780),(.52,.800)]
def monta(h):
    c=Carro(F,(0,.10,-2.20),(1.02,1.50,2.24),h); m=(c.v,c.f); fr=.0026
    def tira(phi):
        nonlocal m; d,m=corta(*m,phi); return d
    for nome,P,r in(('porta0',VF,.020),('porta1',VT,.028)):
        g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r),np.maximum(.45,ladoC(y)-.040)-x)); c.pele(nome,'vidro',*g,420,fora=-.003,porta=1); g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r)-.014,np.maximum(.45,ladoC(y)-.052)-x)); c.pele(nome,'pretob',*g,900,porta=1)
    g=tira(lambda x,y,z:np.maximum(poli(VQ,z,y,.025),.45-x)); c.pele('corpo','pretob',*g,300)
    PB=lambda x,y: np.maximum(np.maximum(x-(ladoC(y)-.046),.945-y),y-1.338)
    g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y),.10-z),cabine(x,y,z)-.006)); c.pele('corpo','vidro',*g,900,fora=-.003); g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y)-.014,.10-z),cabine(x,y,z)-.006)); c.pele('corpo','pretob',*g,900)
    PV=lambda x,y: poli([(-.1,1.010),(.70,1.010),(.590,1.305),(-.1,1.318)],x,y,.05)
    g=tira(lambda x,y,z:np.maximum(PV(x,y),z+1.40)); c.pele('corpo','vidro',*g,600,fora=-.003); g=tira(lambda x,y,z:np.maximum(PV(x,y)-.016,z+1.40)); c.pele('corpo','pretob',*g,600)
    g=tira(lambda x,y,z:F0(x,y,z)+.010); a,b=corta(*g,lambda x,y,z:1.55-z); c.pele('corpo','pretob',*a,3000); c.pele('corpo','preto',*b,2000)
    # lanternas com desenho aceso, ligadas por uma barra fina na tampa
    PL=lambda x,y,z:np.maximum(poli(LA,x,y,.015),z+1.62); g=tira(PL); q=lambda x,y:poli(LA,x,y,.015); a,g=corta(*g,lambda x,y,z:np.maximum(np.minimum(np.abs(q(x,y)+.024)-.0075,np.maximum(np.abs(np.abs(y-.857-.02*(x-.6))-.0)-.006,q(x,y)+.02)),z+1.70)); c.pele('corpo','lled',*a,900,fora=.001); b,g=corta(*g,lambda x,y,z:np.maximum(q(x,y)+.034,x-.60)); c.pele('corpo','re',*b,120); c.pele('corpo','lant',*g,900); g=tira(lambda x,y,z:PL(x,y,z)-.005); c.pele('corpo','fresta',*g,500,fora=-.006)
    for nome,P in(('porta0',PF),('porta1',PT)):
        phi=lambda x,y,z:np.maximum(poli(P,z,y,.030),np.where(y>.97,np.maximum(.42,ladoC(y)-.060),.42)-x); g=tira(lambda x,y,z:phi(x,y,z)+fr); c.pele(nome,'pint',*g,2800,porta=1); g=tira(lambda x,y,z:phi(x,y,z)-fr); c.pele('corpo','fresta',*g,900,fora=-.012)
    CP=lambda x,y,z:np.maximum(poli([(-.2,1.945),(.40,1.915),(.62,1.83),(.735,1.60),(.765,1.20),(.735,.985),(-.2,1.045)],x,z,.05),.66-y); m=c.risca(m,CP,fr,900)
    TP=lambda x,y,z:np.maximum(poli([(-.2,1.375),(.625,1.360),(.790,.99),(.770,.70),(.62,.565),(-.2,.565)],x,y,.05),z+1.42); m=c.risca(m,TP,fr,1000)
    q_,m=corta(*m,lambda x,y,z:np.maximum(z+1.66,.74-x)); q_=c.risca(q_,lambda x,y,z:y-.700,fr,200); m=junta(m,q_)
    g=tira(lambda x,y,z:np.maximum(y-.200,np.minimum(1.68-z,np.maximum(z-.95,-.95-z)))); c.pele('corpo','pretob',*g,900); g=tira(lambda x,y,z:np.maximum(y-.215,z+1.66)); c.pele('corpo','pretob',*g,500)
    c.pele('corpo','pint',*m,10500); detalhes(c); return c
def zf(x,y,d=0): return float(frz(A([y]))[0]-bow(A([abs(x)]))[0]-d)
def zt(x,y,d=0): return float(trz(A([y]))[0]+bowT(A([abs(x)]))[0]-d)
def detalhes(c):
    P=c.poe; X=lambda a,b,n=9:np.linspace(a,b,n)
    P('corpo','cinza',*fita([(x,.622,zf(x,.622,.012)) for x in X(-.475,.475,15)],.012,.020)); P('corpo','lz',*fita([(x,.646,zf(x,.646,.004)) for x in X(-.48,.48,15)],.006,.010,6))
    P('corpo','cromo',*fita([(-.055,.690,1.985),(0,.690,1.992),(.055,.690,1.985)],[.010,.030,.010],.012,8,2.))
    P('corpo','preto',*caixa((0,.58,.87),(1.50,.62,.02),.004,1)); P('corpo','preto',*caixa((0,.890,.72),(1.46,.018,.36),.004,1))
    # faróis: projetor de LED, filete e pisca
    for x,y,r in((.645,.630,.026),(.735,.645,.026)): z=zf(x,y,.034); P('corpo','cromo',*torno([(r*1.3,.006),(r*1.14,.022),(r*1.02,.006)],22,'z',(x,y,z)),lados=1); P('corpo','farol',*torno([(r*1.02,.004),(r*.9,.018),(r*.62,.027),(.0005,.032)],20,'z',(x,y,z)),lados=1)
    P('corpo','lz',*fita([(x,y,zf(x,y,.012)) for x,y in suave([(.520,.603),(.60,.586),(.70,.594),(.80,.616),(.865,.640)],5)],.011,.012,8),lados=1); P('corpo','lz',*fita([(x,y,zf(x,y,.014)) for x,y in suave([(.520,.640),(.62,.662),(.72,.680),(.82,.700)],5)],.006,.010,6),lados=1)
    # boca em colmeia
    s3=.044
    for i in range(-11,12):
        for j in range(4):
            x=i*s3*1.0+(j%2)*s3*.5; y=.255+j*.060
            if abs(x)>.50+(.50-y)*.30 or y>.485: continue
            P('corpo','preto',*tubo([(x+np.cos(a)*.0245,y+np.sin(a)*.0320,zf(x,y,.045)) for a in np.linspace(np.pi/6,2*np.pi+np.pi/6,6,endpoint=False)],.0040,3,True),ang=80)
    P('corpo','pretob',*fita([(x,.168,zf(x,.17,-.030)) for x in X(-.70,.70,19)],.070,.014,8,3,cima=(0,0,1))); P('corpo','cinza',*fita([(x,.182,zf(x,.19,-.004)) for x in X(-.66,.66,17)],.012,.010,6)); P('corpo','lz',*fita([(x,.415+.12*(x-.68),zf(x,.415,.024)) for x in X(.690,.800,4)],.010,.010,6),lados=1)
    for y in(.36,.31): P('corpo','preto',*fita([(x,y,zf(x,y,.030)) for x in X(.68,.82,4)],.012,.014,6),lados=1)
    for n,z in(('porta0',.24),('porta1',-.72)):
        y=.835; x0=lambda q,yy=y:float(larg(A([q]))[0]+perf(A([yy]))[0]); v,f,nn=nplano(*fita(suave([(x0(z-.09)-.004,y,z-.095),(x0(z)+.020,y+.002,z-.05),(x0(z)+.020,y+.002,z+.05),(x0(z+.09)-.004,y,z+.095)],4),.022,.013,10))
        for l,k in(('E',1),('D',-1)): P(n+l,'pint',v*A([k,1,1]),f if k>0 else f[:,::-1],nn*A([k,1,1]))
        v,f,nn=nplano(*fita([(x0(z)-.004,y-.002,z-.075),(x0(z)-.004,y-.002,z+.075)],.036,.010,8))
        for l,k in(('E',1),('D',-1)): P(n+l,'preto',v*A([k,1,1]),f if k>0 else f[:,::-1],nn*A([k,1,1]))
    def rt(x,y,z): u=x-.985; q=cx(x,y,z,(.985,1.045,.755),(.205,.125,.120),.052); return smax(q,(z-(.822-.9*u*u-.8*(y-1.045)**2-.25*np.maximum(u,0))),.03)
    v,f,n=solido(rt,(.84,.95,.67),(1.12,1.14,.85),.0065,1300)
    for l,k in(('E',1),('D',-1)):
        e=A([k,1,1]); o=(lambda q:q) if k>0 else (lambda q:q[:,::-1]); P('porta0'+l,'pretob',v*e,o(f),n*e)
        for mt,q in(('preto',fita(suave([(.815,.965,.800),(.870,.985,.795),(.930,1.005,.780)],4),.040,.050,8)),('cromo',caixa((.988,1.046,.6955),(.165,.092,.006),.003)),('seta',fita([(1.00,1.030,.822),(1.080,1.036,.785)],.009,.010,6))): P('porta0'+l,mt,q[0]*e,o(q[1]))
    # saia lateral, aerofólio, difusor, escape, antena, limpadores
    P('corpo','pretob',*fita([(.905,.172,z) for z in X(-.96,.94,7)],.060,.040,8,4,cima=(1,0,0)),lados=1); P('corpo','cinza',*fita([(.937,.176,z) for z in X(-.92,.90,3)],.012,.012,6),lados=1)
    P('corpo','pretob',*fita(suave([(-.640,1.318,-1.63),(-.54,1.346,-1.690),(-.28,1.362,-1.715),(0,1.366,-1.720),(.28,1.362,-1.715),(.54,1.346,-1.690),(.640,1.318,-1.63)],4),.240,.026,8,4,cima=(0,.10,1))); P('corpo','lled',*fita([(x,1.350,-1.838) for x in X(-.14,.14,3)],.008,.008,6))
    for x in(-.42,-.21,0,.21,.42): P('corpo','pretob',*caixa((x,.205,-1.985),(.012,.120,.150),.004,1))
    P('corpo','pretob',*fita([(x,.160,zt(x,.17,-.030)) for x in X(-.60,.60,11)],.120,.012,8,3,cima=(0,0,1)))
    for x in(.585,.695): P('corpo','cromo',*torno([(.041,.02),(.045,-.058),(.038,-.062),(.034,.0)],22,'z',(x,.262,zt(x,.26,-.02)-.0)),lados=1)
    P('corpo','lled',*fita([(x,.850,zt(x,.85,.003)) for x in X(-.40,.40,9)],.010,.008,6)); P('corpo','pretob',*fita([(x,.850,zt(x,.85,.001)) for x in X(-.41,.41,9)],.030,.008,6)); P('corpo','cromo',*fita([(-.045,.905,zt(0,.90,.006)),(0,.905,zt(0,.90,.010)),(.045,.905,zt(0,.90,.006))],[.008,.024,.008],.010,8,2.))
    v,f,n=solido(lambda x,y,z:np.maximum((np.abs(x)/.018)**2+((z+1.28+(y-1.34)*.55)/(.070*(1-cl((y-1.34)/.066)*.75)))**2-1,y-1.420)*.02,(-.03,1.31,-1.42),(.03,1.43,-1.18),.006,400); P('corpo','pretob',v,f,n)
    for x0,x1 in((.58,.03),(-.02,-.55)): P('corpo','preto',*fita([(x,y,float(vidF(A([x]),A([y]))[0])+.016) for x,y in suave([(x0,.955),(mis(x0,x1,.5),.975),(x1,.985)],5)],.011,.011,6))
def rodas(c):
    W=roda(R,.235,.775,10,'fina'); print('roda',sum(len(q[1]) for q in W)); c.roda=W; c.XR=.800; c.R=R; c.EIXOS=(ZF,ZR)
    for zc in(ZF,ZR):
        for s in(1,-1):
            for v,f,n,mt in W: c.poe('rodas',mt,v*A([s,1,1])+A([s*.800,R,zc]),f if s>0 else f[:,::-1],n*A([s,1,1]))
CAM=[((3.7,1.20,5.1),(0,.62,.10),62),((9,.85,0),(0,.68,0),72),((-3.7,1.45,-5.1),(0,.66,-.1),62),((0,.85,8.6),(0,.68,0),92)]
if __name__=='__main__':
    c=monta(float(sys.argv[1])); rodas(c); print(c.tri()); print(c.conta()[:16]); previa(c.abre(),sys.argv[2],[CAM[int(i)] for i in sys.argv[3]] if len(sys.argv)>3 else CAM,cor=(.50,.008,.012))
