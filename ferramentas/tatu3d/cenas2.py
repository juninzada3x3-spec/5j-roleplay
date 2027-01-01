# Segunda leva: freira armada, palhaça e bandido de touca ninja. Rostos inventados.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gente3d import *
Q=sys.argv[1];R=int(sys.argv[2]) if len(sys.argv)>2 else 50
limpa();ex=(-.7,.7,0)
def mao_rosto(G,ab=40):
    G.update({'clavicle.R':[((0,0,1),4)],'upperarm01.R':[((0,0,1),24),((1,0,0),-46)],'lowerarm01.R':[(ex,98)],'lowerarm02.R':[((-.7,-.7,0),-20)],'wrist.R':[((-.7,-.7,0),-20)]})
    for f in '345':
        for k,a in(('1',72),('2',80),('3',45)):G[f'finger{f}-{k}.R']=[(ex,a)]
    for k,a in(('1',18),('2',25),('3',15)):G[f'finger2-{k}.R']=[(ex,a)]
    return G
muie=Q!='bandido';g='m' if muie else 'h'
G=mao_rosto({'head':[((0,1,0),-16),((0,0,1),-5)],'neck02':[((0,1,0),-6)],'upperarm01.L':[((0,0,1),-30)]})
F=macro(g,'young','averagemuscle','averageweight',(.55,.2,.25) if muie else (.3,.5,.2))
if Q=='freira':F+=expr([('eye-left-slit',.25),('eye-right-slit',.25),('eyebrows-left-down',.25),('eyebrows-right-extern-up',.4),('mouth-eversion',.35)]);roupa=[('female_elegantsuit01',.05)];cab=None;pele='young_caucasian_female'
if Q=='palhaca':F+=expr([('mouth-corner-puller',.55),('eye-left-slit',.2),('eye-right-slit',.2),('mouth-eversion',.5),('eyebrows-right-extern-up',.6)]);roupa=[('female_elegantsuit01',.16),('fedora01/fedora_cocked',.35)];cab=('long01',.45);pele='young_caucasian_female'
if Q=='bandido':F+=expr([('eyebrows-left-down',1),('eyebrows-right-down',1),('mouth-open',.25),('mouth-retraction',.8),('mouth-upward-retraction',.5)]);roupa=[('male_casualsuit05',.55)];cab=None;pele='middleage_african_male'
if Q=='santa':G={'head':[((0,1,0),14),((1,0,0),14),((0,0,1),4)],'neck02':[((1,0,0),8)],'upperarm01.L':[((0,0,1),-34)],'upperarm01.R':[((0,0,1),34)]};F+=expr([('eye-left-closure',.72),('eye-right-closure',.72),('mouth-eversion',.2),('eyebrows-left-inner-up',.5),('eyebrows-right-inner-up',.5)]);roupa=[('female_elegantsuit01',.05)];cab=None;pele='young_caucasian_female'
if Q=='ninja':F+=expr([('eye-left-slit',.15),('eye-right-slit',.15),('mouth-eversion',.6),('eyebrows-right-extern-up',.5)]);roupa=[('female_elegantsuit01',.06)];cab=('long01',.4);pele='young_caucasian_female'
if Q=='catrina':G={'head':[((0,1,0),-10),((0,0,1),-4)],'upperarm01.L':[((0,0,1),-34)],'upperarm01.R':[((0,0,1),34)]};F+=expr([('mouth-eversion',.3)]);roupa=[('female_elegantsuit01',.05)];cab=('long01',.35);pele='young_caucasian_female'
V,O,M=pessoa(F,G,roupa,cab,pele,sobr='eyebrow002' if muie else 'eyebrow010',esc_pele=1.15 if muie else 1.5,so_pele=-1.2,corta=.75 if Q=='palhaca' else None)
RV=soma(V0,F);J=lambda o,q='head':(M(o)@np.r_[junta(RV,OS[o][q]),1])[:3];bl=lambda p:np.array([p[0],-p[2],p[1]])
h=bl(J('head'));p=(bl(J('finger3-1.R'))+bl(J('finger2-1.R')))/2;q=(bl(J('finger3-2.R'))+bl(J('finger4-2.R')))/2;w=bl(J('wrist.R'))
c=junta(RV,OS['head']['head']);ol=[RV[[i for i in range(NV) if False]]] if False else None
le=junta(RV,'eye.L____head') if 'eye.L____head' in skel['joints'] else None;re=junta(RV,'eye.R____head') if 'eye.R____head' in skel['joints'] else None
_r=RV[:13380];_k=np.where((_r[:,1]>c[1]-.2)&(abs(_r[:,0])<.2),_r[:,2],-9);lab=_r[_k.argmax()] # ponta do nariz
print('olhos',le,re,'nariz',lab,'cab',c,'mão',p.round(2),w.round(2))
ey=le[1];exx=abs(le[0]);nz=lab[1];bo=nz-(ey-nz)*.95
parado(O[0],RV,F);mp=O[0].data.materials[0]
if Q=='palhaca':
    pinta(mp,[('o',0,ey-.15,.95,1.25,.86,.3)]+[('d',s*exx,ey+.02,.17,.52,.015,.3) for s in(-1,1)]+[('o',0,nz+.03,.13,.12,.02,.9),('o',0,bo,.40,.13,.02,.5),('d',s_ if False else .40,bo+.07,.17,.05,.02,.3),('d',-.40,bo+.07,.17,.05,.02,.3),('o',exx+.02,ey-.62,.045,.075,.03,.3)])
if Q in('bandido','ninja'):
    cp=.34 if Q=='bandido' else .80
    pinta(mp,[('o',0,c[1]+.3,3,2.2,.03,-9)]+[('o',s*(exx+.01),ey+.01,.27,.155,cp,.3) for s in(-1,1)]+[('o',0,bo-.01,.33,.17,cp,.3)]+([('o',0,bo,.25,.10,.10,.3)] if Q=='ninja' else []))
    b_=mp.node_tree.nodes['Principled BSDF'];b_.inputs['Roughness'].default_value=.85;b_.inputs['Specular IOR Level'].default_value=.15
if Q=='catrina':
    L=[('o',0,ey-.15,.95,1.3,.88,.3)]
    for s_ in(-1,1):
        L+=[('o',s_*(exx+.01),ey+.02,.285,.27,.02,.3)]+[('o',s_*(exx+.01)+.30*math.cos(a),ey+.02+.285*math.sin(a),.055,.055,.30,.3) for a in np.linspace(0,2*math.pi,13)[:-1]]
        L+=[('o',s_*.055,nz+.06,.055,.13,.02,.8),('d',s_*.62,bo+.02,.30,.022,.03,.2)]
    L+=[('o',0,bo,.26,.095,.05,.3),('o',0,bo,.62,.018,.02,.2)]+[('o',x,bo,.013,.11-.05*abs(x),.02,.2) for x in np.linspace(-.55,.55,13)]
    L+=[('d',0,ey+.62,.10,.20,.04,.3),('o',-.17,ey+.60,.07,.07,.04,.3),('o',.17,ey+.60,.07,.07,.04,.3),('o',0,bo-.33,.06,.10,.04,.3),('o',-.11,bo-.30,.045,.045,.04,.3),('o',.11,bo-.30,.045,.045,.04,.3)]
    pinta(mp,L)
aco=mat('aco',.30,.25,metal=1);esc=mat('esc',.04,.35,metal=.6);prata=mat('prata',.8,.2,metal=1)
if Q in('freira','bandido','ninja'):
    e=np.array([.10,-.12,1]);pistola(tuple(p+np.array([-.10,-.20,.02])),(-.42,-.25,1),(-.85,-.5,0),aco,esc,.80)
if Q in('freira','santa'):
    pano=mat('veu',.012 if Q=='freira' else .55,.85);br=mat('touca',.88,.8)
    def sup(rf,zs,ph0,ph1,m,nz_=46,na=90,sol=.03):
        V=[];F_=[]
        for i in range(nz_):
            t=i/(nz_-1)
            for k in range(na):
                a=ph0+(ph1-ph0)*k/(na-1);r,x,y,z=rf(t,a);V.append((x+r*math.sin(a),y-r*math.cos(a)*1.0,z))
        for i in range(nz_-1):
            for k in range(na-1):F_.append((i*na+k,i*na+k+1,(i+1)*na+k+1,(i+1)*na+k))
        me=bpy.data.meshes.new('v');me.from_pydata(V,[],F_);o=bpy.data.objects.new('v',me);bpy.context.collection.objects.link(o);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons];s=o.modifiers.new('e','SOLIDIFY');s.thickness=sol;return o
    Rz=M('head')[:3,:3];top=V[:13380][:,1].max();cx,cy=h[0],h[1]+.02
    cen=bl((M('head')@np.r_[np.array([0,ey,c[2]+.15]),1])[:3]);yaw=math.radians(-22 if Q=='freira' else 14)
    def touca(t,a): # faixa branca em volta do rosto
        z=cen[2]+.70-1.75*t;r=.90+.10*math.sin(t*3.1);return r,cen[0],cen[1]+.05,z
    def veu(t,a):
        u=min(1,t/.16);z=cen[2]+1.30-(.55*(1-math.cos(u*math.pi/2)) if t<.16 else .55+ (t-.16)*4.9);r=1.16*math.sin(u*math.pi/2)+max(0,t-.3)*1.35;dob=.085*max(0,t-.18)*math.sin(a*13+1.5*math.sin(t*5))+.05*max(0,t-.25)*math.sin(a*29);return r+dob,cen[0],cen[1]+.12,z
    f0=math.radians(50);sup(touca,0,f0+yaw,2*math.pi-f0+yaw,br);f1=math.radians(56);sup(veu,0,f1+yaw,2*math.pi-f1+yaw,pano,80,160)
    # testeira e gola
    def test(t,a):return .93-.14*(1-t),cen[0],cen[1]+.03,cen[2]+.98-.40*t
    sup(test,0,-f0*1.1+yaw,f0*1.1+yaw,br,8,40)
    def gola(t,a):return .80+t*1.25+.03*math.sin(a*17)*t,cen[0]+.02,cen[1]+.18,cen[2]-1.0-1.15*t
    sup(gola,0,-math.pi+yaw,math.pi+yaw,br,20,120)
    if Q=='freira':T=[(w[0]+.28*math.cos(a)+.05,w[1]-.18+.24*math.sin(a),w[2]-.05-.10*math.cos(a)) for a in np.linspace(0,2*math.pi,18)[:-1]];fio_contas(T,.06,mat('conta',.03,.15));L=[(w[0]+.25+.10*math.sin(i*.4),w[1]-.42,w[2]-.2-i*.135) for i in range(11)];fio_contas(L,.06,mat('conta2',.03,.15));cruz3((L[-1][0],L[-1][1],L[-1][2]-.48),.85,prata)
if Q=='palhaca':
    for i,(r,x) in enumerate(((62,-1.1),(80,-.55),(98,0),(116,.55))):cedula((p[0]-.62+x*.42,p[1]-.12-.03*i,p[2]+.52+.14*(1-abs(x))-.1*x),(90,-r-16,0),1.25)
if Q=='bandido':
    X=[(h[0]+1.0*math.sin(a),h[1]-.55-.55*math.cos(a)*1.0,h[2]-1.62-.62*max(0,math.cos(a))) for a in np.linspace(-1.5,1.5,30)];fio_contas(X,.075,prata);cruz3((X[15][0],X[15][1]-.06,X[15][2]-.5),.75,prata)
    for i in range(5):cedula((.95+.27*i,-1.9-.05*i,h[2]-2.55+.05*i),(84,-58-15*i,0),1.45)
pet=mat('petala',.26,.5);fol=mat('folha2',.10,.6)
if Q in('catrina','santa','ninja','freira','palhaca'):
    for x,z,t,g in {'catrina':[(-.95,1.25,.62,0),(0,1.55,.70,1),(.95,1.28,.62,2),(-1.5,-2.35,.85,1),(1.5,-2.35,.85,3),(0,-2.6,.95,2)],'santa':[(-1.6,-2.5,.8,0),(1.6,-2.5,.8,1),(0,-2.75,.95,2)],'ninja':[(1.35,-2.35,.85,1),(.35,-2.75,.7,2)],'freira':[(1.45,-2.55,.8,1),(.55,-2.9,.65,2)],'palhaca':[(1.4,-2.5,.85,1),(.45,-2.85,.68,2)]}[Q]:rosa3d((h[0]+x,(-1.55 if z<0 else -.75),h[2]+z-(.28 if z>0 else 0)),t,pet,fol,g)
if Q=='santa':
    cl=mat('luz',.85,.5)
    for i in range(48):
        a=i/48*2*math.pi;r0=1.75;r1=2.15+.45*(i%2);tubo((h[0]+r0*math.sin(a),1.6,h[2]+.5+r0*math.cos(a)),(h[0]+r1*math.sin(a),1.6,h[2]+.5+r1*math.cos(a)),.045,cl,.008,8)
luz('a',(-7,-10,h[2]+6),(0,0,h[2]),800,2.2);luz('b',(8,2.4,h[2]+3),(0,0,h[2]),1000,2.2);luz('f',(4,-14,h[2]-1),(0,0,h[2]-1),170,7)
camera((.2,-22,h[2]-.1),(-.1,0,h[2]-.62),122,int(900*R/100),int(1080*R/100),28);grava(f'/tmp/tt/{Q}0.png')
