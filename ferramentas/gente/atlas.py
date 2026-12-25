# novo desenho das peles: cabeça grande em cima (de pé), mãos e corpo embaixo; já sem nada íntimo (roupa de baixo pintada)
import numpy as np, cv2, os
from mh import *
W=H=1536
f=[i for i,q in enumerate(G0) if q=='body'];FB=[F0[k] for k in f];FTB=[FT0[k] for k in f]
# ilhas do desenho original
pai=list(range(len(T0)))
def r(a):
    while pai[a]!=a: pai[a]=pai[pai[a]];a=pai[a]
    return a
for q in FTB:
    for b in q[1:]: pai[r(b)]=r(q[0])
ilha=np.array([r(i) for i in range(len(T0))]);uso=np.zeros(len(T0),bool);uso[[b for q in FTB for b in q]]=1
px=np.c_[T0[:,0]*2048,(1-T0[:,1])*2048]
ig={}
for q,ft in zip(FB,FTB): ig.setdefault(r(ft[0]),[]).append((q,ft))
R=[]
for k,l in ig.items():
    u=px[sorted({b for _,ft in l for b in ft})];R.append((k,len(l),u.min(0).round().astype(int).tolist(),u.max(0).round().astype(int).tolist()))
R.sort(key=lambda q:-q[1])
if __name__=='__main__':
    for q in R: print(q)
import sys
LUG={}  # ilha -> (matriz 2x3 de px original para px novo)
def poe_(k,x,y,s,gira=False):
    q=[q for q in R if q[0]==k][0];a,b=q[2],q[3]
    if gira: M=np.array([[0,-s,x+s*b[1]],[s,0,y-s*a[0]]])  # horário: esquerda vira cima
    else: M=np.array([[s,0,x-s*a[0]],[0,s,y-s*a[1]]])
    LUG[k]=M
poe_(13336,14,6,1.10,True);poe_(14469,4,806,.422+.056,True);poe_(4454,836,808,.86);poe_(11686,1186,808,.86);poe_(7300,836,1146,.80);poe_(14496,1118,1146,.80);poe_(12962,840,1420,.28);poe_(5736,950,1420,.28);poe_(12941,1000,1420,.28)
NU=np.zeros((len(T0),2))
for k,M in LUG.items():
    s=ilha==k;NU[s]=px[s]@M[:,:2].T+M[:,2]
UV=np.c_[NU[:,0]/W,1-NU[:,1]/H]
def rasteriza(val,w=W,h=H,esc=1.0):
    """val: função(vértice, uv) -> valores; devolve mapa interpolado por triângulo e máscara"""
    n=val.shape[1];O=np.zeros((h,w,n),np.float32);M=np.zeros((h,w),np.uint8)
    for q,ft in zip(FB,FTB):
        for t in ((0,1,2),(0,2,3)):
            a=NU[[ft[i] for i in t]]*esc;x0,y0=np.floor(a.min(0)-1).astype(int);x1,y1=np.ceil(a.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,w-1);y1=min(y1,h-1)
            X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
            if abs(d)<1e-9: continue
            l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d;l2=1-l0-l1;m=(l0>-.02)&(l1>-.02)&(l2>-.02)
            if not m.any(): continue
            v=val[[q[i] for i in t]];O[y0:y1+1,x0:x1+1][m]=(l0[...,None]*v[0]+l1[...,None]*v[1]+l2[...,None]*v[2])[m];M[y0:y1+1,x0:x1+1][m]=1
    return O,M
def alarga(I,M,n=8):
    """estica a borda das ilhas para o filtro não pegar o fundo"""
    I=I.astype(np.float32);M=M.copy();k=np.ones((3,3),np.float32)
    for _ in range(n):
        s=cv2.filter2D(I*M[...,None].astype(np.float32),-1,k);c=cv2.filter2D(M.astype(np.float32),-1,k);nv=(M==0)&(c>0)
        s=s.reshape(I.shape);I[nv]=s[nv]/c[nv][:,None];M[nv]=1
    return I,M
def refaz(arq):
    A=cv2.imread(arq);O=np.zeros((H,W,3),np.float32);T=np.zeros((H,W),np.uint8)
    for k,M in LUG.items():
        m=np.zeros((H,W),np.uint8)
        for q,ft in ig[k]: cv2.fillConvexPoly(m,np.round(NU[ft]).astype(np.int32),1)
        s=abs(np.linalg.det(M[:,:2]))**.5;B=A if s>.8 else cv2.GaussianBlur(A,(0,0),.42/s)
        w=cv2.warpAffine(B,M,(W,H),flags=cv2.INTER_CUBIC if s>.8 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);O[m>0]=w[m>0];T|=m
    O,_=alarga(O,T,10);return np.clip(O,0,255).astype(np.uint8),T
if __name__=='__main__':
    a,m=refaz('full/skins/textures/young_lightskinned_male_diffuse2.png');cv2.imwrite('/tmp/at.jpg',a)
