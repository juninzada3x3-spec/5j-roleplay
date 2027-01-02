# Trilha 250 (enduro de verdade). Desenho nosso: sem marca, nome ou peça copiada.
# PROPORÇÃO de referência (enduros de 250): entre-eixos ~1,45 m, banco alto (0,90 a 0,93 m), reto e fino, tanque estreito, roda 21" na frente
# e 18" atrás com pneu de cravo, garfo invertido comprido, para-lama da frente alto (longe do pneu), escapamento alto por baixo da rabeta,
# number plate na frente (com o farol) e nas laterais, protetor de mão, protetor de cárter.
# Posições do piloto (banco, guidão, pedaleiras) são as que a moto já tinha (MO3.trilha250 em jogo/frota3.js).
import numpy as np
from base import A, ss
from moto_base import *

CFG=dict(trilha250=dict(R=.347,Rt=.329,Lf=.080,Lt=.100,zr=-.70,zf=.74,yb=.91,gui=(.40,1.17,.30),pz=-.08))

def monta(nome,q=2):
    c=CFG[nome]; m=Moto(q,None)
    motor(m,c); quadro(m,c); escape(m,c); tanque(m,c); banco(m,c); rabeta(m,c); pedais(m,c); frente(m,c); rodas(m,c)
    return m

def motor(m,c):
    # um cilindro a líquido, estreito e alto, com tampas redondas e os dois radiadores atrás das abas
    m.solido('corpo','mot',[(-.165,.380),(-.110,.275),(.095,.265),(.190,.340),(.180,.455),(.100,.500),(-.070,.510),(-.155,.470)],-.092,.092,.018)
    rot=.24
    m.caixa('corpo','mot',(0,.545,.070),(.140,.155,.140),.022,rot=rot)
    m.caixa('corpo','alum',(0,.628,.090),(.152,.014,.158),.004,rot=rot)
    m.caixa('corpo','mot',(0,.668,.100),(.148,.066,.150),.022,rot=rot)
    m.caixa('corpo','preto',(0,.712,.110),(.115,.028,.110),.010,rot=rot)
    for s,z,y,r in((-1,-.020,.405,.092),(1,.005,.400,.082)):
        x=s*.098
        m.torno('corpo','mot',[(r,x-s*.010),(r,x+s*.014),(r*.90,x+s*.024),(r*.55,x+s*.034),(.0004,x+s*.034)],28,'x',(0,y,z))
        m.torno('corpo','alum' if s<0 else 'preto',[(r*.52,x+s*.032),(r*.46,x+s*.042),(.0004,x+s*.044)],24,'x',(0,y,z))
        for i in range(7): a=2*np.pi*i/7+.3; m.parafuso('corpo',(x+s*.016,y+np.sin(a)*r*.88,z+np.cos(a)*r*.88),(s,0,0),.0062)
    # radiadores, um de cada lado do quadro, com grade
    for k in range((3,5,8)[m.q]):
        y=.735+k*.20/((3,5,8)[m.q]-1)
        m.caixa('corpo','alum' if m.q==2 else 'preto',(.085,y,.262+(y-.735)*.18),(.062,.007,.040),.002,lados=1)
    m.solido('corpo','preto',[(.225,.715),(.270,.715),(.310,.950),(.265,.950)],.050,.120,.008,lados=1)
    m.tubo('corpo','preto',[(.080,.72,.255),(.075,.66,.230),(.050,.60,.170),(.040,.52,.120)],.015,8,lados=1)
    m.tubo('corpo','preto',[(-.055,.70,.115),(-.070,.80,.18),(-.085,.90,.27)],.014,8)
    # carburador, filtro e cabo de vela
    m.cil('corpo','alum',(0,.615,-.035),.030,.085,'z',14,.005); m.solido('corpo','preto',[(-.085,.545),(-.235,.575),(-.260,.760),(-.120,.780),(-.075,.655)],-.075,.075,.018)
    m.tubo('corpo','fresta',[(0,.730,.115),(.040,.760,.070),(.050,.740,-.020)],.0050,6)

def quadro(m,c):
    m.lados=1
    # trave central de perímetro, berço duplo e subquadro
    m.tubo('corpo','preto',[(.035,.990,.350),(.075,.900,.200),(.095,.760,-.080),(.100,.600,-.190),(.100,.420,-.195)],.022,10)
    m.tubo('corpo','preto',[(.030,.930,.370),(.065,.720,.300),(.085,.480,.235),(.090,.270,.150),(.090,.245,-.070),(.100,.420,-.195)],.018,10)
    m.tubo('corpo','preto',[(.082,.800,-.050),(.085,.850,-.350),(.075,.868,-.620),(.060,.885,-.820)],.014,8)
    m.tubo('corpo','preto',[(.100,.520,-.200),(.095,.700,-.380),(.080,.860,-.600)],.012,8)
    for z,y in((-.19,.43),(-.165,.60),(.235,.47)): m.cil('corpo','alum',(.116,y,z),.016,.014,'x',12,.003); m.parafuso('corpo',(.125,y,z),(1,0,0),.008)
    m.lados=0
    m.cil('corpo','preto',(0,.955,.362),.034,.135,'y',16,.005)
    # balança comprida de alumínio, amortecedor com mola, corrente e guia
    R,zr=c['Rt'],c['zr']
    m.solido('corpo','alum',[(-.170,.455),(-.170,.385),(-.40,.355),(zr-.005,R-.030),(zr-.060,R-.008),(zr-.060,R+.026),(zr-.015,R+.038),(-.40,.445),(-.225,.480)],.076,.108,.008,lados=1,furos=[[(-.27,.445),(-.40,.405),(-.52,.372),(-.38,.382),(-.27,.405)]])
    m.caixa('corpo','alum',(0,.43,-.275),(.145,.055,.070),.014)
    m.torno('corpo','cromo',[(.0004,-.128),(.012,-.126),(.012,.126),(.0004,.128)],12,'x',(0,R,zr))
    for s in(1,-1): m.cil('corpo','preto',(s*.114,R,zr),.024,.018,'x',6,.003); m.caixa('corpo','ouro',(s*.108,R,zr-.042),(.008,.022,.034),.003)
    e=A((0,.43,-.245)); f=A((0,.795,-.215)); d=unit(f-e); u=unit(np.cross(d,(1,0,0))); w=np.cross(d,u); n=(12,30,60)[m.q]
    m.tubo('corpo','cromo',[tuple(e),tuple(f)],.014,10)
    m.tubo('corpo','ouro',[tuple(e+(f-e)*(.20+.58*i/n)+(u*np.cos(i/n*2*np.pi*8)+w*np.sin(i/n*2*np.pi*8))*.038) for i in range(n+1)],.0080,6,k=1)
    m.cil('corpo','preto',tuple(e+(f-e)*.84),.036,.085,'y',14,.005); m.cil('corpo','alum',(.052,.730,-.240),.022,.095,'y',12,.004)
    corrente(m,'corpo',.062,(-.115,.430),.032,(zr,R),.118)
    m.caixa('corpo','preto',(.064,R+.118,-.430),(.030,.018,.085),.006)
    m.solido('corpo','preto',[(-.560,.215),(-.640,.215),(-.650,.290),(-.565,.300)],.050,.078,.004)
    m.fita('corpo','preto',[(.062,.478,-.120),(.062,.470,-.300),(.062,.455,-.440)],.032,.012,6,cima=(0,1,0))
    # protetor de cárter em alumínio, com rasgos
    m.faixa('corpo','alum',[(0,.205,-.12),(0,.195,.09),(0,.260,.215),(0,.375,.280)],[(.102,.255,-.12),(.108,.245,.09),(.100,.295,.225),(.075,.385,.275)],.010,14,4,fora=(0,.6,0))
    if m.q==2:
        for z in(-.06,.00,.06): m.caixa('corpo','preto',(0,.196,z),(.085,.004,.018),.001)
        for z,y in((-.10,.255),(.09,.245)): m.parafuso('corpo',(.109,y,z),(1,0,0),.006,lados=1)

def escape(m,c):
    # sai pela frente do cabeçote, sobe pelo lado direito e vira a ponteira alta debaixo da rabeta
    m.tubo('corpo','titan',[(0,.640,.185),(-.060,.620,.255),(-.125,.520,.240),(-.140,.470,.110),(-.138,.520,-.040),(-.132,.650,-.160),(-.135,.740,-.300),(-.145,.780,-.430)],.019,12)
    m.faixa('corpo','alum',[(-.165,.545,-.035),(-.160,.665,-.150),(-.160,.760,-.285)],[(-.160,.480,.000),(-.158,.610,-.120),(-.158,.715,-.275)],.012,10,3,fora=(0,.65,-.1))
    a=A((-.148,.785,-.425)); d=unit((-.012,.085,-.46)); P=lambda t:tuple(a+d*t)
    m.tubo('corpo','alum',[P(0),P(.04),P(.07),P(.41),P(.44)],[.020,.038,.050,.054,.047],18,tampa=False)
    m.tubo('corpo','preto',[P(.435),P(.485),P(.50)],[.049,.040,.028],16); m.tubo('corpo','fresta',[P(.47),P(.505)],.017,10)
    for t in(.08,.40): m.tubo('corpo','cromo',[P(t),P(t+.012)],[.0555]*2,18,tampa=False)
    for t in(.12,.22,.32): m.parafuso('corpo',tuple(a+d*t+A((-.056,.012,0))),(-1,0,0),.0052)

def tanque(m,c):
    # tanque estreito e as abas do radiador, com o grafismo na segunda cor
    crista=[(0,.945,-.030),(0,1.040,.040),(0,1.110,.120),(0,1.122,.200),(0,1.100,.275),(0,1.040,.325)]
    om=    [(.052,.935,-.028),(.066,1.018,.040),(.084,1.082,.122),(.090,1.095,.202),(.082,1.075,.275),(.060,1.020,.322)]
    base=  [(.064,.870,-.025),(.078,.900,.040),(.096,.920,.120),(.100,.940,.200),(.090,.945,.270),(.066,.945,.318)]
    m.faixa('corpo','pint',crista,om,.010,20,5); m.faixa('corpo','preto',om,base,.012,20,4); m.tubo('corpo','fresta',om,.0032,5,lados=1)
    m.faixa('corpo','preto',[crista[0],om[0],base[0]],[(0,.86,-.03),(.03,.86,-.03),(.06,.86,-.03)],0,6,2,fora=(0,.7,.3))
    m.faixa('corpo','preto',[crista[-1],om[-1],base[-1]],[(0,.95,.31),(.03,.95,.31),(.05,.93,.31)],0,6,2,fora=(0,.7,-.3))
    m.torno('corpo','preto',[(.036,-.012),(.036,.012),(.028,.020),(.0004,.022)],22,'y',(0,1.120,.185))
    m.tubo('corpo','fresta',[(0,1.142,.185),(.050,1.150,.210),(.070,1.060,.330),(.050,.950,.400)],.0040,5)
    fx=tabela({-.02:[(.58,.108),(.75,.122),(.90,.118),(1.08,.085)],.18:[(.58,.125),(.75,.170),(.90,.175),(1.08,.11)],
               .36:[(.58,.125),(.75,.172),(.90,.185),(1.08,.13)],.52:[(.58,.085),(.75,.125),(.90,.145),(1.08,.10)]})
    pol=[(.515,1.045),(.390,1.085),(.200,1.040),(-.030,.915),(.030,.870),(.180,.900),(.165,.775),(.250,.665),(.355,.640),(.420,.760),(.500,.870)]
    m.painel('corpo','pint',pol,fx,[[(.330,.820),(.235,.835),(.245,.765),(.300,.715),(.335,.735)]],.0050)
    m.painel('corpo','preto',[(.36,.84),(.21,.86),(.22,.74),(.31,.69),(.36,.72)],lambda z,y:fx(z,y)-.032,b=0,esp=.001,passo=.05)
    m.painel('corpo','seg',[(.470,.980),(.380,1.035),(.230,1.000),(.060,.920),(.200,.935),(.320,.915),(.390,.850),(.455,.900)],lambda z,y:fx(z,y)+.004,b=.002,esp=.003)
    m.painel('corpo','seg',[(.400,.745),(.355,.665),(.285,.680),(.340,.700),(.380,.775)],lambda z,y:fx(z,y)+.004,b=.0015,esp=.003)
    for z,y in((.455,1.030),(.085,.900),(.185,.880),(.350,.660),(.460,.860)): m.parafuso('corpo',(fx(z,y)+.001,y,z),(1,.1,.1),.0060,lados=1)

def banco(m,c):
    # banco reto, fino e comprido, subindo no tanque
    yb=c['yb']
    a=[(0,1.100,.145),(0,1.020,.060),(0,yb+.030,-.045),(0,yb+.002,-.150),(0,yb+.008,-.320),(0,yb+.026,-.520),(0,yb+.032,-.680),(0,yb+.038,-.745)]
    b=[(.030,1.090,.142),(.060,1.006,.058),(.074,yb+.016,-.045),(.082,yb-.010,-.150),(.084,yb-.004,-.320),(.082,yb+.014,-.520),(.070,yb+.022,-.680),(.052,yb+.028,-.745)]
    d=[(.048,1.066,.135),(.082,.975,.052),(.092,yb-.028,-.048),(.096,yb-.052,-.150),(.096,yb-.048,-.320),(.094,yb-.030,-.520),(.080,yb-.020,-.680),(.060,yb-.012,-.745)]
    m.faixa('corpo','couro',a,b,.009,24,4); m.faixa('corpo','couro',b,d,.010,24,3); m.tubo('corpo','preto',b,.0036,5,lados=1)
    m.faixa('corpo','couro',[a[-1],b[-1],d[-1]],[(0,yb+.004,-.760),(.035,yb,-.760),(.050,yb-.008,-.752)],0,6,2,fora=(0,yb,-.6))
    if m.q:
        for z in(-.20,-.26,-.32,-.38,-.44): m.tubo('corpo','preto',[(-.070,yb+.004,z),(0,yb+.014+(-z-.2)*.06,z),(.070,yb+.004,z)],.0026,4,tampa=False)

def rabeta(m,c):
    yb=c['yb']; R,zr=c['Rt'],c['zr']
    # para-lama traseiro comprido e alto, em bico
    topo=[(0,yb-.005,-.700),(0,yb+.028,-.820),(0,yb+.050,-.950),(0,yb+.060,-1.090)]
    meio=[(.082,yb-.025,-.660),(.092,yb+.006,-.810),(.078,yb+.028,-.950),(.040,yb+.045,-1.085)]
    ba=  [(.096,yb-.075,-.600),(.102,yb-.045,-.780),(.084,yb-.005,-.930),(.038,yb+.030,-1.075)]
    m.faixa('corpo','pint',topo,meio,.012,18,5); m.faixa('corpo','pint',meio,ba,.008,18,4)
    m.faixa('corpo','preto',ba,[(0,y-.020,z) for x,y,z in ba],0,14,2,fora=(0,1.2,0))
    m.tubo('corpo','seg',[(x+.003,y+.002,z) for x,y,z in meio],.0050,6,lados=1)
    # number plates laterais
    pol=[(-.230,.860),(-.420,.875),(-.640,.880),(-.760,.865),(-.620,.735),(-.440,.665),(-.300,.700)]
    m.painel('corpo','seg',pol,lambda z,y:.128,b=.005,esp=.007,passo=.05)
    m.painel('corpo','preto',[(-.330,.835),(-.600,.850),(-.520,.755),(-.380,.725)],lambda z,y:.132,b=.0015,esp=.002,passo=.05)
    m.painel('corpo','pint',[(-.360,.815),(-.545,.828),(-.490,.775),(-.395,.755)],lambda z,y:.135,b=.001,esp=.002,passo=.05)
    for z,y in((-.270,.840),(-.700,.860),(-.450,.690)): m.parafuso('corpo',(.129,y,z),(1,0,0),.0068,lados=1)
    m.painel('corpo','pint',[(-.060,.850),(-.240,.875),(-.310,.705),(-.210,.640),(-.100,.700)],lambda z,y:.100+ss(.9,.65,y)*.018,b=.004,esp=.006,passo=.05)
    # bagageiro pequeno e alças
    m.tubo('corpo','preto',[(.098,yb-.015,-.520),(.118,yb+.035,-.640),(.102,yb+.060,-.800),(.060,yb+.068,-.860),(0,yb+.068,-.870)],.0105,10,lados=1)
    # lanterna, placa e piscas
    m.faixa('corpo','lant',[(0,yb+.045,-1.092),(.022,yb+.042,-1.090),(.036,yb+.034,-1.078)],[(0,yb+.016,-1.082),(.020,yb+.015,-1.080),(.032,yb+.020,-1.070)],-.005,8,3,fora=(0,yb,-.9))
    m.tubo('corpo','lled',[(0,yb+.030,-1.094),(.020,yb+.029,-1.090),(.034,yb+.027,-1.078)],.0042,8,lados=1)
    m.fita('corpo','preto',[(0,yb+.010,-.990),(0,yb-.050,-1.020),(0,yb-.130,-1.030),(0,yb-.220,-1.030)],.050,.014,8,3,cima=(1,0,0))
    m.caixa('corpo','preto',(0,yb-.170,-1.032),(.205,.160,.008),.003)
    m.tubo('corpo','preto',[(.02,yb-.055,-1.022),(.085,yb-.062,-1.028),(.120,yb-.062,-1.028)],.0068,8,lados=1)
    m.tubo('corpo','seta',[(.115,yb-.062,-1.028),(.145,yb-.064,-1.032),(.170,yb-.066,-1.040)],[.015,.013,.005],10,lados=1)
    # para-barro junto do pneu
    arco=lambda x,rr,a0,a1:[(x,R+np.sin(a)*rr,zr-np.cos(a)*rr) for a in X(a0,a1,6)]
    m.faixa('corpo','preto',arco(0,R+.062,1.20,2.00),arco(.055,R+.048,1.20,2.00),.006,12,3,fora=(0,R,0))

def pedais(m,c):
    py,pz=c['Rt']-.02,c['pz']
    m.lados=1
    # pedaleiras largas e serrilhadas, presas ao berço; as do garupa
    m.solido('corpo','alum',[(pz-.075,py+.075),(pz+.030,py+.065),(pz+.020,py-.018),(pz-.065,py-.005)],.090,.115,.005)
    m.tubo('corpo','aco',[(.105,py,pz),(.222,py,pz)],.010,10)
    for dz in(-.022,.022): m.caixa('corpo','aco',(.172,py+.006,pz+dz),(.100,.014,.006),.001)
    if m.q==2:
        for i in range(6):
            for dz in(-.022,.022): m.caixa('corpo','aco',(.130+i*.017,py+.017,pz+dz),(.006,.009,.007),0)
    m.solido('corpo','preto',[(-.470,py+.40),(-.530,py+.15),(-.485,py+.13),(-.410,py+.39)],.088,.104,.003)
    m.tubo('corpo','aco',[(.095,py+.145,-.50),(.215,py+.145,-.50)],.0115,10)
    m.cil('corpo','preto',(.219,py+.145,-.50),.015,.014,'x',10,.002)
    m.lados=0
    # pedal de freio (direita), de câmbio (esquerda) e o de partida
    for s in(1,-1):
        m.tubo('corpo','alum',[(s*.118,py-.020,pz-.01),(s*.150,py-.030,pz+.08),(s*.165,py-.022,pz+.16)],[.010,.008,.008],8)
        m.tubo('corpo','aco',[(s*.160,py-.022,pz+.16),(s*.205,py-.022,pz+.16)],.010,8)
    m.tubo('corpo','alum',[(-.135,.430,-.080),(-.165,.470,-.120),(-.170,.540,-.150)],.010,8)
    m.tubo('corpo','preto',[(-.170,.540,-.150),(-.215,.545,-.150)],.014,8)
    # descanso recolhido (a moto deita nas curvas)
    m.tubo('corpo','preto',[(.125,.335,-.14),(.140,.300,-.30),(.135,.290,-.46)],.0105,8)
    m.cil('corpo','preto',(.135,.290,-.475),.022,.012,'z',10,.002)

def frente(m,c):
    R,zf,gui=c['R'],c['zf'],c['gui']; gx,gy,gz=gui; tx=c['Lf']/2+.052
    base=A((zf,R)); topo=A((gz+.060,gy-.100)); at=lambda k:base+(topo-base)*k; P=lambda k,x=tx,dz=0.:(x,at(k)[1],at(k)[0]+dz); d=unit(A(P(1))-A(P(0)))
    G='guidao'; m.lados=1
    # garfo invertido comprido, com o protetor de plástico na bengala
    m.tubo(G,'cromo',[P(.02),P(.50)],.0200,16)
    m.tubo(G,'preto',[P(.44),P(.465),P(.49)],[.025,.033,.030],18,tampa=False)
    m.tubo(G,'ouro',[P(.485),P(1.07)],.0300,20)
    m.cil(G,'preto',P(1.085),.024,.014,'y',14,.003); m.parafuso(G,P(1.10),tuple(d),.012)
    m.faixa(G,'pint',[P(.02,tx+.010,.030),P(.20,tx+.016,.040),P(.44,tx+.020,.038)],[P(.02,tx+.026,-.012),P(.20,tx+.036,-.006),P(.44,tx+.036,-.010)],.008,12,4,fora=(0,.5,0))
    m.solido(G,'alum',[(zf+.030,R-.028),(zf-.012,R-.040),(zf-.060,R+.045),(zf-.052,R+.095),(zf-.030,R+.110),(zf,R+.070),(zf+.026,R+.020)],tx-.022,tx+.022,.009)
    m.parafuso(G,(tx+.022,R,zf),(1,0,0),.014)
    m.lados=0
    pinca(m,G,tx-.030,(zf-.108,R+.072),(zf,R),'preto',L=.105,H=.050,lados=0)
    m.tubo(G,'fresta',[(tx-.012,R+.13,zf-.13),(tx+.020,R+.28,zf-.085),(tx+.016,.86,zf-.235),(.070,1.06,gz+.135),(gx-.12,gy+.012,gz-.006)],.0048,6)
    # mesas e eixo
    for k,h,mt in((.815,.038,'preto'),(1.015,.028,'alum')):
        cy,cz=at(k)[1],at(k)[0]
        m.fita(G,mt,[(-tx-.028,cy,cz-.004),(-tx*.55,cy,cz+.026),(0,cy,cz+.034),(tx*.55,cy,cz+.026),(tx+.028,cy,cz-.004)],h,.048,10,3.5,cima=(0,1,0))
        for s in(1,-1): m.cil(G,mt,(s*tx,cy,cz),.040,h,'y',20,.005); m.parafuso(G,(s*(tx-.012),cy,cz+.040),(0,0,1),.006)
    m.tubo(G,'aco',[P(.80,0),P(1.03,0)],.017,12)
    m.cil(G,'preto',(0,R,zf),.013,.22,'x',12,.002)
    m.lados=1
    # guidão alto com barra e almofada, punhos, manetes, protetor de mão, espelho pequeno
    cy,cz=at(1.02)[1],at(1.02)[0]
    m.cil(G,'preto',(.045,(cy+gy)/2-.006,cz-.004),.019,max(.04,gy-cy-.008),'y',14,.004); m.caixa(G,'alum',(.045,gy-.018,gz+.012),(.040,.038,.052),.010)
    m.parafuso(G,(.045,gy+.002,gz+.028),(0,1,0),.0062)
    m.tubo(G,'alum',[(0,gy-.016,gz+.012),(.07,gy-.016,gz+.012),(.15,gy+.030,gz+.018),(.25,gy+.036,gz+.008),(.33,gy+.012,gz-.012),(gx+.030,gy-.002,gz-.040)],.0128,10)
    m.tubo(G,'alum',[(0,gy+.062,gz+.017),(.10,gy+.062,gz+.017),(.165,gy+.032,gz+.018)],.0085,8)
    g0=A((gx-.070,gy+.002,gz-.028)); g1=A((gx+.045,gy-.003,gz-.044))
    m.tubo(G,'preto',[tuple(g0),tuple(g0+(g1-g0)*.08),tuple(g0+(g1-g0)*.92),tuple(g1)],[.0195,.0172,.0172,.0190],14)
    m.caixa(G,'preto',(gx-.100,gy+.004,gz-.022),(.044,.038,.042),.011)
    m.tubo(G,'alum',[(gx-.115,gy+.006,gz+.008),(gx-.085,gy+.004,gz+.040),(gx-.020,gy,gz+.040),(gx+.035,gy-.006,gz+.014)],[.0085,.0068,.0058,.0068],8)
    m.caixa(G,'preto',(gx-.128,gy+.016,gz+.006),(.038,.034,.048),.010)
    a=[(gx-.135,gy+.012,gz+.046),(gx-.060,gy+.046,gz+.084),(gx+.030,gy+.036,gz+.074),(gx+.075,gy+.006,gz+.012)]
    b=[(gx-.130,gy-.028,gz+.050),(gx-.055,gy-.046,gz+.080),(gx+.030,gy-.044,gz+.068),(gx+.072,gy-.022,gz+.008)]
    m.faixa(G,'pint',a,b,.024,14,5,fora=(gx-.04,gy,gz-.10))
    m.tubo(G,'seg',a,.0048,6); m.tubo(G,'preto',[a[-1],(gx+.062,gy-.003,gz-.040)],.0075,8)
    m.tubo(G,'preto',[(gx-.140,gy+.028,gz+.010),(gx-.115,gy+.105,gz+.012),(gx-.080,gy+.140,gz+.004)],.0052,8)
    m.torno(G,'preto',[(.0004,-.010),(.036,-.008),(.042,.004),(.036,.010)],18,'z',(gx-.065,gy+.150,gz+.004))
    m.torno(G,'cromo',[(.036,-.009),(.0004,-.012)],18,'z',(gx-.065,gy+.150,gz+.004))
    m.lados=0
    m.tubo(G,'preto',[(-.085,gy+.062,gz+.017),(0,gy+.064,gz+.017),(.085,gy+.062,gz+.017)],.024,12)
    m.tubo(G,'seg',[(-.050,gy+.064,gz+.017),(.050,gy+.064,gz+.017)],.0252,12)
    m.caixa(G,'preto',(0,gy-.030,gz+.085),(.095,.050,.060),.014,rot=-.7); m.caixa(G,'pretob',(0,gy-.010,gz+.070),(.072,.004,.040),.001,rot=.8)
    # number plate da frente com o farol (viram com o guidão)
    y=1.005; z=gz+.232
    t=[(0,y+.130,z-.030),(.062,y+.122,z-.038),(.092,y+.096,z-.062)]
    u=[(0,y+.040,z+.012),(.080,y+.036,z-.004),(.122,y+.028,z-.066)]
    v=[(0,y-.120,z+.002),(.048,y-.112,z-.006),(.076,y-.078,z-.052)]
    m.faixa(G,'pint',t,u,.010,12,5,lados=1,fora=(0,y,z-.2)); m.faixa(G,'pint',u,v,.010,12,5,lados=1,fora=(0,y,z-.2))
    m.faixa(G,'preto',[t[0],t[1],t[2]],[(x*.6,yy-.012,zz-.060) for x,yy,zz in t],0,12,2,lados=1,fora=(0,y-.2,z))
    m.faixa(G,'preto',[v[0],v[1],v[2]],[(x*.6,yy+.012,zz-.060) for x,yy,zz in v],0,12,2,lados=1,fora=(0,y+.2,z))
    m.faixa(G,'preto',[t[2],u[2],v[2]],[(x*.6,yy,zz-.050) for x,yy,zz in(t[2],u[2],v[2])],0,8,2,lados=1,fora=(0,y,z))
    m.faixa(G,'seg',[(0,y+.112,z-.006),(.046,y+.106,z-.012),(.070,y+.088,z-.030)],[(0,y+.062,z+.016),(.052,y+.060,z+.008),(.088,y+.052,z-.022)],.004,10,3,lados=1,fora=(0,y,z-.2))
    m.faixa(G,'pretob',[(0,y+.028,z+.022),(.052,y+.026,z+.012),(.082,y+.014,z-.010)],[(0,y-.070,z+.016),(.034,y-.066,z+.012),(.054,y-.046,z-.004)],.004,10,4,lados=1,fora=(0,y,z-.2))
    m.torno(G,'cromo',[(.045,-.006),(.043,.012),(.038,.014)],24,'z',(0,y-.022,z+.018))
    m.torno(G,'farol',[(.038,.012),(.028,.022),(.012,.027),(.0004,.028)],24,'z',(0,y-.022,z+.018))
    m.tubo(G,'lz',[(0,y+.024,z+.028),(.044,y+.022,z+.018),(.070,y+.010,z+.000)],.0045,6,lados=1)
    for x,yy,zz in((.060,y+.082,z-.028),(.044,y-.092,z+.002)): m.parafuso(G,(x,yy,zz),(.1,.1,1),.0058,lados=1)
    m.tubo(G,'preto',[(.060,y-.050,z-.045),(.120,y-.050,z-.040)],.0070,8,lados=1)
    m.tubo(G,'seta',[(.115,y-.050,z-.040),(.142,y-.050,z-.044),(.165,y-.050,z-.052)],[.016,.014,.005],10,lados=1)
    # para-lama dianteiro alto, preso debaixo da mesa: longe do pneu
    t=[(0,.850,.440),(0,.868,.620),(0,.856,.820),(0,.826,.990),(0,.788,1.120)]
    u=[(.082,.822,.460),(.100,.842,.620),(.092,.834,.820),(.066,.808,.990),(.030,.780,1.110)]
    v=[(.092,.775,.500),(.112,.798,.640),(.102,.804,.820),(.070,.787,.970),(.032,.772,1.090)]
    m.faixa(G,'pint',t,u,.012,22,4,lados=1,fora=(0,.5,.74)); m.faixa(G,'pint',u,v,.005,22,3,lados=1,fora=(0,.5,.74))
    m.faixa(G,'preto',[(x,yy-.012,zz) for x,yy,zz in t],[(x,yy-.008,zz) for x,yy,zz in u],.006,22,3,lados=1,fora=(0,1.4,.74))
    m.tubo(G,'seg',[(x+.002,yy+.003,zz) for x,yy,zz in u[1:]],.0050,6,lados=1)
    m.lados=0

def rodas(m,c):
    R,Rt,Lf,Lt=c['R'],c['Rt'],c['Lf'],c['Lt']; r0f=.267; r0t=.232
    roda_raiada(m,'rodaF',R,Lf,r0f,36,.80,True); roda_raiada(m,'rodaT',Rt,Lt,r0t,36,.72,True)
    disco(m,'rodaF',.052,.135,.100,1)
    disco(m,'rodaT',-.062,.105,.076,-1)
    coroa(m,'rodaT',.062,.118)
    m.torno('rodaT','preto',[(.050,.040),(.044,.060),(.0004,.062)],18)
