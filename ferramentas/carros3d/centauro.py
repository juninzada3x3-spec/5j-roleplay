# Superesportiva de 4 cilindros (Centauro 1000RR) e suas irmãs Falcão 600R e Vésper 900 RS. Desenho nosso: sem marca, nome ou peça copiada.
# Referência de PROPORÇÃO (superesportivas de 1000 cc, fotos e fichas técnicas): entre-eixos 1,44 a 1,46 m; banco a 0,83 m;
# cáster 66,4 graus no cabeçote (24 graus da vertical) e trail perto de 0,10 m; roda 17": pneu da frente 120/70 (raio 0,30 a 0,315), de trás 190-200/55 (raio 0,315, 0,20 de largura);
# garfo invertido de 45 mm, dois discos de 320 mm; comprimento 2,07 m, largura 0,85 m, carenagem até ~1,15 m no alto da bolha.
# Posições do piloto (banco, guidão, pedaleiras) são as MESMAS de antes (MO3 em jogo/frota3.js), para não mexer na pose.
import numpy as np
from base import A, suave, ss
from moto_base import *

CFG=dict(
    centauro=dict(R=.315,Rt=.318,Lf=.122,Lt=.200,zr=-.70,zf=.74,yb=.835,gui=(.31,.925,.42),asas=1,farol='linha',rabo=0.,cil=4),
    falcao=dict(R=.300,Rt=.305,Lf=.120,Lt=.175,zr=-.70,zf=.70,yb=.830,gui=(.31,.900,.42),asas=0,farol='gota',rabo=.030,cil=4),
    vesper=dict(R=.315,Rt=.320,Lf=.120,Lt=.195,zr=-.72,zf=.75,yb=.835,gui=(.32,.945,.40),asas=0,farol='redondo',rabo=-.018,cil=3))

def monta(nome,q=2):
    c=CFG[nome]; R,Rt,zr,zf,yb=c['R'],c['Rt'],c['zr'],c['zf'],c['yb']
    def warp(v):
        v=v.copy(); z=v[:,2].copy()
        v[:,2]=np.interp(z,[-1.4,-.70,0,.74,1.4],[-1.4+(zr+.70),zr,0,zf,1.4+(zf-.74)])
        v[:,1]+=(yb-.835)*ss(.30,.80,v[:,1])+(R-.315)*(1-ss(.30,.55,v[:,1]))*0
        v[:,1]+=c['rabo']*ss(-.25,-.80,z)*ss(.72,.86,v[:,1])
        return v
    m=Moto(q,warp)
    quadro(m,c); motor(m,c); carenagem(m,c,nome); traseira(m,c); tanque(m,c); controles(m,c)
    frente(m,c); rodas(m,c)
    return m

def quadro(m,c):
    # quadro de dupla trave de alumínio, do cabeçote ao eixo da balança
    xt=lambda z,y:float(np.interp(z,[-.26,-.05,.15,.35,.52],[.100,.140,.140,.108,.058]))
    m.solido('corpo','alum',[(.53,.90),(.40,.925),(.26,.86),(.06,.80),(-.14,.68),(-.25,.55),(-.26,.40),(-.17,.375),(-.12,.50),(-.04,.63),(.16,.71),(.40,.77),(.50,.81)],lambda z,y:xt(z,y)-.032,xt,.007,lados=1,
        furos=[[(.34,.855),(.12,.775),(.07,.735),(.22,.745),(.36,.80)]])
    m.solido('corpo','preto',[(.355,.865),(.12,.775),(.06,.72),(.23,.735),(.37,.79)],lambda z,y:xt(z,y)-.034,lambda z,y:xt(z,y)-.022,.002,lados=1)
    for z,y in((-.215,.43),(-.19,.61),(.40,.86),(.06,.755)):
        m.cil('corpo','cromo',(xt(z,y)+.002,y,z),.017,.012,'x',14,.003,lados=1); m.parafuso('corpo',(xt(z,y)+.008,y,z),(1,0,0),.008,lados=1)
    m.cil('corpo','preto',(0,.86,.50),.036,.14,'y',18,.006)
    # subquadro
    m.tubo('corpo','preto',[(.100,.66,-.19),(.085,.80,-.42),(.062,.89,-.70),(.040,.93,-.86)],.013,10,lados=1)
    m.tubo('corpo','preto',[(.102,.48,-.24),(.095,.66,-.40),(.070,.85,-.66)],.012,8,lados=1)
    m.tubo('corpo','preto',[(.092,.70,-.26),(.090,.76,-.46)],.009,8,lados=1)

def motor(m,c):
    n=c['cil']
    # cárter, cilindros inclinados para a frente, tampa do cabeçote
    m.solido('corpo','mot',[(-.19,.33),(-.13,.235),(.14,.22),(.24,.30),(.235,.44),(.14,.50),(-.04,.52),(-.18,.47)],-.142,.142,.020)
    m.solido('corpo','mot',[(-.01,.49),(.19,.455),(.305,.655),(.10,.735)],-.158,.158,.014)
    m.solido('corpo','alum',[(.096,.728),(.307,.648),(.318,.672),(.108,.755)],-.165,.165,.004)
    m.solido('corpo','mot',[(.110,.750),(.317,.670),(.322,.705),(.28,.742),(.16,.786),(.12,.782)],-.150,.150,.016)
    if m.q:
        for i in range(n): x=(i-(n-1)/2)*.074; m.cil('corpo','preto',(x,.772,.205),.020,.034,'y',12,.005); m.tubo('corpo','preto',[(x,.79,.205),(x*.8,.81,.17),(x*.5,.80,.07)],.006,6)
    # aletas discretas e emendas do bloco
    if m.q==2:
        for i in range(4):
            y=.545+i*.045; z=.02+(y-.49)*.43; m.caixa('corpo','preto',(0,y,z+.105),(.322,.006,.20),.002,rot=.36)
    # tampas laterais: embreagem (direita) e alternador (esquerda), com parafusos em volta
    for s,z,y,r in((-1,-.035,.385,.105),(1,.005,.375,.088)):
        x=s*.150
        m.torno('corpo','mot',[(r,x-s*.012),(r,x+s*.010),(r*.93,x+s*.020),(r*.60,x+s*.030),(r*.40,x+s*.028),(.0004,x+s*.030)],32,'x',(0,y,z))
        m.torno('corpo','alum' if s<0 else 'preto',[(r*.56,x+s*.028),(r*.52,x+s*.037),(.0004,x+s*.039)],28,'x',(0,y,z))
        for i in range(8): a=2*np.pi*i/8+.3; m.parafuso('corpo',(x+s*.012,y+np.sin(a)*r*.90,z+np.cos(a)*r*.90),(s,0,0),.0065)
    m.cil('corpo','alum',(-.152,.305,.135),.045,.02,'x',16,.005)
    # cárter de óleo e filtro
    m.solido('corpo','mot',[(-.09,.235),(.10,.225),(.085,.165),(-.06,.165)],-.095,.095,.012)
    m.cil('corpo','preto',(.04,.245,.245),.036,.075,'z',14,.008)
    # corpos de borboleta e caixa de ar
    m.solido('corpo','preto',[(-.06,.74),(.10,.78),(.30,.80),(.34,.87),(.06,.87),(-.08,.82)],-.105,.105,.02)
    # radiador curvo com colmeia
    def px(u,v,dz=0.): x=(u*2-1)*.185*(1-.18*(1-v)); return (x,.455+v*.285-.010*(u*2-1)**2,.335+v*.055-1.3*x*x*(.6+.4*v)+dz)
    for k,dz,mt in((0,0,'preto'),(1,-.028,'preto')):
        m.faixa('corpo',mt,[px(u,0,dz) for u in X(.5,1,5)],[px(u,1,dz) for u in X(.5,1,5)],0,10,4,fora=(0,.6,0))
    if m.q:
        for i in range((6,11)[m.q-1]): v=(i+.5)/(6,11)[m.q-1]; m.tubo('corpo','alum',[px(u,v,.004) for u in X(.02,.98,5)],.0022 if m.q==2 else .004,3,k=1,tampa=False)
        for u in(0.,.5,1.): m.tubo('corpo','alum' if u!=.5 else 'preto',[px(u,v,.006) for v in X(0,1,4)],.008,6)
        m.cil('corpo','cromo',(-.10,.755,.355),.016,.016,'y',12,.003)
    # mangueiras
    m.tubo('corpo','preto',[(.165,.70,.33),(.19,.66,.26),(.17,.55,.20),(.155,.46,.16)],.017,10)
    m.tubo('corpo','preto',[(-.17,.47,.32),(-.185,.42,.24),(-.165,.40,.16),(-.14,.34,.13)],.017,10)
    if m.q==2:
        for x,y,z in((.171,.68,.302),(-.176,.445,.284)): m.torno('corpo','aco',[(.019,-.006),(.0195,0),(.019,.006)],14,'z',(x,y,z))
        m.tubo('corpo','fresta',[(-.115,.76,.15),(-.17,.72,.06),(-.165,.62,-.08),(-.12,.50,-.17)],.006,6)
        m.tubo('corpo','fresta',[(.120,.76,.12),(.175,.70,.02),(.165,.52,-.10),(.12,.44,-.20)],.005,6)
    # coletores: um tubo por cilindro, juntando por baixo, e a ponteira do lado direito
    for i in range(n):
        x=(i-(n-1)/2)*.080; m.tubo('corpo','titan',[(x,.655,.285),(x*1.02,.61,.345),(x,.45,.335),(x*.95,.28,.31),(x*.75,.175,.22),(x*.35-.01,.148,.06),(-.035,.160,-.07)],.019,12)
        if m.q==2: m.torno('corpo','aco',[(.027,-.006),(.028,0),(.027,.006)],14,'z',(x,.642,.302))
    m.tubo('corpo','titan',[(-.030,.160,-.05),(-.085,.165,-.16),(-.130,.215,-.27),(-.160,.295,-.37),(-.168,.335,-.43)],[.030,.031,.029,.029],14)
    a=A((-.170,.340,-.425)); d=unit((-.028,.155,-.33)); P=lambda t:tuple(a+d*t)
    m.tubo('corpo','alum',[P(0),P(.035),P(.06),P(.27),P(.30)],[.030,.056,.062,.066,.062],20,k=2,tampa=False)
    m.tubo('corpo','preto',[P(.29),P(.335),P(.345)],[.066,.058,.045],20,k=2,tampa=False)
    m.tubo('corpo','fresta',[P(.30),P(.348)],[.042,.040],16)
    if m.q:
        m.tubo('corpo','cromo',[P(.338),P(.352)],[.034,.033],16,tampa=False)
        for t in(.065,.265): m.tubo('corpo','cromo',[P(t),P(t+.012)],[.0655 if t<.1 else .069]*2,20,tampa=False)
        m.fita('corpo','preto',[P(.20),(-.165,.43,-.52),(-.120,.52,-.48)],.020,.008,6,cima=(0,0,1))
    for t in(.10,.16,.22): m.parafuso('corpo',tuple(a+d*t+A((-.063,.014,0))),(-1,0,0),.005)

def carenagem(m,c,nome):
    # painéis laterais: superfície x(z,y) por estações, com vão de ar de verdade
    fx=tabela({-.14:[(.15,.100),(.40,.120),(.60,.128),(.80,.115),(1.0,.08)],
               .02:[(.15,.122),(.34,.175),(.52,.196),(.66,.190),(.80,.165),(.92,.135),(1.0,.10)],
               .22:[(.15,.135),(.34,.196),(.52,.222),(.66,.216),(.76,.232),(.86,.215),(1.0,.14)],
               .42:[(.15,.105),(.34,.165),(.52,.205),(.66,.205),(.76,.228),(.86,.212),(1.0,.14)],
               .60:[(.40,.13),(.55,.165),(.70,.195),(.80,.218),(.90,.200),(1.0,.14)],
               .68:[(.60,.12),(.75,.165),(.85,.185),(.93,.150),(1.0,.10)]})
    of=lambda k:(lambda z,y:fx(z,y)+k)
    m.fx=fx
    # flanco superior (pintura)
    sup=[(.655,.815),(.620,.885),(.520,.932),(.340,.885),(.200,.822),(.050,.770),(-.060,.712),(-.030,.630),(.060,.576),(.200,.561),(.300,.546),(.400,.578),(.450,.645),(.540,.705),(.620,.755)]
    vaos={'centauro':[[(.435,.850),(.260,.790),(.150,.735),(.300,.757),(.445,.815)],[(.330,.725),(.180,.690),(.080,.650),(.215,.660),(.345,.698)]],
          'falcao':[[(.450,.855),(.230,.785),(.100,.700),(.200,.675),(.320,.715),(.440,.805)]],
          'vesper':[[(.460,.860),(.350,.825),(.275,.745),(.390,.770),(.470,.825)],[(.305,.808),(.205,.775),(.130,.715),(.230,.725)],[(.150,.755),(.070,.730),(.015,.690),(.095,.695)]]}[nome]
    m.painel('corpo','pint',sup,fx,vaos,.0045)
    # fundo escuro dentro dos vãos
    for v in vaos:
        p=A(v); cz=p.mean(0); g=[tuple(cz+(q-cz)*1.35) for q in p]
        m.painel('corpo','preto',g,of(-.030),b=0,esp=.001,passo=.05)
        if m.q==2 and nome=='centauro':
            zz=p[:,0]; yy=p[:,1]
            for k in(.3,.65):
                z0=zz.min()+(zz.max()-zz.min())*k; y0=float(np.mean(yy)); m.tubo('corpo','mot',[(fx(z0,y0-.03)-.018,y0-.035,z0-.035),(fx(z0+.04,y0+.03)-.018,y0+.03,z0+.035)],.005,5)
    # friso da segunda cor, um degrau por cima do flanco
    m.painel('corpo','seg',[(.625,.852),(.520,.900),(.470,.892),(.255,.810),(.085,.762),(.055,.735),(.245,.782),(.455,.858),(.505,.866),(.615,.825)],of(.0045),b=.0015,esp=.002)
    # ombro e quilha (segunda cor) separados do flanco por uma fresta
    inf=[(.400,.560),(.300,.530),(.200,.545),(.060,.560),(-.020,.560),(-.085,.505),(-.075,.440),(.000,.470),(.060,.455),(.140,.330),(.060,.255),(-.095,.225),(-.060,.150),(.100,.135),(.260,.150),(.375,.255),(.415,.400),(.385,.480),(.430,.570)]
    if nome=='vesper': inf=[(.400,.560),(.300,.530),(.200,.545),(.080,.540),(.120,.500),(.200,.420),(.180,.300),(.020,.215),(-.060,.150),(.100,.135),(.260,.150),(.375,.255),(.415,.400),(.385,.480),(.430,.570)]
    saida=[[(.330,.495),(.225,.478),(.170,.405),(.262,.420),(.340,.466)]]
    m.painel('corpo','seg' if nome!='falcao' else 'pint',inf,of(-.002),saida,.0045)
    m.painel('corpo','preto',[(.36,.52),(.20,.51),(.13,.37),(.30,.39),(.38,.47)],of(-.036),b=0,esp=.001,passo=.05)
    if m.q:
        for k in range(3): m.tubo('corpo','alum',[(fx(z,y)-.022,y,z) for z,y in((.20+k*.045,.445+k*.012),(.27+k*.04,.525+k*.006))],.0045,5)
    # lâmina preta sob a quilha e frisos
    m.painel('corpo','preto',[(-.055,.168),(.100,.150),(.250,.165),(.330,.235),(.225,.205),(.095,.190),(-.045,.200)],of(.003),b=.0015,esp=.002)
    m.painel('corpo','pint' if nome!='falcao' else 'seg',[(.350,.305),(.270,.250),(.130,.225),(.120,.250),(.255,.278),(.350,.345)],of(.003),b=.0015,esp=.002)
    # fundo da quilha
    zs=[(-.060,.150),(.04,.138),(.15,.138),(.26,.150),(.34,.215)]
    m.faixa('corpo','preto',[(fx(z,y)-.004,y+.004,z) for z,y in zs],[(.0,y-.012,z) for z,y in zs],.0,8,3,fora=(0,.6,0))
    # parafusos e presilhas da carenagem
    for z,y in((.625,.815),(.545,.910),(.36,.872),(.055,.592),(.31,.565),(.40,.45),(.37,.27),(.02,.17),(.23,.165),(-.04,.72),(.16,.60)):
        m.parafuso('corpo',(fx(z,y)+(0 if y>.585 else -.002),y,z),(1,.1,.15),.0062,'aco',lados=1)
    # ---------- bico: cunha baixa, faróis finos e compridos ----------
    topo=[(0,.995,.555),(0,.972,.660),(0,.935,.760),(0,.893,.835),(0,.850,.888)]
    ombro=[(.072,.990,.553),(.066,.966,.658),(.052,.928,.757),(.033,.886,.834),(.013,.848,.887)]
    borda=[(.182,.946,.525),(.166,.930,.630),(.136,.902,.730),(.090,.866,.815),(.026,.843,.880)]
    m.faixa('corpo','pint',topo,ombro,.004,18,3)
    m.faixa('corpo','pint',ombro,borda,.012,18,5)
    m.faixa('corpo','seg',[(0,y+.004,z) for x,y,z in topo[1:]],[(x*.40,y+.009,z) for x,y,z in ombro[1:]],0,12,1)
    # pálpebra preta, farol em fenda e bochecha
    s1=[(.192,.928,.535),(.177,.908,.630),(.146,.878,.732),(.099,.848,.814),(.030,.830,.876)]
    s2=[(.205,.890,.540),(.190,.850,.640),(.154,.822,.740),(.102,.806,.818),(.030,.808,.874)]
    m.faixa('corpo','pretob',borda,s1,.004,18,2)
    if c['farol']=='redondo':
        m.faixa('corpo','pretob',s1,s2,-.008,16,4)
        for x,y,z,r in((.096,.832,.806,.024),(.150,.852,.736,.030)):
            d=unit((.45,.08,.89)); P=lambda t:tuple(A((x,y,z))+d*t)
            m.tubo('corpo','preto',[P(-.03),P(.008)],[r*1.25,r*1.18],16,lados=1,tampa=False); m.tubo('corpo','cromo',[P(.004),P(.012)],[r*1.05,r*.95],16,lados=1,tampa=False)
            m.tubo('corpo','farol',[P(.006),P(.017),P(.021)],[r*.95,r*.70,.001],16,lados=1,tampa=False)
            m.tubo('corpo','lz',[tuple(A((x,y,z))+d*.014+A((np.cos(t)*r*1.10,np.sin(t)*r*1.10,-np.cos(t)*r*.45))) for t in X(0,2*np.pi,20)],.0032,6,lados=1,k=1,tampa=False)
    else:
        m.faixa('corpo','pretob',s1,s2,.004 if c['farol']=='linha' else .016,16,4)
        S1,S2=curva3(s1,9),curva3(s2,9); dz=0. if c['farol']=='linha' else .012
        for i,r in((3,.0165),(5,.0190)):
            p=(S1[i]+S2[i])/2; d=unit((.62,.10,.78)); Pp=lambda t:tuple(p+d*(t+dz))
            m.tubo('corpo','cromo',[Pp(-.010),Pp(.008)],[r*1.15,r*1.05],14,lados=1,tampa=False); m.tubo('corpo','farol',[Pp(.004),Pp(.012),Pp(.015)],[r,r*.65,.001],14,lados=1,tampa=False)
    m.tubo('corpo','lz',[(x+.003,y+.002,z+.004) for x,y,z in s1],.0045,8,lados=1)
    m.tubo('corpo','fresta',s2,.004,5,lados=1)
    # bochecha pintada descendo para o flanco, e o queixo
    orb=[(.224,.830,.520),(.207,.776,.610),(.166,.750,.690),(.112,.752,.755),(.040,.760,.835)]
    m.faixa('corpo','pint',s2,orb,.016,18,4)
    m.faixa('corpo','preto',orb,[(.160,.780,.50),(.140,.735,.59),(.110,.715,.66),(.078,.715,.72),(.038,.725,.80)],0,10,2,fora=(0,.9,0))
    # entrada de ar em V entre os faróis, com tela
    m.faixa('corpo','preto',[(0,.850,.888),(.013,.848,.887),(.030,.830,.878)],[(0,.765,.835),(.022,.763,.835),(.040,.760,.835)],-.028,8,3,fora=(0,.8,0))
    m.tubo('corpo','alum',[(0,.849,.890),(.026,.838,.884),(.031,.810,.877),(.040,.762,.838),(0,.757,.840)],.0055,8,lados=1)
    if m.q==2:
        for i in range(5): y=.776+i*.014; m.tubo('corpo','aco',[(0,y,.822+i*.006),(.032,y,.818+i*.006)],.0016,4,lados=1,tampa=False)
    # bolha
    bb=[(0,.996,.600),(.060,.990,.592),(.120,.970,.565),(.166,.948,.525)]
    bt=[(0,1.150,.430),(.045,1.143,.425),(.082,1.118,.418),(.102,1.070,.412)]
    m.faixa('corpo','vidro',bb,bt,.026,12,6,fora=(0,.7,0))
    m.tubo('corpo','preto',bb,.006,6,lados=1); m.tubo('corpo','preto',[bb[-1],(.150,.990,.470),bt[-1]],.0045,6,lados=1)
    for x,y,z in((.050,.996,.580),(.118,.975,.552)): m.parafuso('corpo',(x,y+.004,z+.004),(.1,.5,.8),.0055,lados=1)
    # painel por dentro da bolha
    m.caixa('corpo','preto',(0,.975,.505),(.150,.085,.045),.014,rot=-.55)
    m.caixa('corpo','pretob',(0,.984,.480),(.118,.060,.004),.001,rot=-.55)
    if m.q==2:
        m.caixa('corpo','lz',(-.022,.992,.4745),(.048,.014,.002),0,rot=-.55)
        for i in range(8): m.caixa('corpo','lled' if i>5 else 'seta',(-.049+i*.014,1.010,.488),(.009,.005,.002),0,rot=-.55)
    # suporte e paredes internas do bico (nada de ver o vazio por trás)
    m.faixa('corpo','preto',[(0,.968,.545),(.10,.955,.535),(.170,.935,.520)],[(0,.800,.50),(.09,.800,.50),(.150,.820,.49)],0,6,3,fora=(0,.85,.2))
    # retrovisores
    m.tubo('corpo','preto',[(.165,.935,.560),(.235,.968,.545),(.290,1.005,.535)],[.017,.012,.012],10,lados=1)
    def esp(z,s): return [(.270,1.000+.030*s,z),(.305,1.004+.048*s,z-.004),(.370,1.012+.040*s,z-.014),(.392,1.016+.014*s,z-.020)]
    m.faixa('corpo','pint',esp(.545,1),esp(.548,-1),.0,10,2,fora=(.33,1.012,0))
    for s in(1,-1): m.faixa('corpo','pint' if s>0 else 'preto',esp(.545,s),esp(.510,s*.8),.006,10,3,fora=(.33,1.012,0))
    m.faixa('corpo','cromo',esp(.512,.8),esp(.512,-.8),0,10,2,fora=(.33,1.012,0))
    m.tubo('corpo','seta',[(.285,1.008,.552),(.375,1.018,.538)],.0045,6,lados=1)
    # asinhas
    if c['asas']:
        a=[(.190,.842,.600),(.245,.838,.575),(.298,.846,.535)]; b=[(.196,.838,.485),(.250,.832,.482),(.298,.842,.485)]
        m.faixa('corpo','preto',a,b,.012,8,4,fora=(0,.4,0)); m.faixa('corpo','preto',[(x,y-.010,z-.004) for x,y,z in a],b,.004,8,4,fora=(0,1.3,0))
        m.tubo('corpo','preto',a,.006,8,lados=1)
        m.painel('corpo','pint',[(.545,.862),(.470,.872),(.445,.800),(.560,.795)],lambda z,y:.300,b=.004,esp=.008,passo=.03)
        m.parafuso('corpo',(.300,.832,.505),(1,0,0),.005,lados=1)
    # pisca nas laterais
    m.tubo('corpo','seta',[(fx(.57,.79)+.004,.790,.575),(fx(.50,.755)+.006,.755,.505)],.006,8,lados=1)

def tanque(m,c):
    crista=[(0,.850,-.115),(0,.905,-.030),(0,.990,.060),(0,1.050,.170),(0,1.052,.270),(0,1.012,.370),(0,.945,.455)]
    risca= [(.028,.848,-.115),(.034,.904,-.030),(.046,.988,.060),(.050,1.047,.170),(.048,1.048,.270),(.040,1.008,.370),(.028,.942,.455)]
    alto=  [(.068,.842,-.115),(.085,.893,-.025),(.125,.965,.075),(.150,1.010,.180),(.142,1.012,.280),(.115,.980,.370),(.068,.925,.455)]
    ombro= [(.090,.822,-.115),(.100,.848,-.020),(.118,.890,.090),(.182,.945,.200),(.188,.945,.295),(.150,.915,.385),(.085,.882,.460)]
    base=  [(.082,.790,-.115),(.092,.795,-.020),(.100,.805,.090),(.150,.820,.200),(.160,.830,.295),(.135,.840,.385),(.080,.830,.460)]
    m.faixa('corpo','seg',crista,risca,.002,28,2)
    m.faixa('corpo','pint',risca,alto,.012,28,6)
    m.faixa('corpo','pint',alto,ombro,.020,28,6)
    m.faixa('corpo','preto',ombro,base,.006,28,4)
    m.tubo('corpo','fresta',ombro,.0035,5,lados=1)
    # frente e traseira fechadas
    m.faixa('corpo','preto',[crista[0],risca[0],alto[0],ombro[0],base[0]],[(0,.78,-.115),(.02,.78,-.115),(.04,.78,-.115),(.06,.78,-.115),(.08,.78,-.115)],0,8,2,fora=(0,.6,.3))
    # bocal do tanque
    m.torno('corpo','alum',[(.052,-.012),(.052,.006),(.046,.011),(.032,.011),(.030,.007),(.0004,.008)],32,'y',(0,1.050,.215))
    for i in range(6): a=i*np.pi/3; m.parafuso('corpo',(np.cos(a)*.041,1.061,.215+np.sin(a)*.041),(0,1,0),.0048)
    m.tubo('corpo','fresta',[(0,1.062,.235),(0,1.063,.195)],.004,6)
    # protetor do tanque (borracha)
    if m.q: m.faixa('corpo','couro',[(0,.912,-.028),(0,.996,.062),(0,1.045,.150)],[(.030,.908,-.028),(.036,.992,.062),(.020,1.046,.150)],.002,10,2)

def traseira(m,c):
    # banco do piloto (couro, com costura)
    a=[(0,.872,-.365),(0,.838,-.270),(0,.836,-.170),(0,.846,-.080),(0,.880,-.030)]
    b=[(.075,.866,-.370),(.112,.832,-.270),(.115,.828,-.170),(.082,.838,-.080),(.055,.868,-.030)]
    d=[(.092,.830,-.375),(.128,.795,-.270),(.125,.792,-.170),(.092,.800,-.080),(.062,.825,-.030)]
    m.faixa('corpo','couro',a,b,.008,16,4); m.faixa('corpo','couro',b,d,.012,16,3)
    m.tubo('corpo','preto',b,.0035,5,lados=1)
    # encosto da rabeta e banco da garupa
    m.faixa('corpo','preto',[(0,.872,-.362),(0,.905,-.395),(0,.930,-.430)],[(.078,.866,-.368),(.085,.900,-.400),(.082,.924,-.432)],.006,6,3)
    pa=[(0,.932,-.428),(0,.932,-.540),(0,.950,-.640)]; pb=[(.082,.924,-.430),(.075,.926,-.540),(.048,.946,-.640)]
    m.faixa('corpo','couro',pa,pb,.006,12,3)
    # rabeta: três faixas afiadas
    t=[(.082,.926,-.425),(.078,.930,-.540),(.060,.955,-.660),(.044,.978,-.800),(.018,.992,-.985)]
    v=[(.132,.875,-.390),(.136,.886,-.520),(.113,.912,-.660),(.083,.943,-.800),(.032,.976,-.990)]
    w=[(.130,.800,-.300),(.129,.822,-.480),(.105,.860,-.660),(.073,.912,-.810),(.030,.962,-.975)]
    z=[(.114,.690,-.185),(.110,.742,-.360),(.084,.802,-.540),(.055,.870,-.720),(.024,.950,-.965)]
    m.faixa('corpo','pint',t,v,.008,24,4)
    m.faixa('corpo','preto',v,w,-.014,24,3)
    m.faixa('corpo','pint',w,z,.008,24,4)
    m.tubo('corpo','seg',[(x+.003,y,zz) for x,y,zz in v[1:]],.0045,6,lados=1)
    # alívios da rabeta
    m.tubo('corpo','pint',[(.120,.868,-.480),(.100,.900,-.640),(.076,.935,-.790)],[.011,.010,.004],8,lados=1)
    # ponta, fundo e lanterna
    m.faixa('corpo','preto',[(0,.992,-.985),(.012,.992,-.985),(.018,.992,-.985)],[(0,.950,-.962),(.012,.950,-.962),(.024,.950,-.965)],0,4,2,fora=(0,.9,0))
    m.faixa('corpo','pint',[(0,.992,-.985),(0,.990,-.830),(0,.965,-.700),(0,.940,-.640)],[t[-1],t[-2],(.060,.958,-.700),(.052,.945,-.640)],.002,10,2)
    m.faixa('corpo','preto',z,[(0,y-.020,zz) for x,y,zz in z],0,16,2,fora=(0,1.0,0))
    m.faixa('corpo','lant',[(0,.975,-.992),(.018,.974,-.990),(.034,.964,-.972)],[(0,.945,-.978),(.014,.944,-.976),(.030,.948,-.958)],-.006,8,3,fora=(0,.96,-.8))
    m.tubo('corpo','lled',[(0,.962,-.991),(.018,.962,-.988),(.032,.957,-.972)],.0045,8,lados=1)
    # parafusos da rabeta
    for x,y,zz in((.125,.872,-.440),(.115,.830,-.380),(.080,.905,-.700)): m.parafuso('corpo',(x+.004,y,zz),(1,.1,0),.0055,lados=1)
    m.painel('corpo','preto',[(-.175,.665),(-.190,.800),(-.300,.850),(-.470,.855),(-.380,.775),(-.260,.680)],lambda z,y:.096,b=.002,esp=.004,passo=.06)
    # suporte de placa, piscas e para-barro
    m.fita('corpo','preto',[(0,.885,-.820),(0,.815,-.930),(0,.745,-.985),(0,.660,-1.000)],.062,.016,8,3,cima=(1,0,0))
    m.caixa('corpo','preto',(0,.705,-1.002),(.205,.178,.008),.003,rot=.0)
    m.tubo('corpo','preto',[(.02,.820,-.930),(.085,.806,-.940),(.130,.804,-.942)],.0075,8,lados=1)
    m.tubo('corpo','seta',[(.122,.804,-.940),(.158,.802,-.946),(.188,.800,-.955)],[.017,.015,.006],10,lados=1)
    m.caixa('corpo','lz',(0,.806,-.955),(.030,.010,.016),.003)
    # balança de alumínio com reforço
    bal=[(-.185,.455),(-.180,.375),(-.300,.345),(-.520,.300),(-.715,.282),(-.765,.300),(-.765,.345),(-.720,.362),(-.560,.372),(-.420,.430),(-.280,.478),(-.215,.482)]
    m.solido('corpo','alum',bal,lambda z,y:float(np.interp(z,[-.75,-.40,-.20],[.112,.108,.086])),lambda z,y:float(np.interp(z,[-.75,-.40,-.20],[.142,.140,.118])),.009,lados=1,
        furos=[[(-.300,.440),(-.420,.405),(-.520,.358),(-.380,.368),(-.300,.390)]])
    m.caixa('corpo','alum',(0,.435,-.300),(.19,.055,.07),.014)
    m.tubo('corpo','alum',[(.115,.375,-.340),(.080,.300,-.420),(0,.285,-.445),(-.080,.300,-.420),(-.115,.375,-.340)],.018,10)
    m.torno('corpo','cromo',[(.0004,-.160),(.014,-.158),(.014,.158),(.0004,.160)],14,'x',(0,.318,-.70))
    for s in(1,-1):
        m.cil('corpo','preto',(s*.146,.318,-.70),.028,.018,'x',6,.003); m.cil('corpo','alum',(s*.145,.318,-.70),.040,.008,'x',20,.002)
        m.caixa('corpo','ouro',(s*.144,.322,-.745),(.010,.024,.040),.004)
    for z,y in((-.235,.43),): m.cil('corpo','cromo',(.122,y,z),.024,.012,'x',16,.003,lados=1); m.parafuso('corpo',(.128,y,z),(1,0,0),.011,lados=1)
    # amortecedor com mola
    e=A((0,.425,-.255)); f=A((0,.735,-.215)); d=unit(f-e); u=unit(np.cross(d,(1,0,0))); w2=np.cross(d,u)
    m.tubo('corpo','cinza',[tuple(e),tuple(f)],.017,10)
    m.tubo('corpo','ouro',[tuple(e+(f-e)*(.18+.64*i/(12,36,64)[m.q])+(u*np.cos(i/(12,36,64)[m.q]*2*np.pi*7)+w2*np.sin(i/(12,36,64)[m.q]*2*np.pi*7))*.037) for i in range((12,36,64)[m.q]+1)],.0075,6,k=1)
    m.cil('corpo','alum',tuple(e+(f-e)*.86),.044,.03,'y',16,.004)
    m.cil('corpo','preto',(-.055,.70,-.255),.022,.10,'y',12,.006)
    # corrente, pinhão e a proteção por cima
    corrente(m,'corpo',.092,(-.135,.395),.046,(-.70,.318),.108)
    m.cil('corpo','mot',(.086,.395,-.135),.052,.012,'x',18,.003)
    m.solido('corpo','preto',[(-.085,.455),(-.140,.475),(-.215,.430),(-.205,.345),(-.130,.322),(-.075,.350)],.112,.130,.006)
    m.fita('corpo','preto',[(.118,.505,-.200),(.120,.488,-.420),(.120,.452,-.640),(.120,.425,-.740)],.040,.008,6,cima=(0,1,0))
    # para-lama traseiro rente ao pneu
    arco=lambda x,rr,a0,a1:[(x,.318+np.sin(a)*rr,-.70-np.cos(a)*rr) for a in X(a0,a1,6)]
    m.faixa('corpo','preto',arco(0,.350,1.00,1.95),arco(.105,.337,1.00,1.95),.006,14,4,fora=(0,.318,0))
    m.tubo('corpo','preto',[(.115,.390,-.640),(.118,.500,-.720),(.100,.625,-.760)],.008,6,lados=1)

def controles(m,c):
    # pedaleiras recuadas: suporte de alumínio, pedaleira serrilhada, freio (direita) e câmbio (esquerda)
    py=.378
    m.solido('corpo','alum',[(-.175,.505),(-.245,.535),(-.300,.445),(-.295,.350),(-.225,.345),(-.160,.440)],.128,.142,.004,lados=1,furos=[[(-.205,.480),(-.255,.455),(-.255,.395),(-.215,.440)]])
    for z,y in((-.185,.485),(-.245,.515),(-.278,.365)): m.parafuso('corpo',(.142,y,z),(1,0,0),.008,lados=1)
    m.tubo('corpo','aco',[(.135,py,-.26),(.222,py,-.26)],.0105,10,lados=1)
    if m.q==2:
        for i in range(6): m.torno('corpo','preto',[(.0105,-.004),(.0138,0),(.0105,.004)],10,'x',(.165+i*.010,py,-.26),lados=1)
    m.cil('corpo','alum',(.226,py,-.26),.014,.010,'x',12,.002,lados=1)
    m.solido('corpo','preto',[(-.225,.345),(-.300,.350),(-.320,.470),(-.285,.455),(-.270,.380),(-.230,.372)],.150,.156,.0015,lados=1)
    for s,y in((1,.335),(-1,.350)):
        m.tubo('corpo','alum',[(s*.140,y,-.250),(s*.160,y-.012,-.180),(s*.160,y-.015,-.110),(s*.168,y-.005,-.085)],[.010,.008,.008,.007],8)
        m.tubo('corpo','aco',[(s*.160,y-.005,-.085),(s*.205,y-.005,-.085)],.009,8)
    m.tubo('corpo','cromo',[(.150,.332,-.185),(.150,.420,-.205),(.125,.455,-.165)],.005,6)
    m.cil('corpo','preto',(-.135,.505,-.255),.018,.045,'y',12,.004)
    # pedaleiras do garupa e seus suportes
    m.solido('corpo','preto',[(-.430,.700),(-.545,.520),(-.520,.505),(-.465,.545),(-.375,.690)],.112,.126,.004,lados=1,furos=[[(-.430,.665),(-.505,.545),(-.470,.575),(-.410,.665)]])
    m.tubo('corpo','alum',[(.122,py+.145,-.505),(.215,py+.145,-.505)],.0115,10,lados=1)
    m.cil('corpo','preto',(.218,py+.145,-.505),.014,.012,'x',10,.002,lados=1)

def frente(m,c):
    # tudo que vira com o guidão: garfo invertido, mesas, semiguidões, freios dianteiros e para-lama
    R,zf,gui=c['R'],c['zf'],c['gui']; gx,gy,gz=gui; tx=c['Lf']/2+.044
    base=A((zf,R)); topo=A((gz+.055,gy-.085)); at=lambda k:base+(topo-base)*k; P=lambda k,x=tx,dz=0.: (x,at(k)[1],at(k)[0]+dz)
    d=unit(A(P(1))-A(P(0)))
    m.lados=1; s=1; x=tx; G='guidao'
    if True:
        m.tubo(G,'cromo',[P(.03,x),P(.44,x)],.0205,16)
        m.tubo(G,'preto',[P(.385,x),P(.400,x),P(.425,x)],[.026,.033,.031],18,k=1,tampa=False)
        m.tubo(G,'ouro',[P(.42,x),P(1.06,x)],.0305,20)
        m.cil(G,'preto',P(1.075,x),.024,.014,'y',14,.003); m.parafuso(G,P(1.09,x),tuple(d),.012)
        # pé do garfo com o suporte radial da pinça
        m.solido(G,'alum',[(zf+.032,R-.028),(zf-.012,R-.040),(zf-.070,R+.060),(zf-.062,R+.105),(zf-.040,R+.120),(zf-.004,R+.075),(zf+.028,R+.020)],x-.022,x+.022,.009)
        m.parafuso(G,(x+s*.022,R,zf),(s,0,0),.015)
        pinca(m,G,tx-.026,(zf-.118,R+.082),(zf,R),'freio',lados=0)
        # mangueira do freio
        m.tubo(G,'fresta',[(s*(tx-.008),R+.135,zf-.135),(s*(tx+.022),R+.230,zf-.100),(s*(tx+.014),gy-.16,gz+.105),(s*.075,gy-.055,gz+.095),(s*(gx-.115),gy+.014,gz+.012)],.0045,6)
    m.lados=0
    m.cil('guidao','preto',(0,R,zf),.014,.21,'x',12,.002)
    # mesas superior e inferior, coluna de direção
    for k,h,mt in((.795,.040,'preto'),(1.005,.030,'alum')):
        cy,cz=at(k)[1],at(k)[0]
        m.fita('guidao',mt,[(-tx-.030,cy,cz-.004),(-tx*.55,cy,cz+.026),(0,cy,cz+.034),(tx*.55,cy,cz+.026),(tx+.030,cy,cz-.004)],h,.050,10,3.5,cima=(0,1,0))
        for s in(1,-1):
            m.cil('guidao',mt,(s*tx,cy,cz),.040,h,'y',20,.005); m.parafuso('guidao',(s*(tx-.012),cy,cz+.040),(0,0,1),.006)
    m.tubo('guidao','aco',[P(.78,0),P(1.02,0)],.018,12)
    m.torno('guidao','preto',[(.022,.0),(.022,.012),(.015,.016),(.0004,.016)],8,'y',(0,at(1.012)[1]+.012,at(1.012)[0]),ang=20)
    # semiguidões, punhos, manetes, reservatórios e comandos
    m.lados=1
    for s in(1,):
        G='guidao'; ini=A((s*(tx+.020),gy-.020,at(.97)[0]+.004)); fim=A((s*(gx+.040),gy-.004,gz-.048)); dir_=unit(fim-ini)
        m.cil(G,'preto',(s*tx,gy-.030,at(.965)[0]),.040,.032,'y',18,.005)
        m.tubo(G,'aco',[tuple(ini),tuple(fim)],.0115,10)
        g0=A((s*(gx-.060),gy+.000,gz-.030)); g1=A((s*(gx+.052),gy-.004,gz-.050))
        m.tubo(G,'preto',[tuple(g0),tuple(g0+(g1-g0)*.08),tuple(g0+(g1-g0)*.92),tuple(g1)],[.0195,.0172,.0172,.0192],14,k=2)
        m.tubo(G,'alum',[tuple(g1),tuple(g1+(g1-g0)*.10),tuple(g1+(g1-g0)*.18)],[.0150,.0165,.009],12,k=1)
        m.caixa(G,'preto',(s*(gx-.090),gy-.004,gz-.022),(.048,.040,.044),.012)
        if m.q==2:
            m.caixa(G,'seta' if s>0 else 'lled',(s*(gx-.090),gy+.018,gz-.032),(.016,.008,.012),.002); m.caixa(G,'cinza',(s*(gx-.075),gy+.006,gz-.047),(.012,.012,.010),.003)
        m.tubo(G,'alum',[(s*(gx-.105),gy+.004,gz+.006),(s*(gx-.075),gy+.002,gz+.040),(s*(gx-.010),gy-.002,gz+.040),(s*(gx+.048),gy-.008,gz+.012)],[.0085,.0065,.0055,.0065],8)
        m.caixa(G,'preto',(s*(gx-.120),gy+.004,gz+.006),(.040,.034,.052),.010)
        m.cil(G,'vidro' if False else 'alum',(s*(gx-.130),gy+.045,gz+.012),.022,.038,'y',14,.004); m.cil(G,'preto',(s*(gx-.130),gy+.068,gz+.012),.024,.010,'y',14,.002)
        m.tubo(G,'fresta',[(s*(gx-.130),gy+.015,gz+.030),(s*.17,gy-.01,gz+.105),(s*.06,gy-.10,gz+.120),(s*.04,gy-.20,gz+.10)],.004,5)
    m.lados=0
    # para-lama dianteiro em duas cores, com as abas que protegem o garfo
    def arco(x,rr,a0,a1,n=7,alt=None):
        return [(x,R+np.sin(a)*(rr if alt is None else rr),zf+np.cos(a)*rr) for a in X(a0,a1,n)]
    rr=R+.030
    m.faixa('guidao','pint',arco(0,rr+.010,.38,2.50),arco(.050,rr+.002,.42,2.46),.004,20,3,fora=(0,R,0))
    m.faixa('guidao','preto',arco(.050,rr+.002,.42,2.46),arco(.078,rr-.022,.62,2.30),.006,20,3,fora=(0,R,0))
    m.faixa('guidao','pint',arco(.066,rr-.008,1.25,2.35),arco(.088,rr-.085,1.55,2.40),.004,10,3,fora=(0,R,0))
    m.tubo('guidao','seg',arco(.051,rr+.004,.55,2.30),.004,6,lados=1)
    for a in(1.75,2.20): m.parafuso('guidao',(.090,R+np.sin(a)*(rr-.050),zf+np.cos(a)*(rr-.050)),(1,0,0),.005,lados=1)
    m.cil('guidao','seta',(tx+.032,R+.25,zf-.125),.012,.012,'x',10,.002,lados=1)

def rodas(m,c):
    R,Rt,Lf,Lt=c['R'],c['Rt'],c['Lf'],c['Lt']; r0f=R*.725; r0t=Rt*.715
    roda_palitos(m,'rodaF',R,Lf,r0f,7); roda_palitos(m,'rodaT',Rt,Lt,r0t,7,.22)
    m.lados=1; disco(m,'rodaF',.062,min(.165,r0f*.76),min(.165,r0f*.76)-.036,1); m.lados=0
    disco(m,'rodaT',-.070,.108,.080,-1)
    coroa(m,'rodaT',.092,.108)
    m.torno('rodaT','preto',[(.058,.050),(.050,.088),(.0004,.090)],20)
