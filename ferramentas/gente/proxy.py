import numpy as np, os
from mh import *
def mhclo(p):
    L=open(p).read().split('\n');R=[];W=[];O=[];on=False;esc={};ob=None
    for l in L:
        s=l.split()
        if not s: on=on and False; continue
        if s[0]=='obj_file': ob=s[1]
        elif s[0] in('x_scale','y_scale','z_scale'): esc[s[0][0]]=(int(s[1]),int(s[2]),float(s[3]))
        elif s[0]=='verts': on=True
        elif on and s[0][0]!='#':
            try: float(s[0])
            except:
                if R: on=False
                continue
            if len(s)==1: R.append([int(s[0])]*3);W.append([1,0,0]);O.append([0,0,0])
            elif len(s)>=9: R.append([int(x) for x in s[:3]]);W.append([float(x) for x in s[3:6]]);O.append([float(x) for x in s[6:9]])
            else: on=False
    q=os.path.join(os.path.dirname(p),ob)
    if os.path.exists(q): v,t,f,ft,g=obj(q)
    else: z=np.load(q[:-3]+'npz');v,t=z['coord'],z['texco'];f=z['fvert'].astype(int).tolist();ft=z['fuvs'].astype(int).tolist()
    assert len(v)==len(R),(len(v),len(R));return dict(ref=np.array(R),w=np.array(W),off=np.array(O),esc=esc,t=t,f=f,ft=ft)
def poe(c,V):
    S=np.array([abs(V[c['esc'][e][0],i]-V[c['esc'][e][1],i])/c['esc'][e][2] if e in c['esc'] else 1 for i,e in enumerate('xyz')])
    return (V[c['ref']]*c['w'][:,:,None]).sum(1)+c['off']*S
def tri(F,FT):
    """junta posição e uv num vértice só; devolve (ix pos, uv ix, tris)"""
    m={};P=[];U=[];I=[]
    for f,ft in zip(F,FT):
        q=[]
        for a,b in zip(f,ft):
            k=(a,b)
            if k not in m: m[k]=len(P);P.append(a);U.append(b)
            q.append(m[k])
        for i in range(1,len(q)-1): I+=[q[0],q[i],q[i+1]]
    return np.array(P),np.array(U),np.array(I)
