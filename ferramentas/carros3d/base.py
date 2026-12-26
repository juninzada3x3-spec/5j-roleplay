# Carros esculpidos por função: a lataria é uma superfície só (campo de distância), recortada em portas, vidros, faróis e frestas.
# As normais saem da própria função, então o reflexo corre liso mesmo com poucos triângulos. x: lado (+ esquerda), y: altura, z: frente.
import numpy as np
from skimage.measure import marching_cubes
A=np.array
def cl(v,a=0.,b=1.): return np.minimum(np.maximum(v,a),b)
def ss(a,b,v): t=cl((v-a)/(b-a)); return t*t*(3-2*t)
def smax(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.maximum(a,b)+h*h*k*.25
def smin(a,b,k): return -smax(-a,-b,k)
def curva(pts):
    # curva suave que passa pelos pontos (x crescente), sem ondular
    from scipy.interpolate import PchipInterpolator, CubicSpline, Akima1DInterpolator
    p=sorted(pts); X=A([q[0] for q in p],float); Y=A([q[1] for q in p],float); f=Akima1DInterpolator(X,Y); a,b=X[0],X[-1]; da=(f(a+1e-3)-f(a))/1e-3; db=(f(b)-f(b-1e-3))/1e-3
    return lambda v: np.where(v<a,Y[0]+(v-a)*da,np.where(v>b,Y[-1]+(v-b)*db,f(cl(v,a,b))))
def poli(P,u,v,r=0.):
    # distância com sinal até um polígono, cantos arredondados por r (negativa dentro)
    P=[A(p,float) for p in P]; d=np.full(np.broadcast(u,v).shape,1e9); s=np.ones(d.shape); n=len(P)
    if r:
        # encolhe r e engorda r: cantos redondos
        Q=[]; ar=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); sg=1 if ar>0 else -1
        for i in range(n):
            a,b,c=P[i-1],P[i],P[(i+1)%n]; e1=(b-a)/np.hypot(*(b-a)); e2=(c-b)/np.hypot(*(c-b)); n1=A([-e1[1],e1[0]])*sg; n2=A([-e2[1],e2[0]])*sg; k=1+n1@n2; Q.append(b+(n1+n2)*r/max(k,.15))
        P=Q
    for i in range(n):
        a=P[i]; b=P[i-1]; e=b-a; wx=u-a[0]; wy=v-a[1]; t=cl((wx*e[0]+wy*e[1])/(e@e)); dx=wx-e[0]*t; dy=wy-e[1]*t; d=np.minimum(d,dx*dx+dy*dy); c1=v>=a[1]; c2=v<b[1]; c3=e[0]*wy>e[1]*wx; f=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(f,-s,s)
    return s*np.sqrt(d)-r
class Malha:
    def __init__(s,v,f): s.v=v; s.f=f
def malha(F,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]; G=np.empty([len(a) for a in ax],np.float32); Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i,x in enumerate(ax[0]): G[i]=F(np.full(Y.shape,x),Y,Z)
    v,f,_,_=marching_cubes(G,0,spacing=(h,h,h)); v=v+A(lo); return v,f
def grad(F,v,e=.0015):
    g=np.stack([F(v[:,0]+(e if k==0 else 0),v[:,1]+(e if k==1 else 0),v[:,2]+(e if k==2 else 0))-F(v[:,0]-(e if k==0 else 0),v[:,1]-(e if k==1 else 0),v[:,2]-(e if k==2 else 0)) for k in range(3)],1)/(2*e); return g
def assenta(F,v,n=3):
    for _ in range(n):
        g=grad(F,v); d=F(v[:,0],v[:,1],v[:,2]); v=v-g*(d/np.maximum((g*g).sum(1),.05))[:,None]
    return v
def normais(F,v,e=.003):
    g=grad(F,v,e); return g/np.maximum(np.linalg.norm(g,axis=1),1e-9)[:,None]
def corta(v,f,phi):
    # parte a malha na linha phi=0: devolve (malha de dentro, malha de fora), com os triângulos divididos exatamente na linha
    p=phi(v[:,0],v[:,1],v[:,2]); p=np.where(np.abs(p)<1e-7,1e-7,p); s=p[f]<0; k=s.sum(1); den=[f[k==3]]; fora=[f[k==0]]; V=[v]; n=len(v); cache={}
    mix=f[(k==1)|(k==2)]; sm=p[mix]<0; km=sm.sum(1); so=np.where((km==1)[:,None],sm,~sm); j=so.argmax(1); r=np.arange(len(mix)); a=mix[r,j]; b=mix[r,(j+1)%3]; c=mix[r,(j+2)%3]
    def meio(i,q):
        lo=np.minimum(i,q); hi=np.maximum(i,q); key=lo.astype(np.int64)*n+hi; u,inv=np.unique(key,return_inverse=True); l=(u//n).astype(int); h=(u%n).astype(int); t=p[l]/(p[l]-p[h]); return v[l]+(v[h]-v[l])*t[:,None],inv
    lo=np.concatenate([a,a]); hi=np.concatenate([b,c]); nv,inv=meio(lo,hi); m1=n+inv[:len(a)]; m2=n+inv[len(a):]; v2=np.vstack([v,nv]) if len(nv) else v
    ta=np.stack([a,m1,m2],1); tb=np.vstack([np.stack([m1,b,c],1),np.stack([m1,c,m2],1)]); um=km==1; um2=np.concatenate([um,um])
    den+= [ta[um],tb[~um2]]; fora+=[ta[~um],tb[um2]]
    return limpa(v2,np.vstack(den)),limpa(v2,np.vstack(fora))
def limpa(v,f):
    f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    if not len(f): return np.zeros((0,3)),np.zeros((0,3),int)
    u,inv=np.unique(f,return_inverse=True); return v[u],inv.reshape(-1,3)
def junta(*l):
    l=[q for q in l if len(q[1])]
    if not l: return np.zeros((0,3)),np.zeros((0,3),int)
    n=0; V=[]; Fs=[]
    for v,f in l: V.append(v); Fs.append(f+n); n+=len(v)
    return np.vstack(V),np.vstack(Fs)
def espelha(v,f): return v*A([-1,1,1]),f[:,::-1]
def simplifica(v,f,alvo):
    import bpy
    if len(f)<=alvo: return v,f
    me=bpy.data.meshes.new('t'); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o); m=o.modifiers.new('d','DECIMATE'); m.ratio=alvo/len(f); m.use_collapse_triangulate=True
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); q=e.to_mesh(); q.calc_loop_triangles(); v2=np.empty(len(q.vertices)*3); q.vertices.foreach_get('co',v2); f2=np.empty(len(q.loop_triangles)*3,int); q.loop_triangles.foreach_get('vertices',f2); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return limpa(v2.reshape(-1,3),f2.reshape(-1,3))
# ---------- peças avulsas ----------
def caixa(c,t,r=.01,seg=3):
    import bpy,bmesh
    b=bmesh.new(); bmesh.ops.create_cube(b,size=1); 
    for q in b.verts: q.co=[q.co[i]*t[i] for i in range(3)]
    if r: bmesh.ops.bevel(b,geom=list(b.edges),offset=min(r,min(t)*.49),segments=seg,profile=.5,affect='EDGES')
    bmesh.ops.triangulate(b,faces=b.faces); b.verts.index_update(); v=A([list(q.co) for q in b.verts])+A(c); f=A([[q.index for q in w.verts] for w in b.faces]); b.free(); return v,f
def torno(per,n=32,eixo='x',c=(0,0,0)):
    # per: lista de (raio, ao longo do eixo)
    a=np.linspace(0,2*np.pi,n,endpoint=False); m=len(per); V=[]
    for r,h in per: V.append(np.stack([np.full(n,h),np.cos(a)*r,np.sin(a)*r],1))
    v=np.vstack(V); f=[]
    for i in range(m-1):
        for j in range(n): k=(j+1)%n; p,q,s,t=i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j; f+=[[p,s,q],[p,t,s]]
    v=v if eixo=='x' else v[:,[1,0,2]] if eixo=='y' else v[:,[1,2,0]]; f=A(f)
    if eixo=='y': f=f[:,::-1]
    return v+A(c),f
def tubo(ps,r,n=10,fecha=False):
    ps=A(ps,float); m=len(ps); V=[]; up=A([0,1.,0.001]); f=[]
    for i in range(m):
        a=ps[(i-1)%m if fecha else max(i-1,0)]; b=ps[(i+1)%m if fecha else min(i+1,m-1)]; t=(b-a)/np.linalg.norm(b-a); s=np.cross(t,up); s=s/np.linalg.norm(s) if np.linalg.norm(s)>1e-3 else A([1.,0,0]); u=np.cross(s,t); R=r[i] if hasattr(r,'__len__') else r
        for j in range(n): an=2*np.pi*j/n; V.append(ps[i]+(s*np.cos(an)+u*np.sin(an))*R)
    for i in range(m if fecha else m-1):
        for j in range(n): k=(j+1)%n; i2=(i+1)%m; p,q,w,t=i*n+j,i*n+k,i2*n+k,i2*n+j; f+=[[p,q,w],[p,w,t]]
    return A(V),A(f)
def suave(ps,k=6):
    from scipy.interpolate import CubicSpline
    ps=A(ps,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ps,axis=0),axis=1))]; c=CubicSpline(d,ps); return c(np.linspace(0,d[-1],(len(ps)-1)*k+1))
def nplano(v,f,ang=35):
    # normais com quinas: divide os vértices onde a dobra passa do ângulo
    t=v[f]; fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); ar=np.linalg.norm(fn,axis=1); un=fn/np.maximum(ar,1e-12)[:,None]; cos=np.cos(np.radians(ang)); viz=[[] for _ in v]
    key=np.round(v,5); _,g=np.unique(key,axis=0,return_inverse=True); g=g.ravel(); viz={}
    for i,q in enumerate(f):
        for j in q: viz.setdefault(g[j],[]).append(i)
    V=[];N=[];F=[];m={}
    for i,q in enumerate(f):
        w=[]
        for j in q:
            l=viz[g[j]]; n=sum((fn[k] for k in l if un[k]@un[i]>cos),np.zeros(3)); n=n/max(np.linalg.norm(n),1e-12); k=(g[j],tuple(np.round(n,2)))
            if k not in m: m[k]=len(V); V.append(v[j]); N.append(n)
            w.append(m[k])
        F.append(w)
    return A(V),A(F),A(N)
def fita(ps,la,al,n=10,q=3.,cima=(0,1,0)):
    # barra que segue uma linha, com corte retangular de cantos redondos. la: largura na direção de "cima", al: espessura
    ps=A(ps,float); m=len(ps); V=[]; f=[]; cima=A(cima,float)
    for i in range(m):
        t=ps[min(i+1,m-1)]-ps[max(i-1,0)]; t/=np.linalg.norm(t); s=np.cross(t,cima); s/=np.linalg.norm(s); u=np.cross(s,t); L=la[i] if hasattr(la,'__len__') else la; H=al[i] if hasattr(al,'__len__') else al
        for j in range(n): a=2*np.pi*(j+.5)/n; c,d=np.cos(a),np.sin(a); c=np.sign(c)*abs(c)**(2/q); d=np.sign(d)*abs(d)**(2/q); V.append(ps[i]+u*c*L/2+s*d*H/2)
    for i in range(m-1):
        for j in range(n): k=(j+1)%n; f+=[[i*n+j,i*n+k,(i+1)*n+k],[i*n+j,(i+1)*n+k,(i+1)*n+j]]
    a=len(V); V+= [ps[0],ps[-1]]
    for j in range(n): k=(j+1)%n; f+=[[a,k,j],[a+1,(m-1)*n+j,(m-1)*n+k]]
    v,f=A(V),A(f); 
    # confere o lado de fora
    t=v[f]; vol=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()
    return (v,f) if vol>0 else (v,f[:,::-1])
def solido(F,lo,hi,h,alvo,n=2):
    # peça pequena feita por função
    v,f=malha(F,lo,hi,h); v=assenta(F,v,n); v,f=simplifica(v,f,alvo); return v,f,normais(F,v,.002)
def cx(x,y,z,c,t,r):
    # caixa arredondada (função)
    q=[np.abs(p-c[i])-t[i]/2+r for i,p in enumerate((x,y,z))]; return np.sqrt(sum(np.maximum(k,0)**2 for k in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def roda(R,L,aro,raios=6,est='dupla',h=.0055,alvo=3600):
    # devolve lista de (v,f,n,mat) centrada na origem, face de fora em +x
    r0=R*aro; y=L/2; out=[]
    per=[(r0*.985,-y*.84),(r0*1.02,-y*.98),(r0*1.10,-y),(R*.93,-y*1.0),(R*.975,-y*.90),(R*.998,-y*.70),(R,-y*.40),(R,-y*.02),(R*.985,0),(R,y*.02),(R,y*.40),(R*.998,y*.70),(R*.975,y*.90),(R*.93,y*1.0),(r0*1.10,y),(r0*1.02,y*.98),(r0*.985,y*.84)]
    out.append((*nplano(*torno(per,44,'x'),ang=30),'pneu'))
    for s in(-.52,.52): out.append((*nplano(*torno([(R+.0008,s*y-.004),(R+.0008,s*y+.004)],44,'x'),ang=30),'fresta'))
    aroP=[(r0*.90,-y*.8),(r0*.90,y*.45),(r0*.955,y*.70),(r0*.965,y*.865),(r0*1.0,y*.905),(r0*1.012,y*.86),(r0*1.0,y*.80)]; v,f=torno(aroP,48,'x'); out.append((*nplano(v,f[:,::-1] if False else f,ang=30),'liga'))
    # face com raios
    def G(x,a,b):
        r=np.sqrt(a*a+b*b); t=np.arctan2(b,a); face=y*.80-.040*(1-ss(.12,.95,r/r0))+.030*np.exp(-(r/(r0*.26))**4); f=np.maximum(x-face,(face-.030)-x); k=2*np.pi/raios; w=(t+k/2)%k-k/2; lat=np.abs(r*np.sin(w)); rr=r/r0
        if est=='dupla': cen=mis(.030,.115,cl((rr-.25)/.7))*r0*1.0; e=np.abs(lat-cen)-r0*mis(.068,.050,cl(rr)); e=np.minimum(e,lat*.0+np.where(rr<.30,-.02,9)); j=e
        elif est=='bloco': e=lat-r0*mis(.10,.19,cl(rr)**1.4); g=-(np.abs(lat)-r0*.035*ss(.42,.60,rr)*(1-ss(.86,.93,rr))); j=smax(e,np.where((rr>.44)&(rr<.90),g,-1),.006)
        elif est=='fina': w2=(t+k/2+.42*(rr-.3))%k-k/2; e=np.abs(r*np.sin(w2))-r0*mis(.060,.040,cl(rr)); j=e
        else: e=lat-r0*.10; j=e
        j=smin(j,r-r0*.20,.02); j=smin(j,-(r-r0*.925),.02); f=smax(f,j,.008); f=np.maximum(f,r-r0*.965); f=np.maximum(f,-(r-r0*.055)); return f
    v,f,n=solido(G,(y*.2,-r0,-r0),(y*1.05,r0,r0),h,alvo); out.append((v,f,n,'liga'))
    out.append((*nplano(*torno([(r0*.062,y*.70),(r0*.058,y*.80),(0.0005,y*.815)],20,'x'),ang=30),'pretob'))
    for i in range(5): a=2*np.pi*i/5+.3; out.append((*nplano(*torno([(.0095,y*.68),(.0095,y*.735),(.0005,y*.74)],8,'x',(0,np.cos(a)*r0*.135,np.sin(a)*r0*.135)),ang=30),'aco'))
    out.append((*nplano(*torno([(r0*.30,y*.02),(r0*.74,y*.02),(r0*.74,-y*.12),(r0*.30,-y*.12)],36,'x'),ang=30),'aco')); out.append((*nplano(*torno([(0.0005,-y*.3),(r0*.90,-y*.3)],24,'x'),ang=30),'preto')); return out
def mis(a,b,t): return a+(b-a)*t
