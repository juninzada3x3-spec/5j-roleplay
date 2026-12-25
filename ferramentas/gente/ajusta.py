# encaixa o corpo do MakeHuman no esqueleto do jogo, sem mudar o esqueleto
import numpy as np
from mh import *; from junta import ESQ, MAPA, jt
PAI={k:v['parent'] for k,v in skel['bones'].items()}
def meu(b):
    lado=b[-1] if b[-2:] in('.L','.R') else '';n=b[:-2] if lado else b;s={'L':'E','R':'D','':''}[lado]
    c=b
    while c:
        if c=='jaw': return 'queixo'
        if c=='head': break
        c=PAI.get(c)
    if n in('root','pelvis','spine05'): return 'quadril'
    if n in('spine04','spine03'): return 'col1'
    if n=='spine02': return 'col2'
    if n in('spine01','breast'): return 'col3'
    if n.startswith('neck'): return 'pesc'
    if n in('clavicle','shoulder01'): return 'clav'+s
    if n.startswith('upperarm'): return 'bra'+s
    if n.startswith('lowerarm'): return 'ant'+s
    if n=='wrist' or n.startswith('metacarpal'): return 'mao'+s
    if n.startswith('finger'):
        d,k=n[6:].split('-');nm={'1':'pol','2':'ind','3':'med','4':'ane','5':'min'}[d];return nm+('1' if k=='1' else '2')+s
    if n.startswith('upperleg'): return 'coxa'+s
    if n.startswith('lowerleg'): return 'perna'+s
    if n=='foot': return 'pe'+s
    if n.startswith('toe'): return 'dedo'+s
    return 'cab'
def pesosMeus(g):
    o=[q[0] for q in ESQ[g]['ossos']];W=np.zeros((len(V0),len(o)))
    for b,l in pesos['weights'].items():
        k=o.index(meu(b))
        for i,w in l: W[int(i),k]+=w
    s=W.sum(1);z=s<1e-6
    # vértices sem peso (ajudas): pega do vértice com peso mais perto
    if z.any():
        from scipy.spatial import cKDTree
        t=cKDTree(V0[~z]);W[z]=W[np.where(~z)[0][t.query(V0[z])[1]]]
    return o,W/W.sum(1,keepdims=True)
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
FILHO={'quadril':'col1','col1':'col2','col2':'col3','col3':'pesc','clavE':'braE','braE':'antE','antE':'maoE','maoE':'med1E','ind1E':'ind2E','med1E':'med2E','ane1E':'ane2E','min1E':'min2E','pol1E':'pol2E','coxaE':'pernaE','pernaE':'peE','peE':'dedoE'}
def transf(g,V):
    """para cada osso meu: x -> A(x-p)+q, do espaço do MH (já em metros e na altura certa) para o meu"""
    E=ESQ[g];o={q[0]:np.array(q[2]) for q in E['ossos']};B={k:jt(V,v) for k,v in MAPA.items()};T={}
    oe=jt(V,'eye.L____head');ol=np.array(E['olho'][:3]);ol[0]=0;oe=oe.copy();oe[0]=0
    for k in B:
        if k in('cab','queixo'): T[k]=(np.eye(3)*E['ec'],oe,ol+np.array([0,0,E['folgaOlho'] if 'folgaOlho' in E else 0.0]));continue
        if k in FILHO and k not in('quadril','col1','col2','col3'):
            f=FILHO[k];a=B[f]-B[k];b=o[f]-o[k];R=rot(a,b);u=a/np.linalg.norm(a);e=np.linalg.norm(b)/np.linalg.norm(a);S=np.eye(3)+(e-1)*np.outer(u,u);T[k]=(R@S,B[k],o[k])
        elif k in('quadril','col1','col2','col3'):
            f=FILHO[k];e=(o[f][1]-o[k][1])/(B[f][1]-B[k][1]);S=np.diag([1,e,1]);dz=o['braE'][2]-B['braE'][2];qz=np.array([0,o[k][1],B[k][2]+dz*{'quadril':.25,'col1':.5,'col2':.85,'col3':1}[k]]);T[k]=(S,B[k],qz)
        elif k=='pesc':
            c0=B['pesc'];c1=B['cab'];q0=np.array([0,o['pesc'][1],c0[2]+(o['braE'][2]-B['braE'][2])]);q1=T['cab'][0]@(c1-T['cab'][1])+T['cab'][2] if 'cab' in T else None;T[k]=None
        elif k[:-1] in('ind2','med2','ane2','min2','pol2'): T[k]=(T[k[:3]+'1E'][0],B[k],o[k])
        elif k=='dedoE': T[k]=(T['peE'][0],B[k],o[k])
    A,p,q=T['cab'];c0=B['pesc'];c1=B['cab'];q0=np.array([0,o['pesc'][1],c0[2]+(o['braE'][2]-B['braE'][2])]);q1=A@(c1-p)+q;a=c1-c0;b=q1-q0;e=np.linalg.norm(b)/np.linalg.norm(a);u=a/np.linalg.norm(a);T['pesc']=(rot(a,b)@(np.eye(3)+(e-1)*np.outer(u,u)),c0,q0)
    M=np.diag([-1,1,1])
    for k in list(T):
        if k[-1]=='E': A,p,q=T[k];T[k[:-1]+'D']=(M@A@M,M@p,M@q)
    return T
def encaixa(g,V):
    """V em unidades do MH; devolve em metros no meu esqueleto"""
    y0=V[:13380,1].min();X=(V-[0,y0,0])*.1;s=[q for q in ESQ[g]['ossos'] if q[0]=='cab'][0][2][1]/jt(X,'head____head')[1];X=X*s;o,W=pesosMeus(g);T=transf(g,X);R=np.zeros_like(X)
    for k,n in enumerate(o):
        A,p,q=T[n];R+=W[:,k:k+1]*((X-p)@A.T+q)
    # matriz linear de cada vértice, para levar os deslocamentos das formas junto
    L=np.einsum('vk,kij->vij',W,np.array([T[n][0] for n in o]))*.1*s
    return R,L,W,o
if __name__=='__main__':
    for g in 'hm':
        V=soma(V0,macro(g));R,L,W,o=encaixa(g,V);b=R[:13380];print(g,b.min(0).round(3),b.max(0).round(3));E=ESQ[g]
        for n in('braE','antE','maoE','med2E','pernaE','peE','dedoE'):
            print(n,np.round(jt(R,MAPA[n])-np.array([q[2] for q in E['ossos'] if q[0]==n][0]),4))
