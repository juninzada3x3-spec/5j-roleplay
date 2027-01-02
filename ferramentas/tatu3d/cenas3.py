# Terceira leva: anjos de pedra (boca, ouvidos, olhos), medusa, máscaras, anjo chorando, olho, relógio, dinheiro, cartas, revólver, cruz, rosas, chefão 2. Tudo inventado aqui.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gente3d import *
from scipy.optimize import minimize
Q=sys.argv[1];R=int(sys.argv[2]) if len(sys.argv)>2 else 50
limpa();ex=(-.7,.7,0);bl=lambda p:np.array([p[0],-p[2],p[1]])
PEDRA=mat('pedra',.60,.78,ruido=5);pet=mat('petala',.26,.5);fol=mat('folha2',.10,.6);aco=mat('aco',.34,.24,metal=1);esc=mat('esc',.04,.35,metal=.5);ouro=mat('ouro',.72,.22,metal=1);br=mat('branco',.88,.45);pr=mat('preto',.015,.5)
def sup(rf,ph0,ph1,m,nz=46,na=90,sol=.03):
    V=[];F=[]
    for i in range(nz):
        for k in range(na):
            a=ph0+(ph1-ph0)*k/(na-1);r,x,y,z=rf(i/(nz-1),a);V.append((x+r*math.sin(a),y-r*math.cos(a),z))
    for i in range(nz-1):
        for k in range(na-1):F.append((i*na+k,i*na+k+1,(i+1)*na+k+1,(i+1)*na+k))
    me=bpy.data.meshes.new('v');me.from_pydata(V,[],F);o=bpy.data.objects.new('v',me);bpy.context.collection.objects.link(o);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons];s=o.modifiers.new('e','SOLIDIFY');s.thickness=sol;return o
def asa3d(base,t,lado,m,ab=0):
    """asa de penas em três camadas, abrindo para o lado e para cima"""
    for cam,(n,L,w,off) in enumerate(((13,2.5,.30,0),(12,1.55,.27,-.08),(11,.85,.24,-.16))):
        for i in range(n):
            q=i/(n-1);arco=np.array([lado*(.25+1.55*math.sin(q*1.5)),0,1.75*math.sin(min(1,q*1.25)*math.pi/2)-.25*q*q]);a=math.radians(-78+118*q**1.15+ab);d=np.array([lado*math.cos(a),.0,math.sin(a)]);s=np.array([-d[2],0,d[0]])*lado;c=L*(.72+.35*math.sin(q*2.4+.4));V=[];F=[]
            for v in range(10):
                u=v/9;wd=w*math.sin(math.pi*min(1,.14+u*.86))**.55
                for k in(-1,-.4,0,.4,1):
                    p=arco+d*c*u+s*(k*wd*.5)+d*(-.10*abs(k));p[1]=off-.05*(1-abs(k))+.14*u*u-.012*i;V.append(tuple(np.array(base)+p*t))
            for v in range(9):
                for k in range(4):F.append((v*5+k,v*5+k+1,v*5+k+6,v*5+k+5))
            me=bpy.data.meshes.new('pena');me.from_pydata(V,[],F);o=bpy.data.objects.new('pena',me);bpy.context.collection.objects.link(o);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons];x=o.modifiers.new('e','SOLIDIFY');x.thickness=.025*t
def cachos(V,cond,m,r=.17,cada=3,sem=1):
    rn=np.random.default_rng(sem);me=malha('tmp',V,[F0[i] for i,g in enumerate(G0) if g=='body'],m);N=np.array([v.normal[:] for v in me.data.vertices]);bpy.data.objects.remove(me);P=BL(V);U=[]
    hw=np.zeros(NV)
    for b in OS:
        if b in W and not b.startswith(('wrist','finger','metacarpal','lowerarm','upperarm','clav','shoul','spine')):
            for i,w in W[b]:hw[i]+=w
    for i in rn.permutation(13380):
        if hw[i]<.6 or not cond(V[i]):continue
        if any(np.linalg.norm(P[i]-q)<r*.92 for q in U):continue
        U.append(P[i]);a=rn.random()*6.28;t=rn.uniform(.8,1.2)*r
        for k,(rr,h) in enumerate(((1,.25),(.55,.75))):
            bpy.ops.mesh.primitive_torus_add(major_radius=t*rr*.62,minor_radius=t*.30,major_segments=14,minor_segments=7);o=bpy.context.object;import mathutils;n=mathutils.Vector(N[i]);o.rotation_euler=(n+mathutils.Vector(rn.normal(size=3)*.35)).to_track_quat('Z','Y').to_euler();o.location=mathutils.Vector(P[i])+n*t*h;o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons]
def fk(V,G,nomes):
    M={}
    def m(b):
        if b in M:return M[b]
        o=OS[b];P=m(o['parent']) if o['parent'] else np.eye(4);L=np.eye(4)
        for e,a in G.get(b,[]):
            h=junta(V,o['head']);X=rot(e,a);T=np.eye(4);T[:3,:3]=X;T[:3,3]=h-X@h;L=T@L
        M[b]=P@L;return M[b]
    return [(m(b)@np.r_[junta(V,OS[b]['head']),1])[:3] for b in nomes]
def alcanca(V,G,l,alvo,dedos,palma,cot=None,pesos_=(6,.25,.2)):
    """acha os giros do braço para a palma chegar no alvo, com os dedos e a palma virados para onde se quer"""
    s=1 if l=='L' else -1;ab=(-.7,-s*.7,0);al=np.array(alvo,float);dd=np.array(dedos,float);dd/=np.linalg.norm(dd);pp=np.array(palma,float);pp/=np.linalg.norm(pp)
    def mont(x):return {**G,f'upperarm01.{l}':[((0,0,1),x[0]),((1,0,0),x[1]),((0,1,0),x[2])],f'lowerarm01.{l}':[(ab,x[3])],f'lowerarm02.{l}':[((s*.7,-.7,0),x[4])],f'wrist.{l}':[(ab,x[5]),((0,0,1),x[6])]}
    def custo(x):
        w,i,mi,p=fk(V,mont(x),[f'wrist.{l}',f'finger2-1.{l}',f'finger3-1.{l}',f'finger5-1.{l}']);c=(w*.3+mi*.7);d=mi-w;d/=np.linalg.norm(d);n=np.cross(d,i-p)*(1 if l=='R' else -1);n/=np.linalg.norm(n)
        return pesos_[0]*((c-al)**2).sum()+pesos_[1]*(1-d@dd)+pesos_[2]*(1-n@pp)+2e-6*(x**2).sum()+1e-4*(max(0,-x[3])**2+max(0,x[3]-150)**2+max(0,abs(x[5])-70)**2+max(0,abs(x[6])-35)**2+max(0,abs(x[4])-90)**2)
    best=None
    for x0 in ([s*-25,-50,0,110,0,0,0],[s*-5,-70,s*-25,120,s*40,0,0],[s*20,-40,s*-40,125,s*-40,0,0]):
        q=minimize(custo,x0,method='Powell',options={'maxiter':60,'xtol':.3,'ftol':1e-4})
        if best is None or q.fun<best.fun:best=q
    print('ik',l,round(best.fun,4));return mont(best.x)
def rel(pos,t,inc=(90,0,0),h=(10,10)):
    """relógio de bolso com números romanos"""
    pai=bpy.data.objects.new('r',None);bpy.context.collection.objects.link(pai);X=[]
    def tor(R_,r,z,m):bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,location=(0,0,z),major_segments=72,minor_segments=14);o=bpy.context.object;o.data.materials.append(m);[setattr(p,'use_smooth',True) for p in o.data.polygons];X.append(o)
    X.append(tubo((0,0,-.12),(0,0,.02),1.0,ouro,seg=72));X.append(tubo((0,0,.02),(0,0,.035),.90,br,seg=72));tor(.95,.09,.03,ouro);tor(.62,.008,.04,pr);tor(.84,.008,.04,pr);tor(.20,.008,.04,pr)
    for i,n in enumerate('XII I II III IV V VI VII VIII IX X XI'.split()):
        a=math.pi/2-i/12*2*math.pi;cu=bpy.data.curves.new('n','FONT');cu.body=n;cu.size=.20;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.004;cu.offset=.004;o=bpy.data.objects.new('n',cu);bpy.context.collection.objects.link(o);o.location=(.73*math.cos(a),.73*math.sin(a),.042);o.rotation_euler=(0,0,a-math.pi/2);cu.materials.append(pr);X.append(o)
    for i in range(60):
        a=i/60*2*math.pi;r=.84;X.append(tubo((r*math.cos(a),r*math.sin(a),.042),((r+.04)*math.cos(a),(r+.04)*math.sin(a),.042),.010 if i%5==0 else .005,pr,seg=5))
    for a,c,w in((math.pi/2-(h[0]+h[1]/60)/12*2*math.pi,.42,.045),(math.pi/2-h[1]/60*2*math.pi,.66,.030)):
        X.append(tubo((-.12*math.cos(a),-.12*math.sin(a),.07),(c*.72*math.cos(a),c*.72*math.sin(a),.07),w*.7,pr,w*1.1,8));X.append(tubo((c*.72*math.cos(a),c*.72*math.sin(a),.07),(c*math.cos(a),c*math.sin(a),.07),w*1.5,pr,.003,8))
    X.append(tubo((0,0,.05),(0,0,.10),.05,ouro));X.append(tubo((0,1.02,-.04),(0,1.22,-.04),.11,ouro));X.append(tubo((0,1.20,-.04),(0,1.32,-.04),.15,ouro,seg=18))
    bpy.ops.mesh.primitive_torus_add(major_radius=.20,minor_radius=.035,location=(0,1.48,-.04));o=bpy.context.object;o.data.materials.append(ouro);X.append(o)
    for o in X:o.parent=pai
    pai.location=pos;pai.scale=(t,)*3;pai.rotation_euler=[math.radians(a) for a in inc]
def corrente(P,t,m):
    import mathutils
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=int(d[-1]/(t*1.25));S=np.linspace(0,d[-1],n);C=np.stack([np.interp(S,d,P[:,k]) for k in range(3)],1)
    for i in range(n-1):
        v=mathutils.Vector(C[i+1]-C[i]);bpy.ops.mesh.primitive_torus_add(major_radius=t*.62,minor_radius=t*.17,location=C[i],major_segments=18,minor_segments=8);o=bpy.context.object;o.data.materials.append(m);o.scale=(1,1.5,1);q=v.to_track_quat('Y','Z');o.rotation_euler=(q@mathutils.Quaternion((0,1,0),math.pi/2*(i%2)+.4)).to_euler();[setattr(f,'use_smooth',True) for f in o.data.polygons]
def luzes(z=0,k=1):
    luz('a',(-7,-9,z+6),(0,0,z),800*k,2.2);luz('b',(8,2.0,z+3),(0,0,z),900*k,2.2);luz('f',(4,-14,z-1),(0,0,z-1),170*k,7)
def cam(cx,cz,larg,asp,larg_px=900):
    L=100;d=larg*L/36*1.0;
    if asp>1:d=larg*asp*L/36
    camera((cx,-d-1,cz),(cx,0,cz),L,int(larg_px*R/100),int(larg_px*asp*R/100),28);grava(f'/tmp/tt/{Q}0.png');sys.exit()
def rosto(F,G,pele='young_caucasian_female',pedra=True,so=None,**k):
    V,O,M=pessoa(F,G,(),None,pele,so_pele=so,**k);RV=soma(V0,F)
    if pedra:
        for o in O:o.data.materials[0]=PEDRA
        bpy.data.objects.remove(O[2])
    return V,O,M,RV
def manto(V,h=None):
    n=bl(junta(V,OS['neck01']['head']));om=abs(junta(V,OS['upperarm01.L']['head'])[0])
    def t_(t,a):
        u=min(1,t*3);return (.50+om*1.05*u**.8)*(1-(.42-.30*min(1,max(0,t-.10)*4))*abs(math.cos(a))**1.3)+(.055*math.sin(a*17+3*math.sin(t*5))+.045*math.sin(a*29-4*t)+.05*math.sin(t*26+3*math.cos(a)))*u,n[0],n[1]+.02,n[2]+.02-.55*u**1.7-4.2*max(0,t-.25)
    sup(t_,-math.pi,math.pi,mat('manto',.66,.85,ruido=3),70,220)
    def gola(t,a):return .50+.10*math.sin(t*math.pi)+.02*math.sin(a*23),n[0],n[1]+.02,n[2]+.10-.20*t
    sup(gola,-math.pi,math.pi,mat('gola',.60,.8),10,120)
def medidas(RV):
    c=junta(RV,OS['head']['head']);e=junta(RV,'eye.L____head');_r=RV[:13380];k=np.where((_r[:,1]>c[1]-.2)&(abs(_r[:,0])<.2),_r[:,2],-9);n=_r[k.argmax()];return c,e[1],abs(e[0]),n[1],n[1]-(e[1]-n[1])*.95,n[2],_r[:,1].max()

if Q in('anjo_boca','anjo_ouvido','anjo_olho'):
    F=macro('m','young','averagemuscle','averageweight',(.8,.1,.1));RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV)
    G={'head':[((1,0,0),6)]};e=exx
    if Q=='anjo_boca':A=[('L',(.20,bo-.02,zn+.10),(-1,.18,0)),('R',(-.20,bo+.02,zn+.24),(1,.18,0))]
    if Q=='anjo_olho':A=[('L',(exx+.12,ey+.02,zn+.06),(-.55,.85,0)),('R',(-exx-.12,ey+.02,zn+.06),(.55,.85,0))]
    if Q=='anjo_ouvido':
        orx=np.abs(RV[:13380][(abs(RV[:13380,1]-ey)<.3)&(RV[:13380,1]>c[1]),0]).max();A=[('L',(orx+.10,ey-.10,c[2]+.22),(-.15,.95,-.35)),('R',(-orx-.10,ey-.10,c[2]+.22),(.15,.95,-.35))]
    for l,al,d in A:
        s=1 if l=='L' else -1;G=alcanca(RV,G,l,al,d,(0,0,-1) if Q!='anjo_ouvido' else (-s,0,0))
        for f in '2345':
            for k in '123':G[f'finger{f}-{k}.{l}']=[((-.7,-s*.7,0),12 if Q!='anjo_olho' else 8)]
    V,O,M,RV=rosto(F,G);cachos(V,lambda p:(lambda q:q[1]>.05 and q[1]>(ey-c[1])+.72-1.25*max(0,min(1,(.55-q[2])/.8)) and abs(q[0])<1.2)(M('head')[:3,:3].T@(p-junta(V,OS['head']['head']))),PEDRA,.185)
    h=bl(junta(V,OS['head']['head']));n=bl(junta(V,OS['neck01']['head']));manto(V,h if Q!='medusa' else None);
    for s in(-1,1):asa3d((s*.35,n[1]+.75,n[2]-.5),1.0,s,mat('penas'+str(s),.72,.8),6)
    luzes(h[2]+.4);cam(0,h[2]+.28,4.5,1.12)
if Q=='medusa':
    F=macro('m','young','averagemuscle','averageweight',(.9,.05,.05))+expr([('mouth-open',.42),('mouth-eversion',.4),('eyebrows-left-inner-up',.8),('eyebrows-right-inner-up',.8),('eye-left-opened-up',.6),('eye-right-opened-up',.6)])
    V,O,M,RV=rosto(F,{'head':[((0,1,0),-12),((0,0,1),6)]});manto(V,h if Q!='medusa' else None);c,ey,exx,nz,bo,zn,top=medidas(RV);H=bl(junta(V,OS['head']['head']))+np.array([0,.1,.75]);rn=np.random.default_rng(5);cob=mat('cobra',.34,.38,ruido=22)
    J0=junta(V,OS['head']['head']);Rm=M('head')[:3,:3];lo=(V[:13380]-J0)@Rm;ok=np.where((abs(lo[:,0])<1.1)&(lo[:,1]>.1)&(lo[:,1]>1.0-np.clip(-lo[:,2]+.15,0,1)*1.1)&(lo[:,1]<3)&(V[:13380,1]>c[1]+.05))[0];esc_=[]
    for q in rn.permutation(ok):
        if all(np.linalg.norm(V[q]-V[u])>.34 for u in esc_):esc_.append(q)
    print('cobras',len(esc_))
    for q0 in esc_:
        p0=bl(V[q0]);d=p0-(H+np.array([0,.15,.1]));d/=np.linalg.norm(d);d[1]*=.5;lad=np.sign(d[0]) or 1;L=rn.uniform(1.3,2.2);s=np.cross(d,[0,1,0]);s/=np.linalg.norm(s)+1e-6;f=rn.uniform(0,6);W_=rn.uniform(1.6,2.4);P=[]
        for k in range(26):
            t=k/25;P.append(p0-d*.15+d*L*(t-.35*t*t)+s*(.26*math.sin(f+t*W_*4)-.26*math.sin(f))*min(1,t*2.5)+np.array([lad*.35*t*t,-.25*t,-1.15*t**2.2*min(1,.35+abs(d[0]))]))
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';sp=cu.splines.new('NURBS');sp.points.add(len(P)-1);r0=rn.uniform(.105,.15)
        for k,p in enumerate(P):sp.points[k].co=(*p,1);sp.points[k].radius=(1-.35*(k/25))*(1.0 if k<22 else 1.0)
        sp.use_endpoint_u=True;cu.bevel_depth=r0;cu.bevel_resolution=5;cu.materials.append(cob);o=bpy.data.objects.new('c',cu);bpy.context.collection.objects.link(o)
        v=P[-1]-P[-3];v/=np.linalg.norm(v);tubo(P[-1]-v*.06,P[-1]+v*.16,r0*.72,cob,r0*1.25,16);tubo(P[-1]+v*.16,P[-1]+v*.42,r0*1.25,cob,r0*.45,16)
        q=np.cross(v,[0,1,0]);q/=np.linalg.norm(q)+1e-6;fio_contas([tuple(P[-1]+v*.20+q*x*r0*.95+np.array([0,-.07,.03])) for x in(-1,1)],.032,br);tubo(P[-1]+v*.42,P[-1]+v*.66,.012,pr,.004,6)
    luzes(H[2]);cam(0,H[2]-.05,5.6,1.1)
if Q=='mascaras':
    for s,ee in((-1,[('mouth-open',.75),('mouth-corner-puller',1.25),('mouth-retraction',.6),('mouth-upward-retraction',.5),('eyebrows-left-up',1),('eyebrows-right-up',1),('cheek-squint',.0)]),(1,[('mouth-open',.55),('mouth-depression',1.3),('mouth-depression-retraction',.5),('eyebrows-left-inner-up',1.3),('eyebrows-right-inner-up',1.3),('eye-left-slit',.5),('eye-right-slit',.5)])):
        disp=os.listdir('/home/claude/mh/mh/makehuman/data/targets/expression/units/caucasian');ee=[(n,v) for n,v in ee if any(a.startswith(n+'.') for a in disp)];print(ee)
        F=macro('h','young','averagemuscle','averageweight',(.9,.05,.05))+expr(ee);RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV);b=[i for i,g in enumerate(G0) if g=='body'];fu=lambda f:np.mean([RV[i] for i in f],0)
        FF=[]
        for i in b:
            q=fu(F0[i])
            if q[1]<bo-1.2 or q[2]<c[2]+.05 or abs(q[0])>1.25:continue
            FF.append(F0[i])
        P=RV-np.array([0,ey-.2,c[2]]);a=math.radians(14*s);z=math.radians(-10*s);Rz=np.array([[math.cos(z),-math.sin(z),0],[math.sin(z),math.cos(z),0],[0,0,1]]);Ry=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);P=(P*1.12)@Ry.T@Rz.T+np.array([s*.95,-s*.55-.0,.45 if s<0 else 0]);mm=mat('masc'+str(s),.74 if s<0 else .50,.38);o=malha('m'+str(s),P,FF,mm,sub=3);parado(o,RV,F);yo=ey-.12;FU=[('O',0,yo,.90,1.28)]+[('o',z*exx,ey+(.02 if s<0 else -.02),.27,.13) for z in(-1,1)]+[('o',0,bo-.02,.40 if s<0 else .30,.17 if s<0 else .15)];fura(mm,FU)
        mp_=mat('fundo'+str(s),.01,.9);o=malha('f'+str(s),P+np.array([0,0,-.16]),FF,mp_,sub=3);parado(o,RV,F);fura(mp_,[('O',0,yo,.90,1.28)])
        for k in range(3):
            t=np.linspace(0,1,40);cor=mat('fita'+str(s)+str(k),.20,.6);V=[];X0=s*1.95;
            for u in t:
                for w in(-.11,.11):V.append((X0+s*(.25+.5*k*.5)*u*2+.16*math.sin(u*9+k),.3+.25*math.sin(u*7+k*2),-s*.5+.5-(2.1+.5*k)*u+w*math.cos(u*5+k)))
            me=bpy.data.meshes.new('fi');me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(39)]);o=bpy.data.objects.new('fi',me);bpy.context.collection.objects.link(o);me.materials.append(cor);[setattr(f,'use_smooth',True) for f in me.polygons]
    rosa3d((-1.5,-.2,-1.75),.8,pet,fol,0);rosa3d((.1,-.6,-2.15),.72,pet,fol,1);luzes(0);cam(0,-.15,5.4,1.0)
if Q=='anjo_chora':
    F=macro('m','young','averagemuscle','averageweight',(.9,.05,.05))+expr([('eye-left-closure',.85),('eye-right-closure',.85),('eyebrows-left-inner-up',.9),('eyebrows-right-inner-up',.9),('mouth-eversion',.25)]);RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV)
    G={'head':[((1,0,0),20),((0,1,0),16),((0,0,1),-8)],'neck02':[((1,0,0),10)]}
    V,O,M,RV=rosto(F,G);cachos(V,lambda p:p[1]>c[1]-.1 and abs(p[0])<1.3 and (M('head')[:3,:3].T@(p-junta(V,OS['head']['head'])))[1]>.62+.55*max(-.9,min(1,((M('head')[:3,:3].T@(p-junta(V,OS['head']['head'])))[2])*.9)),PEDRA,.19)
    h=bl(junta(V,OS['head']['head']));n=bl(junta(V,OS['neck01']['head']));manto(V,h if Q!='medusa' else None);
    for s in(-1,1):asa3d((s*.45,n[1]+.9,n[2]-.5),1.35,s,mat('penas'+str(s),.70,.8),10)
    for s in(-1,1):
        p=(M('head')@np.r_[[s*exx,ey-.30,zn-.20],1])[:3];g=mat('gota',.95,.05);q=bl(p);bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=tuple(q+np.array([0,-.03,0])));o=bpy.context.object;o.scale=(.8,.8,1.9);o.data.materials.append(g)
    luzes(h[2]+.4);cam(0,h[2]+.1,5.6,1.15)
if Q=='olho':
    F=macro('m','young','averagemuscle','averageweight',(.7,.1,.2));V,O,M=pessoa(F,{},(),None,'young_caucasian_female',sobr='eyebrow002',so_pele=-9);RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV)
    luz('a',(-2.5,-4,ey+2.2),(exx,-1,ey),90,.8);luz('b',(4,-3,ey+1),(exx,-1,ey),50,1);camera((exx+.02,-9,ey+.06),(exx+.02,0,ey+.06),240,int(1000*R/100),int(640*R/100),40);grava(f'/tmp/tt/{Q}0.png');sys.exit()
if Q in('relogio','relogio_perna'):
    rel((0,0,.2),1.5,(84,0,8),(10,10));corrente([(.25+.9*t*math.cos(t*2),.1-.2*t,2.55+1.2*t-1.4*t*t) for t in np.linspace(0,1.5,30)],.14,ouro);rosa3d((-1.2,-.5,-1.95),.72,pet,fol,0);rosa3d((1.1,-.6,-2.05),.78,pet,fol,1);rosa3d((-.1,-.9,-2.45),.74,pet,fol,2);luzes(0);cam(0,.25,4.9,1.38)
if Q=='rosa':
    rosa3d((0,0,0),1.5,pet,fol,0);rosa3d((-1.5,.5,-1.5),.9,pet,fol,1);rosa3d((1.45,.5,-1.35),.95,pet,fol,2);luzes(0);cam(0,-.35,5.2,1.0)
if Q=='maquina':
    cx=mat('caixa',.62,.35);dv=mat('vidro',.03,.08)
    objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),cx,(0,1,0),esc=(3.3,2,3.9),bisel=.12,liso=False);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),mat('painel',.30,.4),(0,-.02,1.55),esc=(3.05,.12,.55),bisel=.04,liso=False)
    for x in(-1.1,-.6):tubo((x,-.06,1.55),(x,-.28,1.55),.17,ouro)
    objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),pr,(.75,-.08,1.55),esc=(1.1,.06,.32),bisel=.02,liso=False);tubo((0,-.0,-.25),(0,-.10,-.25),1.08,dv,seg=64);bpy.ops.mesh.primitive_torus_add(major_radius=1.15,minor_radius=.15,location=(0,-.06,-.25),rotation=(math.pi/2,0,0),major_segments=72);bpy.context.object.data.materials.append(ouro);[setattr(f,'use_smooth',True) for f in bpy.context.object.data.polygons]
    rn=np.random.default_rng(3)
    for i in range(13):
        a=i*2.4;r=.62*math.sqrt(i/13);cedula((r*math.cos(a),-.22-.035*i,-.35+r*math.sin(a)*.8),(90+rn.uniform(-25,25),rn.uniform(0,360),rn.uniform(-20,20)),1.05)
    for i in range(11):cedula((rn.uniform(-1.7,1.7),-.9-.05*i,-2.15+.10*(i%4)+rn.uniform(-.15,.25)),(rn.uniform(55,95),rn.uniform(-40,40),rn.uniform(-25,25)),1.35)
    for i in range(6):cedula((rn.uniform(-2,2),-.6,rn.uniform(2.1,3.0)),(rn.uniform(60,110),rn.uniform(-50,50),rn.uniform(-30,30)),1.05)
    luzes(0);cam(0,.2,5.0,1.28)
if Q=='cartas':
    for i,(v,n) in enumerate((('A','e'),('A','c'),('A','p'),('A','o'))):a=-33+22*i;carta(v,n,(2.1*math.sin(math.radians(a)),.1-.06*i,-.5+2.1*math.cos(math.radians(a))-.6),(90,a,0),1.75)
    dado((-1.25,-1.0,-1.35),(14,12,32),.95);dado((-.05,-1.3,-1.75),(100,24,-28),.85)
    for i in range(6):
        y=-1.2;tubo((1.35+.03*(i%2),y,-2.15+.17*i),(1.35+.03*(i%2),y,-2.0+.17*i),.62,mat('ficha'+str(i),.12 if i%2 else .75,.4),seg=48)
    rosa3d((-1.75,-.6,-.25),.0001,pet);luzes(0);cam(0,-.05,5.3,1.02)
if Q=='revolver':
    d=(1,-.10,.42);pistola((-1.3,-.3,-.25),d,(-.42,0,1),aco,esc,2.0);rosa3d((1.35,-.5,-1.0),1.05,pet,fol,0);rosa3d((.15,-.8,-1.75),.9,pet,fol,1);rosa3d((-1.25,-.9,-1.9),.0001,pet)
    for k in range(4):x=-1.9+.33*k;tubo((x,-.9,1.35+.1*k),(x+.03,-.9,1.95+.1*k),.11,ouro,seg=24);tubo((x+.03,-.9,1.95+.1*k),(x+.045,-.9,2.25+.1*k),.10,aco,.02,24)
    luzes(0);cam(0,.05,5.4,.98)
if Q=='cruz':
    m=mat('cruzm',.42,.55,ruido=4)
    for a,e in(((0,0,.1),(.62,.42,4.6)),((0,-.02,.95),(2.9,.47,.62))):objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),m,a,esc=e,bisel=.09,liso=False)
    for p in((0,-.05,2.45),(1.5,-.05,.95),(-1.5,-.05,.95)):
        for s in(-.22,.22):bpy.ops.mesh.primitive_uv_sphere_add(radius=.26,location=(p[0]+(0 if abs(p[0])>1 else s),p[1],p[2]+(s if abs(p[0])>1 else 0)));o=bpy.context.object;o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons]
    fio_contas([(1.05*math.sin(a),-.35-.06*math.cos(a*2),.95-1.25*(1-math.cos(a))*.9-.1) for a in np.linspace(-3.0,3.0,44)],.085,mat('conta',.03,.12));rosa3d((-.9,-.5,-1.75),.68,pet,fol,0);rosa3d((.85,-.6,-1.85),.72,pet,fol,1);rosa3d((0,-.9,-2.25),.68,pet,fol,2);luzes(0);cam(0,.05,4.9,1.3)
if Q=='asas':
    for s in(-1,1):asa3d((s*.35,0,-.4),1.35,s,mat('penas'+str(s),.60,.8),8)
    rosa3d((0,-.5,-.1),.9,pet,fol,0);luzes(0);cam(0,-.2,10.6,.56)
if Q in('chefao2','capitao'):
    F=[(n,w*.6) for n,w in macro('h','young','averagemuscle','averageweight',(.5,.2,.3))]+[(n,w*.4) for n,w in macro('h','old','averagemuscle','averageweight',(.5,.2,.3))];F+=expr([('eyebrows-left-down',1),('eyebrows-right-down',1),('mouth-open',.5),('mouth-retraction',.9),('mouth-upward-retraction',.7),('nose-left-elevation',.8),('nose-right-elevation',.8)])
    RV=soma(V0,F);c,ey,exx,nz,bo,zn,top=medidas(RV);G={'head':[((0,1,0),12),((1,0,0),4)]};G=alcanca(RV,G,'R',(-.75,c[1]-2.0,2.1),(.9,.0,.35),(.3,-.1,-1));G=alcanca(RV,G,'L',(1.25,c[1]-1.9,3.0),(-.3,.25,.9),(-.9,.3,-.2))
    for l in 'RL':
        s=1 if l=='L' else -1
        for f in '2345':
            for k,a in(('1',60),('2',75),('3',40)):G[f'finger{f}-{k}.{l}']=[((-.7,-s*.7,0),a)]
    V,O,M=pessoa(F,G,[('male_elegantsuit01',.7)],('short02',.35),'middleage_caucasian_male',esc_pele=1.0,so_pele=-.35);J=lambda o:(M(o)@np.r_[junta(RV,OS[o]['head']),1])[:3]
    a=bl(J('finger3-1.R'));b=bl(J('finger3-1.L'));print(a,b);d=b-a;d/=np.linalg.norm(d);mad=mat('mad',.14,.35,ruido=8);tubo(a-d*1.1,b+d*.95,.13,aco);tubo(b+d*.9,b+d*1.2,.17,esc);tubo(a-d*.2,b+d*.2,.19,esc);m0=(a*.62+b*.38);tubo(m0+np.array([0,-.10,-.35]),m0+np.array([0,.14,-.35]),.50,esc,seg=48);tubo(m0+np.array([0,-.12,-.35]),m0+np.array([0,-.10,-.35]),.42,aco,seg=48);tubo(a-d*1.1,a-d*2.2+np.array([0,0,-.35]),.15,mad,.26)
    H=bl(J('head'));fu=[];luzes(H[2]);cam(.15,H[2]-.55,5.6,1.1)
