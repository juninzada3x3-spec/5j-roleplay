# Quarta leva, na pegada das fotos que o dono mandou (desenhos nossos): coração com espinhos, pomba, mãos abertas, Jesus, palhaço triste, anjos (venda, silêncio), enfaixados, carro dos anos 20, ponte, cartaz, revólver e dinheiro na mão, anjo guerreiro
import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/cenas3.py').read().split("\nif Q in('anjo_boca'")[0])
import mathutils
P2='/home/claude/mh/npm/x/package/public/data/proxies/hair/'
def proxyj(V,nome,m,sub=0):
    """barba e cabelo do pacote em json: cada ponto preso a três pontos do corpo"""
    j=json.load(open(P2+nome+'/'+nome+'.json'));return j
def curva(P,r,m,rad=None):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');sp.points.add(len(P)-1)
    for k,p in enumerate(P):sp.points[k].co=(*p,1);sp.points[k].radius=1 if rad is None else rad[k]
    sp.use_endpoint_u=True;cu.bevel_depth=r;cu.bevel_resolution=4;cu.use_fill_caps=True;cu.materials.append(m);o=bpy.data.objects.new('c',cu);bpy.context.collection.objects.link(o);return o
def espinhos(C,rx,ry,tilt,m,r=.055,n=3,esp=26,sem=2,onda=.10):
    """coroa de espinhos: galhos trançados numa elipse"""
    rn=np.random.default_rng(sem);ct,st=math.cos(tilt),math.sin(tilt)
    def pt(a,k):
        z=onda*math.sin(a*5+k*2.1);R=1+.06*math.cos(a*5+k*2.1);x=rx*R*math.sin(a);y=-ry*R*math.cos(a);return np.array(C)+np.array([x*ct-z*st,y,x*st+z*ct])
    for k in range(n):curva([pt(a,k) for a in np.linspace(0,2*math.pi,70)],r,m)
    for i in range(esp):
        a=i/esp*2*math.pi+rn.uniform(-.1,.1);k=i%n;p=pt(a,k);d=(p-np.array(C));d/=np.linalg.norm(d);d=d+rn.normal(size=3)*.55+np.array([0,-.25,0]);d/=np.linalg.norm(d);tubo(tuple(p),tuple(p+d*rn.uniform(.26,.42)*(rx/.95)**.5),r*.85,m,.003,8)
def grade(P,nu,nv,m,fecha=True,sol=0):
    F=[(i*nu+k,i*nu+(k+1)%nu,(i+1)*nu+(k+1)%nu,(i+1)*nu+k) for i in range(nv-1) for k in range(nu if fecha else nu-1)];me=bpy.data.meshes.new('g');me.from_pydata([tuple(p) for p in P],[],F);o=bpy.data.objects.new('g',me);bpy.context.collection.objects.link(o);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons]
    if sol:s=o.modifiers.new('e','SOLIDIFY');s.thickness=sol
    return o
def coracao(C,t,m):
    P=[];nu,nv=96,40
    for i in range(nv):
        f=math.pi*i/(nv-1)
        for k in range(nu):
            a=k/nu*2*math.pi;x=16*math.sin(a)**3/16;z=(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16;s=math.sin(f)**.72;P.append((C[0]+t*x*s,C[1]-t*.62*math.cos(f)*(1-.25*math.exp(-(x*4)**2)*(1 if z>.1 else .25)),C[2]+t*(z*s+.06*(1-s))))
    grade(P,nu,nv,m)
def chamas(C,t,m,n=11,sem=1):
    rn=np.random.default_rng(sem)
    for i in range(n):
        q=(i/(n-1)-.5)*2;L=t*(1.25-.75*abs(q))*rn.uniform(.85,1.15);f=rn.uniform(0,6);P=[(C[0]+t*.42*q+.16*t*math.sin(f+u*5)*u,C[1]-.10*t*rn.random(),C[2]+L*u) for u in np.linspace(0,1,16)];curva(P,.13*t,m,[max(.02,math.sin(min(1,.25+u*.8)*math.pi)**.8*(1-u*.35)) for u in np.linspace(0,1,16)])
def mao_solta(l,pos,dedos,palma,esc_,curva_=(14,18,10),ind=None,pole=0,m=None):
    """só a mão (e um pedaço do punho), virada para onde se quer"""
    F=macro('h','young','averagemuscle','averageweight',(.6,.2,.2));RV=soma(V0,F);s=1 if l=='L' else -1;G={}
    for f in '2345':
        for k,a in zip('123',ind if (ind and f=='2') else curva_):G[f'finger{f}-{k}.{l}']=[((-.7,-s*.7,0),a)]
    if pole:G[f'finger1-2.{l}']=[((0,0,1),-s*pole)]
    V,M=posa(RV,G);k=np.zeros(NV)
    for b in OS:
        if b in W and b.endswith('.'+l) and b.startswith(('wrist','finger','metacarpal','lowerarm02')):
            for i,w in W[b]:k[i]+=w
    ids=[i for i,g in enumerate(G0) if g=='body' and all(k[j]>.5 for j in F0[i])];J=lambda o:junta(RV,OS[o]['head']);w0=J(f'wrist.{l}');d=J(f'finger3-1.{l}')-w0;d/=np.linalg.norm(d);n=np.cross(d,J(f'finger2-1.{l}')-J(f'finger5-1.{l}'))*(-1 if l=='R' else 1);n-=d*(n@d);n/=np.linalg.norm(n);A=np.stack([d,n,np.cross(d,n)],1)
    D=np.array(dedos,float);D/=np.linalg.norm(D);N=np.array(palma,float);N-=D*(N@D);N/=np.linalg.norm(N);B=np.stack([D,N,np.cross(D,N)],1);c0=(w0+J(f'finger3-1.{l}'))/2;X=(V-c0)@A@B.T*esc_
    sk=E+'skins/middleage_caucasian_male/';tx=textura(sk);return malha('mao'+l,X+np.array([pos[0],pos[2],-pos[1]]),[F0[i] for i in ids],m or mat('pmao'+l+str(pos[0]),.5,.45,tx,escala=1.15,relevo=.6),T0,[FT0[i] for i in ids],sub=2),(lambda p:(np.r_[p][:3]-c0)@A@B.T*esc_),J,M
def faixa(V,RV,M,cond_y,m,n=9,sem=1,larg=.24,folga=.05,ang=(-.5,.5),excl=None):
    """tiras de pano enroladas na cabeça, seguindo o formato dela"""
    rn=np.random.default_rng(sem);J0=junta(RV,OS['head']['head']);hw=np.zeros(NV)
    for b in OS:
        if b in W and not b.startswith(('wrist','finger','metacarpal','lowerarm','upperarm','clav','shoul','spine','neck')):
            for i,w in W[b]:hw[i]+=w
    L=(RV[:13380]-J0)[hw[:13380]>.6];cen=np.array([0,0,(L[:,2].max()+L[:,2].min())/2]);Rm=M('head')[:3,:3];J1=(M('head')@np.r_[J0,1])[:3];NA=96
    for k in range(n):
        y0=cond_y[0]+(cond_y[1]-cond_y[0])*(k+.5)/n+rn.uniform(-.05,.05);tl=rn.uniform(*ang);tz=rn.uniform(-.18,.18);lg=larg*rn.uniform(.8,1.25);P=[]
        for v in range(7):
            u=v/6-.5
            for q in range(NA):
                a=q/NA*2*math.pi;d=np.array([math.sin(a),0,math.cos(a)]);y=y0+tl*.55*math.sin(a)+tz*math.cos(a)+u*lg;r=.3;dd=(L-cen);al=dd@d;pe=np.linalg.norm(np.stack([dd[:,0]-al*d[0],(L[:,1]-y)*1.1,dd[:,2]-al*d[2]],1),axis=1);z=(pe<.17)&(al>0);r=al[z].max() if z.any() else .25
                P.append([r,y,a])
        P=np.array(P).reshape(7,NA,3);from scipy.ndimage import gaussian_filter1d as gf;P[:,:,0]=gf(gf(P[:,:,0],2.2,axis=1,mode='wrap'),.8,axis=0);Q_=[]
        for v in range(7):
            for q in range(NA):
                r,y,a=P[v,q];r+=folga+.012*k+.028*math.sin(v*2.2+1.2*math.sin(a*3+k))+.02*math.cos((v/6-.5)*math.pi);p=cen+np.array([r*math.sin(a),y,r*math.cos(a)]);Q_.append(bl(Rm@p+J1))
        grade(Q_,NA,7,m,True,.02)
def fundo_nada():pass
if Q=='coracao':
    esc2=mat('galho',.16,.6,ruido=14);ch=mat('chama',.80,.6);co=mat('cora',.20,.22);coracao((0,0,-.35),1.55,co);espinhos((0,0,-.30),1.52,1.06,.10,esc2,.07,3,30);tubo((0,-.05,.62),(0,-.05,1.15),.34,mat('gola2',.45,.4),.44,32);bpy.ops.mesh.primitive_torus_add(major_radius=.45,minor_radius=.07,location=(0,-.05,1.15));bpy.context.object.data.materials.append(ouro);chamas((0,-.1,1.1),1.15,ch,13);mc=mat('cz',.06,.5)
    for a,e in(((0,-.55,2.05),(.20,.16,1.25)),((0,-.56,2.25),(.80,.20,.20))):objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),mc,a,esc=e,bisel=.03,liso=False)
    for x,z,l in((.55,-.95,.5),(.72,-.80,.35),(.38,-1.15,.4)):curva([(x,-.86+.10*i,z-l*i/6) for i in range(7)],.035,pr,[1,.9,.9,.9,1,1.3,1.5])
    luzes(0);cam(0,.35,4.2,1.25)
if Q=='pomba':
    m=mat('pomba',.78,.75,ruido=6);P=[];nu,nv=48,40
    for i in range(nv):
        u=i/(nv-1);r=.62*math.sin(math.pi*min(1,u*.95+.05)**.85)**.8+.10*max(0,1-abs(u-.90)/.1);c=np.array([-.95+1.9*u,0,-.55+.75*u+.55*max(0,u-.7)*1.6]);r=max(.02,r*(1-.45*max(0,(u-.72)/.2)*max(0,1-max(0,u-.88)/.1)))
        for k in range(nu):a=k/nu*2*math.pi;P.append((c[0]-.45*r*math.cos(a)*.6,c[1]+r*.8*math.sin(a),c[2]+r*math.cos(a)))
    grade(P,nu,nv,m);h=np.array([1.02,-.02,.62]);bpy.ops.mesh.primitive_uv_sphere_add(radius=.36,location=tuple(h));o=bpy.context.object;o.scale=(1.12,.95,1);o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons];tubo(tuple(h+[.33,0,-.03]),tuple(h+[.66,0,-.14]),.10,mat('bico',.25,.4),.01,16);fio_contas([tuple(h+[.14,-.32,.06])],.055,pr)
    asa3d((-.1,.25,.25),1.05,-1,m,14);asa3d((.25,.55,.35),.85,1,mat('asa2',.55,.8),30)
    for i in range(7):
        a=math.radians(198+i*8);d=np.array([math.cos(a),0,math.sin(a)]);s_=np.array([-d[2],0,d[0]]);V=[];F=[]
        for v in range(9):
            u=v/8;w_=.15*math.sin(math.pi*min(1,.2+u*.75))**.5
            for k in(-1,0,1):V.append(tuple(np.array([-.75,.05*i-.1,-.45])+d*1.35*u+s_*k*w_))
        for v in range(8):
            for k in range(2):F.append((v*3+k,v*3+k+1,v*3+k+4,v*3+k+3))
        me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);o=bpy.data.objects.new('r',me);bpy.context.collection.objects.link(o);me.materials.append(m);x=o.modifiers.new('e','SOLIDIFY');x.thickness=.03
    luzes(0);cam(-.1,.45,5.6,.86)
if Q=='maos':
    for l,s in(('R',-1),('L',1)):mao_solta(l,(s*.98,0,-.1),(s*.42,.88,.22),(-s*.22,.05,.95),1.5,(16,22,14),None,0)
    luzes(0);cam(0,.15,6.0,.86)
if Q in('mao_revolver','mao_dinheiro'):
    if Q=='mao_revolver':
        rosa3d((.75,-.75,-1.05),.85,mat('petr',.34,.5),mat('folr',.16,.5),0);rosa3d((-.55,-.85,-1.55),.75,mat('petr2',.34,.5),mat('folr2',.16,.5),1)
        g=np.array([.25,-.35,.25]);d=np.array([.42,-.10,.90]);d/=np.linalg.norm(d);u=np.array([-d[2],0,d[0]])
        def X(a,b,c=0):return tuple(g+d*a+u*b+np.array([0,c,0]))
        tubo(X(.3,0),X(2.3,0),.15,aco,seg=40);tubo(X(.5,-.20),X(2.1,-.20),.075,aco);tubo(X(2.28,0),X(2.33,0),.10,pr);tubo(X(-.45,-.10),X(.35,-.10),.36,aco,seg=48)
        for k in range(6):a=k/6*6.283;tubo(X(-.25,-.10+.36*math.cos(a),.36*math.sin(a)),X(.37,-.10+.36*math.cos(a),.36*math.sin(a)),.07,esc,seg=12)
        R0=mathutils.Matrix((d,u,np.cross(d,u))).transposed().to_euler()
        for a,b,e in((.9,.17,(1.9,.10,.10)),(2.15,.27,(.25,.14,.05)),(-.1,.28,(1.1,.12,.16)),(-.62,-.15,(.34,.75,.24))):objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),aco,X(a,b),[math.degrees(q) for q in R0],e,liso=False,bisel=.03)
        curva([X(-.50,-.28),X(-.78,-.55),X(-.92,-.90),X(-1.02,-1.25),X(-1.20,-1.50)],.20,mat('cabo',.12,.35,ruido=10),[.9,.95,.95,1.1,1.2]);curva([X(.30,-.42),X(.22,-.74),X(-.05,-.86),X(-.34,-.78),X(-.50,-.50)],.045,aco,[1]*5);curva([X(-.08,-.42),X(-.14,-.60),X(-.05,-.74)],.045,esc,[1,1,.7]);tubo(X(-.72,.15),X(-.95,.42),.06,esc);luzes(0);cam(.15,.0,4.9,1.1)
    else:
        for i in range(9):
            a=-48+12*i;cedula((1.25*math.sin(math.radians(a)),-.30-.045*i,.05+1.25*math.cos(math.radians(a))),(90,90+a,0),2.1)
        mao_solta('L',(.12,-.45,-.75),(-.25,.95,.25),(-.25,-.15,.9),1.5,(30,38,22),None,0);luzes(0);cam(0,.35,4.6,1.0)
if Q=='jesus':
    F=[(n,w*.55) for n,w in macro('h','young','averagemuscle','minweight',(.5,.15,.35))]+[(n,w*.45) for n,w in macro('h','old','averagemuscle','minweight',(.5,.15,.35))];F+=expr([('eyebrows-left-inner-up',1),('eyebrows-right-inner-up',1),('eye-left-slit',.3),('eye-right-slit',.3),('mouth-open',.18)])
    V,O,M=pessoa(F,{'head':[((1,0,0),-16),((0,1,0),20),((0,0,1),-6)]},(),('long01',.22),'middleage_caucasian_male',esc_pele=1.15);RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV);H=bl(junta(V,OS['head']['head']))
    pinta(O[0].data.materials[0],[]) if False else None;rn=np.random.default_rng(4);Rm=M('head')[:3,:3];J0=c;J1=junta(V,OS['head']['head']);pelo=mat('barba',.055,.55)
    fr=[i for i in range(13380) if c[1]-.62<RV[i,1]<nz-.13 and RV[i,2]>c[2]-.05 and abs(RV[i,0])<.98 and not((RV[i,0]/.34)**2+((RV[i,1]-bo)/.14)**2<1) and not(RV[i,1]>bo+.05 and .34<abs(RV[i,0])<.62 and RV[i,2]>c[2]+.55)]
    me=malha('tmp',V,[F0[i] for i,g in enumerate(G0) if g=='body'],pelo);N=np.array([v.normal[:] for v in me.data.vertices]);bpy.data.objects.remove(me);PB=BL(V);dz=bl(Rm@np.array([0,-1,.25]))
    print('barba',len(fr))
    for i in fr:
        for k in range(16):
            p=PB[i]+rn.normal(size=3)*.045;f=rn.uniform(0,6);L=rn.uniform(.24,.46)*(1.5 if RV[i,1]<bo-.25 else .75);d=dz+np.array(N[i])*.45+rn.normal(size=3)*.22;d/=np.linalg.norm(d);s=np.cross(d,N[i]);s/=np.linalg.norm(s)+1e-6;curva([p+d*L*u+s*.045*math.sin(f+u*6)*u+np.array(N[i])*.05*math.sin(u*3) for u in np.linspace(0,1,7)],.0065,pelo,[1,1,1,.9,.8,.6,.2])
    q=bl(Rm@np.array([0,ey+.62-c[1],.12])+J1);up=bl(Rm@np.array([0,1,0]));
    n0=len(bpy.data.objects);espinhos((0,0,0),1.02,1.16,0,mat('galho',.20,.6,ruido=12),.06,4,34,onda=.10);pai=bpy.data.objects.new('coroa',None);bpy.context.collection.objects.link(pai)
    for o in list(bpy.data.objects)[:]:
        pass
    for o in [o for o in bpy.data.objects if o.name.startswith(('c','Cone')) and o is not pai and np.linalg.norm(np.array(o.location) if o.type=='MESH' else 0)<3 and (o.type=='CURVE' and abs(np.mean([p.co[2] for p in o.data.splines[0].points]))<1 or o.type=='MESH' and o.name.startswith('Cone'))]:o.parent=pai
    pai.location=tuple(q);B=np.stack([bl(Rm@np.array([1,0,0])),bl(Rm@np.array([0,0,-1])),up],1);pai.rotation_euler=mathutils.Matrix(B.tolist()).to_euler()
    manto(V);luzes(H[2]+.4);cam(.05,H[2]+.35,4.3,1.15)
if Q=='palhaco':
    F=[(n,w*.4) for n,w in macro('h','young','averagemuscle','maxweight',(.8,.1,.1))]+[(n,w*.6) for n,w in macro('h','old','averagemuscle','maxweight',(.8,.1,.1))];F+=expr([('mouth-depression',1.35),('mouth-depression-retraction',.5),('eyebrows-left-down',1.0),('eyebrows-right-down',1.0),('eye-left-slit',.45),('eye-right-slit',.45),('mouth-compression',.3)])
    V,O,M=pessoa(F,{'head':[((1,0,0),7)]},[('male_casualsuit05',.25)],None,'old_caucasian_male',sobr='eyebrow010',esc_pele=.85,so_pele=-1.2);RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV);parado(O[0],RV,F);H=bl(junta(V,OS['head']['head']))
    pinta(O[0].data.materials[0],[('o',0,bo-.05,.56,.34,.90,.3)]+[('o',s*(exx+.02),ey+.13,.36,.42,.90,.3) for s in(-1,1)]+[('d',s*(exx+.03),ey-.02,.085,.62,.03,.3) for s in(-1,1)]+[('o',0,bo+.01,.36,.10,.03,.4)]+[('d',s*.42,bo-.13,.07,.17,.03,.3) for s in(-1,1)]+[('o',exx+.02,ey-.50,.05,.09,.03,.3)])
    p=bl((M('head')@np.r_[[0,nz+.02,zn-.02],1])[:3]);bpy.ops.mesh.primitive_uv_sphere_add(radius=.21,location=tuple(p),segments=40,ring_count=24);o=bpy.context.object;o.data.materials.append(mat('nariz',.07,.12));[setattr(f,'use_smooth',True) for f in o.data.polygons]
    luzes(H[2]+.3);cam(0,H[2]+.15,4.2,1.15)
if Q in('anjo_venda','anjo_shh','guerreiro'):
    g='h' if Q=='guerreiro' else 'm';F=macro(g,'young','maxmuscle' if g=='h' else 'averagemuscle','averageweight',(.8,.1,.1))
    if Q=='guerreiro':F+=expr([('eyebrows-left-down',.8),('eyebrows-right-down',.8)])
    RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV)
    G={'head':[((0,1,0),{'anjo_venda':16,'anjo_shh':0,'guerreiro':-16}[Q]),((1,0,0),{'anjo_venda':-8,'anjo_shh':8,'guerreiro':10}[Q]),((0,0,1),{'anjo_venda':-10,'anjo_shh':0,'guerreiro':4}[Q])]}
    if Q=='anjo_venda':
        for l,s in(('L',1),('R',-1)):G=alcanca(RV,G,l,(s*.15-.25,bo-1.35,zn+.35),(0,1,.12),(-s,0,0))
    if Q=='anjo_shh':
        G=alcanca(RV,G,'R',(-.16,bo-.86,zn+.32),(.16,1,-.10),(.75,0,-.65))
        for f in '345':
            for k,a in zip('123',(80,90,50)):G[f'finger{f}-{k}.R']=[((-.7,.7,0),a)]
    if Q=='guerreiro':
        for l,s in(('L',1),('R',-1)):
            G=alcanca(RV,G,l,(s*.06,bo-2.35+(-.42 if s<0 else 0),zn+1.15),(-s*.95,-.15,.2),(0,.0,-1))
            for f in '2345':
                for k,a in zip('123',(62,80,45)):G[f'finger{f}-{k}.{l}']=[((-.7,-s*.7,0),a)]
    V,O,M,RV=rosto(F,G,'young_caucasian_male' if g=='h' else 'young_caucasian_female');cachos(V,lambda p:(lambda q:q[1]>.05 and q[1]>(ey-c[1])+.72-1.25*max(0,min(1,(.55-q[2])/.8)) and abs(q[0])<1.2)(M('head')[:3,:3].T@(p-junta(V,OS['head']['head']))),PEDRA,.20)
    h=bl(junta(V,OS['head']['head']));n=bl(junta(V,OS['neck01']['head']));manto(V,h)
    if Q=='anjo_venda':faixa(V,RV,M,(ey-c[1]-.16,ey-c[1]+.26),mat('venda',.80,.8),5,3,.26,.06,(-.25,.05))
    if Q=='anjo_shh':
        pass
    t=1.0 if Q!='guerreiro' else 1.9
    for s in(-1,1):asa3d((s*(.35 if t<1.5 else .6),n[1]+.75,n[2]-(.5 if t<1.5 else .7)),t,s,mat('penas'+str(s),.72,.8),6 if t<1.5 else 16)
    if Q=='guerreiro':
        p=bl((M('finger3-1.R')@np.r_[junta(RV,OS['finger3-1.R']['head']),1])[:3]);q=bl((M('finger3-1.L')@np.r_[junta(RV,OS['finger3-1.L']['head']),1])[:3]);x0=(p[0]+q[0])/2;y0=min(p[1],q[1])+.10;z0=max(p[2],q[2])+.35;tubo((x0,y0,z0-1.35),(x0,y0,z0),.11,esc);fio_contas([(x0,y0,z0+.12)],.18,ouro);zc=min(p[2],q[2])-.42;objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),ouro,(x0,y0,zc),esc=(1.9,.20,.20),bisel=.07,liso=False);V_=[(x0-.20,y0,zc),(x0,y0-.07,zc),(x0+.20,y0,zc),(x0-.15,y0,zc-4),(x0,y0-.05,zc-4),(x0+.15,y0,zc-4)];me=bpy.data.meshes.new('l');me.from_pydata(V_,[],[(0,1,4,3),(1,2,5,4)]);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);me.materials.append(aco);luzes(h[2]);cam(0,h[2]-.25,8.6,1.2)
    luzes(h[2]+.4);cam(0,h[2]+(.05 if Q!='anjo_venda' else -.1),4.6,1.15)
if Q in('faixa_olho','faixa_boca','faixa_ouvido'):
    F=[(n,w*.6) for n,w in macro('h','young','averagemuscle','averageweight',(.5,.2,.3))]+[(n,w*.4) for n,w in macro('h','old','averagemuscle','averageweight',(.5,.2,.3))];RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV);G={'head':[((1,0,0),6),((0,1,0),{'faixa_olho':8,'faixa_boca':0,'faixa_ouvido':-8}[Q])]}
    if Q=='faixa_olho':A=[('L',(exx+.10,ey-.12,zn+.10),(-.45,.9,0),(0,0,-1)),('R',(-exx-.10,ey-.12,zn+.10),(.45,.9,0),(0,0,-1))]
    if Q=='faixa_boca':A=[('R',(-.10,bo-.05,zn+.16),(.85,.5,0),(0,0,-1))]
    if Q=='faixa_ouvido':
        orx=np.abs(RV[:13380][(abs(RV[:13380,1]-ey)<.3)&(RV[:13380,1]>c[1]),0]).max();A=[('L',(orx+.12,ey-.10,c[2]+.25),(-.2,.95,-.3),(-1,0,0)),('R',(-orx-.12,ey-.10,c[2]+.25),(.2,.95,-.3),(1,0,0))]
    for l,a,d,n_ in A:
        G=alcanca(RV,G,l,a,d,n_)
        for f in '2345':
            for k in '123':G[f'finger{f}-{k}.{l}']=[((-.7,(-1 if l=='L' else 1)*.7,0),10)]
    V,O,M=pessoa(F,G,(),None,'middleage_caucasian_male',esc_pele=1.0);h=bl(junta(V,OS['head']['head']));pn=mat('atadura',.62,.95,ruido=16);e=ey-c[1];b=bo-c[1]
    faixa(V,RV,M,(e+.30,top-c[1]-.12),pn,6,2,.34,.06,(-.55,.55))
    if Q!='faixa_boca':faixa(V,RV,M,(-.50,b+.06 if Q=='faixa_ouvido' else b-.22),pn,4,5,.28,.06,(-.3,.3))
    faixa(V,RV,M,(e-.12,e+.22),pn,4,7,.24,.08,(-.35,.35))
    def capuz(t,a):u=min(1,t/.22);return 1.20*math.sin(u*math.pi/2)**.7+.03*math.sin(a*11+t*9)*u+max(0,t-.6)*1.8,h[0],h[1]+.16,h[2]+1.95-(.55*(1-math.cos(u*math.pi/2)) if t<.22 else .55+(t-.22)*3.3)
    f0=math.radians(62);sup(capuz,math.radians(66),2*math.pi-math.radians(66),mat('capuz',.20,.9,ruido=9),50,110);manto(V);luzes(h[2]+.4);cam(0,h[2]+.15,4.2,1.15)
if Q=='carro20':
    lat=mat('lat',.07,.18);cr=mat('crom',.8,.15,metal=1);pn=mat('pneu',.03,.8);vd=mat('vid',.25,.05);cx=lambda m,a,e,r=(0,0,0),b=.06:objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),m,a,r,e,liso=False,bisel=b);N0=set(bpy.data.objects)
    cx(lat,(0,2.0,1.15),(1.75,2.2,1.0),b=.16);cx(lat,(0,2.1,1.95),(1.65,1.9,.85),b=.14);cx(vd,(0,1.12,1.95),(1.4,.05,.55));cx(lat,(0,.25,1.10),(1.15,1.7,.85),b=.20);cx(cr,(0,-.62,1.10),(1.05,.16,1.0),b=.14);cx(pr,(0,-.69,1.08),(.86,.08,.80),b=.08)
    for i in range(11):cx(cr,(-.38+.076*i,-.74,1.08),(.016,.03,.80),b=.004)
    for s in(-1,1):
        tubo((s*.78,-.72,1.18),(s*.78,-.38,1.18),.27,cr,.16,32);tubo((s*.78,-.74,1.18),(s*.78,-.72,1.18),.23,br,seg=32)
        for y in(-.15,2.9):
            bpy.ops.mesh.primitive_torus_add(major_radius=.50,minor_radius=.13,location=(s*1.05,y,.60),rotation=(0,math.pi/2,0),major_segments=48);o=bpy.context.object;o.data.materials.append(pn);[setattr(f,'use_smooth',True) for f in o.data.polygons];tubo((s*.98,y,.6),(s*1.12,y,.6),.13,cr)
            for k in range(14):a=k/14*6.283;tubo((s*1.06,y,.6),(s*1.06,y+.46*math.sin(a),.6+.46*math.cos(a)),.018,cr,seg=6)
            P=[]
            for v in range(7):
                for k in range(20):a=-1.45+2.9*k/19;P.append((s*(.80+.42*v/6),y+.74*math.sin(a),.60+.74*math.cos(a)*(1-.04*(v/6)**3)))
            grade(P,20,7,lat,False,.04)
        cx(lat,(s*1.02,1.4,.32),(.42,1.9,.06),b=.02)
    cx(cr,(0,-1.0,.52),(2.5,.08,.12),b=.04);cx(cr,(0,-1.0,.70),(2.5,.08,.05),b=.02);cx(mat('placa',.8,.5),(0,-1.06,.62),(.55,.03,.20),b=.02)
    pai=bpy.data.objects.new('p',None);bpy.context.collection.objects.link(pai)
    for o in set(bpy.data.objects)-N0-{pai}:o.parent=pai
    pai.rotation_euler=(0,0,math.radians(-38));luz('a',(-7,-9,7),(0,1,1),1000,3);luz('b',(8,-2,5),(0,1,1),700,2);luz('t',(0,0,9),(0,1,1),500,4);camera((.8,-15,2.6),(.75,1,1.05),74,int(1000*R/100),int(720*R/100),28);grava(f'/tmp/tt/{Q}0.png');sys.exit()
if Q=='ponte':
    m=mat('ponte',.16,.5);cx=lambda a,e,r=(0,0,0):objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),m,a,r,e,liso=False,bisel=.01);rn=np.random.default_rng(2)
    for x in(-.55,.55):cx((x,0,1.2),(.26,.3,6.0))
    for z in(-.6,.9,2.3,3.9):cx((0,0,z),(1.1,.22,.26))
    for z0,z1 in((-.5,.8),(1.0,2.2)):
        for s in(-1,1):tubo((-s*.45,0,z0),(s*.45,0,z1),.045,m)
    cx((0,0,-.95),(12,.4,.22));cx((0,0,-1.35),(12,.3,.10))
    for i in range(40):x=-6+i*.3;tubo((x,-.1,-1.3),(x+.15,-.1,-.95),.03,m,seg=8);tubo((x+.15,-.1,-.95),(x+.3,-.1,-1.3),.03,m,seg=8)
    for s in(-1,1):
        P=[(s*(.5+5.5*t),0,4.1-4.6*(1-(1-t)**2)) for t in np.linspace(0,1,24)];curva(P,.07,m)
        for p in P[2::2]:tubo(p,(p[0],0,-.95),.018,m,seg=6)
    mp=mat('predio',.34,.8)
    for i in range(22):x=-5.6+i*.53;a=rn.uniform(.7,2.6);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),mp,(x,3+rn.random(),-1.9+a/2),esc=(.46,.5,a),liso=False,bisel=.01)
    luzes(1.5,1.3);cam(0,1.0,8.6,.78)
if Q=='cidade':
    rn=np.random.default_rng(8)
    for i in range(34):
        x=-3.2+6.4*rn.random();y=rn.random()*3;a=rn.uniform(1.2,4.6)*(1-.10*y);w_=rn.uniform(.45,.85);c_=rn.uniform(.10,.55);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),mat('p'+str(i),c_,.7),(x,y,-2+a/2),(0,0,rn.uniform(-25,25)),(w_,w_,a),liso=False,bisel=.01)
        for k in range(int(a/.22)):
            for s in(-1,0,1):
                if rn.random()<.55:objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),br,(x+s*w_*.28,y-w_*.55,-1.85+k*.22),esc=(.07,.02,.10),liso=False)
    luzes(0,1.2);cam(0,0,5.2,1.0)

if Q=='roleta':
    roleta((0,0,0),2.3,(80,10,-8));luzes(0,1.3);cam(0,0,5.6,1.0)
