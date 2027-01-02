import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gente3d import *
R=int(sys.argv[1]) if len(sys.argv)>1 else 50
limpa()
F=macro('h','young','averagemuscle','averageweight',(.8,.1,.1)); F=[(n,w*.35) for n,w in F]+[(n,w*.65) for n,w in macro('h','old','averagemuscle','averageweight',(.8,.1,.1))]
F+=expr([('eyebrows-left-down',.8),('eyebrows-right-down',.6),('eye-left-slit',.45),('eye-right-slit',.45),('mouth-compression',.35),('mouth-corner-puller',.2),('nose-left-elevation',.3)])
ex=(-.7,.7,0)
G={'clavicle.R':[((0,0,1),4)],'upperarm01.R':[((0,0,1),26),((1,0,0),-48)],'lowerarm01.R':[(ex,92)],'lowerarm02.R':[((-.7,-.7,0),-35)],'wrist.R':[((-.7,-.7,0),-35)],'head':[((0,1,0),-12),((1,0,0),6)],'neck02':[((0,1,0),-6)],'upperarm01.L':[((0,0,1),-30)]}
for f in '2345':
    for k,a in (('1',30),('2',45),('3',30)): G[f'finger{f}-{k}.R']=[((-.7,.7,0),a*(.5 if f in '23' else 1.25))]
V,O,M=pessoa(F,G,[('male_elegantsuit01',.35),('fedora01/fedora_cocked',.5)],('short02',.6),'old_caucasian_male',esc_pele=.95,so_pele=-.35,corta=.78)
J=lambda o,q='head':(M(o)@np.r_[junta(soma(V0,F),OS[o][q]),1])[:3]; bl=lambda p:np.array([p[0],-p[2],p[1]])
c=J('head');h=bl(J('head'));d2=bl(J('finger2-2.R'));d3=bl(J('finger3-2.R'));pt=(bl(J('finger2-3.R'))+bl(J('finger3-3.R')))/2;print('mão',d2.round(2),d3.round(2),pt.round(2),'cab',h.round(2))
# charuto entre o indicador e o médio, apontando para cima e para fora
meio=(d2+d3)/2+np.array([0,-.10,0]);e=np.array([-.35,-.45,.55]);e/=np.linalg.norm(e);fo=mat('folha',.13,.7,ruido=9);ci=mat('cinza',.7,.95,ruido=14);an=mat('anel',.8,.2,metal=1)
a=meio-e*.35;b=meio+e*.72;tubo(a,b,.088,fo);tubo(b,b+e*.28,.086,ci,.07);tubo(meio-e*.10,meio+e*.08,.094,an)
SO=os.environ.get('SO')
if not SO:roleta((h[0]+.1,3.0,h[2]+.35),3.2,(82,8,-6))
if not SO:
    carta('A','e',(-2.15,-2.2,h[2]-3.55),(72,18,8));carta('K','e',(-1.25,-2.4,h[2]-3.75),(72,2,4));dado((1.05,-2.9,h[2]-3.75),(12,8,34));dado((1.95,-2.6,h[2]-3.55),(100,20,-25))
luz('a',(-8,-9,h[2]+6),(0,0,h[2]-.5),900,2.5);luz('b',(8,2.2,h[2]+3),(0,0,h[2]),900,2.5);luz('r',(0,-4,h[2]+9),(0,3,h[2]+1),420,3);luz('f',(4,-14,h[2]-2),(0,0,h[2]-2),170,7)
camera((.4,-22,h[2]+.25),(.05,0,h[2]+.12),150,int(900*R/100),int(1000*R/100),30) if SO else camera((.5,-24,h[2]-.6),(0,0,h[2]-.72),96,int(900*R/100),int(1215*R/100),24 if R<80 else 80)
grava('/tmp/tt/chefeso0.png' if SO else '/tmp/tt/chefao0.png')
