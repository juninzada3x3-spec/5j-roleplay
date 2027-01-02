# Aventureira de 3 cilindros (Arara 900 Rally, id moto_arara). Desenho nosso, sem marca nem peça copiada.
# PROPORÇÃO de referência (aventureiras de 900 cc e três cilindros): entre-eixos ~1,55 m, banco 0,85 a 0,88 m, cáster ~65,5 graus (24,5 da vertical),
# roda da frente 21" fina (90/90, raio ~0,355), de trás 17" (150/70, raio ~0,33), mais magra que a big trail, quadro de treliça à mostra, corrente,
# faróis de LED, bolha média e para-lama alto. Posições do piloto são as que a Arara já usava (MO3 em jogo/frota3.js).
import numpy as np
from base import A, ss
from moto_base import *
import centauro, trilheira

CFG=dict(arara=dict(R=.354,Rt=.330,Lf=.095,Lt=.135,zr=-.73,zf=.81,yb=.925,gui=(.43,1.235,.29),pz=-.08,bico=1,malas=0,cil=3))

def monta(nome,q=2):
    c=CFG[nome]; zr,zf=c['zr'],c['zf']
    def warp(v):
        # as peças vindas da big trail são desenhadas com entre-eixos e banco dela: ajusta para os daqui
        v=v.copy(); z=v[:,2].copy()
        v[:,2]=np.interp(z,[-1.4,-.76,0,.82,1.4],[-1.4+(zr+.76),zr,0,zf,1.4+(zf-.82)])
        v[:,1]+=.040*ss(.35,.75,v[:,1])-.025*ss(-.36,-.46,z)*ss(.75,.90,v[:,1])
        return v
    m=Moto(q,None)
    centauro.motor(m,c)          # três cilindros em linha, radiador, coletores e ponteira (mesma família da superesportiva)
    corpo(m,c); ciclistica(m,c)
    m.warp=warp; trilheira.banco(m,c); trilheira.traseira(m,c); trilheira.apoios(m,c); m.warp=None
    trilheira.frente(m,c); rodas(m,c)
    return m

def corpo(m,c):
    # ---------- treliça pintada na segunda cor ----------
    m.lados=1
    alto=[(.045,1.045,.365),(.115,.940,.190),(.135,.800,-.060),(.128,.660,-.200),(.112,.430,-.210)]
    baixo=[(.045,.940,.385),(.135,.800,.270),(.150,.690,.080),(.140,.590,-.110),(.128,.450,-.190)]
    m.tubo('corpo','seg',alto,.018,10); m.tubo('corpo','seg',baixo,.015,10)
    nos=[(alto[0],baixo[1]),(baixo[1],alto[1]),(alto[1],baixo[2]),(baixo[2],alto[2]),(alto[2],baixo[3]),(baixo[3],alto[3])]
    for a,b in nos: m.tubo('corpo','seg',[a,b],.011,8)
    for x,y,z in(alto[1],alto[2],baixo[2],baixo[1]): m.parafuso('corpo',(x+.015,y,z),(1,0,0),.007)
    m.tubo('corpo','preto',[(.118,.840,-.150),(.108,.880,-.360),(.100,.900,-.620),(.080,.915,-.860)],.015,8)
    m.tubo('corpo','preto',[(.125,.620,-.230),(.115,.700,-.420),(.104,.880,-.600)],.013,8)
    m.solido('corpo','alum',[(-.27,.52),(-.17,.57),(-.14,.42),(-.20,.34),(-.28,.38)],.108,.134,.008)
    for z,y in((-.225,.51),(-.225,.40)): m.parafuso('corpo',(.134,y,z),(1,0,0),.010)
    m.lados=0
    m.cil('corpo','preto',(0,.995,.385),.036,.17,'y',18,.006)
    # ---------- tanque magro ----------
    crista=[(0,.995,-.115),(0,1.075,-.020),(0,1.150,.095),(0,1.165,.200),(0,1.145,.290),(0,1.100,.380)]
    risca= [(.028,.992,-.115),(.040,1.072,-.020),(.048,1.147,.095),(.052,1.162,.200),(.050,1.142,.290),(.042,1.097,.380)]
    om=    [(.070,.975,-.115),(.098,1.045,-.015),(.140,1.112,.100),(.160,1.125,.205),(.150,1.110,.295),(.118,1.075,.385)]
    cint=  [(.085,.940,-.115),(.105,.975,-.010),(.170,1.015,.105),(.198,1.030,.215),(.180,1.025,.305),(.135,1.010,.395)]
    base=  [(.078,.890,-.115),(.088,.885,-.010),(.110,.900,.100),(.150,.900,.205),(.160,.905,.295),(.130,.920,.385)]
    m.faixa('corpo','seg',crista,risca,.002,24,2); m.faixa('corpo','pint',risca,om,.014,24,6); m.faixa('corpo','pint',om,cint,.018,24,5)
    m.faixa('corpo','preto',cint,base,.006,24,3); m.tubo('corpo','fresta',cint,.0035,5,lados=1)
    m.faixa('corpo','preto',[crista[0],risca[0],om[0],cint[0],base[0]],[(x*.6,.87,-.115) for x,y,z in(crista[0],risca[0],om[0],cint[0],base[0])],0,8,2,fora=(0,.7,.3))
    m.torno('corpo','alum',[(.052,-.012),(.052,.006),(.046,.012),(.032,.012),(.030,.007),(.0004,.009)],28,'y',(0,1.164,.20))
    for i in range(6): a=i*np.pi/3; m.parafuso('corpo',(np.cos(a)*.041,1.176,.20+np.sin(a)*.041),(0,1,0),.0048)
    # ---------- abas em seta, apontando para a frente ----------
    fx=tabela({.08:[(.70,.165),(.85,.185),(1.00,.205),(1.14,.15)],.28:[(.70,.185),(.85,.225),(1.00,.235),(1.14,.17)],
               .46:[(.70,.150),(.85,.195),(1.00,.200),(1.14,.14)],.66:[(.70,.08),(.85,.11),(1.00,.120),(1.14,.08)]})
    m.painel('corpo','pint',[(.665,.985),(.480,1.085),(.330,1.095),(.120,1.000),(.250,.985),(.390,1.005),(.300,.935),(.430,.945),(.560,.970)],fx,b=.0045)
    m.painel('corpo','seg',[(.600,.950),(.430,.925),(.270,.910),(.140,.960),(.160,.850),(.260,.760),(.350,.800),(.330,.860),(.470,.870)],lambda z,y:fx(z,y)-.008,
             [[(.300,.890),(.200,.905),(.205,.850),(.265,.815),(.290,.845)]],.0045)
    m.painel('corpo','preto',[(.33,.91),(.17,.93),(.18,.82),(.30,.80)],lambda z,y:fx(z,y)-.038,b=0,esp=.001,passo=.06)
    m.painel('corpo','preto',[(.520,.872),(.380,.862),(.345,.800),(.265,.750),(.390,.765),(.500,.830)],lambda z,y:fx(z,y)-.022,b=.003,esp=.004)
    for z,y in((.545,1.012),(.36,1.065),(.18,.875),(.45,.892),(.25,.795)): m.parafuso('corpo',(fx(z,y)-(0 if y>.94 else .008),y,z),(1,.1,.1),.0062,lados=1)
    # ---------- frente: máscara estreita com dois faróis de LED em bumerangue ----------
    topo=[(0,1.170,.500),(0,1.140,.590),(0,1.095,.660),(0,1.045,.700)]
    borda=[(.110,1.135,.470),(.118,1.105,.560),(.100,1.065,.635),(.068,1.030,.680)]
    m.faixa('corpo','pint',topo,borda,.012,14,5)
    lat=[(.135,1.100,.450),(.150,1.050,.545),(.125,.995,.620),(.080,.960,.670)]
    m.faixa('corpo','preto',borda,lat,.002,14,2)
    m.faixa('corpo','pint',lat,[(.125,1.035,.420),(.135,.975,.510),(.112,.925,.590),(.066,.915,.640)],.006,14,3)
    # fundo dos faróis e as duas lentes
    m.faixa('corpo','pretob',[topo[-1],(.034,1.042,.697),borda[-1],lat[-1]],[(0,.975,.690),(.026,.955,.688),(.052,.945,.675),(.066,.915,.640)],-.008,10,4,fora=(0,1.0,0))
    for x,y,z,r in((.043,1.010,.692,.021),(.066,.975,.668,.017)):
        m.torno('corpo','cromo',[(r*1.22,-.008),(r*1.16,.008),(r,.010)],16,'z',(x,y,z),lados=1)
        m.torno('corpo','farol',[(r,.006),(r*.7,.016),(.0004,.019)],16,'z',(x,y,z),lados=1)
    m.tubo('corpo','lz',[(.012,1.040,.708),(.062,1.030,.692),(.092,1.000,.668),(.080,.963,.676)],.006,8,lados=1)
    m.tubo('corpo','lz',[(.022,.978,.698),(.038,.955,.690),(.056,.940,.670)],.0045,6,lados=1)
    m.faixa('corpo','preto',[(0,1.15,.47),(.11,1.115,.45)],[(0,.92,.43),(.10,.95,.41)],0,4,3,fora=(0,1,.1))
    # para-lama alto, curto, preso debaixo da máscara
    m.faixa('corpo','pint',[(0,.975,.690),(0,.968,.800),(0,.940,.900),(0,.905,.975)],[(.085,.925,.620),(.080,.930,.750),(.052,.910,.870),(.014,.898,.968)],.020,18,5)
    m.faixa('corpo','preto',[(.085,.925,.620),(.080,.930,.750),(.052,.910,.870),(.014,.898,.968)],[(.072,.895,.610),(.064,.900,.740),(.040,.890,.860),(.010,.886,.958)],.003,18,2)
    m.faixa('corpo','preto',[(0,.905,.975),(0,.885,.860),(0,.890,.740),(0,.915,.630)],[(.014,.896,.965),(.044,.888,.860),(.066,.896,.740),(.070,.900,.620)],0,14,3,fora=(0,1.1,0))
    # bolha média
    bb=[(0,1.175,.492),(.060,1.170,.485),(.105,1.150,.462),(.122,1.125,.440)]
    bt=[(0,1.400,.395),(.070,1.390,.390),(.112,1.355,.380),(.115,1.295,.372)]
    m.faixa('corpo','vidro',bb,bt,.028,12,8,fora=(0,1.2,0)); m.tubo('corpo','preto',bb,.007,6,lados=1)
    m.tubo('corpo','preto',[(.085,1.12,.475),(.105,1.215,.455),(.108,1.275,.425)],.007,6,lados=1)
    for x,y,z in((.050,1.195,.490),(.105,1.185,.465)): m.parafuso('corpo',(x,y,z),(0,.3,1),.006,lados=1)
    m.caixa('corpo','preto',(0,1.172,.425),(.165,.110,.035),.014,rot=-.6); m.caixa('corpo','pretob',(0,1.183,.406),(.138,.084,.004),.001,rot=-.6)
    if m.q==2:
        m.caixa('corpo','lz',(-.030,1.198,.3945),(.050,.020,.002),0,rot=-.6)
        for i in range(8): m.caixa('corpo','lled' if i>5 else 'seta',(-.049+i*.014,1.222,.412),(.009,.005,.002),0,rot=-.6)
    m.tubo('corpo','seta',[(.135,1.078,.530),(.152,1.045,.578),(.135,1.012,.610)],.0075,8,lados=1)

def ciclistica(m,c):
    # balança de dois braços, corrente, amortecedor e protetor de cárter
    R=c['Rt']; zr=c['zr']
    m.solido('corpo','alum',[(-.185,.460),(-.180,.385),(-.35,.340),(-.55,R-.020),(zr-.015,R-.034),(zr-.062,R-.010),(zr-.062,R+.028),(zr-.020,R+.046),(-.55,R+.052),(-.38,.440),(-.23,.485)],.100,.132,.009,lados=1,
             furos=[[(-.29,.445),(-.42,.395),(-.52,.362),(-.40,.372),(-.29,.400)]])
    m.caixa('corpo','alum',(0,.44,-.300),(.18,.055,.07),.014)
    m.torno('corpo','cromo',[(.0004,-.150),(.014,-.148),(.014,.148),(.0004,.150)],14,'x',(0,R,zr))
    for s in(1,-1): m.cil('corpo','preto',(s*.138,R,zr),.028,.018,'x',6,.003); m.cil('corpo','alum',(s*.136,R,zr),.040,.008,'x',20,.002)
    e=A((0,.43,-.265)); f=A((0,.80,-.225)); d=unit(f-e); u=unit(np.cross(d,(1,0,0))); w=np.cross(d,u); n=(12,36,64)[m.q]
    m.tubo('corpo','cinza',[tuple(e),tuple(f)],.017,10)
    m.tubo('corpo','ouro',[tuple(e+(f-e)*(.15+.65*i/n)+(u*np.cos(i/n*2*np.pi*7)+w*np.sin(i/n*2*np.pi*7))*.037) for i in range(n+1)],.0075,6,k=1)
    m.cil('corpo','alum',tuple(e+(f-e)*.84),.044,.03,'y',16,.004)
    corrente(m,'corpo',.094,(-.135,.395),.046,(zr,R),.112)
    m.cil('corpo','mot',(.088,.395,-.135),.052,.012,'x',18,.003)
    m.solido('corpo','preto',[(-.085,.455),(-.140,.475),(-.215,.430),(-.205,.345),(-.130,.322),(-.075,.350)],.114,.130,.006)
    m.faixa('corpo','alum',[(0,.150,-.11),(0,.140,.12),(0,.175,.27),(0,.250,.335)],[(.115,.190,-.11),(.122,.180,.12),(.115,.215,.27),(.090,.275,.325)],.010,14,4,fora=(0,.6,0))
    m.tubo('corpo','alum',[(.150,.300,.22),(.215,.48,.30),(.205,.60,.33),(.155,.70,.30)],.012,8,lados=1)
    m.tubo('corpo','preto',[(.140,.290,-.10),(.165,.255,-.22),(.170,.250,-.36)],.0115,8)
    m.cil('corpo','preto',(.170,.250,-.375),.022,.012,'z',10,.002)

def rodas(m,c):
    R,Rt,Lf,Lt=c['R'],c['Rt'],c['Lf'],c['Lt']; r0f=R*.75; r0t=Rt*.69
    roda_raiada(m,'rodaF',R,Lf,r0f,36,.78,True); roda_raiada(m,'rodaT',Rt,Lt,r0t,36,.74,True)
    m.lados=1; disco(m,'rodaF',.058,.155,.120,1); m.lados=0
    disco(m,'rodaT',-.066,.112,.082,-1)
    coroa(m,'rodaT',.094,.112)
    m.torno('rodaT','preto',[(.058,.045),(.050,.090),(.0004,.092)],20)
