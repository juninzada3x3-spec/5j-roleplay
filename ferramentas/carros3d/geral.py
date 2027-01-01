# Escultor geral: lê as medidas de cada carro (medidas.json, tiradas do jogo) e um estilo (estilos.py) e faz a lataria por função,
# do mesmo jeito que gaivota.py e amazonas.py. Desenhos próprios
import sys,json,os; from monta import *
AQ=os.path.dirname(os.path.abspath(__file__)); MED=json.load(open(AQ+'/medidas.json'))
def circ(x,y,r,n=20): return [(x+np.cos(a)*r,y+np.sin(a)*r) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
class Des:
    def __init__(o,nome,E):
        s=MED[nome]; o.nome=nome; o.s=s; o.E=E; g=lambda k,d: E.get(k,s.get(k,d))
        o.W=W=s['w']/2; o.z0,o.z1,o.zr,o.zf,o.R=s['z0'],s['z1'],s['zr'],s['zf'],s['R']; o.b=b=s['b']; o.c=c=s['c']; o.cw=cw=s.get('cw',c-.02); o.h=h=E.get('h',s['h']); o.t=t=s['t']; o.v0,o.v1,o.v2,o.v3=s['v']; o.tr=tr=E.get('tr',s['tr']); o.cun=s.get('cunha',0); o.portas=[tuple(p) for p in s['portas']]; o.cama=s.get('cama'); z0,z1=o.z0,o.z1
        o.xt=W*s.get('xt',.72)+.035; nar=s.get('nariz',.52); o.hatch=(o.v3-z0)<.45 and not o.cama; o.folga=E.get('folga',.042); o.Ra=o.R+o.folga
        # altura do capô, da cintura e da tampa
        P=[(z0-.1,tr-.075),(z0+.02,tr-.045),(z0+.14,tr-.008)]
        if o.v3-z0>.45: P+=[(mis(z0,o.v3,.55),tr+.004)]
        P+=[(o.v3+.05,mis(tr,c+o.cun,.7)),(mis(o.v3,o.v0,.5),c+o.cun*.45),(o.v0-.05,cw+.012)]
        pc=s.get('pc',1.9)
        for k in(.25,.5,.75): P.append((mis(o.v0,z1-.12,k),mis(cw,h,k**pc)))
        P+=[(z1-.12,h),(z1+.02,h-E.get('bico',.075)),(z1+.2,h-.24)]
        if o.cama: P=[q for q in P if not(z0+.2<q[0]<o.v3+.1)]
        o.capo=curva(P)
        nk=E.get('nk',s.get('nk',.22)); pk=E.get('pk',s.get('pk',.15)); bj=E.get('bojo',.012)
        o.larg=curva([(z0-.05,W*(1-pk*.62)),(z0+.18,W*(1-pk*.22)),(z0+.50,W*(1-pk*.04)),(o.zr,W+bj*.3),(mis(o.zr,o.zf,.5),W-E.get('coca',s.get('coca',.0))*W*.8-.002),(o.zf,W+bj*.2),(max(o.zf+o.Ra*.9,z1-.46),W*(1-nk*.06)),(z1-.16,W*(1-nk*.32)),(z1+.05,W*(1-nk*.62))])
        q=E.get('barriga',1.); H=c-b; o.perf=curva([(b-.08,-.085*q),(b+H*.045,-.045*q),(b+H*.17,-.013),(b+H*.34,0),(b+H*.54,0),(b+H*.72,-.010),(b+H*.79,-.007),(b+H*.86,-.026),(b+H*.96,-.052),(b+H*1.15,-.105)])
        rf=E.get('rampa',1.); rt=E.get('rampaT',1.); u=lambda k:b+k*(h-b); w=lambda k:b+k*(tr-b)
        o.frz=curva([(b-.06,z1-.150),(u(.03),z1-.060),(u(.19),z1-.014),(u(.40),z1),(u(.55),z1-.010*rf),(u(.67),z1-.034*rf),(u(.79),z1-.075*rf),(u(.91),z1-.145*rf),(u(1.05),z1-.25*rf),(u(1.25),z1-.33*rf),(u(1.7),z1-.40*rf),(u(2.6),z1-.44*rf)])
        o.trz=curva([(b-.06,z0+.17),(w(.05),z0+.062),(w(.22),z0+.006),(w(.42),z0),(w(.55),z0+.022*rt),(w(.62),z0+.038*rt),(w(.80),z0+.046*rt),(w(.95),z0+.074*rt),(w(1.12),z0+.13*rt),(w(1.4),z0+.17*rt),(w(2.2),z0+.19*rt)])
        o.nz=E.get('curvaF',cl((nar-.10)/.95)*.30+.07); o.pz=E.get('curvaT',cl((s.get('popa',.42)-.08)/.5)*.10+.05); o.kF=(o.v0-o.v1)/(t-.03-cw); o.kT=(o.v2-o.v3)/(t-.03-(c+o.cun)); o.cPB=s.get('curvaPB',.12)+.05; o.xb=W*E.get('xb',.945); o.colC=max(.06,s.get('colC',.10)); o.zmT=mis(o.v1,o.v2,E.get('auge',.30)); o.cai=E.get('cai',.050); o.mol=E.get('mol',1.)
        alto=o.R+o.Ra+.038+.055*.8**2.4; o.cr=max(E.get('crista',0),alto-float(o.capo(A([o.zf]))[0]),0); o.crT=max(E.get('cristaT',0),0 if o.cama else alto-float(o.capo(A([o.zr]))[0]),0); o.xa=max(W*.57,W-s['pneu']-.075) if o.cr>.03 or E.get('baixo') else W*.57
        o.baixo=E.get('baixo') or o.cr>.0 and alto>float(o.capo(A([o.zf]))[0])+.02 and not o.cama
        o.vinc=E.get('vinco',[(b+H*.66,.10)]); o.u=u; o.w=w
    def arco(o,y,z,zc,n=2.2): R=o.R; return (np.abs(z-zc)**n+(np.maximum(y-R,0)+np.maximum(R-y,0)*.35)**n)**(1/n)
    def lat(o,x,y,z):
        E=o.E; f=x-(o.larg(z)+o.perf(y)); H=o.c-o.b; cv=E.get('cava',.014); f=f+cv*ss(o.b+H*.13,o.b+H*.27,y)*(1-ss(o.b+H*.56,o.b+H*.74,y))*ss(o.zr+o.R+.02,o.zr+o.R+.24,z)*(1-ss(o.zf-o.R-.24,o.zf-o.R-.02,z))
        for y0,inc in o.vinc: l=y0+inc*(o.zf-z)/4; f=f-.007*np.where(y<l,np.exp(-(l-y)/.016),np.exp(-(y-l)/.075))*ss(o.z0+.18,o.z0+.45,z)*(1-ss(o.zf-.35,o.zf+.05,z))
        pa=E.get('para',.024); pt=E.get('paraT',pa)
        for zc,p in((o.zf,pa),(o.zr,pt)): d=o.arco(y,z,zc); f=f-p*ss(o.R+.20,o.R+.05,d)*ss(o.b+.02,o.b+.18,y)
        an=E.get('anca',0)
        if an: f=f-an*np.exp(-((z-o.zr-.05)/.52)**2)*ss(o.c-.36,o.c-.10,y)
        return f
    def bow(o,ax): k=ax/o.W; return o.nz*(.75*np.power(cl(k,0,1.2),2.5)+.42*ss(.68,1.,k)**2)
    def bowT(o,ax): k=ax/o.W; return o.pz*(.9*np.power(cl(k,0,1.2),2.6)+.95*ss(.72,1.,k)**2)
    def corpo(o,x,y,z):
        E=o.E; ax=np.abs(x); f=o.lat(ax,y,z); W=o.W; r2=o.Ra+.062; xi=W-o.s['pneu']-.13; ab=.75*np.maximum(xi-ax,0)/.22; nar=o.frz(y)-o.bow(ax); nar=smax(nar,o.zf-.055+np.sqrt(np.maximum((r2+.06)**2-(y-o.R)**2,0))-2*np.maximum(np.abs(y-o.R)-r2-.06,0)-ab,.07) if o.baixo else nar; fr=(z-nar)*.95; cr=o.cr
        ca=o.capo(z)-.055*np.power(ax/W,2.4)*ss(o.v0-.1,o.v0+.4,z)+E.get('musculo',.012)*ss(.36*W,.47*W,ax)*(1-ss(.68*W,.88*W,ax))*ss(o.v0-.05,o.v0+.25,z)*(1-ss(o.z1-.5,o.z1-.15,z))
        if cr: ca=ca+cr*np.exp(-((ax-W*.83)/(W*.23))**4)*np.exp(-((z-o.zf)/np.where(z>o.zf,.54,.80))**4)
        if o.crT: ca=ca+o.crT*np.exp(-((ax-W*.83)/(W*.23))**4)*np.exp(-((z-o.zr)/.54)**4)
        if o.baixo:
            for zc in(o.zf,o.zr): ca=smax(ca,np.where(np.abs(z-zc)<r2,o.R+np.sqrt(np.maximum(r2*r2-(z-zc)**2,0)),0)+.012-ab,.12)
        m=o.mol; tr=-(z-(o.trz(y)+o.bowT(ax))); g=smax(f,(y-ca)*.96,.075*m); g=smax(g,fr,.11*m); g=smax(g,tr,.09*m); return smax(g,o.b+.005+.05*ss(o.z1-.5,o.z1,z)*0-y,.04)
    def vidF(o,ax,y): return o.v0-(y-o.cw)*o.kF-o.cPB*ax*ax
    def ladoC(o,y): k=np.maximum((y-o.c)/(o.t-o.c),-.03); return o.xb-(o.xb-o.xt)*(.80*k+.20*k*np.abs(k))
    def vidT(o,y): yb=o.c+o.cun; return o.v3+np.maximum(y-yb,-.05)*o.kT
    def topo(o,ax,z): zm=o.zmT; return o.t+.012-.050*np.power(ax/o.xt,2.4)-np.where(z>zm,.050*((z-zm)/max(.15,o.v1-zm+.05))**2,o.cai*((z-zm)/max(.2,zm-o.v2+.05))**2)
    def cabine(o,x,y,z):
        ax=np.abs(x); nF=1/np.sqrt(1+o.kF**2); nT=1/np.sqrt(1+o.kT**2); m=o.mol; f=(ax-o.ladoC(y))*.93; fr=(z-o.vidF(ax,y))*nF; tr=-(z-(o.vidT(y)+.10*ax*ax))*nT; g=smax(f,y-o.topo(ax,z),.085*m); g=smax(g,fr,.05*m); g=smax(g,tr,.07*m); return smax(g,o.c-.20-y,.02)
    def F0(o,x,y,z):
        f=smin(o.corpo(x,y,z),o.cabine(x,y,z),.030)
        for A_ in o.E.get('soma',[]): f=smin(f,A_(o,x,y,z),.02)
        return f
    def cava(o,f,f0,P,ax,y,prof,lim,r=.014,k=.010): return smax(f,-np.maximum(np.maximum(poli(P,ax,y,r),-f0-prof),lim),k)
    def prep(o):
        E=o.E; W=o.W; o.FA=[[(x*W,o.u(y)) for x,y in p] for p in E['fa']]; o.GR=[[(x*W,o.u(y)) for x,y in p] for p in E.get('gr',[])]; o.BO=[[(x*W,o.u(y)) for x,y in p] for p in E.get('bo',[])]; o.LA=[[(x*W,o.w(y)) for x,y in p] for p in E['la']]; o.DI=[[(x*W,o.w(y)) for x,y in p] for p in E.get('di',[[(-.1,.36),(.60,.36),(.70,.05),(-.1,-.04)]])]; o.EN=E.get('entra',[]); yp=o.w(E.get('placaT',.70)); o.yp=yp
    def limF(o,y,z): return o.z1-o.E.get('fz',.44)-.55*(y-o.u(.80))-z
    def limT(o,y,z): return z-(o.z0+o.E.get('lz',.27)+o.E.get('lzi',.25)*(y-o.w(.90)))
    def F(o,x,y,z):
        ax=np.abs(x); f0=o.F0(x,y,z); f=f0
        for zc in(o.zf,o.zr): f=smax(f,-np.maximum(o.arco(y,z,zc)-o.Ra,o.xa-ax),.010)
        lf=o.z1-.95-z; lt=z-(o.z0+.55)
        for P in o.FA: f=o.cava(f,f0,P,ax,y,.030,o.limF(y,z))
        for P in o.GR: f=o.cava(f,f0,P,ax,y,.040,lf)
        for P in o.BO: f=o.cava(f,f0,P,ax,y,.070,lf,.022)
        for P in o.DI: f=o.cava(f,f0,P,ax,y,.040,lt,.02)
        yp=o.yp; f=o.cava(f,f0,[(-.1,yp+.075),(.27,yp+.075),(.255,yp-.075),(-.1,yp-.075)],ax,y,.014,lt)
        for P,prof in o.EN: f=smax(f,-np.maximum(np.maximum(poli(P,z,y,.02),-f0-prof),.45-ax),.012)
        if o.cama:
            a,b=o.cama; cav=smax(cx(ax,y,z,(0,o.c+.3,(a+b)/2),(2*(o.W-.085),2*(o.c+.3-o.b-.36),b-a),.03),np.minimum(o.Ra+.035-o.arco(y,z,o.zr),ax-(o.W*.57-.04)),.02)
            # a traseira afina: a parede da caçamba acompanha, senão o vão fura a lateral no canto
            f=smax(f,-smax(cav,ax-(o.larg(z)-.075),.02),.012)
        return f
def monta(nome,E,h):
    o=Des(nome,E); o.prep(); W=o.W; c=Carro(o.F,(0,o.b-.06,o.z0-.06),(W+E.get('alem',.10),o.t+.08,o.z1+.06),h); c.d=o; m=(c.v,c.f); fr=.0026; F0,cab,lC=o.F0,o.cabine,o.ladoC; ym=(o.c+o.t)/2
    def tira(phi):
        nonlocal m; d,m=corta(*m,phi); return d
    cin=lambda z:o.c+o.cun*cl((o.v0-z)/(o.v0-o.v3)); yT=lambda z:float(o.topo(A([o.xt*.99]),A([z]))[0]); ult=len(o.portas)-1
    # janelas do lado: de porta em porta, acompanhando para-brisa e coluna de trás
    def janela(a,b):
        # a(y), b(y): limites de trás e da frente
        ys=np.linspace(0,1,7); zc=(a(o.c+.1)+b(o.c+.1))/2; y0=lambda z:cin(z)+.040; P=[]
        zi,zj=a(y0(a(o.c))),b(y0(b(o.c))); 
        for k in np.linspace(0,1,5): z=mis(zi,zj,k); P.append((z,y0(z)))
        yt=lambda z:yT(z)-.030
        for k in ys[1:-1]: y=mis(y0(zj),yt(b(o.t-.08)),k); P.append((b(y),y))
        za,zb=a(o.t-.08),b(o.t-.08)
        for k in np.linspace(1,0,5): z=mis(za,zb,k); P.append((z,yt(z)))
        for k in ys[1:-1][::-1]: y=mis(y0(zi),yt(za),k); P.append((a(y),y))
        return P
    frente=lambda y:float(o.vidF(A([lC(A([y]))[0]]),A([y]))[0])-E.get('colA',.095); tras=lambda y:float(o.vidT(A([y]))[0])+.10*o.xb**2+o.colC; J=[]
    for i,(a,b) in enumerate(o.portas):
        A0=(lambda y,a=a:a+.045) if (i<ult or o.s.get('vigia') or o.cama) else (lambda y,a=a:max(a+.045,tras(y))); B0=(lambda y,b=b:min(b+.25,frente(y))) if i==0 else (lambda y,b=b:b-.040); J.append((f'porta{i}',janela(A0,B0),1,.020))
    if o.s.get('vigia') or (o.nome in E.get('vig',[])):
        a=o.portas[ult][0]; 
        if a-.05-tras(ym)>.16: J.append(('corpo',janela(tras,lambda y:a-.050),None,.022))
    li=lambda y,k:np.maximum(W*.5,lC(y)-k)
    for nm,P,pt,r in J:
        g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r),li(y,.045)-x)); c.pele(nm,'vidro',*g,420,fora=-.003,porta=pt); g=tira(lambda x,y,z:np.maximum(poli(P,z,y,r)-.013,li(y,.055)-x)); c.pele(nm,'cromo' if E.get('cromado') else 'pretob',*g,900,porta=pt)
    y1=o.t-.052
    PB=lambda x,y:np.maximum(np.maximum(x-(lC(y)-.050),o.cw+.018-y),y-y1)
    zl=mis(o.v0,o.v1,1.)-.35; g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y),zl-z),cab(x,y,z)-.007)); c.pele('corpo','vidro',*g,900,fora=-.003); g=tira(lambda x,y,z:np.maximum(np.maximum(PB(x,y)-.013,zl-z),cab(x,y,z)-.007)); c.pele('corpo','pretob',*g,900)
    if not E.get('semVT'):
        yb=o.c+o.cun+.045; yt=o.t-.075; PV=lambda x,y:poli([(-.1,yb),(float(lC(A([yb]))[0])-.12,yb),(float(lC(A([yt]))[0])-.075,yt),(-.1,yt+.008)],x,y,.045); zq=o.v2+.10
        g=tira(lambda x,y,z:np.maximum(np.maximum(PV(x,y),z-zq),cab(x,y,z)-.007)); c.pele('corpo','vidro',*g,600,fora=-.003); g=tira(lambda x,y,z:np.maximum(np.maximum(PV(x,y)-.014,z-zq),cab(x,y,z)-.007)); c.pele('corpo','pretob',*g,600)
    if o.cama:
        a,b=o.cama; g=tira(lambda x,y,z:np.maximum(np.maximum(F0(x,y,z)+.008,np.maximum(a-.02-z,z-b-.02)),o.b+.30-y)); c.pele('corpo','preto',*g,1800)
    zm=(o.z0+o.z1)/2
    for P,_ in o.EN: g=tira(lambda x,y,z:np.maximum(np.maximum(poli(P,z,y,.02)-.004,F0(x,y,z)+.006),W*.4-x)); c.pele('corpo','preto',*g,900)
    g=tira(lambda x,y,z:F0(x,y,z)+.010); a,b=corta(*g,lambda x,y,z:o.z1-.55-z); a1,a2=corta(*a,lambda x,y,z:np.min([poli(P,x,y,.012)-.02 for P in o.FA],0)); c.pele('corpo','pretob',*a1,2600); c.pele('corpo','preto',*a2,2600,fora=-.004); c.pele('corpo','preto',*b,4200,fora=-.006)
    # lanternas: lente vermelha com desenho aceso dentro
    lt=o.limT
    for i,P in enumerate(o.LA):
        q=lambda x,y,P=P:poli(P,x,y,.012); g=tira(lambda x,y,z:np.maximum(q(x,y),lt(y,z))); e=E.get('led',.022); a,g=corta(*g,lambda x,y,z:np.abs(np.maximum(q(x,y),lt(y,z))+e)-.0065); c.pele('corpo','lled',*a,900,fora=.001)
        xr=max(p[0] for p in P)*.45+min(p[0] for p in P)*.55
        if E.get('re',1): b,g=corta(*g,lambda x,y,z:np.maximum(q(x,y)+e+.010,x-xr)); c.pele('corpo','re',*b,120)
        c.pele('corpo','lant',*g,900); g=tira(lambda x,y,z:np.maximum(np.maximum(q(x,y),lt(y,z))-.005,lt(y,z)-.005)); c.pele('corpo','fresta',*g,500,fora=-.006)
    if E.get('barra'):
        y0,y2=(o.w(k) for k in E['barra']); xb=min(p[0] for P in o.LA for p in P)+.03; g=tira(lambda x,y,z:np.maximum(np.maximum(np.maximum(y0-y,y-y2),x-xb),lt(y,z))); a,g=corta(*g,lambda x,y,z:np.abs(y-(y0+y2)/2)-.0055); c.pele('corpo','lled',*a,400,fora=.001); c.pele('corpo',E.get('barraM','lant'),*g,500)
    # portas
    for i,(a,b) in enumerate(o.portas):
        yb=o.b+.040; yr=lambda z:yT(z)+.022; P=[(b,yb),(b+.012,mis(o.b,o.c,.45)),(b,o.c-.09)]
        if i==0:
            f2=lambda y:min(b+.25,frente(y)+.040); y1_=o.c+.03; P+=[(max(b-.02,min(b,f2(y1_))),y1_)] if f2(y1_)<b else [(b,o.c+.03)]; P+=[(f2(y),y) for y in np.linspace(o.c+.12,yr(frente(o.t-.05)),4)]
        else: P+=[(b,yr(b))]
        if i==ult and not o.s.get('vigia') and not o.cama and tras(o.t-.1)>a: P+=[(tras(y)-.035,y) for y in np.linspace(yr(tras(o.t-.06)),o.c+.12,4)]+[(a,o.c)]
        else: P+=[(a,yr(a))]
        P+=[(a,yb)]
        phi=lambda x,y,z,P=P:np.maximum(np.maximum(poli(P,z,y,.026),np.maximum(o.R+.105-o.arco(y,z,o.zr),o.R+.075-o.arco(y,z,o.zf))),np.where(y>o.c+.02,np.maximum(W*.46,lC(y)-.066),W*.46)-x); g=tira(lambda x,y,z:phi(x,y,z)+fr); bx=o.b+E.get('saia',.0)
        if E.get('caixas'): s1,g=corta(*g,lambda x,y,z:y-(o.b+.150)); c.pele(f'porta{i}','preto',*s1,500,porta=1)
        c.pele(f'porta{i}','pint',*g,2800,porta=1); g=tira(lambda x,y,z:phi(x,y,z)-fr); c.pele('corpo','fresta',*g,900,fora=-.012)
    # capô e tampa
    zn=float(o.frz(A([o.u(E.get('capoY',.93))]))[0]); lz=float(o.bow(A([W*.74]))[0])
    CP=lambda x,y,z:np.maximum(poli([(-.2,zn),(.42*W,zn-lz*.25),(.68*W,zn-lz*.85-.03),(.80*W,zn-lz-.22),(.845*W,mis(o.v0,zn,.45)),(.82*W,o.v0-.03),(-.2,o.v0+.04)],x,z,.045),min(o.h,o.cw)-.22-y)
    if not E.get('semCapo'): m=c.risca(m,CP,fr,900)
    if o.cama: TP=lambda x,y,z:np.maximum(np.maximum(np.maximum(x-W*.80,o.w(.44)-y),z-(o.z0+.30)),-99)
    elif o.hatch: yb=o.w(E.get('tampaY',.50)); TP=lambda x,y,z:np.maximum(poli([(-.2,o.t-.028),(o.xt-.06,o.t-.045),(W*.86,o.c+o.cun),(W*.84,mis(yb,o.c,.25)),(W*.70,yb),(-.2,yb)],x,y,.05),z-(o.v2+.02))
    else: yb=o.w(E.get('tampaY',.52)); TP=lambda x,y,z:np.maximum(np.maximum(np.maximum(x-W*.80+.05*ss(o.z0+.3,o.v3,z),yb-y),z-(o.v3+.0)),cab(x,y,z)*0-9)
    if not E.get('semTampa'): m=c.risca(m,TP,fr,1000)
    # para-choques separados da lataria por uma fresta fina, e plástico embaixo
    if E.get('caixas'):
        g=tira(lambda x,y,z:np.maximum(np.minimum(np.minimum(o.arco(y,z,o.zf),o.arco(y,z,o.zr))-(o.Ra+.052),np.maximum(y-(o.b+.150),np.maximum(z-o.zf,o.zr-z))),W*.6-x)); c.pele('corpo','preto',*g,2200); g=tira(lambda x,y,z:np.maximum(y-(o.b+.105),np.minimum(o.z1-.60-z,z-(o.z0+.55)))); c.pele('corpo','preto',*g,1200)
    else: g=tira(lambda x,y,z:np.maximum(y-(o.b+.048),np.minimum(o.zf+o.R-z,np.maximum(z-(o.zf-o.R),o.zr+o.R-z)))); c.pele('corpo','pretob',*g,1700); g=tira(lambda x,y,z:np.maximum(y-(o.b+.050),z-(o.zr-o.R))); c.pele('corpo','pretob',*g,1600)
    if o.s.get('tetoPreto') or E.get('tetoPreto'): g=tira(lambda x,y,z:np.maximum(np.maximum(o.t-.075-y,cab(x,y,z)-.01),x-o.xt-.05)); c.pele('corpo','pretob',*g,1400)
    c.pele('corpo','pint',*m,10500); detalhes(c,o); return c
def detalhes(c,o):
    E=o.E; P=c.poe; W=o.W; X=lambda a,b,n=9:np.linspace(a,b,n); u,w=o.u,o.w
    def zf(x,y,d=0): return float(o.frz(A([y]))[0]-o.bow(A([abs(x)]))[0]-d)
    def sup(x,y,frente=1):
        # anda de fora para dentro até encostar na lataria sem furos
        z=np.linspace(o.z1+.02,o.z1-1.0,240) if frente else np.linspace(o.z0-.02,o.z0+.9,240); v=o.F0(np.full(240,float(x)),np.full(240,float(y)),z); k=np.argmax(v<0); 
        if v[k]>=0: return float(z[-1])
        return float(z[k-1]+(z[k]-z[k-1])*v[k-1]/(v[k-1]-v[k])) if k else float(z[0])
    zt=lambda x,y,d=0: sup(x,y,0)+d
    sf=lambda x,y,d=0: sup(x,y)-d
    P('corpo','preto',*caixa((0,mis(o.b,o.h,.62),o.v0+.02),(W*1.6,(o.cw-o.b)*.8,.02),.004,1)); P('corpo','preto',*caixa((0,o.cw-.03,o.v0-.20),(W*1.6,.018,.34),.004,1))
    # faróis: o filete vai até onde a lataria dobra para o lado
    for i,F in enumerate(o.FA):
        yq=sum(p[1] for p in F)/len(F); o.xf=next((x for x in np.linspace(W*1.02,W*.5,50) if sf(x,yq)>o.z1-o.E.get('fz',.44)+.03),W*.8)
        xs=[p[0] for p in F]; ys=[p[1] for p in F]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); al=lambda x:(lambda t:(min(t),max(t)))([a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0]) or 1e-9) for a,b in zip(F,F[1:]+F[:1]) if min(a[0],b[0])<=x<=max(a[0],b[0]) and a[0]!=b[0]] or [y0,y1])
        ov=E.get('proj',[.30,.62]); 
        for k in ov:
            x=mis(x0,min(x1,W*.93),k); lo,hi=al(x); r=min((hi-lo)*.36,E.get('rproj',.045)); y=(lo+hi)/2; z=sf(x,y,.034); P('corpo','cromo',*torno([(r*1.3,.004),(r*1.14,.022),(r*1.02,.006)],20,'z',(x,y,z)),lados=1); P('corpo','farol',*torno([(r*1.02,.004),(r*.9,.018),(r*.62,.027),(.0005,.032)],18,'z',(x,y,z)),lados=1)
        for modo in E.get('drl','baixo').split('+'):
            if modo=='anel': cx_,cy=(x0+x1)/2,(y0+y1)/2; r=(y1-y0)/2-.010; P('corpo','lz',*fita([(cx_+np.cos(a)*r,cy+np.sin(a)*r,sf(cx_+np.cos(a)*r,cy+np.sin(a)*r,.012)) for a in np.linspace(0,2*np.pi,23)],.010,.010,6),lados=1); continue
            if modo=='nada': continue
            if modo=='lado': xx=x0+.018; lo,hi=al(xx); P('corpo','lz',*fita([(xx,y,sf(xx,y,.010)) for y in X(lo+.012,hi-.012,6)],.014,.012,6,cima=(1,0,0)),lados=1); continue
            Q=[]
            for x in X(x0+.018,min(x1-.022,o.xf),9): lo,hi=al(x); Q.append((x,lo+.010 if modo=='baixo' else hi-.010))
            P('corpo','lz',*fita([(x,y,sf(x,y,.010)) for x,y in suave(Q,2)],E.get('drlL',.011),.012,6),lados=1)
    # grades
    def enche(F,tp,mat):
        xs=[p[0] for p in F]; ys=[p[1] for p in F]; x1,y0,y1=max(xs),min(ys),max(ys); x0=min(xs); esq=x0>0; den=lambda x,y:float(poli(F,A([x]),A([y]))[0])
        if tp=='colmeia':
            s=.046; n=int(x1/s)+2; k=max(2,int((y1-y0)/.050))
            for i in range(0 if esq else -n,n):
                for j in range(k+1):
                    x=i*s+(j%2)*s*.5; y=y0+.025+j*(y1-y0-.03)/k
                    if den(abs(x),y)>-.012: continue
                    P('corpo',mat,*tubo([(x+np.cos(a)*.0245,y+np.sin(a)*.0290,sf(x,y,.030)) for a in np.linspace(np.pi/6,2*np.pi+np.pi/6,6,endpoint=False)],.0040,3,True),ang=80,lados=1 if esq else 0)
        elif tp in('barras','finas'):
            n=max(1,int((y1-y0)/(.050 if tp=='barras' else .026)))
            for j in range(n):
                y=mis(y0,y1,(j+.5)/n); xx=[x for x in X(x0 if esq else 0,x1,40) if den(x,y)<-.006]
                if len(xx)<3: continue
                l=xx[-1]; a=xx[0]; P('corpo',mat,*fita([(x,y,sf(x,y,.016)) for x in (X(a,l,7) if esq else X(-l,l,13))],.016 if tp=='barras' else .007,.014,6),lados=1 if esq else 0)
        elif tp=='vert':
            n=int(x1/.036)
            for i in range(-n,n+1):
                x=i*.036; yy=[y for y in X(y0,y1,30) if den(abs(x),y)<-.006]
                if len(yy)<3: continue
                P('corpo',mat,*fita([(x,y,sf(x,y,.012)) for y in X(yy[0],yy[-1],4)],.011,.016,6,cima=(1,0,0)))
    for F,(tp,mat) in zip(o.GR,E.get('grT',[('barras','cinza')]*9)): enche(F,tp,mat)
    for F,(tp,mat) in zip(o.BO,E.get('boT',[('colmeia','preto'),('barras','preto'),('barras','preto')])): enche(F,tp,mat)
    if E.get('moldura'):
        for F in o.GR:
            G=[p for p in F if p[0]>0]; G=G+[(-x,y) for x,y in G[::-1]]; Q=[]; n=len(G)
            for i in range(n):
                a,b=A(G[i]),A(G[(i+1)%n])
                for k in X(0,1,8)[:-1]: Q.append(a+(b-a)*k)
            P('corpo',E['moldura'],*tubo([(x,y,sf(x,y,-.003)) for x,y in Q],.0085,6,True))
    ye=u(E.get('emblema',.84)); P('corpo','cromo',*fita([(-.052,ye,sf(.052,ye,-.004)),(0,ye,sf(0,ye,-.008)),(.052,ye,sf(.052,ye,-.004))],[.010,.034,.010],.010,8,2.)); ye=w(E.get('emblemaT',.93)); P('corpo','cromo',*fita([(-.045,ye,zt(.045,ye,-.005)),(0,ye,zt(0,ye,-.009)),(.045,ye,zt(.045,ye,-.005))],[.008,.028,.008],.010,8,2.))
    if E.get('milha'):
        x,y=E['milha']; x*=W; y=u(y); z=sf(x,y,.020); P('corpo','cinza',*torno([(.040,.0),(.038,.022),(.032,.006)],18,'z',(x,y,z)),lados=1); P('corpo','farol',*torno([(.032,.004),(.024,.016),(.0005,.020)],16,'z',(x,y,z)),lados=1)
    # lábio
    if not E.get('caixas') or E.get('labio'):
        yl=o.b+.022; P('corpo','pretob',*fita([(x,yl,sf(x,o.b+.035,.035-.35*E.get('labio',.022))) for x in X(-W*.76,W*.76,17)],.070,.014,8,3,cima=(0,0,1)))
    else: P('corpo','cinza',*fita([(x,o.b+.045,sf(x,o.b+.09,-.004)) for x in X(-W*.42,W*.42,11)],.075,.016,8,4))
    # maçanetas, retrovisor
    for i,(a,b) in enumerate(o.portas):
        z=a+.15; y=o.c-.085; n=f'porta{i}'; xs=lambda q,yy:float(o.larg(A([q]))[0]+o.perf(A([yy]))[0]); 
        g=lambda q,yy:(lambda L:float(L[np.argmax(o.F0(L,np.full(200,yy),np.full(200,q))>0)]))(np.linspace(W*.6,W+.10,200))
        if E.get('macEmb'): v,f,nn=nplano(*fita([(g(z-.08,y)+.001,y,z-.08),(g(z,y)+.001,y,z),(g(z+.08,y)+.001,y,z+.08)],.024,.006,8))
        else: v,f,nn=nplano(*fita(suave([(g(z-.09,y)-.004,y,z-.095),(g(z,y)+.020,y+.002,z-.05),(g(z,y)+.020,y+.002,z+.05),(g(z+.09,y)-.004,y,z+.095)],4),.022,.013,10))
        mt='cromo' if E.get('cromado') else 'preto' if o.s.get('macPreta') else 'pint'; P(n+'E',mt,v,f,nn)
        v,f,nn=nplano(*fita([(g(z,y)-.004,y-.002,z-.075),(g(z,y)-.004,y-.002,z+.075)],.036,.010,8)); P(n+'E','preto',v,f,nn)
    zz=min(o.portas[0][1],o.v0-.10)-.10; zz=min(zz,float(o.vidF(A([o.xb]),A([o.c+.06]))[0])-.14); xe=o.xb-.02; k=E.get('retro',1.); cy=o.c+.075; cxr=xe+.150
    rt=lambda x,y,z:(lambda uu:smax(cx(x,y,z,(cxr,cy,zz+.01),(.200*k,.128*k,.120),.050),(z-(zz+.075-.9*uu*uu-.8*(y-cy)**2-.25*np.maximum(uu,0))),.03))(x-cxr)
    v,f,n=solido(rt,(cxr-.15,cy-.11,zz-.08),(cxr+.15,cy+.11,zz+.11),.0065,1000); P('porta0E','pretob' if o.s.get('retroPreto') or E.get('retroPreto') else 'pint',v,f,n)
    for mt,q in(('preto',fita(suave([(xe-.02,cy-.085,zz+.055),(xe+.035,cy-.062,zz+.050),(xe+.095,cy-.042,zz+.035)],4),.040,.050,8)),('cromo',caixa((cxr+.003,cy+.001,zz-.049),(.160*k,.094*k,.006),.003)),('seta',fita([(cxr+.02,cy-.012,zz+.077),(cxr+.092*k,cy-.006,zz+.042)],.009,.010,6))): P('porta0E',mt,*q)
    # limpadores, escapamento, antena, bagageiro, aerofólio
    for x0,x1 in((.62*W,.03),(-.02,-.60*W)): P('corpo','preto',*fita([(x,y,float(o.vidF(A([x]),A([y]))[0])+.014) for x,y in suave([(x0,o.cw+.030),(mis(x0,x1,.5),o.cw+.048),(x1,o.cw+.058)],5)],.011,.011,6))
    for x,y,r,mt in E.get('esc',[(.62,.12,.032,'cromo')]): x*=W; y=w(y); P('corpo',mt,*torno([(r,.03),(r*1.12,-.050),(r*.94,-.054),(r*.84,.01)],20,'z',(x,y,zt(x,y,.032))),lados=1)
    if not E.get('semAnt'):
        za=o.v2+.20; ya=float(o.topo(A([0.]),A([za]))[0]); v,f,n=solido(lambda x,y,z:np.maximum((np.abs(x)/.018)**2+((z-za+(y-ya-.02)*.55)/(.070*(1-cl((y-ya-.02)/.066)*.75)))**2-1,(y-ya-.066))*.02,(-.03,ya-.015,za-.12),(.03,ya+.075,za+.10),.006,300); P('corpo','pretob',v,f,n)
    if o.s.get('rack'):
        a_,b_=o.v2+.12,o.v1-.12; zs=[(mis(a_,b_,k),.030*ss(0,.10,k)*(1-ss(.90,1,k))) for k in X(0,1,27)]; xr=o.xt*.90; P('corpo','cinza',*fita([(xr,float(o.topo(A([xr]),A([z]))[0])+max(0.,d)+.004,z) for z,d in zs],.026,.026,8),lados=1)
    if o.hatch and not E.get('semEsp'):
        ya=o.t-.012-o.cai*.9; za=o.v2-.02; L=o.xt*.90; P('corpo',E.get('espM','pint'),*fita(suave([(-L,ya-.045,za+.06),(-L*.85,ya-.012,za),(-L*.4,ya+.004,za-.03),(0,ya+.008,za-.036),(L*.4,ya+.004,za-.03),(L*.85,ya-.012,za),(L,ya-.045,za+.06)],4),.20,.024,8,4,cima=(0,.10,1))); P('corpo','lled',*fita([(x,ya-.002,za-.132) for x in X(-.13,.13,3)],.008,.008,6))
    if E.get('asa'):
        al,cor,esp=E['asa'][:3]; zb=o.z0+E['asa'][3] if len(E['asa'])>3 else o.z0+.16; ya=o.tr+al; L=W*.86; P('corpo','pretob',*fita(suave([(-L,ya-.02,zb+.03),(-L*.8,ya,zb),(0,ya+.012,zb-.02),(L*.8,ya,zb),(L,ya-.02,zb+.03)],5),cor,esp,8,4,cima=(0,.16,1)))
        for xx in(.55*W,): P('corpo','pretob',*fita([(xx,o.tr-.04,zb+.06),(xx,ya,zb+.02)],.12,.014,6,cima=(0,0,1)),lados=1)
        if al>.10: P('corpo','pretob',*caixa((L,ya,zb),(.012,.11,cor*1.05),.005,1),lados=1)
    if E.get('rabo'):
        ya=o.tr+E['rabo']; za=o.z0+.075; L=W*.80; P('corpo',E.get('raboM','pint'),*fita(suave([(-L,ya-.040,za+.12),(-L*.7,ya-.010,za+.03),(0,ya,za),(L*.7,ya-.010,za+.03),(L,ya-.040,za+.12)],5),.11,.020,8,4,cima=(0,.35,1)))
    if E.get('saiaL'): P('corpo','pretob',*fita([(W-.002,o.b+.026,z) for z in X(o.zr+o.R+.05,o.zf-o.R-.05,7)],.070,.040,8,4,cima=(1,0,0)),lados=1)
    if E.get('estribo'): P('corpo','cinza',*fita([(W-.045,o.b+.060,z) for z in X(o.zr+o.R+.10,o.zf-o.R-.10,3)],.130,.035,8,4,cima=(1,0,0)),lados=1)
    if E.get('aletas'):
        for x in E['aletas']: P('corpo','pretob',*caixa((x*W,o.b+.075,o.z0+.10),(.012,.120,.170),.004,1))
    if E.get('friso'): P('corpo',E['friso'],*fita([(max(float(o.larg(A([z]))[0]+o.perf(A([o.b+.155]))[0])+.001,0),o.b+.155,z) for z in X(o.portas[ult_(o)][0]+.02,o.portas[0][1]-.02,7)],.022,.008,6),lados=1) if not E.get('caixas') else None
    for f in E.get('mais',[]): f(c,o,P,sf,zt)
def ult_(o): return len(o.portas)-1
LIGAS={'aco':(8,'bloco'),'liga':(5,'dupla'),'esporte':(10,'fina'),'luxo':(7,'dupla'),'bruta':(6,'bloco')}
def rodas(c):
    o=c.d; s=o.s; W=roda(o.R,s['pneu'],s.get('aro',.70)*1.0 if s.get('aro',0)>.66 else .70,*o.E.get('roda',LIGAS[s.get('liga','liga')])); XR=o.W-s['pneu']/2-.012+s.get('bit',.0); c.roda=W; c.XR=XR; c.R=o.R; c.EIXOS=(o.zf,o.zr)
    for zc in(o.zf,o.zr):
        for k in(1,-1):
            for v,f,n,mt in W: c.poe('rodas',mt,v*A([k,1,1])+A([k*XR,o.R,zc]),f if k>0 else f[:,::-1],n*A([k,1,1]))
def camaras(o): t=o.t; L=o.z1-o.z0; k=L/4.2; return [((3.9*k,1.30*max(1,t/1.5),5.2*k),(0,t*.44,.08),60),((9*k,t*.6,0),(0,t*.47,0),72),((-3.9*k,1.55*max(1,t/1.5),-5.2*k),(0,t*.46,-.1),60),((0,t*.6,8.6*k),(0,t*.47,0),88/max(1,t/1.5)**.5)]
def tabela(o):
    # larguras e alturas da lataria, para colar faixas e adesivos no jogo
    ys=np.linspace(o.b+.02,o.t,26); zs=np.linspace(o.z0+.01,o.z1-.01,60); X=np.linspace(0,o.W+.12,150); LW=[]
    for z in zs:
        G=np.stack([o.F0(X,np.full(150,y),np.full(150,z)) for y in ys]); LW.append([round(float(X[len(r)-1-np.argmax((r<0)[::-1])]),3) if (r<0).any() else -1 for r in G])
    xs=np.linspace(0,o.W*.95,10); Y=np.linspace(o.b,o.t+.05,220); TY=[]
    for z in zs: G=np.stack([o.F0(np.full(220,x),Y,np.full(220,z)) for x in xs]); TY.append([round(float(Y[219-np.argmax((r<0)[::-1])]),3) if (r<0).any() else -1 for r in G])
    def s_(x,y,fr):
        z=np.linspace(o.z1+.05,o.z1-1,400) if fr else np.linspace(o.z0-.05,o.z0+1,400); v=o.F0(np.full(400,x),np.full(400,y),z); return float(z[np.argmax(v<0)])
    fx=lambda P:(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P)); fa=fx(o.FA[0]); la=fx(o.LA[-1]); yf=o.u(o.E.get('placaF',.54)); yt=o.yp-.062
    pl=[round(k,4) for k in (yt,min(s_(0,yt,0),s_(0,yt+.12,0))-.004,yf-.062,max(s_(0,yf-.05,1),s_(0,yf+.06,1))+.006)]
    return {'pl':pl,'fa':[round(k,3) for k in (fa[0],fa[1],s_(fa[0],fa[1],1))],'la':[round(k,3) for k in (min(la[0],o.W*.9),la[1],s_(min(la[0],o.W*.8),la[1],0))],'y':[round(float(ys[0]),4),round(float(ys[-1]),4),26],'z':[round(float(zs[0]),4),round(float(zs[-1]),4),60],'x':round(float(xs[-1]),4),'w':LW,'t':TY}
if __name__=='__main__':
    from estilos import EST
    nm=sys.argv[1]; c=monta(nm,EST[nm],float(sys.argv[2])); rodas(c); t=c.tri(); print(nm,sum(t.values())); cor=EST[nm].get('cor',(.10,.11,.12)); previa(c.abre(),sys.argv[3],(eval(sys.argv[4]) if len(sys.argv)>4 else camaras(c.d)),cor=cor,tam=(560,320),am=6)
