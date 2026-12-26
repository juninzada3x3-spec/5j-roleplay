# Amazonas V6: picape média de cabine dupla, rebaixada. Desenho próprio
import sys; from monta import *
ZF,ZR,R=1.60,-1.66,.405; yR=R
capo=curva([(-2.8,1.215),(-1.1,1.205),(0,1.165),(1.0,1.135),(1.35,1.112),(2.0,1.078),(2.35,1.040),(2.6,.990)])
larg=curva([(-2.75,.958),(-2.2,.972),(-1.2,.978),(0,.978),(1.2,.978),(1.9,.968),(2.3,.940),(2.62,.905)])
perf=curva([(.18,-.050),(.30,-.022),(.44,-.008),(.62,.002),(.80,.002),(.93,-.008),(.985,-.004),(1.03,-.022),(1.12,-.044),(1.25,-.072)])
frz=curva([(.15,2.30),(.25,2.44),(.36,2.520),(.50,2.560),(.62,2.560),(.72,2.545),(.86,2.535),(1.0,2.505),(1.10,2.44)])
def arco(y,z,zc,n=2.9): return (np.abs(z-zc)**n+(np.maximum(y-yR,0)+np.maximum(yR-y,0)*.35)**n)**(1/n)
def lat(x,y,z):
    f=x-(larg(z)+perf(y)); q=ss(.50,.62,y)*(1-ss(.80,.95,y))*ss(-1.15,-.95,z)*(1-ss(.98,1.18,z)); f=f+.014*q
    for zc in(ZF,ZR): d=arco(y,z,zc); f=f-.030*ss(.60,.480,d)*ss(.22,.40,y)
    return f
def bow(ax): return .135*np.power(cl(ax/.97),2.6)+.10*ss(.72,1.0,ax)**2
def corpo(x,y,z):
    ax=np.abs(x); f=lat(ax,y,z); fr=(z-(frz(y)-bow(ax)))*.98
    topo=y-(capo(z)-.030*np.power(ax/.9,2.4)*ss(.9,1.4,z)+.014*ss(.40,.50,ax)*(1-ss(.66,.80,ax))*ss(1.0,1.3,z)*(1-ss(2.0,2.4,z)))
    tr=-(z+2.665-.020*(ax/.95)**2-.030*(1-ss(.30,.44,y))-.012*ss(1.02,1.16,y)); base=.240-y
    g=smax(f,topo,.075); g=smax(g,fr,.13); g=smax(g,tr,.10); return smax(g,base,.05)
def vidF(ax,y): return 1.075-(y-1.12)*1.18-.13*ax*ax
def ladoC(y): t=(y-1.15)/.57; return .922-.150*t-.045*t*t
def cabine(x,y,z):
    ax=np.abs(x); f=(ax-ladoC(y))*.96; fr=(z-vidF(ax,y))*.66; tr=-(z+1.045-.075*(y-1.15)/.57-.05*ax*ax); topo=y-(1.752-.045*(ax/.74)**2.6-.045*((z+.22)/.70)**2)
    g=smax(f,topo,.10); g=smax(g,fr,.060); g=smax(g,tr,.09); return smax(g,.95-y,.02)
def F0(x,y,z): return smin(corpo(x,y,z),cabine(x,y,z),.030)
GR=[(-.1,.985),(.58,.985),(.900,.985),(.958,.962),(.958,.850),(.915,.792),(.60,.792),(.56,.800),(-.1,.800)]; BO=[(-.1,.625),(.60,.625),(.70,.41),(.62,.36),(-.1,.36)]; CA=[(.745,.66),(.885,.66),(.90,.50),(.79,.42)]
def F(x,y,z):
    ax=np.abs(x); f=F0(x,y,z)
    for zc in(ZF,ZR): f=smax(f,-np.maximum(arco(y,z,zc)-.462,.56-ax),.012)
    c=np.maximum(np.maximum(ax-.80,.70-y),np.maximum(z+1.115,-2.585-z)); c=np.maximum(c,np.maximum(.52-arco(y,z,ZR),ax*0-9)); f=smax(f,-c,.02)
    f=smax(f,-np.maximum(poli(GR,ax,y,.025),2.455-bow(ax)-z),.012); f=smax(f,-np.maximum(poli(BO,ax,y,.03),2.42-z),.010); f=smax(f,-np.maximum(poli(CA,ax,y,.02),2.42-bow(ax)-z),.010)
    f=smax(f,-np.maximum(poli([(-.1,.90),(.27,.90),(.24,.74),(-.1,.74)],ax,y,.02),z+2.640),.006); return f
PF=[(1.115,.33),(1.150,.60),(1.130,1.10),(1.02,1.150),(.36,1.688),(.17,1.716),(.155,1.16),(.135,.33)]
PT=[(.127,.33),(.147,1.16),(.162,1.716),(-.72,1.690),(-.93,1.58),(-.985,1.20),(-1.035,1.02),(-1.10,.90),(-1.135,.80),(-1.16,.60),(-1.0,.33)]
VF=[(.965,1.185),(.375,1.645),(.225,1.668),(.215,1.195)]; VT=[(.095,1.200),(.100,1.672),(-.66,1.648),(-.835,1.54),(-.895,1.225)]
def monta(h):
    c=Carro(F,(0,.20,-2.80),(1.10,1.84,2.70),h); m=(c.v,c.f); k=(.012/h)**1.0; fr=.0030
    def tira(phi):
        nonlocal m; d,m=corta(*m,phi); return d
    # vidros, com moldura preta em volta
    for nome,P,r in(('porta0',VF,.022),('porta1',VT,.030)):
        g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r),np.maximum(.55,ladoC(y)-.040)-x)); c.pele(nome,'vidro',*g,420,fora=-.004,porta=1); g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r)-.016,np.maximum(.55,ladoC(y)-.052)-x)); c.pele(nome,'pretob',*g,900,porta=1)
    PB=lambda x,y: np.maximum(np.maximum(x-(ladoC(y)-.050),1.128-y),y-1.672)
    g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y),.25-z),cabine(x,y,z)-.006)); c.pele('corpo','vidro',*g,900,fora=-.003); g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y)-.016,.25-z),cabine(x,y,z)-.006)); c.pele('corpo','pretob',*g,900)
    PV=lambda x,y: poli([(-.1,1.27),(.78,1.27),(.665,1.64),(-.1,1.655)],x,y,.05)
    g=tira(lambda x,y,z:np.maximum(PV(x,y),z+.85)); c.pele('corpo','vidro',*g,500,fora=-.003); g=tira(lambda x,y,z:np.maximum(PV(x,y)-.016,z+.85)); c.pele('corpo','pretob',*g,600)
    # tudo que foi escavado
    g=tira(lambda x,y,z:F0(x,y,z)+.016); cg,resto=corta(*g,lambda x,y,z:2.2-z); c.pele('corpo','pretob',*cg,3000); c.pele('corpo','preto',*resto,2600)
    # lanterna que abraça o canto
    LA=[(.800,1.150),(1.2,1.150),(1.2,.800),(.835,.800),(.835,.905),(.800,.930)]; PL=lambda x,y,z:np.maximum(poli(LA,x,y,.012),z+2.47); g=tira(PL); a,g=corta(*g,lambda x,y,z:np.maximum(np.minimum(np.abs(poli(LA,x,y,.012)+.026)-.008,np.maximum(np.abs(y-.975)-.008,poli(LA,x,y,.012)+.02)),z+2.50)); c.pele('corpo','lled',*a,900,fora=.001); b,g=corta(*g,lambda x,y,z:np.maximum(np.abs(y-.865)-.030,poli(LA,x,y,.012)+.034)); c.pele('corpo','re',*b,120); c.pele('corpo','lant',*g,900); g=tira(lambda x,y,z:PL(x,y,z)-.006); c.pele('corpo','fresta',*g,500,fora=-.008)
    # portas
    for nome,P in(('porta0',PF),('porta1',PT)):
        phi=lambda x,y,z:np.maximum(poli(P,z,y,.035),np.where(y>1.17,np.maximum(.45,ladoC(y)-.060),.45)-x); g=tira(lambda x,y,z:phi(x,y,z)+fr); s,g=corta(*g,lambda x,y,z:y-.338); c.pele(nome,'pint',*g,5200,porta=1); c.pele(nome,'preto',*s,300,porta=1); g=tira(lambda x,y,z:phi(x,y,z)-fr); c.pele('corpo','fresta',*g,1100,fora=-.014)
    # capô, para-choques, tampa
    CP=lambda x,y,z:np.maximum(poli([(-.2,2.385),(.45,2.365),(.76,2.27),(.845,2.02),(.850,1.35),(.800,1.085),(-.2,1.140)],x,z,.05),.93-y); m=c.risca(m,CP,fr,900,.012)
    fr_,m=corta(*m,lambda x,y,z:2.07-z); fr_=c.risca(fr_,lambda x,y,z:y-.745,fr,300); m=junta(m,fr_); TP=lambda x,y,z:np.maximum(poli([(-.2,1.5),(.788,1.5),(.788,.60),(-.2,.60)],x,y,.02),z+2.40); m=c.risca(m,TP,fr,700,.012)
    # plástico de baixo
    g=tira(lambda x,y,z:np.maximum(y-.338,np.minimum(2.12-z,np.maximum(z-1.2,-1.2-z)))); c.pele('corpo','preto',*g,900)
    g=tira(lambda x,y,z:np.maximum(y-.60,z+2.30)); c.pele('corpo','preto',*g,900)
    c.pele('corpo','pint',*m,17000)
    detalhes(c); return c
def zf(x,y,d=0): return float(frz(A([y]))[0]-bow(A([abs(x)]))[0]-d)
def detalhes(c):
    P=c.poe; X=lambda a,b,n=9:np.linspace(a,b,n)
    P('corpo','preto',*caixa((0,.80,.93),(1.66,.60,.02),.004,1)); P('corpo','preto',*caixa((0,1.082,.80),(1.62,.018,.36),.004,1))
    # grade: três lâminas largas e colmeia atrás; barra fina de luz ligando os faróis
    for i,y in enumerate((.838,.892,.946)): P('corpo','cinza' if i!=1 else 'cromo',*fita([(x,y,zf(x,y,.030)) for x in X(-.565,.565,17)],.026,.030))
    for i in range(-9,10): x=i*.060; P('corpo','preto',*fita([(x,.815,zf(x,.815,.066)),(x,.970,zf(x,.970,.066))],.008,.02,6,cima=(1,0,0)))
    lo=[(-.095,.892),(0,.930),(.095,.892),(0,.854)]; P('corpo','pretob',*fita([(-.085,.892,zf(0,.89,.004)),(0,.892,zf(0,.89,-.008)),(.085,.892,zf(0,.89,.004))],[.012,.066,.012],.022,8,2.)); P('corpo','cromo',*tubo([(a,b,zf(0,.89,-.004 if a==0 else .004)) for a,b in lo],.0055,6,True)); P('corpo','cromo',*fita([(-.045,.892,zf(0,.89,-.010)),(.045,.892,zf(0,.89,-.010))],.010,.010,8))
    # faróis: dois projetores e o contorno aceso em C
    for x,r in((.665,.034),(.755,.034)):
        z=zf(x,.895,.050); P('corpo','cromo',*torno([(r*1.25,.012),(r*1.12,.026),(r*1.02,.010)],26,'z',(x,.893,z)),lados=1); P('corpo','farol',*torno([(r*1.02,.008),(r*.92,.022),(r*.66,.032),(r*.33,.037),(.0005,.038)],24,'z',(x,.893,z)),lados=1)
    P('corpo','lz',*fita([(x,y,zf(x,y,.028)) for x,y in [(.600,.968),(.70,.968),(.80,.967),(.880,.964),(.915,.950),(.926,.925),(.926,.880),(.918,.838),(.895,.815),(.85,.808),(.80,.808)]],.013,.012),lados=1); P('corpo','seta',*fita([(x,.838,zf(x,.838,.032)) for x in X(.610,.775,5)],.012,.012),lados=1)
    # boca de baixo: aletas, aplique de alumínio, neblina
    for y in(.415,.465,.515,.565): P('corpo','preto',*fita([(x,y,2.462) for x in X(-.62,.62,5)],.012,.030))
    P('corpo','cinza',*fita([(x,.300,zf(x,.300,.012)) for x in X(-.66,.66,15)],.085,.026,10,5)); P('corpo','pretob',*fita([(x,.352,zf(x,.352,-.006)) for x in X(-.70,.70,15)],.018,.030,8))
    P('corpo','lz',*fita([(x,.60,zf(x,.60,.085)) for x in X(.785,.870,4)],.020,.014),lados=1); P('corpo','cinza',*fita([(x,.655,zf(x,.655,.004)) for x in X(.765,.885,5)],.010,.016,8),lados=1)
    # maçanetas, retrovisores, estribo
    for n,z in(('porta0',.30),('porta1',-.83)):
        y=1.045; x0=lambda q,yy=y:float(larg(A([q]))[0]+perf(A([yy]))[0]); ps=suave([(x0(z-.09)-.004,y,z-.095),(x0(z)+.022,y+.002,z-.05),(x0(z)+.022,y+.002,z+.05),(x0(z+.09)-.004,y,z+.095)],5); v,f=fita(ps,.024,.014,10); v,f,nn=nplano(v,f)
        for l,(a,b,q) in(('E',(v,f,nn)),('D',(v*A([-1,1,1]),f[:,::-1],nn*A([-1,1,1])))): P(n+l,'pint',a,b,q)
        v,f=fita([(x0(z)-.004,y-.002,z-.075),(x0(z)-.004,y-.002,z+.075)],.040,.012,10); v,f,nn=nplano(v,f)
        for l,(a,b,q) in(('E',(v,f,nn)),('D',(v*A([-1,1,1]),f[:,::-1],nn*A([-1,1,1])))): P(n+l,'preto',a,b,q)
    def rt(x,y,z): u=x-1.075; q=cx(x,y,z,(1.075,1.245,.885),(.225,.165,.115),.050); q=smax(q,(z-(.955-.35*u*u-.25*(y-1.245)**2)),.03); return q
    v,f,n=solido(rt,(.90,1.12,.79),(1.24,1.38,.99),.008,1500)
    for l,s in(('E',1),('D',-1)):
        a=v*A([s,1,1]); b=f if s>0 else f[:,::-1]; nn=n*A([s,1,1]); P('porta0'+l,'pint',a,b,nn)
        def pp(m,q): q=q[0]*A([s,1,1]),(q[1] if s>0 else q[1][:,::-1]); P('porta0'+l,m,*q)
        pp('preto',fita(suave([(.90,1.165,.945),(.955,1.180,.930),(1.02,1.190,.905)],4),.050,.050,10)); pp('cromo',caixa((1.078,1.248,.8275),(.180,.130,.006),.003)); pp('seta',fita([(1.10,1.198,.938),(1.175,1.205,.908)],.010,.012,8))
    P('corpo','preto',*fita([(1.000,.318,z) for z in X(-1.02,1.02,7)],.120,.034,8,4,cima=(1,0,0)),lados=1); P('corpo','cinza',*fita([(1.062,.322,z) for z in X(-1.00,1.00,5)],.022,.030,8),lados=1)
    # teto: barras, antena; para-brisa: limpadores
    P('corpo','cinza',*fita(suave([(.672,1.700,.16),(.670,1.738,.08),(.668,1.752,-.2),(.668,1.742,-.62),(.670,1.690,-.74)],6),.022,.032,10),lados=1)
    v,f,n=solido(lambda x,y,z:np.maximum((np.abs(x)/.020)**2+0*y+((z+.70+(y-1.73)*.55)/(.075*(1-cl((y-1.735)/.075)*.75)))**2-1,y-1.795)*.02,(-.03,1.70,-.86),(.03,1.80,-.60),.006,500); P('corpo','pretob',v,f,n)
    for x0,x1 in((.62,.04),(-.03,-.60)): P('corpo','preto',*fita([(x,y,float(vidF(A([x]),A([y]))[0])+.014) for x,y in suave([(x0,1.140),(mis(x0,x1,.5),1.165),(x1,1.180)],5)],.012,.012,6))
    # caçamba: borda, forro com nervuras, santantônio
    yb=lambda z:float(capo(A([z]))[0])
    P('corpo','preto',*fita([(.852,yb(z)+.004,z) for z in X(-2.60,-1.10,7)],.105,.022,8,4,cima=(1,0,0)),lados=1); P('corpo','preto',*fita([(x,1.214,-2.622) for x in X(-.80,.80,5)],.022,.075,10,4))
    for x in X(-.70,.70,13): P('corpo','preto',*caixa((x,.704,-1.85),(.045,.018,1.42),.006,1))
    b=suave([(.735,1.21,-1.98),(.728,1.36,-1.70),(.715,1.60,-1.36),(.66,1.690,-1.22),(.40,1.712,-1.17),(0,1.716,-1.16),(-.40,1.712,-1.17),(-.66,1.690,-1.22),(-.715,1.60,-1.36),(-.728,1.36,-1.70),(-.735,1.21,-1.98)],7); P('corpo','pretob',*tubo(b,.036,14)); P('corpo','pretob',*tubo(suave([(.722,1.47,-1.54),(.724,1.36,-1.32),(.730,1.215,-1.20)],5),.026,12),lados=1)
    # traseira: degrau do para-choque, puxador, frisos, escape duplo
    P('corpo','cinza',*fita([(x,.560,-2.725+.03*(abs(x)/.9)**3) for x in X(-.90,.90,13)],.085,.090,12,4)); P('corpo','preto',*fita([(x,.604,-2.735) for x in X(-.34,.34,3)],.010,.080,8)); P('corpo','pretob',*fita([(x,.945,-2.664) for x in X(-.13,.13,3)],.030,.014,8))
    P('corpo','lled',*fita([(x,1.200,-2.645) for x in X(-.16,.16,3)],.010,.012,6)); P('corpo','cinza',*fita([(x,1.110,-2.657) for x in X(-.74,.74,9)],.014,.008,8))
    for x in(.60,.70): P('corpo','cromo',*torno([(.036,0),(.040,-.075),(.034,-.078),(.031,-.01)],20,'z',(x,.375,-2.62)),lados=1)
def rodas(c):
    W=roda(R,.275,.755,6,'dupla'); print('roda',sum(len(q[1]) for q in W)); c.roda=W; c.XR=.872; c.R=R; c.EIXOS=(ZF,ZR)
    for zc in(ZF,ZR):
        for s in(1,-1):
            for v,f,n,mt in W: c.poe('rodas',mt,v*A([s,1,1])+A([s*.872,R,zc]),f if s>0 else f[:,::-1],n*A([s,1,1]))
CAM=[((4.6,1.45,6.2),(0,.78,.15),62),((11,1.0,0),(0,.86,-.04),70),((-4.6,1.8,-6.2),(0,.82,-.2),62),((0,1.0,10.5),(0,.86,0),92)]
if __name__=='__main__':
    c=monta(float(sys.argv[1])); rodas(c); print(c.tri()); print(c.conta()[:16]); previa(c.abre(),sys.argv[2],[CAM[int(i)] for i in sys.argv[3]] if len(sys.argv)>3 else CAM)
