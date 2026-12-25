# figurinhas das 12 sobrancelhas para o editor
import cv2,numpy as np
i=cv2.imread('img/fios.jpg')[:,:,2];o=np.zeros((3*64,4*110),np.uint8)
for k in range(12):
    c=i[(k//4)*512:(k//4+1)*512,(k%4)*512:(k%4+1)*512];s=(c>70).sum(1)>2;r=np.where(s)[0];g=np.split(r,np.where(np.diff(r)>22)[0]+1);g=max(g[:1],key=len) if len(g[0])>25 else max(g[:2],key=len);b=c[g[0]:g[-1]+1]
    if len(g)>150: b=b[:len(g)//2]
    x=np.where((b>60).any(0))[0];b=b[:,x[0]:x[-1]+1];e=min(98/b.shape[1],50/b.shape[0]);b=cv2.resize(b,None,fx=e,fy=e,interpolation=cv2.INTER_AREA);y0=(k//4)*64+(64-b.shape[0])//2;x0=(k%4)*110+(110-b.shape[1])//2;o[y0:y0+b.shape[0],x0:x0+b.shape[1]]=b
a=np.clip(o.astype(float)*1.5,0,255).astype(np.uint8);cv2.imwrite('img/sob.png',np.dstack([np.full_like(a,10),np.full_like(a,18),np.full_like(a,30),a]));cv2.imwrite('/tmp/sob.jpg',cv2.resize(255-a,None,fx=2,fy=2))
