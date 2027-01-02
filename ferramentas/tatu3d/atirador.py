# O atirador maluco: gargalhada, bandana e revólver apontado para quem olha. Rosto inventado.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gente3d import *
R=int(sys.argv[1]) if len(sys.argv)>1 else 50
limpa()
F=[(n,w*.5) for n,w in macro('h','young','maxmuscle','minweight',(.5,.3,.2))]+[(n,w*.5) for n,w in macro('h','old','averagemuscle','minweight',(.5,.3,.2))]
F+=expr([('eye-left-opened-up',1),('eye-right-opened-up',.7),('eyebrows-left-up',.9),('eyebrows-right-down',.7),('eyebrows-right-extern-up',.8),('mouth-open',.55),('mouth-corner-puller',1.0),('mouth-retraction',.8),('mouth-upward-retraction',.8),('nose-left-elevation',.6),('nose-right-elevation',.6)])
ex=(-.7,.7,0)
G={'upperarm01.R':[(ex,97),((0,1,0),-16)],'lowerarm01.R':[((0,1,0),5)],'lowerarm02.R':[((-.7,-.7,0),-62)],'head':[((0,0,1),10),((1,0,0),7),((0,1,0),6)],'neck02':[((0,0,1),5)],'upperarm01.L':[((0,0,1),-26)],'clavicle.L':[((0,0,1),8)]}
for f in '345':
    for k,a in (('1',78),('2',88),('3',50)): G[f'finger{f}-{k}.R']=[(ex,a)]
for k,a in (('1',30),('2',62),('3',35)): G[f'finger2-{k}.R']=[(ex,a)]
G['finger1-2.R']=[((0,0,1),25)]
V,O,M=pessoa(F,G,[('male_casualsuit05',.5)],('short04',.5),'middleage_african_male',sobr='eyebrow010',esc_pele=1.7,so_pele=-.9)
RV=soma(V0,F);J=lambda o,q='head':(M(o)@np.r_[junta(RV,OS[o][q]),1])[:3]; bl=lambda p:np.array([p[0],-p[2],p[1]])
h=bl(J('head'));w=bl(J('wrist.R'));p=(bl(J('finger3-1.R'))+bl(J('finger2-1.R')))/2;q=bl(J('finger4-2.R'));print('punho',w.round(2),'palma',p.round(2),'dedo',q.round(2),'cab',h.round(2))
# bandana: faixa em volta da testa com nó
pano=mat('pano',.07,.85,ruido=5);cl=mat('clara',.75,.8)
i=[k for k in range(13380) if True];C=V[:13380];cab=C[(C[:,1]>J('head')[1]+.62)];c0=cab.mean(0);
# arma
aco=mat('aco',.32,.24,metal=1);esc=mat('esc',.05,.3,metal=1);furo=mat('furo',0,1);mad=mat('cabo',.12,.35,ruido=10)
g=np.array([p[0]+.12,p[1]-.25,p[2]+.38]);Y=np.array([0,-1,0])
tubo(g+Y*.55,g+Y*2.15,.17,aco,seg=48);tubo(g+Y*2.14,g+Y*2.20,.185,aco,.175,48);tubo(g+Y*2.165,g+Y*2.206,.10,furo,seg=32)
bpy.ops.mesh.primitive_torus_add(major_radius=.135,minor_radius=.036,location=g+Y*2.2,rotation=(math.pi/2,0,0),major_segments=48);bpy.context.object.data.materials.append(aco)
tubo(g+Y*.6+[0,0,-.24],g+Y*1.95+[0,0,-.24],.085,aco);tubo(g+Y*1.95+[0,0,-.24],g+Y*2.0+[0,0,-.24],.055,esc)
objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),aco,g+Y*1.3+[0,0,.19],esc=(.07,1.75,.09),bisel=.02,liso=False);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),esc,g+Y*2.02+[0,0,.29],esc=(.05,.24,.14),bisel=.02,liso=False)
tubo(g+Y*-.12+[0,0,-.09],g+Y*.52+[0,0,-.09],.36,aco,seg=48)
for k in range(6):
    a=k/6*2*math.pi+.52;z=np.array([math.cos(a)*.215,0,math.sin(a)*.215-.09]);tubo(g+Y*.50+z,g+Y*.535+z,.088,furo,seg=20);tubo(g+Y*.49+z,g+Y*.525+z,.062,mat('bala'+str(k),.6,.3,metal=1),.03,16)
    a+=.52;z=np.array([math.cos(a)*.36,0,math.sin(a)*.36-.09]);tubo(g+Y*.1+z,g+Y*.56+z,.06,esc,seg=12)
objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),aco,g+Y*.15+[0,0,.30],esc=(.16,.95,.10),bisel=.03,liso=False);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),aco,g+Y*-.25+[0,0,-.1],esc=(.22,.30,.75),bisel=.05,liso=False);objeto(lambda:bpy.ops.mesh.primitive_cube_add(size=1),mad,g+Y*-.42+[0,0,-.72],rotz=(-14,0,0),esc=(.24,.36,1.0),bisel=.09)
bpy.ops.mesh.primitive_torus_add(major_radius=.24,minor_radius=.03,location=g+Y*.22+[0,0,-.55],rotation=(0,math.pi/2,0));bpy.context.object.data.materials.append(aco);tubo(g+Y*-.3+[0,0,.28],g+Y*-.42+[0,0,.48],.05,esc)
carta('A','c',(h[0]+2.55,.5,h[2]-.1),(84,20,-6),1.5);carta('J','p',(h[0]+3.35,.9,h[2]-.45),(84,48,-10),1.5)
luz('a',(-7,-9,h[2]+5),(0,0,h[2]),800,2);luz('b',(7,1.6,h[2]+2),(0,0,h[2]),1000,2);luz('c',(3,-10,h[2]-4),(0,-3,h[2]-1),240,3)
camera((.0,-11.9,h[2]-.1),(.12,0,h[2]-.62),38,int(1400*R/100),int(960*R/100),24 if R<80 else 72)
grava('/tmp/tt/atirador0.png')
