# Converte gravações (BVH da CMU, glTF da Quaternius) para o esqueleto do 5J Roleplay.
import json, struct, numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bvh import le, fk, U
ESQ=json.load(open('/tmp/anim/esq.json'))['h']; NOME=[q[0] for q in ESQ]; PAI=[q[1] for q in ESQ]; REP=np.array([q[2] for q in ESQ]); IX={n:i for i,n in enumerate(NOME)}
OFF=np.array([REP[i]-(REP[PAI[i]] if PAI[i]>=0 else 0) for i in range(len(ESQ))])
OSSOS=['quadril','col1','col2','col3','pesc','cab','clavE','braE','antE','maoE','clavD','braD','antD','maoD','coxaE','pernaE','peE','dedoE','coxaD','pernaD','peD','dedoD']
FILHO={'braE':'antE','antE':'maoE','braD':'antD','antD':'maoD','coxaE':'pernaE','pernaE':'peE','coxaD':'pernaD','pernaD':'peD','clavE':'braE','clavD':'braD'}
CMU=dict(quadril='Hips',col1='LowerBack',col2='Spine',col3='Spine1',pesc='Neck1',cab='Head',**{a+l:b.replace('X',x) for l,x in(('E','Left'),('D','Right')) for a,b in dict(clav='XShoulder',bra='XArm',ant='XForeArm',mao='XHand',coxa='XUpLeg',perna='XLeg',pe='XFoot',dedo='XToeBase').items()})
UAL1=dict(quadril='DEF-hips',col1='DEF-spine.001',col2='DEF-spine.002',col3='DEF-spine.003',pesc='DEF-neck',cab='DEF-head',**{a+l:b+x for l,x in(('E','.L'),('D','.R')) for a,b in dict(clav='DEF-shoulder',bra='DEF-upper_arm',ant='DEF-forearm',mao='DEF-hand',coxa='DEF-thigh',perna='DEF-shin',pe='DEF-foot',dedo='DEF-toe').items()})
UAL2=dict(quadril='pelvis',col1='spine_01',col2='spine_02',col3='spine_03',pesc='neck_01',cab='Head',**{a+l:b+x for l,x in(('E','_l'),('D','_r')) for a,b in dict(clav='clavicle',bra='upperarm',ant='lowerarm',mao='hand',coxa='thigh',perna='calf',pe='foot',dedo='ball').items()})
def q2m(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); return np.moveaxis(np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]),(0,1),(-2,-1))
def m2q(M):
    M=np.asarray(M); s=M.shape[:-2]; m=M.reshape(-1,3,3); o=np.zeros((len(m),4))
    t=np.stack([1+m[:,0,0]-m[:,1,1]-m[:,2,2],1-m[:,0,0]+m[:,1,1]-m[:,2,2],1-m[:,0,0]-m[:,1,1]+m[:,2,2],1+m[:,0,0]+m[:,1,1]+m[:,2,2]],1); k=t.argmax(1)
    for c in range(4):
        i=np.where(k==c)[0]
        if not len(i): continue
        a=m[i]; r=np.sqrt(t[i,c])*2
        if c==3: v=[(a[:,2,1]-a[:,1,2])/r,(a[:,0,2]-a[:,2,0])/r,(a[:,1,0]-a[:,0,1])/r,r/4]
        elif c==0: v=[r/4,(a[:,0,1]+a[:,1,0])/r,(a[:,0,2]+a[:,2,0])/r,(a[:,2,1]-a[:,1,2])/r]
        elif c==1: v=[(a[:,0,1]+a[:,1,0])/r,r/4,(a[:,1,2]+a[:,2,1])/r,(a[:,0,2]-a[:,2,0])/r]
        else: v=[(a[:,0,2]+a[:,2,0])/r,(a[:,1,2]+a[:,2,1])/r,r/4,(a[:,1,0]-a[:,0,1])/r]
        o[i]=np.stack(v,1)
    return (o/np.linalg.norm(o,axis=1,keepdims=True)).reshape(*s,4)
def cont(q): # sinal contínuo no tempo
    q=q.copy()
    for i in range(1,len(q)): q[i]*=np.where((q[i]*q[i-1]).sum(-1,keepdims=True)<0,-1,1)
    return q
def entre(a,b): # menor giro que leva a em b
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
class Gltf:
    def __init__(S,p):
        b=open(p,'rb').read()
        if b[:4]==b'glTF': n=struct.unpack('<I',b[12:16])[0]; S.g=json.loads(b[20:20+n]); S.b=[b[20+n+8:]]
        else: S.g=json.loads(b); S.b=[open(os.path.join(os.path.dirname(p),q['uri']),'rb').read() for q in S.g['buffers']]
        N=S.g['nodes']; S.pai=[-1]*len(N)
        for i,q in enumerate(N):
            for c in q.get('children',[]): S.pai[c]=i
        S.n={q.get('name'):i for i,q in enumerate(N)}; S.an={a['name']:a for a in S.g['animations']}
        S.ord=[]; v=set()
        def vis(i):
            if i in v: return
            if S.pai[i]>=0: vis(S.pai[i])
            v.add(i); S.ord.append(i)
        for i in range(len(N)): vis(i)
    def ac(S,i):
        a=S.g['accessors'][i];v=S.g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];ty={5126:'<f4',5123:'<u2',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']]
        x=np.frombuffer(S.b[v.get('buffer',0)],ty,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],k).astype(float)
        if a.get('normalized') and ty!='<f4': x=np.maximum(x/{'<i2':32767,'i1':127,'<u2':65535,'u1':255}[ty],-1)
        return x
    def pose(S,nome=None,fps=60):
        N=S.g['nodes']; tr={}; T=0
        if nome:
            a=S.an[nome]; T=max(S.g['accessors'][s['input']]['max'][0] for s in a['samplers'])
            for c in a['channels']: s=a['samplers'][c['sampler']]; tr[(c['target']['node'],c['target']['path'])]=(S.ac(s['input'])[:,0],S.ac(s['output']),s.get('interpolation','LINEAR'))
        F=max(1,int(round(T*fps))+1) if nome else 1; t=np.linspace(0,T,F); R=np.zeros((F,len(N),3,3));P=np.zeros((F,len(N),3))
        for i in S.ord:
            q=N[i]; loc=np.tile(np.array(q.get('translation',[0,0,0]),float),(F,1)); rr=np.tile(np.array(q.get('rotation',[0,0,0,1]),float),(F,1)); sc=np.array(q.get('scale',[1,1,1]),float)
            if (i,'translation') in tr: a,b,_=tr[(i,'translation')]; loc=np.stack([np.interp(t,a,b[:,k]) for k in range(3)],1)
            if (i,'rotation') in tr:
                a,b,_=tr[(i,'rotation')]; b=cont(b); rr=np.stack([np.interp(t,a,b[:,k]) for k in range(4)],1); rr/=np.linalg.norm(rr,axis=1,keepdims=True)
            M=q2m(rr); p=S.pai[i]
            if p<0: R[:,i]=M;P[:,i]=loc
            else: R[:,i]=R[:,p]@M;P[:,i]=P[:,p]+np.einsum('fij,fj->fi',R[:,p],loc)
        return R,P,T
def converte(R,P,R0,P0,mapa,ix):
    """R,P: mundo por quadro; R0,P0: pose T. devolve W (mundo) do nosso esqueleto e a posição do quadril em metros do nosso corpo"""
    F=len(R);W=np.tile(np.eye(3),(F,len(NOME),1,1))
    for n in OSSOS:
        i=ix[mapa[n]]; D=R[:,i]@R0[i].T; C=np.eye(3)
        if n in FILHO:
            f=ix[mapa[FILHO[n]]]; C=entre(REP[IX[FILHO[n]]]-REP[IX[n]],P0[f]-P0[i])
        W[:,IX[n]]=D@C
    pe=lambda X,a,b:np.linalg.norm(X[ix[mapa[a]]]-X[ix[mapa[b]]]); perna=pe(P0,'coxaE','pernaE')+pe(P0,'pernaE','peE'); esc=(np.linalg.norm(REP[IX['coxaE']]-REP[IX['pernaE']])+np.linalg.norm(REP[IX['pernaE']]-REP[IX['peE']]))/perna
    return W,P[:,ix[mapa['quadril']]]*esc
def local(W):
    L=np.zeros_like(W)
    for i in range(len(NOME)): L[:,i]=W[:,i] if PAI[i]<0 else np.swapaxes(W[:,PAI[i]],1,2)@W[:,i]
    return L
def mundo(L,q): # L local por osso, q posição do quadril -> W,P
    F=len(L);W=np.zeros_like(L);P=np.zeros((F,len(NOME),3))
    for i in range(len(NOME)):
        if PAI[i]<0: W[:,i]=L[:,i];P[:,i]=q
        else: W[:,i]=W[:,PAI[i]]@L[:,i];P[:,i]=P[:,PAI[i]]+np.einsum('fij,j->fi',W[:,PAI[i]],OFF[i])
    return W,P
def completa(L): # ossos sem dado (dedos) ficam na pose de repouso, sem giro
    return L
_g={}
def cmu(n):
    B=le(f'/tmp/anim/bvh/{n}.bvh');R,P=fk(B);ix={a:i for i,a in enumerate(B['J'])}; W,q=converte(R[1:],P[1:],R[0],P[0],CMU,ix); return W,q,B['dt']
def ual(lib,n,fps=60):
    if lib not in _g: _g[lib]=Gltf({1:'/tmp/anim/ual1/glTF/AnimationLibrary_Godot_Standard.gltf',2:'/tmp/anim/ual2.glb'}[lib])
    G=_g[lib];M={1:UAL1,2:UAL2}[lib]
    R0,P0,_=G.pose('A_TPose'); R,P,T=G.pose(n,fps); W,q=converte(R,P,R0[0],P0[0],M,G.n); return W,q,T/(len(W)-1)
import cv2
LIG=[('quadril','col1',6),('col1','col2',6),('col2','col3',6),('col3','pesc',5),('pesc','cab',4)]+[(a+l,b+l,g) for l in 'ED' for a,b,g in(('clav','bra',4),('bra','ant',4),('ant','mao',3),('coxa','perna',5),('perna','pe',4),('pe','dedo',3))]
def boneco(P,W,ang,w=150,h=230,m=100,chao=0):
    im=np.full((h,w,3),235,np.uint8); c,s=np.cos(ang),np.sin(ang); f=lambda p:(int((w/2+(p[0]*c-p[2]*s)*m)*8),int((h-22-(p[1]-chao)*m)*8)); cv2.line(im,(0,h-22),(w,h-22),(160,170,175),1)
    pr=sorted(LIG,key=lambda q:P[IX[q[0]]]@np.array([s,0,c]))
    for a,b,g in pr:
        co=(60,60,60) if a[-1] not in 'ED' or a=='cab' else ((190,90,30) if a[-1]=='E' else (40,60,200)); cv2.line(im,f(P[IX[a]]),f(P[IX[b]]),co,g,cv2.LINE_AA,3)
    k=P[IX['cab']]+W[IX['cab']]@np.array([0,.085,.02]); cv2.circle(im,f(k),int(.10*m*8),(60,60,60),2,cv2.LINE_AA,3); n=k+W[IX['cab']]@np.array([0,0,.14]); cv2.line(im,f(k),f(n),(0,140,0),2,cv2.LINE_AA,3)
    for l in 'ED': # sola
        i=IX['pe'+l]; a=P[i]+W[i]@np.array([0,-.088,-.05]); b=P[i]+W[i]@np.array([0,-.088,.11]); cv2.line(im,f(a),f(b),(190,90,30) if l=='E' else (40,60,200),2,cv2.LINE_AA,3)
    return im
def tira(lin,arq,ang=(np.pi/2,),w=150,h=230,m=100): # lin: [(nome,W,P)]
    o=[]
    for nome,W,P in lin:
        for a in ang:
            r=np.hstack([boneco(P[i],W[i],a,w,h,m) for i in range(len(P))]); cv2.putText(r,nome,(6,16),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,0,0),1,cv2.LINE_AA); o.append(r)
    x=max(r.shape[1] for r in o); cv2.imwrite(arq,np.vstack([np.pad(r,((0,0),(0,x-r.shape[1]),(0,0)),constant_values=235) for r in o]),[cv2.IMWRITE_PNG_COMPRESSION,1])
