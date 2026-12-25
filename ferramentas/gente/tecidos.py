
# desenho do tecido: relevo (vermelho, verde) e brilho (azul)
import cv2,numpy as np,os
Sz=1024
def le(f): return cv2.imread(f)[...,::-1].astype(np.float32)/255 if os.path.exists(f) else None
def faz(c,s,modo,jeans=None):
    p=f'full/clothes/{c}/{c}_';D=le(p+'diffuse.png');N=le(p+'normal.png');A=le(p+'ao.png');D=cv2.resize(D,(2048,2048),interpolation=cv2.INTER_AREA) if D.shape[0]>2048 else D;h=D.shape[0]
    N=cv2.resize(N,(h,h),interpolation=cv2.INTER_AREA) if N is not None else np.full((h,h,3),.5,np.float32);A=cv2.resize(A,(h,h),interpolation=cv2.INTER_AREA)[...,1] if A is not None else np.ones((h,h),np.float32)
    L=(D**2.2)@np.array([.3,.59,.11],np.float32);V=1-np.linspace(0,1,h)[:,None]*np.ones((1,h));U=np.linspace(0,1,h)[None,:]*np.ones((h,1))
    out=np.ones((h,h),np.float32)
    def nor(m,suave=90,forca=1):
        w=m.astype(np.float32);b=cv2.GaussianBlur(L*w,(0,0),suave)/np.maximum(cv2.GaussianBlur(w,(0,0),suave),.02);md=np.median(L[m]);q=(L/np.maximum(b*.5+md*.5,.004));return np.clip(1+(q-1)*forca,.12,2.3)
    ao=np.clip(.30+.80*A,0,1)
    if s=='c06': j=(V<.585);out=np.where(j,nor(j,140),1);ao=np.where(j,np.where(V>.50,np.maximum(ao,.95),ao),np.maximum(ao,.72))
    elif s=='c01': m=L>.0;b=D[...,2]>D[...,0]*1.12;o=(D[...,0]>D[...,2]*1.25)&(L>.02);out=np.where(b,nor(b,60),np.where(o,nor(o,60) if o.sum()>99 else 1,nor(~b&~o,120)))
    elif s=='c05': sh=(D[...,0]>D[...,1]*1.25);sh=cv2.dilate(sh.astype(np.uint8),np.ones((25,25)))>0;m=(L>.004)&~sh;out=np.where(m,nor(m,60),1);ao=np.maximum(ao,.62)
    elif s=='ter': cam=((U>.335)&(U<.495)&(V>.894))|((U>.335)&(U<.432)&(V>.81))|((U>.32)&(U<.392)&(V>.53)&(V<.90)&(L>.05))|((U>.885)&(U<.925)&(V>.53)&(V<.60)&(L>.05));cl=cam;m=(L>.002)&~cl;out=np.where(cl,np.clip(L/.62,.02,1.35),nor(m,50,1.1));ao=np.where(cam,np.maximum(ao,.85),ao);cs=(V<.525)&(V>.38)&(U<.745)&(cv2.GaussianBlur(out.astype(np.float32),(0,0),6)<.72);cs=cv2.GaussianBlur(cv2.dilate(cs.astype(np.float32),np.ones((25,25))),(0,0),8);out=out*(1-cs)+cs*.95;ao=ao*(1-cs)+np.maximum(ao,.92)*cs
    elif s=='wor': m=D[...,2]>D[...,0]*1.1;out=np.where(m,nor(m,140),1)
    elif s=='fe1': sc=(V>.44)&(V<.84)&(U<.80);m=(L>.0)&~sc;out=np.where(sc,nor(sc,120),1);ao=np.maximum(ao,.75)
    elif s=='f01': j=(U<.77)&(V<.575);out=np.where(j,nor(j,140),1);ao=np.maximum(ao,.75)
    elif s=='f02': j=(U<.75)&(V<.60);out=np.where(j,nor(j,140),1);ao=np.maximum(ao,.75)
    else: ao=np.maximum(ao,.75)
    b=np.clip(out*ao*.42,0,1)**(1/2.2);o=np.dstack([N[...,0],N[...,1],b]).astype(np.float32);o=fora(o,c);o=cv2.resize(o.astype(np.float32),(Sz,Sz),interpolation=cv2.INTER_AREA)
    sv(o,s,82)
def fora(o,c):
    """fora do molde da peça repete a cor da beirada, para não aparecer mancha preta de longe"""
    from proxy import mhclo,tri
    q=mhclo(f'full/clothes/{c}/{c}.mhclo');h=o.shape[0];m=np.zeros((h,h),np.uint8);p,u,t=tri(q['f'],q['ft']);uv=q['t'][u];P=np.round(np.stack([uv[:,0]*h,(1-uv[:,1])*h],1)*16).astype(np.int32)[t.reshape(-1,3)]
    for x in P: cv2.fillConvexPoly(m,x,255,cv2.LINE_8,4)
    m=cv2.erode(m,np.ones((3,3),np.uint8));_,lb=cv2.distanceTransformWithLabels(255-m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);iy,ix=np.where(m>0);v=np.zeros((lb.max()+1,3),np.float32);v[lb[iy,ix]]=o[iy,ix];return np.where((m>0)[...,None],o,v[lb])
def sv(o,s,q): cv2.imwrite(f'img/tec_{s}.jpg',np.clip(o[...,::-1]*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);print(s,os.path.getsize(f'img/tec_{s}.jpg')>>10,'KB',end=' ')
for c,s in {'male_casualsuit01':'c01','male_casualsuit02':'c02','male_casualsuit03':'c03','male_casualsuit05':'c05','male_casualsuit06':'c06','male_elegantsuit01':'ter','male_worksuit01':'wor','female_casualsuit01':'f01','female_casualsuit02':'f02','female_elegantsuit01':'fe1','female_sportsuit01':'fsp'}.items(): faz(c,s,'')
for c,s in {'shoes01':'s01','shoes02':'s02','shoes03':'s03','shoes06':'s06'}.items():
    D=le(f'full/clothes/{c}/{c}_diffuse.png')
    if s=='s06': # tira marca e etiqueta copiando o tecido do lado
        k=1024/900
        def copia(x0,y0,x1,y1,dx,dy):
            x0,y0,x1,y1,dx,dy=[int(round(v*k)) for v in(x0,y0,x1,y1,dx,dy)];w=np.zeros((y1-y0,x1-x0),np.float32);w[4:-4,4:-4]=1;w=cv2.GaussianBlur(w,(0,0),2.5)[...,None];D[y0:y1,x0:x1]=D[y0:y1,x0:x1]*(1-w)+D[y0+dy:y1+dy,x0+dx:x1+dx]*w
        copia(410,712,462,748,0,36);copia(400,345,515,425,-125,-70)
    D=np.clip(np.nan_to_num(D),0,1);L=(D**2.2)@np.array([.3,.59,.11],np.float32);h=L.shape[0];V=1-np.linspace(0,1,h)[:,None]*np.ones((1,h));U=np.linspace(0,1,h)[None,:]*np.ones((h,1))
    mk=np.zeros_like(L)
    if s=='s06': mk=((D[...,0]>.62*D[...,2])&(L>.12)).astype(np.float32);mk=cv2.GaussianBlur(mk,(0,0),1.5);a=(mk<.3)&(D[...,2]>D[...,0]*1.4);L=np.where(mk>.5,L/np.median(L[mk>.8]),L/np.median(L[a]))
    else: a=(L>.004)&(V<.80);L=L/np.median(L[a])
    meia={'s01':(U>.82)&(V>.73),'s02':(U>.77)&(V<.145),'s03':(V>.80)&(U>.23)&(U<.54),'s06':(U>.77)&(V<.145)}[s];L0=(D**2.2).mean(-1);L=np.where(meia,L0/np.median(L0[meia]),L)
    o=np.dstack([mk,np.zeros_like(L),np.clip(np.clip(L,.05,2.35)*.42,0,1)**(1/2.2)]).astype(np.float32);o=fora(o,c);sv(o if h<=1024 else cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA),s,82)
print()
