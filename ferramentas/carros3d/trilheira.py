# Big trail de motor boxer (Sertão) e as estradeiras da mesma base: Trovão, moto da PM e de escolta. Desenho nosso, sem marca nem peça copiada.
# PROPORÇÃO de referência (big trails de 1200/1250): entre-eixos ~1,52 a 1,58 m, banco 0,85 a 0,87 m, cáster ~64 graus (26 da vertical), trail 0,10 m,
# pneu da frente 120/70-19 (raio ~0,345), de trás 170/60-17 (raio ~0,325), largura ~0,95 m, comprimento ~2,2 m; cilindros deitados para os lados,
# transmissão por cardã num braço só, tanque largo, bico sobre a roda, para-brisa alto. Posições do piloto são as de antes (MO3 em jogo/frota3.js).
import numpy as np
from base import A, suave, ss
from moto_base import *

ESTR=dict(R=.315,Rt=.315,Lf=.125,Lt=.190,zr=-.76,zf=.80,yb=.80,gui=(.40,1.07,.36),pz=-.14,rodas='palitos',bico=0,bolha=.62,malas=1)
CFG=dict(
    sertao=dict(R=.345,Rt=.325,Lf=.105,Lt=.160,zr=-.76,zf=.82,yb=.885,gui=(.44,1.235,.27),pz=-.08,rodas='raios',bico=1,bolha=1.,malas=0),
    alta=dict(ESTR), policial=dict(ESTR,pol=1), escolta=dict(ESTR,gov=1))

def monta(nome,q=2):
    c=CFG[nome]; zr,zf,yb=c['zr'],c['zf'],c['yb']
    def warp(v):
        v=v.copy(); z=v[:,2].copy()
        v[:,2]=np.interp(z,[-1.4,-.76,0,.82,1.4],[-1.4+(zr+.76),zr,0,zf,1.4+(zf-.82)])
        v[:,1]+=(yb-.885)*ss(.35,.75,v[:,1])
        return v
    m=Moto(q,warp)
    motor(m,c); quadro(m,c); tanque(m,c); cara(m,c); banco(m,c); traseira(m,c); apoios(m,c)
    if c['malas']: malas(m,c)
    frente(m,c); rodas(m,c)
    return m

def motor(m,c):
    # bloco central e os dois cilindros deitados para fora
    m.solido('corpo','mot',[(-.20,.34),(-.12,.25),(.20,.25),(.29,.36),(.27,.52),(.13,.58),(-.08,.57),(-.21,.48)],-.125,.125,.022)
    m.solido('corpo','preto',[(-.14,.56),(.15,.575),(.22,.66),(.05,.70),(-.13,.66)],-.10,.10,.02)
    yc,zc=.435,.115
    m.lados=1
    m.torno('corpo','mot',[(.098,.115),(.092,.140),(.082,.150),(.080,.275),(.088,.285)],24,'x',(0,yc,zc))
    for i in range(6 if m.q==2 else 0): m.torno('corpo','preto',[(.082,-.004),(.096,-.002),(.096,.002),(.082,.004)],24,'x',(.165+i*.020,yc,zc),ang=25)
    # tampa de válvulas arredondada, com a chapa escovada e os parafusos
    tampa=[(zc-.125,yc-.055),(zc-.085,yc-.095),(zc+.085,yc-.095),(zc+.125,yc-.055),(zc+.120,yc+.060),(zc+.075,yc+.098),(zc-.075,yc+.098),(zc-.120,yc+.060)]
    m.solido('corpo','alum',tampa,.282,.352,.024)
    dentro=[(z*.62+zc*.38,y*.55+yc*.45) for z,y in tampa]
    m.solido('corpo','mot',dentro,.348,.366,.008)
    for z,y in((zc-.092,yc-.058),(zc+.092,yc-.058),(zc+.088,yc+.060),(zc-.088,yc+.060)): m.parafuso('corpo',(.352,y,z),(1,0,0),.0085)
    if m.q:
        m.tubo('corpo','preto',[(.20,yc+.10,zc-.02),(.14,yc+.17,zc-.06),(.07,yc+.19,zc-.09)],.022,10)
        m.cil('corpo','preto',(.316,yc+.105,zc),.014,.035,'y',8,.003)
    m.lados=0
    # tampa da frente (alternador) e cárter de óleo
    m.torno('corpo','alum',[(.088,0),(.088,.018),(.070,.032),(.030,.036),(.0004,.036)],24,'z',(0,.42,.275))
    for i in range(6): a=i*np.pi/3; m.parafuso('corpo',(np.cos(a)*.070,.42+np.sin(a)*.070,.309),(0,0,1),.006)
    m.solido('corpo','mot',[(-.12,.255),(.17,.255),(.13,.195),(-.08,.195)],-.095,.095,.016)
    # radiador pequeno na frente, com colmeia
    m.caixa('corpo','preto',(0,.665,.335),(.27,.145,.040),.012)
    if m.q:
        for i in range(8 if m.q==2 else 4): m.caixa('corpo','alum',(0,.604+i*(.017 if m.q==2 else .034),.357),(.245,.004,.004),0)
        m.tubo('corpo','preto',[(.12,.66,.32),(.17,.60,.24),(.14,.52,.22)],.016,8,lados=1)
    # coletores na frente dos cilindros, juntando por baixo, e a ponteira alta do lado direito
    for s in(1,-1): m.tubo('corpo','titan',[(s*.225,.375,.165),(s*.215,.300,.215),(s*.17,.210,.17),(s*.09,.180,.05),(-.03,.180,-.08)],.023,12)
    m.tubo('corpo','titan',[(-.03,.180,-.08),(-.115,.205,-.20),(-.175,.300,-.30),(-.200,.420,-.36),(-.212,.500,-.43)],.028,12)
    if m.q: m.torno('corpo','cromo',[(.034,-.012),(.036,0),(.034,.012)],16,'z',(-.115,.205,-.205))
    a=A((-.212,.500,-.430)); d=unit((-.010,.170,-.390)); P=lambda t:tuple(a+d*t)
    m.tubo('corpo','alum',[P(0),P(.05),P(.09),P(.36),P(.39)],[.032,.060,.068,.074,.064],20,tampa=False)
    m.tubo('corpo','preto',[P(.38),P(.425),P(.44)],[.068,.060,.045],20,tampa=False); m.tubo('corpo','fresta',[P(.395),P(.445)],[.040,.038],14)
    m.fita('corpo','preto',[tuple(a+d*t+A((-.076,.012,0))) for t in(.10,.22,.33)],.072,.008,8,3,cima=(0,1,0))
    for t in(.12,.31): m.parafuso('corpo',tuple(a+d*t+A((-.081,.012,0))),(-1,0,0),.0065)

def quadro(m,c):
    m.lados=1
    m.tubo('corpo','cinza',[(.045,1.00,.36),(.095,.90,.20),(.125,.74,-.08),(.120,.55,-.20),(.110,.40,-.22)],.021,12)
    m.tubo('corpo','cinza',[(.045,.93,.37),(.105,.74,.30),(.125,.58,.20)],.017,8)
    m.tubo('corpo','cinza',[(.105,.86,.17),(.125,.73,.10),(.125,.58,.02)],.012,8)
    m.tubo('corpo','cinza',[(.115,.74,-.08),(.110,.83,-.36),(.105,.865,-.62),(.085,.885,-.86)],.015,8)
    m.tubo('corpo','cinza',[(.118,.55,-.22),(.112,.66,-.40),(.105,.85,-.60)],.014,8)
    m.solido('corpo','alum',[(-.27,.52),(-.18,.56),(-.15,.42),(-.20,.34),(-.28,.38)],.108,.134,.008)
    for z,y in((-.225,.51),(-.225,.40),(.33,.95)): m.parafuso('corpo',(.134 if z<0 else .075,y,z),(1,0,0),.010)
    # protetor de motor em volta dos cilindros
    m.tubo('corpo','alum',[(.130,.62,.25),(.33,.575,.265),(.405,.47,.255),(.385,.355,.215),(.27,.305,.20),(.11,.27,.21)],.0135,10)
    m.tubo('corpo','alum',[(.405,.47,.255),(.40,.545,.10),(.30,.60,-.02),(.125,.66,-.06)],.0115,8)
    m.lados=0
    m.cil('corpo','preto',(0,.99,.365),.036,.17,'y',18,.006)
    # protetor de cárter (chapa de alumínio com rasgos)
    m.faixa('corpo','alum',[(0,.170,-.10),(0,.165,.14),(0,.215,.26),(0,.295,.325)],[(.105,.205,-.10),(.115,.198,.14),(.110,.245,.25),(.085,.305,.305)],.012,14,4,fora=(0,.6,0))
    if m.q:
        for k in range(3): m.caixa('corpo','fresta',(0,.176+k*.035,.17+k*.052),(.12,.006,.018),0,rot=-.6)
    # cardã: braço único do lado esquerdo, com a caixa do diferencial
    R=c['Rt']
    m.fita('corpo','cinza',[(.118,.43,-.20),(.125,.395,-.42),(.128,.345,-.62),(.130,R,-.76)],[.120,.100,.080,.085],[.060,.055,.050,.050],10,3.5,cima=(0,1,0))
    m.torno('corpo','preto',[(.052,-.04),(.058,-.02),(.056,.02),(.052,.04)],20,'z',(.122,.425,-.255),ang=30)
    m.tubo('corpo','alum',[(.135,.33,-.30),(.142,.275,-.52),(.140,R-.05,-.72)],.014,8)
    m.torno('corpo','alum',[(.0004,.095),(.050,.095),(.082,.115),(.088,.140),(.070,.166),(.035,.172),(.0004,.174)],28,'x',(0,R,-.76))
    for i in range(6): a=i*np.pi/3+.3; m.parafuso('corpo',(.166,R+np.sin(a)*.062,-.76+np.cos(a)*.062),(1,0,0),.0065)
    m.cil('corpo','cromo',(-.005,R,-.76),.018,.22,'x',12,.003); m.cil('corpo','preto',(-.108,R,-.76),.030,.016,'x',6,.003)
    # amortecedor
    e=A((0,.44,-.27)); f=A((0,.79,-.22)); d=unit(f-e); u=unit(np.cross(d,(1,0,0))); w=np.cross(d,u); n=(12,36,64)[m.q]
    m.tubo('corpo','cinza',[tuple(e),tuple(f)],.017,10)
    m.tubo('corpo','ouro',[tuple(e+(f-e)*(.15+.65*i/n)+(u*np.cos(i/n*2*np.pi*7)+w*np.sin(i/n*2*np.pi*7))*.040) for i in range(n+1)],.008,6,k=1)
    m.cil('corpo','alum',tuple(e+(f-e)*.84),.048,.03,'y',16,.004)

def tanque(m,c):
    crista=[(0,.985,-.115),(0,1.060,-.020),(0,1.120,.090),(0,1.142,.200),(0,1.135,.290),(0,1.095,.380)]
    risca= [(.035,.982,-.115),(.050,1.058,-.020),(.062,1.118,.090),(.066,1.140,.200),(.062,1.132,.290),(.052,1.092,.380)]
    alto=  [(.082,.965,-.115),(.115,1.035,-.015),(.170,1.090,.095),(.195,1.108,.200),(.185,1.102,.290),(.150,1.070,.380)]
    ombro= [(.100,.935,-.115),(.130,.975,-.010),(.205,1.010,.100),(.250,1.025,.210),(.240,1.022,.300),(.180,1.005,.395)]
    base=  [(.090,.880,-.115),(.100,.875,-.010),(.130,.860,.100),(.185,.840,.200),(.205,.850,.290),(.160,.880,.380)]
    m.faixa('corpo','preto',crista,risca,.002,26,2)
    m.faixa('corpo','pint',risca,alto,.014,26,6)
    m.faixa('corpo','pint',alto,ombro,.022,26,6)
    m.faixa('corpo','preto',ombro,base,.008,26,4)
    m.tubo('corpo','fresta',ombro,.0035,5,lados=1)
    m.faixa('corpo','preto',[crista[0],risca[0],alto[0],ombro[0],base[0]],[(x*.6,.86,-.115) for x,y,z in(crista[0],risca[0],alto[0],ombro[0],base[0])],0,8,2,fora=(0,.7,.3))
    m.torno('corpo','alum',[(.056,-.012),(.056,.006),(.050,.012),(.034,.012),(.032,.007),(.0004,.009)],28,'y',(0,1.141,.20))
    for i in range(6): a=i*np.pi/3; m.parafuso('corpo',(np.cos(a)*.044,1.153,.20+np.sin(a)*.044),(0,1,0),.005)
    # abas do radiador: duas chapas em cores diferentes, com vão de ar
    fx=tabela({.06:[(.66,.15),(.80,.19),(.95,.235),(1.10,.18)],.25:[(.66,.17),(.80,.23),(.95,.285),(1.10,.21)],
               .42:[(.66,.16),(.80,.22),(.95,.250),(1.10,.17)],.60:[(.66,.09),(.80,.13),(.95,.165),(1.10,.10)]})
    m.painel('corpo','pint',[(.620,.985),(.520,1.060),(.380,1.072),(.230,1.035),(.100,.930),(.160,.860),(.300,.900),(.420,.890),(.560,.930)],fx,
             [[(.420,.985),(.300,1.000),(.200,.945),(.300,.950),(.405,.955)]],.0045)
    m.painel('corpo','preto',[(.43,1.01),(.28,1.02),(.17,.93),(.40,.93)],lambda z,y:fx(z,y)-.030,b=0,esp=.001,passo=.06)
    m.painel('corpo','seg',[(.555,.915),(.420,.875),(.300,.885),(.165,.845),(.185,.735),(.300,.700),(.420,.755),(.520,.835)],lambda z,y:fx(z,y)-.006,
             [[(.440,.840),(.300,.850),(.240,.775),(.330,.765),(.420,.800)]],.0045)
    m.painel('corpo','preto',[(.46,.86),(.28,.87),(.21,.75),(.43,.77)],lambda z,y:fx(z,y)-.040,b=0,esp=.001,passo=.06)
    for z,y in((.55,.975),(.39,1.05),(.14,.915),(.50,.86),(.21,.755),(.31,.72)): m.parafuso('corpo',(fx(z,y)+(0 if y>.9 else -.006),y,z),(1,.1,.1),.0065,lados=1)
    if c.get('pol') or c.get('gov'):
        for k,(z,y,mt) in enumerate(((.575,.965,'giroA'),(.545,.890,'giroB'))):
            m.caixa('corpo','preto',(fx(z,y)+.012,y,z),(.030,.040,.062),.008,lados=1,giro=.5)
            m.caixa('corpo',mt,(fx(z,y)+.026,y,z+.008),(.012,.028,.046),.005,lados=1,giro=.5)

def cara(m,c):
    # carenagem do farol, farol de LED, bico e para-brisa
    topo=[(0,1.135,.500),(0,1.115,.580),(0,1.085,.645),(0,1.045,.690)]
    borda=[(.135,1.110,.470),(.142,1.085,.550),(.128,1.052,.615),(.095,1.020,.665)]
    m.faixa('corpo','pint',topo,borda,.014,14,5)
    lat=[(.150,1.085,.455),(.165,1.045,.535),(.150,1.005,.600),(.112,.975,.650)]
    m.faixa('corpo','preto',borda,lat,.004,14,2)
    fundo=[(.140,1.000,.420),(.150,.955,.510),(.130,.915,.570),(.090,.900,.620)]
    m.faixa('corpo','pint',lat,fundo,.008,14,3)
    # farol: dois blocos de projetor com a barra de LED em volta
    m.faixa('corpo','pretob',[topo[-1],(.045,1.040,.686),borda[-1],lat[-1]],[(0,.955,.672),(.045,.952,.670),(.085,.950,.658),(.100,.945,.652)],-.012,10,4,fora=(0,1.0,0))
    m.faixa('corpo','preto',[(0,.955,.672),(.085,.950,.658),(.100,.945,.652),(.112,.975,.650)],[(0,.900,.620),(.05,.900,.620),(.090,.900,.620),(.090,.900,.620)],0,8,3,fora=(0,1.1,0))
    for x,y,z,r in((.036,1.000,.678,.027),(.084,.994,.662,.022)):
        m.torno('corpo','cromo',[(r*1.20,-.008),(r*1.15,.008),(r,.010)],18,'z',(x,y,z),lados=1)
        m.torno('corpo','farol',[(r,.006),(r*.7,.016),(.0004,.019)],18,'z',(x,y,z),lados=1)
    m.tubo('corpo','lz',[(0,1.039,.696),(.048,1.036,.690),(.095,1.018,.670),(.112,.979,.655),(.100,.950,.658),(.055,.955,.674),(0,.962,.680)],.0055,8,lados=1)
    # suportes escondidos: nada de vão por trás
    m.faixa('corpo','preto',[(0,1.10,.48),(.13,1.085,.45)],[(0,.90,.42),(.12,.93,.40)],0,4,3,fora=(0,1,.1))
    # bico: duas lâminas sobre a roda
    if c['bico']:
        m.faixa('corpo','pint',[(0,.955,.640),(0,.965,.790),(0,.945,.930),(0,.900,1.045)],[(.125,.925,.580),(.115,.930,.730),(.080,.915,.880),(.016,.894,1.040)],.014,20,5)
        m.faixa('corpo','preto',[(.125,.925,.580),(.115,.930,.730),(.080,.915,.880),(.016,.894,1.040)],[(.115,.885,.560),(.095,.892,.720),(.060,.890,.860),(.010,.880,1.020)],.004,20,3)
        m.faixa('corpo','preto',[(0,.900,1.045),(0,.880,.900),(0,.880,.750),(0,.900,.620)],[(.016,.890,1.035),(.075,.880,.880),(.100,.885,.730),(.110,.895,.580)],0,16,3,fora=(0,1.1,0))
        m.faixa('corpo','seg',[(0,.962,.655),(0,.971,.790),(0,.952,.920),(0,.910,1.030)],[(.034,.960,.655),(.032,.968,.790),(.022,.950,.920),(.006,.909,1.030)],0,14,1)
    else:
        m.faixa('corpo','pint',[(0,.955,.640),(0,.935,.715),(0,.900,.765)],[(.120,.920,.580),(.085,.905,.690),(.030,.890,.755)],.018,12,5)
    # para-brisa alto, com os suportes
    h=c['bolha']
    bb=[(0,1.140,.492),(.070,1.136,.485),(.130,1.115,.462),(.150,1.095,.440)]
    bt=[(0,1.140+.335*h,.492-.150*h),(.085,1.136+.322*h,.485-.155*h),(.142,1.115+.290*h,.462-.165*h),(.140,1.095+.225*h,.440-.140*h)]
    m.faixa('corpo','vidro',bb,bt,.034,12,8,fora=(0,1.2,0))
    m.tubo('corpo','preto',bb,.007,6,lados=1)
    m.tubo('corpo','preto',[(.105,1.09,.475),(.125,1.18,.462),(.128,1.14+.15*h,.430)],.007,6,lados=1)
    for x,y,z in((.060,1.160,.492),(.128,1.15,.470)): m.parafuso('corpo',(x,y,z),(0,.3,1),.0065,lados=1)
    # painel de instrumentos
    m.caixa('corpo','preto',(0,1.140,.420),(.205,.125,.035),.014,rot=-.6)
    m.caixa('corpo','pretob',(0,1.151,.401),(.172,.098,.004),.001,rot=-.6)
    if m.q==2:
        m.caixa('corpo','lz',(-.040,1.168,.3895),(.060,.022,.002),0,rot=-.6)
        for i in range(9): m.caixa('corpo','lled' if i>6 else 'seta',(-.064+i*.016,1.196,.408),(.010,.005,.002),0,rot=-.6)
        m.caixa('corpo','preto',(0,1.085,.40),(.05,.07,.04),.008)
    # pisca nas laterais da frente
    m.tubo('corpo','seta',[(.150,1.060,.535),(.168,1.030,.578),(.150,1.005,.603)],.008,8,lados=1)

def banco(m,c):
    alt=.897
    a=[(0,.985,-.100),(0,alt+.004,-.180),(0,alt,-.260),(0,alt+.006,-.340),(0,.945,-.395)]
    b=[(.078,.975,-.095),(.135,alt-.008,-.180),(.142,alt-.012,-.260),(.122,alt-.006,-.340),(.100,.935,-.398)]
    d=[(.088,.935,-.095),(.150,.850,-.180),(.155,.845,-.270),(.135,.855,-.350),(.112,.895,-.400)]
    m.faixa('corpo','couro',a,b,.010,18,4); m.faixa('corpo','couro',b,d,.012,18,3); m.tubo('corpo','preto',b,.0038,5,lados=1)
    pa=[(0,.947,-.392),(0,.950,-.470),(0,.940,-.580),(0,.950,-.680)]; pb=[(.105,.936,-.396),(.125,.932,-.470),(.112,.922,-.580),(.075,.932,-.685)]; pd=[(.115,.895,-.398),(.135,.885,-.470),(.120,.880,-.580),(.080,.900,-.690)]
    m.faixa('corpo','couro',pa,pb,.010,14,4); m.faixa('corpo','couro',pb,pd,.010,14,3); m.tubo('corpo','preto',pb,.0038,5,lados=1)
    # costuras atravessadas
    for z,y,w in((-.22,alt+.012,.11),(-.30,alt+.012,.11),(-.52,.962,.09),(-.60,.962,.08)):
        m.tubo('corpo','preto',[(-w,y-.012,z),(0,y,z),(w,y-.012,z)],.0028,4,tampa=False)

def traseira(m,c):
    # laterais da rabeta, bagageiro, alças, lanterna, placa e para-lamas
    t=[(.112,.890,-.330),(.140,.880,-.480),(.122,.878,-.620),(.085,.892,-.760),(.055,.905,-.880)]
    v=[(.135,.830,-.320),(.150,.835,-.480),(.128,.848,-.640),(.092,.868,-.780),(.055,.885,-.890)]
    z=[(.108,.760,-.260),(.105,.770,-.440),(.095,.795,-.600),(.075,.825,-.740),(.048,.855,-.880)]
    m.faixa('corpo','pint',t,v,.010,20,4); m.faixa('corpo','preto',v,z,.006,20,3)
    m.faixa('corpo','seg',[(x+.006,y-.008,zz) for x,y,zz in t],[(x+.006,y-.028,zz) for x,y,zz in t],0,16,1)
    m.faixa('corpo','preto',z,[(0,y-.012,zz) for x,y,zz in z],0,12,2,fora=(0,1.1,0))
    for x,y,zz in((.148,.860,-.44),(.112,.872,-.68)): m.parafuso('corpo',(x,y,zz),(1,0,0),.0065,lados=1)
    m.lados=1
    m.tubo('corpo','alum',[(.130,.900,-.50),(.165,.955,-.62),(.160,.965,-.82),(.110,.965,-.935),(0,.965,-.955)],.0135,10)
    m.tubo('corpo','alum',[(.160,.962,-.74),(.095,.895,-.74)],.009,6)
    m.lados=0
    m.solido('corpo','preto',[(-.955,.952),(-.940,.985),(-.700,.985),(-.690,.952)],-.105,.105,.008)
    if m.q:
        for k in range(4): m.caixa('corpo','alum',(-.066+k*.044,.988,-.820),(.020,.007,.235),.002)
    m.faixa('corpo','lant',[(0,.890,-.915),(.030,.889,-.912),(.056,.886,-.890)],[(0,.852,-.905),(.030,.854,-.902),(.050,.860,-.882)],-.006,8,3,fora=(0,.87,-.7))
    m.tubo('corpo','lled',[(0,.872,-.915),(.030,.872,-.912),(.052,.872,-.890)],.0048,8,lados=1)
    m.faixa('corpo','preto',[(0,.910,-.880),(0,.892,-.915)],[(.056,.906,-.878),(.058,.888,-.888)],0,4,2,fora=(0,.85,-.6))
    # suporte da placa, piscas
    m.fita('corpo','preto',[(0,.815,-.830),(0,.755,-.950),(0,.690,-1.005),(0,.610,-1.018)],.062,.016,8,3,cima=(1,0,0))
    m.caixa('corpo','preto',(0,.662,-1.022),(.205,.178,.008),.003)
    m.tubo('corpo','preto',[(.02,.760,-.950),(.095,.752,-.958),(.135,.750,-.958)],.0078,8,lados=1)
    m.tubo('corpo','seta',[(.128,.750,-.958),(.165,.748,-.964),(.196,.746,-.972)],[.018,.016,.006],10,lados=1)
    m.caixa('corpo','lz',(0,.752,-.975),(.030,.010,.016),.003)
    # para-lama traseiro rente ao pneu
    R=c['Rt']; arco=lambda x,rr,a0,a1:[(x,R+np.sin(a)*rr,-.76-np.cos(a)*rr) for a in X(a0,a1,6)]
    m.faixa('corpo','preto',arco(0,R+.040,1.05,2.05),arco(.090,R+.024,1.05,2.05),.006,14,4,fora=(0,R,0))

def apoios(m,c):
    # pedaleiras nas mesmas posições de antes; pedais, cavalete e descanso
    py,pz=c['Rt']-.02,c['pz']
    m.lados=1
    m.tubo('corpo','aco',[(.115,py,pz),(.222,py,pz)],.012,10)
    m.caixa('corpo','preto',(.185,py+.012,pz),(.080,.010,.038),.003)
    if m.q==2:
        for i in range(5):
            for dz in(-.012,.012): m.caixa('corpo','aco',(.155+i*.015,py+.020,pz+dz),(.006,.008,.006),0)
    m.solido('corpo','alum',[(pz-.07,py+.06),(pz+.035,py+.05),(pz+.02,py-.02),(pz-.06,py-.005)],.100,.122,.005)
    m.tubo('corpo','aco',[(.115,py+.145,-.50),(.215,py+.145,-.50)],.0115,10)
    m.cil('corpo','preto',(.219,py+.145,-.50),.015,.014,'x',10,.002)
    m.tubo('corpo','alum',[(.120,py+.15,-.47),(.125,py+.22,-.38),(.110,py+.30,-.36)],.011,8)
    m.tubo('corpo','preto',[(.120,py+.13,-.52),(.115,py+.06,-.44),(.115,py+.02,pz-.08)],.010,8)
    m.lados=0
    for s in(1,-1):
        m.tubo('corpo','alum',[(s*.128,py-.035,pz-.02),(s*.165,py-.048,pz+.06),(s*.175,py-.040,pz+.13)],[.010,.008,.008],8)
        m.tubo('corpo','aco',[(s*.170,py-.040,pz+.13),(s*.215,py-.040,pz+.13)],.010,8)
    # descanso recolhido (a moto deita nas curvas: nada pode passar do chão)
    m.tubo('corpo','preto',[(.140,.290,-.10),(.165,.255,-.22),(.170,.250,-.36)],.0115,8)
    m.cil('corpo','preto',(.170,.250,-.375),.022,.012,'z',10,.002)
    m.tubo('corpo','preto',[(.085,.24,-.14),(.115,.15,-.25),(.120,.135,-.34)],.012,8,lados=1)

def malas(m,c):
    # malas laterais arredondadas e bauleto, com tampa, emenda, fecho e refletivo
    cor='pint'; yb=.885   # a altura é baixada depois pelo ajuste da base; na da PM o letreiro vai na mala branca
    pol=[(-.945,.520),(-.520,.520),(-.470,.575),(-.470,.730),(-.520,.775),(-.945,.775),(-.985,.730),(-.985,.570)]
    m.lados=1
    m.solido('corpo',cor,pol,.285,.375,.028)
    tampa=[(-.930,.540),(-.535,.540),(-.500,.580),(-.500,.722),(-.535,.755),(-.930,.755),(-.960,.722),(-.960,.575)]
    m.solido('corpo',cor,tampa,.378,.415,.016)
    m.solido('corpo','preto',pol,.3735,.3795,.001)
    m.caixa('corpo','preto',(.375,.778,-.730),(.075,.020,.250),.007)
    for z in(-.86,-.60): m.caixa('corpo','cromo',(.388,.762,z),(.030,.045,.040),.006)
    m.caixa('corpo','lant',(.360,.600,-.990),(.070,.030,.012),.004)
    m.caixa('corpo','lz',(.416,.550,-.730),(.004,.022,.300),.001)
    m.tubo('corpo','preto',[(.130,.79,-.52),(.250,.74,-.58),(.290,.70,-.66)],.013,8)
    # bauleto
    bau=[(-1.105,.995),(-.790,.995),(-.755,1.035),(-.775,1.140),(-.840,1.195),(-1.060,1.195),(-1.125,1.130),(-1.130,1.040)]
    m.solido('corpo',cor,bau,0,.170,.040)
    m.solido('corpo','preto',[(-1.130,1.058),(-.758,1.058),(-.760,1.070),(-1.130,1.070)],0,.174,.002)
    m.caixa('corpo','lant',(.080,1.030,-1.132),(.110,.030,.014),.005)
    m.caixa('corpo','preto',(.070,.978,-.885),(.10,.030,.22),.006)
    m.caixa('corpo','preto',(0,1.095,-.764),(.20,.090,.030),.014)
    m.lados=0
    if c.get('pol') or c.get('gov'):
        for s,mt in((1,'giroA'),(-1,'giroB')):
            m.caixa('corpo',mt,(s*.085,1.135,-1.118),(.090,.032,.022),.008)
            m.caixa('corpo',mt,(s*.395,.715,-.972),(.030,.034,.014),.004)
    if c.get('pol'):
        m.tubo('corpo','preto',[(.09,1.17,-1.02),(.095,1.48,-1.04)],.0065,6)
        m.cil('corpo','preto',(.095,1.50,-1.04),.028,.020,'y',12,.004)
        m.cil('corpo','giroA',(.095,1.535,-1.04),.030,.052,'y',16,.012)

def frente(m,c):
    # garfo invertido, mesas, guidão alto, protetores de mão, retrovisores, freios e para-lama
    R,zf,gui=c['R'],c['zf'],c['gui']; gx,gy,gz=gui; tx=c['Lf']/2+.048
    base=A((zf,R)); topo=A((gz+.065,gy-.105)); at=lambda k:base+(topo-base)*k; P=lambda k,x=tx,dz=0.:(x,at(k)[1],at(k)[0]+dz); d=unit(A(P(1))-A(P(0)))
    G='guidao'; m.lados=1; e=c.get('grosso',1.)   # e<1: garfo fino de moto pequena
    m.tubo(G,'cromo',[P(.03),P(.46)],.0215*e,16)
    if c.get('sanfona'):
        # garfo comum: bainha escura embaixo e sanfona de borracha no meio
        m.tubo(G,'preto',[P(.05),P(.36)],.028*e,16)
        for i in range(7): k=.40+i*.027; m.tubo(G,'couro',[P(k),P(k+.013),P(k+.026)],[.026*e,.034*e,.026*e],14,k=1,tampa=False)
    else: m.tubo(G,'preto',[P(.39),P(.41),P(.44)],[.027,.035,.033],18,tampa=False)
    m.tubo(G,'ouro' if c['bico'] else 'preto',[P(.435),P(1.06)],.0315*e,20)
    m.cil(G,'preto',P(1.075),.025,.014,'y',14,.003); m.parafuso(G,P(1.09),tuple(d),.012)
    m.solido(G,'alum',[(zf+.032,R-.028),(zf-.012,R-.040),(zf-.070,R+.060),(zf-.062,R+.105),(zf-.040,R+.120),(zf-.004,R+.075),(zf+.028,R+.020)],tx-.022,tx+.022,.009)
    m.parafuso(G,(tx+.022,R,zf),(1,0,0),.015)
    if c.get('um_disco'): m.lados=0
    pinca(m,G,tx-.027,(zf-.120,R+.085),(zf,R),'preto' if c['bico'] else 'freio',lados=0)
    m.tubo(G,'fresta',[(tx-.008,R+.14,zf-.14),(tx+.024,R+.25,zf-.10),(tx+.014,gy-.20,gz+.11),(.075,gy-.07,gz+.08),(gx-.12,gy+.012,gz-.006)],.0048,6)
    m.lados=1
    for k,h,mt in((.80,.040,'preto'),(1.005,.030,'alum')):
        cy,cz=at(k)[1],at(k)[0]
        m.lados=0
        m.fita(G,mt,[(-tx-.030,cy,cz-.004),(-tx*.55,cy,cz+.028),(0,cy,cz+.036),(tx*.55,cy,cz+.028),(tx+.030,cy,cz-.004)],h,.050,10,3.5,cima=(0,1,0))
        m.lados=1
        m.cil(G,mt,(tx,cy,cz),.042,h,'y',20,.005); m.parafuso(G,(tx-.012,cy,cz+.042),(0,0,1),.006)
        # riser e abraçadeira do guidão
    cy,cz=at(1.01)[1],at(1.01)[0]
    m.cil(G,'preto',(.052,(cy+gy)/2+.004,cz-.002),.022,max(.04,gy-cy-.010),'y',14,.004); m.caixa(G,'alum',(.052,gy-.006,gz+.012),(.044,.040,.056),.012)
    m.parafuso(G,(.052,gy+.015,gz+.028),(0,1,0),.0065); m.parafuso(G,(.052,gy+.015,gz-.004),(0,1,0),.0065)
    # guidão, punho, manete, reservatório, comando
    barra=[(0,gy-.004,gz+.012),(.07,gy-.004,gz+.012),(.14,gy+.020,gz+.022),(.23,gy+.030,gz+.014),(.31,gy+.012,gz-.006),(gx+.035,gy-.002,gz-.042)]
    m.tubo(G,'alum',barra,.0130,10)
    g0=A((gx-.065,gy+.001,gz-.028)); g1=A((gx+.050,gy-.003,gz-.046))
    m.tubo(G,'preto',[tuple(g0),tuple(g0+(g1-g0)*.08),tuple(g0+(g1-g0)*.92),tuple(g1)],[.0200,.0175,.0175,.0195],14)
    m.tubo(G,'alum',[tuple(g1),tuple(g1+(g1-g0)*.12),tuple(g1+(g1-g0)*.20)],[.0150,.0170,.009],12)
    m.caixa(G,'preto',(gx-.095,gy+.002,gz-.020),(.048,.042,.046),.012)
    if m.q==2: m.caixa(G,'seta',(gx-.095,gy+.025,gz-.030),(.016,.008,.012),.002); m.caixa(G,'cinza',(gx-.080,gy+.010,gz-.046),(.012,.012,.010),.003)
    m.tubo(G,'alum',[(gx-.110,gy+.006,gz+.010),(gx-.080,gy+.004,gz+.042),(gx-.015,gy,gz+.042),(gx+.042,gy-.006,gz+.014)],[.0085,.0068,.0058,.0068],8)
    m.cil(G,'alum',(gx-.135,gy+.048,gz+.010),.023,.038,'y',14,.004); m.cil(G,'preto',(gx-.135,gy+.071,gz+.010),.025,.010,'y',14,.002)
    m.caixa(G,'preto',(gx-.125,gy+.015,gz+.008),(.040,.036,.052),.010)
    # protetor de mão
    maos=c.get('maos',1)
    a=[(gx-.130,gy+.015,gz+.050),(gx-.055,gy+.050,gz+.085),(gx+.035,gy+.040,gz+.075),(gx+.085,gy+.008,gz+.015)]
    b=[(gx-.125,gy-.025,gz+.052),(gx-.050,gy-.045,gz+.082),(gx+.035,gy-.044,gz+.070),(gx+.082,gy-.022,gz+.010)]
    if maos: m.faixa(G,'preto' if not c['malas'] else 'pint',a,b,.022,14,5,fora=(gx-.04,gy,gz-.10))
    if maos: m.tubo(G,'alum',[a[0],a[1],a[2],(gx+.088,gy+.006,gz+.010),(gx+.072,gy-.003,gz-.045)],.0075,8)
    # retrovisores
    m.tubo(G,'preto',[(gx-.145,gy+.030,gz+.015),(gx-.110,gy+.120,gz+.022),(gx-.050,gy+.185,gz+.008)],.0065,8)
    def esp(z,s): x=gx-.085; return [(x,gy+.200+.030*s,z),(x+.035,gy+.205+.048*s,z-.004),(x+.105,gy+.212+.038*s,z-.014),(x+.130,gy+.215+.012*s,z-.020)]
    m.faixa(G,'preto',esp(gz+.030,1),esp(gz+.032,-1),0,10,2,fora=(gx-.02,gy+.21,gz))
    for s in(1,-1): m.faixa(G,'preto',esp(gz+.030,s),esp(gz-.006,s*.8),.006,10,3,fora=(gx-.02,gy+.21,gz))
    m.faixa(G,'cromo',esp(gz-.004,.8),esp(gz-.004,-.8),0,10,2,fora=(gx-.02,gy+.21,gz))
    # para-lama dianteiro rente ao pneu, e o pisca
    def arco(x,rr,a0,a1,n=7): return [(x,R+np.sin(a)*rr,zf+np.cos(a)*rr) for a in X(a0,a1,n)]
    rr=R+.032
    m.faixa(G,'preto' if c['bico'] else 'pint',arco(0,rr+.010,.55,2.40),arco(.056,rr,.60,2.36),.004,18,4,fora=(0,R,0))
    m.faixa(G,'preto',arco(.056,rr,.60,2.36),arco(.082,rr-.030,.85,2.20),.006,18,3,fora=(0,R,0))
    m.tubo(G,'preto',[(tx+.022,R+.14,zf-.06),(.085,rr*.94+R,zf+.02)],.007,6)
    m.lados=0
    m.cil(G,'preto',(0,R,zf),.015,.22,'x',12,.002)
    m.tubo(G,'aco',[P(.78,0),P(1.02,0)],.018,12)

def rodas(m,c):
    R,Rt,Lf,Lt=c['R'],c['Rt'],c['Lf'],c['Lt']; raios=c['rodas']=='raios'
    r0f=R*(.70 if raios else .725); r0t=Rt*(.69 if raios else .715)
    if raios:
        roda_raiada(m,'rodaF',R,Lf,r0f,36,.80,True); roda_raiada(m,'rodaT',Rt,Lt,r0t,36,.72,True)
    else:
        roda_palitos(m,'rodaF',R,Lf,r0f,7); roda_palitos(m,'rodaT',Rt,Lt,r0t,7,.22)
    r=min(.155,r0f*.74)
    m.lados=1; disco(m,'rodaF',.064,r,r-.035,1); m.lados=0
    disco(m,'rodaT',-.068,.112,.082,-1)
