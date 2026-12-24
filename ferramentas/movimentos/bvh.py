import numpy as np, re
U=0.05644
def le(p):
    T=open(p).read(); a,b=T.split('MOTION'); J=[];pil=[];off=[];pai=[];ch=[];n=None
    for l in a.split('\n'):
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT'): J.append(w[1]);pai.append(pil[-1] if pil else -1);off.append([0,0,0]);ch.append([]);n=len(J)-1
        elif w[0]=='End': J.append(J[n]+'_fim');pai.append(n);off.append([0,0,0]);ch.append([]);n=len(J)-1
        elif w[0]=='{': pil.append(n)
        elif w[0]=='}': pil.pop(); n=pil[-1] if pil else None
        elif w[0]=='OFFSET': off[n]=[float(x) for x in w[1:4]]
        elif w[0]=='CHANNELS': ch[n]=w[2:]
    L=b.strip().split('\n'); dt=float(L[1].split()[-1]); D=np.array([[float(x) for x in l.split()] for l in L[2:] if l.strip()]); return dict(J=J,pai=pai,off=np.array(off),ch=ch,dt=dt,D=D)
def rot(e,g):
    r=np.radians(g);c,s=np.cos(r),np.sin(r);o,z=np.ones_like(c),np.zeros_like(c)
    M={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[e]; return np.moveaxis(np.array(M),2,0)
def fk(B):
    F=len(B['D']);n=len(B['J']);R=np.zeros((F,n,3,3));P=np.zeros((F,n,3));k=0
    for j in range(n):
        l=np.tile(np.eye(3),(F,1,1));t=np.tile(B['off'][j],(F,1))
        for c in B['ch'][j]:
            v=B['D'][:,k];k+=1
            if 'position' in c: t[:,'XYZ'.index(c[0])]=v+ (B['off'][j]['XYZ'.index(c[0])] if 0 else 0)
            else: l=l@rot(c[0],v)
        p=B['pai'][j]
        if p<0: R[:,j]=l;P[:,j]=t
        else: R[:,j]=R[:,p]@l;P[:,j]=P[:,p]+np.einsum('fij,fj->fi',R[:,p],t)
    return R,P*U
def ciclos(P,J,dt,ladoE='LeftFoot'):
    # contato do pé esquerdo: pé mais à frente do quadril na direção do movimento
    h=P[:,0,[0,2]];v=np.gradient(h,dt,axis=0);k=max(3,int(.25/dt));ker=np.ones(k)/k;v=np.stack([np.convolve(v[:,i],ker,'same') for i in(0,1)],1);sp=np.hypot(*v.T);d=v/np.maximum(sp,1e-6)[:,None];f=P[:,J.index(ladoE)][:,[0,2]]-h;x=(f*d).sum(1);c=[]
    m=int(.18/dt)
    for i in range(m,len(x)-m):
        if x[i]==x[i-m:i+m+1].max() and x[i]>.1 and (not c or i-c[-1]>m): c.append(i)
    return c,sp,d
