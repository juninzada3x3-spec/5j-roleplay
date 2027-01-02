# Nakeds (Noturna 700, 600 e 900) e as 160 de rua (Beira e Carioca). Desenho nosso: sem marca, nome ou peça copiada.
# PROPORÇÃO de referência: naked média com entre-eixos ~1,40 m, banco ~0,80 m, cáster 65 a 66 graus, rodas 17" (120/70 e 180/55);
# 160 urbana com entre-eixos ~1,31 a 1,33 m, banco ~0,80 m, rodas 18" finas (80/100 e 100/90), um disco na frente, tambor atrás,
# motor de um cilindro a ar com aletas, dois amortecedores atrás e bagageiro.
# Posições do piloto (banco, guidão, pedaleiras) são as que cada moto já tinha (MO3 em jogo/frota3.js).
import numpy as np
from base import A, ss
from moto_base import *
import centauro, trilheira

_n=dict(pz=-.14,bico=1,malas=0,maos=0)
_p=dict(pz=-.14,bico=0,malas=0,maos=0,um_disco=1,sanfona=1,grosso=.82,cil=1)
CFG=dict(
    noturna7=dict(_n,R=.300,Rt=.315,Lf=.120,Lt=.180,zr=-.69,zf=.71,yb=.81,gui=(.41,1.065,.29),cil=2,cara='gota',quadro='trelica',rabo=-.022,raios=6,bico=0),
    noturna6=dict(_n,R=.305,Rt=.305,Lf=.120,Lt=.165,zr=-.70,zf=.72,yb=.795,gui=(.39,1.075,.28),cil=4,cara='seta',quadro='tubo',rabo=-.028,raios=5),
    noturna9=dict(_n,R=.312,Rt=.312,Lf=.120,Lt=.185,zr=-.70,zf=.73,yb=.825,gui=(.42,1.075,.28),cil=3,cara='olhos',quadro='viga',rabo=-.012,raios=5),
    carioca=dict(_p,R=.305,Rt=.305,Lf=.090,Lt=.115,zr=-.64,zf=.68,yb=.80,gui=(.37,1.045,.29),cara='mascara',raios=5,esporte=1),
    beira=dict(_p,R=.309,Rt=.309,Lf=.080,Lt=.100,zr=-.64,zf=.671,yb=.80,gui=(.35,1.03,.30),cara='redonda',raios=6,esporte=0))

def monta(nome,q=2):
    c=CFG[nome]; zr,zf,yb=c['zr'],c['zf'],c['yb']
    def warp(v):
        # a rabeta vem da superesportiva: ajusta entre-eixos, altura do banco e o bico da rabeta
        v=v.copy(); z=v[:,2].copy()
        v[:,2]=np.interp(z,[-1.4,-.70,0,.74,1.4],[-1.4+(zr+.70),zr,0,zf,1.4+(zf-.74)])
        v[:,1]+=(yb-.835)*ss(.30,.80,v[:,1])+c.get('rabo',0)*ss(-.25,-.80,z)*ss(.72,.86,v[:,1])
        return v
    m=Moto(q,None)
    if c['cil']>1:
        centauro.motor(m,c)
        if c['quadro']=='viga':
            # quadro de alumínio da superesportiva, com o cabeçote recuado até o garfo da naked
            def recua_(v): v=v.copy(); v[:,2]=np.interp(v[:,2],[-2,.10,.53,2],[-2,.10,.43,1.90]); return v
            m.warp=recua_; centauro.quadro(m,c); m.warp=None
        else: trelica(m,c)
        m.warp=warp; centauro.traseira(m,c); m.warp=None
        tanque(m,c); abas(m,c)
    else:
        motor160(m,c); quadro160(m,c); tanque160(m,c); traseira160(m,c)
    trilheira.apoios(m,c); trilheira.frente(m,c); farol(m,c); rodas(m,c)
    return m

# ---------- nakeds ----------
def trelica(m,c):
    cor='seg' if c['quadro']=='trelica' else 'preto'; yb=c['yb']; d=yb-.81
    m.lados=1
    alto=[(.045,.955+d,.360),(.118,.880+d,.180),(.140,.750+d,-.060),(.130,.600,-.200),(.112,.410,-.215)]
    baixo=[(.045,.860+d,.385),(.135,.740+d,.260),(.152,.630,.080),(.142,.540,-.110),(.128,.430,-.195)]
    m.tubo('corpo',cor,alto,.019,10); m.tubo('corpo',cor,baixo,.016,10)
    for a,b in((0,1),(1,1),(1,2),(2,2),(2,3),(3,3)):
        if c['quadro']=='trelica' or a==b: m.tubo('corpo',cor,[alto[a],baixo[b]],.012,8)
    for x,y,z in(alto[1],alto[2],baixo[2]): m.parafuso('corpo',(x+.017,y,z),(1,0,0),.007)
    m.solido('corpo','alum',[(-.27,.50),(-.17,.56),(-.14,.41),(-.20,.33),(-.28,.37)],.108,.134,.008)
    for z,y in((-.225,.49),(-.225,.385)): m.parafuso('corpo',(.134,y,z),(1,0,0),.010)
    m.tubo('corpo','preto',[(.100,.64,-.19),(.085,.78+d,-.42),(.062,.87+d,-.66)],.013,8)
    py=c['Rt']-.02
    m.tubo('corpo','preto',[(.108,py+.31,-.355),(.118,py+.19,-.43),(.122,py+.145,-.50),(.085,.86+d,-.54)],.011,8)
    m.lados=0
    m.cil('corpo','preto',(0,.905+d,.385),.036,.15,'y',18,.006)

def tanque(m,c):
    y0=c['yb']; f=1.06 if c['cil']==4 else (1.10 if c['cil']==3 else 1.)
    def L(pts): return [(x*f,y0+y,z) for x,y,z in pts]
    crista=L([(0,.015,-.115),(0,.085,-.040),(0,.190,.035),(0,.238,.130),(0,.235,.230),(0,.180,.325)])
    risca= L([(.030,.013,-.115),(.040,.083,-.040),(.050,.187,.035),(.056,.234,.130),(.054,.231,.230),(.044,.177,.325)])
    om=    L([(.072,.004,-.115),(.092,.060,-.035),(.140,.150,.040),(.168,.195,.135),(.165,.195,.235),(.120,.150,.330)])
    cint=  L([(.090,-.020,-.115),(.108,.000,-.030),(.165,.045,.045),(.200,.085,.140),(.190,.095,.240),(.140,.085,.340)])
    base=  L([(.082,-.050,-.115),(.092,-.045,-.030),(.110,-.035,.045),(.150,-.022,.145),(.158,-.015,.240),(.125,.010,.335)])
    m.faixa('corpo','seg',crista,risca,.002,26,2); m.faixa('corpo','pint',risca,om,.016,26,6); m.faixa('corpo','pint',om,cint,.022,26,6)
    m.faixa('corpo','preto',cint,base,.006,26,3); m.tubo('corpo','fresta',cint,.0035,5,lados=1)
    for i,fora in((0,(0,.6,.3)),(-1,(0,.6,-.1))):
        p=[crista[i],risca[i],om[i],cint[i],base[i]]; m.faixa('corpo','preto',p,[(x*.5,base[i][1]-.012,z) for x,y,z in p],0,8,2,fora=fora)
    t=crista[3][1]
    m.torno('corpo','alum',[(.052,-.012),(.052,.006),(.046,.012),(.032,.012),(.030,.007),(.0004,.009)],28,'y',(0,t-.002,.175))
    for i in range(6): a=i*np.pi/3; m.parafuso('corpo',(np.cos(a)*.041,t+.010,.175+np.sin(a)*.041),(0,1,0),.0048)
    if m.q: m.faixa('corpo','couro',L([(0,.092,-.038),(0,.196,.036),(0,.232,.105)]),L([(.032,.088,-.038),(.040,.192,.036),(.022,.234,.105)]),.002,10,2)

def abas(m,c):
    # capas laterais do radiador (a "cara de briga" da naked), caixa sob o tanque e spoiler
    y0=c['yb']; g={2:.0,4:.012,3:.006}[c['cil']]
    fx=tabela({.06:[(.45,.130+g),(.65,.168+g),(.80,.185+g),(.95,.14)],.24:[(.45,.150+g),(.65,.222+g),(.80,.232+g),(.95,.17)],
               .42:[(.45,.140+g),(.65,.225+g),(.80,.215+g),(.95,.14)],.54:[(.45,.10),(.65,.170+g),(.80,.150),(.95,.10)]})
    d=y0-.81
    pol=[(z,y+d) for z,y in((.495,.775),(.420,.865),(.240,.880),(.070,.825),(.140,.780),(.110,.690),(.230,.735),(.300,.620),(.440,.575),(.420,.685),(.500,.730))]
    m.painel('corpo','pint',pol,fx,[[(z,y+d) for z,y in((.385,.815),(.260,.790),(.200,.825),(.290,.850),(.390,.842))]],.0045)
    m.painel('corpo','preto',[(z,y+d) for z,y in((.40,.86),(.19,.86),(.19,.77),(.38,.79))],lambda z,y:fx(z,y)-.035,b=0,esp=.001,passo=.06)
    m.painel('corpo','seg',[(z,y+d) for z,y in((.470,.715),(.395,.680),(.405,.590),(.305,.610),(.250,.715),(.170,.700),(.250,.760),(.430,.755))],lambda z,y:fx(z,y)-.010,b=.0035,esp=.005)
    for z,y in((.45,.79),(.40,.61),(.13,.825),(.28,.755)): m.parafuso('corpo',(fx(z,y+d)-(.008 if y<.74 else 0),y+d,z),(1,.1,.1),.0062,lados=1)
    m.tubo('corpo','seta',[(fx(.49,.745+d)+.004,.745+d,.490),(fx(.43,.72+d)+.008,.722+d,.430)],.007,8,lados=1)
    # capa lateral atrás, embaixo do banco
    m.painel('corpo','preto',[(-.10,.765+d),(-.35,.800+d),(-.33,.660),(-.20,.575),(-.09,.655)],lambda z,y:.122,b=.004,esp=.006,passo=.05)
    m.painel('corpo','seg',[(-.12,.740+d),(-.30,.770+d),(-.24,.685),(-.13,.690)],lambda z,y:.130,b=.003,esp=.004,passo=.05)
    # spoiler da quilha
    zs=[(-.04,.235),(.08,.185),(.20,.185),(.31,.255)]
    up=[(.135,y+.075,z) for z,y in zs]; lo=[(.120,y-.025,z) for z,y in zs]
    m.faixa('corpo','seg' if c['quadro']!='tubo' else 'pint',up,lo,.020,14,4,fora=(0,.3,.1))
    m.faixa('corpo','preto',lo,[(0,y-.020,z) for x,y,z in lo],0,10,2,fora=(0,.8,0))
    if c['quadro']=='viga': m.tubo('corpo','alum',[(.142,y+.050,z) for z,y in zs],.005,6,lados=1)

# ---------- faróis (viram com o guidão) ----------
def farol(m,c):
    gx,gy,gz=c['gui']; y=gy-.145; z=gz+.205; G='guidao'; cara=c['cara']
    # suportes presos às bengalas e painel digital
    m.tubo(G,'preto',[(c['Lf']/2+.048,y+.02,gz+.09),(.085,y+.02,z-.07)],.011,8,lados=1)
    m.caixa(G,'preto',(0,gy-.030,gz+.105),(.150,.052,.085),.016,rot=-.75)
    m.caixa(G,'pretob',(0,gy-.012,gz+.085),(.115,.004,.060),.001,rot=.75)
    if m.q==2:
        m.caixa(G,'lz',(-.022,gy-.007,gz+.082),(.046,.004,.016),0,rot=.75)
        for i in range(8): m.caixa(G,'lled' if i>5 else 'seta',(-.049+i*.014,gy+.006,gz+.068),(.009,.003,.005),0,rot=.75)
    def lente(x,yy,zz,r):
        m.torno(G,'cromo',[(r*1.20,-.012),(r*1.15,.006),(r,.009)],20,'z',(x,yy,zz),lados=1 if x else 0)
        m.torno(G,'farol',[(r,.004),(r*.72,.015),(.0004,.019)],20,'z',(x,yy,zz),lados=1 if x else 0)
    def capa(mat,topo,meio,base,bojo=.008):
        # carcaça: três linhas do centro para o lado, fechadas até o fundo
        m.faixa(G,mat,topo,meio,bojo,12,4,lados=1,fora=(0,y,z-.2)); m.faixa(G,mat,meio,base,bojo,12,4,lados=1,fora=(0,y,z-.2))
        for l,o in((topo,(0,y-.2,z)),(base,(0,y+.2,z))):
            m.faixa(G,'preto',l,[(x*.45,y+(yy-y)*.5,zz-.085) for x,yy,zz in l],0,12,2,lados=1,fora=o)
        m.faixa(G,'preto',[meio[-1],topo[-1]],[(meio[-1][0]*.45,y,meio[-1][2]-.085),(topo[-1][0]*.45,y+(topo[-1][1]-y)*.5,topo[-1][2]-.085)],0,6,2,lados=1,fora=(0,y,z))
    if cara=='gota':
        # farol redondo de LED em cápsula, com anel de luz
        m.torno(G,'pint',[(.0004,-.115),(.060,-.105),(.095,-.060),(.108,-.010),(.106,.012)],32,'z',(0,y,z))
        m.torno(G,'preto',[(.106,.010),(.100,.024),(.084,.022),(.080,.006)],32,'z',(0,y,z))
        lente(0,y+.022,z+.006,.040)
        for x in(-.028,.028): lente(x,y-.036,z+.008,.019) if x>0 else None
        m.torno(G,'pretob',[(.082,.006),(.060,.004),(.0004,.006)],28,'z',(0,y,z))
        m.tubo(G,'lz',[(np.cos(t)*.090,y+np.sin(t)*.090,z+.023) for t in X(0,2*np.pi,28)],.0050,6,k=1,tampa=False)
        capa_=[(0,y+.165,z-.075),(.055,y+.158,z-.070),(.090,y+.128,z-.060)]
        m.faixa(G,'vidro',[(0,y+.103,z-.005),(.058,y+.100,z-.010),(.092,y+.082,z-.020)],capa_,.012,12,5,lados=1,fora=(0,y,z-.2))
    elif cara=='seta':
        # máscara afilada com bolha pequena e farol em V
        topo=[(0,y+.135,z-.055),(.070,y+.120,z-.062),(.118,y+.085,z-.085)]
        meio=[(0,y+.060,z+.030),(.080,y+.045,z+.005),(.135,y+.020,z-.060)]
        base=[(0,y-.110,z+.000),(.040,y-.095,z-.008),(.082,y-.045,z-.060)]
        capa('pint',topo,meio,base,.010)
        m.tubo(G,'lz',[(.006,y+.018,z+.036),(.060,y+.040,z+.020),(.118,y+.028,z-.028)],.0075,8,lados=1)
        for x,yy,zz,r in((.032,y-.022,z+.014,.026),): lente(x,yy,zz,r)
        m.tubo(G,'fresta',meio,.004,5,lados=1); m.tubo(G,'seg',topo,.006,6,lados=1)
        m.faixa(G,'vidro',topo,[(0,y+.240,z-.130),(.055,y+.232,z-.132),(.085,y+.195,z-.135)],.014,12,6,lados=1,fora=(0,y,z-.3))
    elif cara=='olhos':
        # dois projetores redondos, como olhos
        topo=[(0,y+.075,z-.020),(.085,y+.092,z-.030),(.140,y+.060,z-.075)]
        meio=[(0,y+.005,z-.010),(.105,y+.000,z-.020),(.150,y+.000,z-.080)]
        base=[(0,y-.085,z-.020),(.075,y-.082,z-.025),(.115,y-.055,z-.075)]
        capa('preto',topo,meio,base,.006)
        lente(.062,y+.004,z-.004,.040)
        m.tubo(G,'lz',[(.062+np.cos(t)*.052,y+.004+np.sin(t)*.052,z+.000) for t in X(0,2*np.pi,26)],.0042,6,lados=1,k=1,tampa=False)
        m.faixa(G,'pint',topo,[(0,y+.140,z-.075),(.078,y+.138,z-.085),(.125,y+.100,z-.110)],.012,12,4,lados=1,fora=(0,y,z-.2))
        m.tubo(G,'seg',topo,.006,6,lados=1)
    elif cara=='mascara':
        # máscara esportiva pequena, farol trapezoidal e viseira escura
        topo=[(0,y+.108,z-.030),(.062,y+.100,z-.038),(.095,y+.075,z-.070)]
        meio=[(0,y+.020,z+.012),(.072,y+.018,z-.002),(.115,y+.010,z-.062)]
        base=[(0,y-.108,z-.010),(.038,y-.098,z-.018),(.062,y-.055,z-.065)]
        capa('pint',topo,meio,base,.008)
        m.faixa(G,'farol',[(0,y+.048,z+.022),(.040,y+.046,z+.016),(.070,y+.034,z-.002)],[(0,y-.052,z+.012),(.028,y-.050,z+.008),(.046,y-.026,z-.004)],-.006,10,4,lados=1,fora=(0,y,z-.2))
        m.tubo(G,'lz',[(.006,y+.060,z+.022),(.052,y+.056,z+.014),(.090,y+.036,z-.018)],.0048,6,lados=1)
        m.tubo(G,'preto',[(0,y+.052,z+.022),(.042,y+.050,z+.018),(.074,y+.036,z+.000),(.050,y-.028,z+.000),(.030,y-.054,z+.010),(0,y-.056,z+.014)],.0050,6,lados=1)
        m.faixa(G,'vidro',topo,[(0,y+.185,z-.100),(.045,y+.180,z-.102),(.068,y+.150,z-.105)],.010,10,5,lados=1,fora=(0,y,z-.3))
    else:
        # farol clássico de rua: carcaça pintada arredondada com carenagem curta
        topo=[(0,y+.105,z-.025),(.068,y+.098,z-.032),(.100,y+.070,z-.062)]
        meio=[(0,y+.010,z+.000),(.080,y+.006,z-.010),(.118,y+.000,z-.062)]
        base=[(0,y-.095,z-.012),(.058,y-.090,z-.020),(.090,y-.062,z-.065)]
        capa('pint',topo,meio,base,.012)
        m.torno(G,'cromo',[(.074,-.015),(.072,.010),(.062,.014)],28,'z',(0,y,z))
        m.torno(G,'farol',[(.062,.010),(.048,.026),(.024,.034),(.0004,.036)],28,'z',(0,y,z))
    # piscas em haste
    px,py,pz=.165,gy-.205,gz+.165
    m.tubo(G,'preto',[(.060,py+.02,gz+.10),(px-.02,py,pz)],.0075,8,lados=1)
    m.tubo(G,'preto',[(px-.035,py,pz),(px,py,pz)],[.012,.022],10,lados=1)
    m.tubo(G,'seta',[(px,py,pz),(px+.030,py,pz-.004),(px+.048,py,pz-.010)],[.022,.018,.006],10,lados=1)

# ---------- 160 de rua ----------
def motor160(m,c):
    # um cilindro a ar, inclinado, com aletas; tampas redondas, carburador, escapamento fino
    m.solido('corpo','mot',[(-.155,.335),(-.105,.255),(.095,.245),(.175,.320),(.170,.420),(.095,.465),(-.060,.475),(-.145,.430)],-.100,.100,.018)
    def eixo(t): return (.075+t*.105,.440+t*.250)   # (z,y) ao longo do cilindro
    rot=.40
    z,y=eixo(.42); m.caixa('corpo','mot',(0,y,z),(.130,.190,.125),.020,rot=rot)
    if m.q:
        for i in range(8):
            z,y=eixo(.06+i*.105); w=.215 if i<6 else .185
            m.caixa('corpo','alum' if m.q==2 and i in(0,7) else 'mot',(0,y,z),(w,.010,.185 if i<6 else .160),.003,rot=rot)
    z,y=eixo(.98); m.caixa('corpo','mot',(0,y,z),(.140,.052,.135),.018,rot=rot)
    m.cil('corpo','preto',(0,y+.035,z+.012),.015,.040,'y',10,.003); m.tubo('corpo','preto',[(0,y+.05,z+.012),(-.05,y+.07,z-.03),(-.06,y+.02,z-.12)],.0055,6)
    for s,zz,yy,r in((-1,-.015,.365,.086),(1,.000,.360,.078)):
        x=s*.105
        m.torno('corpo','mot',[(r,x-s*.010),(r,x+s*.012),(r*.90,x+s*.022),(r*.55,x+s*.032),(.0004,x+s*.032)],28,'x',(0,yy,zz))
        m.torno('corpo','alum',[(r*.50,x+s*.030),(r*.44,x+s*.040),(.0004,x+s*.042)],24,'x',(0,yy,zz))
        for i in range(6): a=2*np.pi*i/6+.4; m.parafuso('corpo',(x+s*.014,yy+np.sin(a)*r*.88,zz+np.cos(a)*r*.88),(s,0,0),.0062)
    # carburador, filtro e caixa lateral
    m.cil('corpo','alum',(0,.545,-.015),.030,.085,'z',14,.005); m.solido('corpo','preto',[(-.06,.49),(-.17,.48),(-.20,.60),(-.07,.61)],-.075,.075,.016)
    m.tubo('corpo','fresta',[(.04,.56,-.02),(.09,.63,.06),(.05,.72,.16)],.0045,5)
    # escapamento: curva na frente, por baixo do lado direito, e o silenciador
    m.tubo('corpo','cromo',[(0,.585,.205),(-.045,.545,.275),(-.095,.405,.265),(-.115,.245,.175),(-.125,.225,-.020),(-.135,.265,-.220),(-.140,.315,-.360)],.017,12)
    a=A((-.140,.315,-.360)); d=unit((-.004,.13,-.46)); P=lambda t:tuple(a+d*t)
    m.tubo('corpo','mot' if c['esporte'] else 'cromo',[P(0),P(.04),P(.07),P(.44),P(.47)],[.018,.032,.042,.046,.040],18,tampa=False)
    m.tubo('corpo','preto',[P(.465),P(.495)],[.040,.030],16); m.tubo('corpo','fresta',[P(.47),P(.50)],.016,10)
    m.tubo('corpo','alum' if c['esporte'] else 'preto',[P(.14),P(.18),P(.34),P(.36)],[.048,.054,.056,.050],14,tampa=False)
    for t in(.17,.33): m.parafuso('corpo',tuple(a+d*t+A((-.056,.012,0))),(-1,0,0),.0055)

def quadro160(m,c):
    yb=c['yb']
    # tubo central e berço, subquadro, balança, corrente e os dois amortecedores
    m.lados=1
    m.tubo('corpo','preto',[(.030,.900,.390),(.060,.800,.240),(.095,.690,-.060),(.105,.560,-.170),(.100,.380,-.180)],.020,10)
    m.tubo('corpo','preto',[(.030,.850,.400),(.075,.640,.300),(.088,.420,.235),(.085,.250,.130),(.085,.232,-.090),(.100,.380,-.180)],.016,10)
    m.tubo('corpo','preto',[(.100,.660,-.100),(.100,yb-.065,-.300),(.095,yb-.035,-.520),(.080,yb-.005,-.780)],.015,8)
    m.tubo('corpo','preto',[(.100,.470,-.190),(.100,.620,-.360),(.095,yb-.045,-.545)],.011,8)
    m.lados=0
    m.cil('corpo','preto',(0,.880,.395),.032,.13,'y',16,.005)
    R,zr=c['Rt'],c['zr']
    m.tubo('corpo','preto',[(.095,.385,-.185),(.100,.345,-.400),(.098,R+.004,zr),(.098,R,zr-.045)],[.026,.022,.019,.018],10,lados=1)
    m.torno('corpo','cromo',[(.0004,-.125),(.012,-.123),(.012,.123),(.0004,.125)],12,'x',(0,R,zr))
    for s in(1,-1): m.cil('corpo','cromo',(s*.114,R,zr),.020,.018,'x',6,.002); m.caixa('corpo','alum',(s*.108,R,zr-.040),(.008,.020,.032),.003)
    e=A((.120,R+.025,zr+.030)); f=A((.118,yb-.075,-.470)); d=unit(f-e); u=unit(np.cross(d,(1,0,0))); w=np.cross(d,u); n=(12,30,54)[m.q]
    m.tubo('corpo','cromo',[tuple(e),tuple(f)],.012,8,lados=1)
    m.tubo('corpo','freio' if c['esporte'] else 'aco',[tuple(e+(f-e)*(.14+.62*i/n)+(u*np.cos(i/n*2*np.pi*8)+w*np.sin(i/n*2*np.pi*8))*.027) for i in range(n+1)],.0060,6,k=1,lados=1)
    m.tubo('corpo','preto',[tuple(e+(f-e)*.74),tuple(f)],.022,12,lados=1)
    for p in(e,f): m.cil('corpo','alum',tuple(p),.017,.026,'x',10,.003,lados=1); m.parafuso('corpo',tuple(p+A((.014,0,0))),(1,0,0),.0065,lados=1)
    corrente(m,'corpo',.066,(-.115,.380),.032,(zr,R),.088)
    # capa da corrente, cobrindo o lado de cima
    m.fita('corpo','preto',[(.068,.425,-.130),(.068,.430,-.330),(.068,.414,-.520),(.068,R+.105,zr),(.068,R+.080,zr-.070)],.034,.012,6,cima=(0,1,0))

def tanque160(m,c):
    y0=c['yb']; e=c['esporte']
    def L(pts): return [(x,y0+y,z) for x,y,z in pts]
    crista=L([(0,.010,-.105),(0,.070,-.030),(0,.150,.050),(0,.185,.140),(0,.178,.235),(0,.125,.335)])
    om=    L([(.066,.004,-.105),(.084,.048,-.028),(.122,.115,.052),(.145,.148,.142),(.138,.145,.238),(.095,.105,.338)])
    cint=  L([(.082,-.020,-.105),(.095,-.005,-.025),(.138,.032,.055),(.165,.060,.148),(.158,.065,.248),(.110,.055,.348)])
    base=  L([(.075,-.048,-.105),(.082,-.045,-.025),(.095,-.035,.055),(.118,-.022,.150),(.120,-.015,.250),(.092,.005,.340)])
    m.faixa('corpo','pint',crista,om,.014,24,6); m.faixa('corpo','pint',om,cint,.018,24,5); m.faixa('corpo','preto',cint,base,.005,24,3)
    m.tubo('corpo','fresta',cint,.0033,5,lados=1); m.tubo('corpo','seg',om,.0045,6,lados=1)
    for i,fora in((0,(0,.6,.3)),(-1,(0,.6,-.1))):
        p=[crista[i],om[i],cint[i],base[i]]; m.faixa('corpo','preto',p,[(x*.5,base[i][1]-.012,z) for x,y,z in p],0,8,2,fora=fora)
    t=y0+.182
    m.torno('corpo','cromo',[(.046,-.012),(.046,.006),(.040,.011),(.028,.011),(.026,.007),(.0004,.009)],26,'y',(0,t,.160))
    for i in range(5): a=i*2*np.pi/5; m.parafuso('corpo',(np.cos(a)*.036,t+.012,.160+np.sin(a)*.036),(0,1,0),.0045)
    # aletas laterais do tanque
    d=y0-.80
    fx=tabela({.02:[(.55,.115),(.72,.150),(.85,.160),(.95,.12)],.22:[(.55,.140),(.72,.190),(.85,.185),(.95,.13)],.46:[(.55,.09),(.72,.150),(.85,.130),(.95,.09)]})
    pol=[(z,y+d) for z,y in((.455,.780),(.350,.860),(.200,.860),(.045,.795),(.120,.765),(.200,.680),(.300,.600),(.390,.640),(.380,.720))] if e else [(z,y+d) for z,y in((.390,.800),(.320,.850),(.190,.855),(.050,.795),(.150,.760),(.240,.700),(.340,.690),(.380,.740))]
    m.painel('corpo','pint',pol,fx,b=.0045)
    m.painel('corpo','seg' if e else 'preto',[(z,y+d) for z,y in((.380,.765),(.280,.800),(.140,.790),(.220,.725),(.330,.655 if e else .715),(.350,.720))],lambda z,y:fx(z,y)+.005,b=.002,esp=.003)
    for z,y in((.33,.835),(.30,.735),(.10,.790)): m.parafuso('corpo',(fx(z,y+d)+.002,y+d,z),(1,.1,.1),.0058,lados=1)
    # capa lateral sob o banco
    m.painel('corpo','pint',[(-.085,.750+d),(-.360,.775+d),(-.440,.745+d),(-.300,.605),(-.170,.560),(-.080,.640)],lambda z,y:.118,b=.005,esp=.007,passo=.05)
    m.painel('corpo','seg',[(-.120,.715+d),(-.330,.735+d),(-.260,.655),(-.150,.625)],lambda z,y:.127,b=.003,esp=.004,passo=.05)
    for z,y in((-.12,.735),(-.34,.755)): m.parafuso('corpo',(.119,y+d,z),(1,0,0),.006,lados=1)

def traseira160(m,c):
    yb=c['yb']; R,zr=c['Rt'],c['zr']
    # banco único em dois degraus, com costura
    a=[(0,yb+.030,-.095),(0,yb,-.180),(0,yb,-.300),(0,yb+.024,-.420),(0,yb+.050,-.520),(0,yb+.048,-.660),(0,yb+.058,-.745)]
    b=[(.062,yb+.022,-.090),(.108,yb-.006,-.180),(.112,yb-.008,-.300),(.108,yb+.016,-.420),(.104,yb+.040,-.520),(.092,yb+.040,-.660),(.060,yb+.048,-.750)]
    d=[(.078,yb-.020,-.090),(.122,yb-.048,-.180),(.125,yb-.048,-.300),(.120,yb-.025,-.420),(.116,yb-.002,-.520),(.102,yb+.002,-.660),(.068,yb+.018,-.752)]
    m.faixa('corpo','couro',a,b,.010,24,4); m.faixa('corpo','couro',b,d,.012,24,3); m.tubo('corpo','preto',b,.0038,5,lados=1)
    m.faixa('corpo','couro',[a[-1],b[-1],d[-1]],[(0,yb+.015,-.765),(.040,yb+.012,-.765),(.060,yb+.010,-.758)],0,6,2,fora=(0,yb,-.6))
    for z,y,w in((-.22,yb+.010,.085),(-.31,yb+.010,.085),(-.55,yb+.060,.075),(-.65,yb+.060,.07)):
        m.tubo('corpo','preto',[(-w,y-.010,z),(0,y,z),(w,y-.010,z)],.0026,4,tampa=False)
    # rabeta
    v=[(x+.006,y-.016,z) for x,y,z in d[2:]]
    w=[(.112,yb-.105,-.300),(.120,yb-.085,-.440),(.114,yb-.060,-.560),(.090,yb-.040,-.690),(.052,yb-.005,-.830)]
    v=v[:-1]+[(.062,yb+.008,-.835)]
    m.faixa('corpo','pint',v,w,.012,20,4); m.faixa('corpo','preto',d[2:],v,0,16,1); m.faixa('corpo','preto',w,[(0,y-.010,z) for x,y,z in w],0,12,2,fora=(0,1.1,0))
    m.tubo('corpo','seg',[(x+.007,y-.035,z) for x,y,z in v[1:]],.0042,6,lados=1)
    # lanterna
    m.faixa('corpo','lant',[(0,yb+.010,-.845),(.030,yb+.008,-.842),(.052,yb+.006,-.830)],[(0,yb-.032,-.835),(.028,yb-.030,-.832),(.046,yb-.010,-.826)],-.006,8,3,fora=(0,yb,-.7))
    m.tubo('corpo','lled',[(0,yb-.010,-.846),(.028,yb-.010,-.842),(.048,yb-.004,-.830)],.0045,8,lados=1)
    m.faixa('corpo','preto',[(0,yb+.018,-.760),(0,yb+.012,-.845)],[(.060,yb+.016,-.752),(.054,yb+.006,-.830)],0,4,2,fora=(0,.5,-.7))
    # bagageiro e alças
    m.lados=1
    m.tubo('corpo','preto',[(.125,yb-.010,-.520),(.150,yb+.045,-.640),(.135,yb+.065,-.820),(.085,yb+.068,-.890),(0,yb+.068,-.905)],.0125,10)
    m.tubo('corpo','preto',[(.140,yb+.055,-.740),(.090,yb-.030,-.720)],.009,6)
    m.lados=0
    m.solido('corpo','preto',[(-.895,yb+.056),(-.885,yb+.084),(-.775,yb+.084),(-.765,yb+.056)],-.085,.085,.006)
    if m.q:
        for k in range(3): m.caixa('corpo','aco',(-.045+k*.045,yb+.086,-.830),(.016,.006,.095),.002)
    # suporte da placa, piscas e para-lama
    m.fita('corpo','preto',[(0,yb-.030,-.800),(0,yb-.090,-.890),(0,yb-.165,-.925),(0,yb-.260,-.935)],.055,.016,8,3,cima=(1,0,0))
    m.caixa('corpo','preto',(0,yb-.210,-.937),(.205,.178,.008),.003)
    m.tubo('corpo','preto',[(.02,yb-.100,-.890),(.085,yb-.108,-.895),(.125,yb-.108,-.895)],.0075,8,lados=1)
    m.tubo('corpo','seta',[(.118,yb-.108,-.895),(.150,yb-.110,-.900),(.180,yb-.112,-.908)],[.017,.015,.006],10,lados=1)
    arco=lambda x,rr,a0,a1:[(x,R+np.sin(a)*rr,zr-np.cos(a)*rr) for a in X(a0,a1,7)]
    m.faixa('corpo','preto',arco(0,R+.046,.70,2.05),arco(.068,R+.028,.70,2.05),.006,16,4,fora=(0,R,0))

# ---------- rodas ----------
def rodas(m,c):
    R,Rt,Lf,Lt=c['R'],c['Rt'],c['Lf'],c['Lt']; um=c.get('um_disco')
    r0f=R*(.76 if um else .725); r0t=Rt*(.74 if um else .715)
    roda_palitos(m,'rodaF',R,Lf,r0f,c['raios']); roda_palitos(m,'rodaT',Rt,Lt,r0t,c['raios'],.22)
    if um:
        disco(m,'rodaF',.052,.138,.104,1)
        # freio a tambor atrás
        m.torno('rodaT','alum',[(.0004,.040),(.075,.040),(.078,.062),(.062,.074),(.030,.076),(.0004,.076)],26,lados=1)
        for i in range(6): a=2*np.pi*i/6; m.parafuso('rodaT',(.076,np.cos(a)*.047,np.sin(a)*.047),(1,0,0),.005,lados=1)
        coroa(m,'rodaT',.066,.088)
    else:
        m.lados=1; disco(m,'rodaF',.064,min(.160,r0f*.76),min(.160,r0f*.76)-.035,1); m.lados=0
        disco(m,'rodaT',-.068,.110,.081,-1); coroa(m,'rodaT',.092,.108)
        m.torno('rodaT','preto',[(.058,.046),(.050,.088),(.0004,.090)],20)
