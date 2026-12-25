import cv2,numpy as np
import dados_pos as dp
from atlas import *
PO=dp.pos('h');_,MK=PO
P=PO[0];C=np.array([0,1.650,.002])
hc=P-C;ax=abs(hc[...,0])
# região do couro cabeludo (onde a foto tem cabelo raspado)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
import dados as dd
z=hc[...,2];y=hc[...,1]
frente=np.interp(ax,[0,.03,.05,.062],[.060,.058,.046,.030]);lado=np.interp(z,[-.11,-.07,-.03,.012,.02,.035,.05],[-.098,-.086,-.050,-.034,-.012,.012,.030]);lin=np.where(z>.045,frente,lado)
def am(n,t): v=[q for k,q in dd.MOR if k==n][0];v=np.linalg.norm(v,axis=1,keepdims=True)/np.abs(v).max();return rasteriza(v)[0][...,0]>t
orel=am('eAba+',.16)|am('eLobo+',.25)
cab=ss(-.010,.008,y-lin)*(np.linalg.norm(hc,axis=-1)<.2);cab=cv2.GaussianBlur((cab*(~orel)).astype(np.float32),(0,0),4)
face=(hc[...,2]>.055)&(ax<.055)&(hc[...,1]<.05)&(hc[...,1]>-.075)&(MK>0);olho=(np.hypot(ax-.032,(hc[...,1]-.004)*1.3)<.022)|(np.hypot(ax*.7,hc[...,1]+.055)<.024);face&=~olho
from junta import ESQ
_o={q[0]:np.array(q[2]) for q in ESQ['h']['ossos']}
def junto(p,larg):
    d=np.abs(np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)-p);return np.linalg.norm(d,axis=-1)
EM=np.maximum(ss(.075,.045,junto(_o['maoE'],0)),ss(.10,.07,junto(_o['peE'],0)));EM=np.maximum(EM,ss(.045,.02,np.abs(P[...,1]-1.50))*(np.abs(P[...,0])<.12));EM=cv2.GaussianBlur((EM*(MK>0)).astype(np.float32),(0,0),6)[...,None]
def faz(n,s,forca=1,liso=.45):
    A,m=refaz(f'full/skins/textures/{n}.png');L=(A[...,::-1]/255.)**2.2;med=np.median(L[face],0);D=L/med
    b=cv2.GaussianBlur(D,(0,0),26);alvo=np.ones(3);D2=1+(D/np.maximum(b,.02)-1)*liso;D=D*(1-cab[...,None])+D2*alvo*cab[...,None]
    if 'dark' in n: l=D.mean(-1,keepdims=True);D=l+(D-l)*.55
    # corpo: tira manchas grandes e deixa parecido com o rosto
    corpo=(np.linalg.norm(hc,axis=-1)>.22)&(MK>0);bb=cv2.GaussianBlur(np.where(MK[...,None]>0,D,1.0),(0,0),30);D=np.where(corpo[...,None],D/np.maximum(bb,.05)*(1+(np.clip(bb,.5,1.8)-1)*.55),D)
    D=D*(1-EM)+np.clip(1+(D/np.maximum(cv2.GaussianBlur(np.where(MK[...,None]>0,D,1.0),(0,0),7),.05)-1),.6,1.5)*EM
    D=np.where(MK[...,None]>0,D,1);D,_=alarga(D,(MK>0).astype(np.uint8),10)
    o=np.clip(D*.42,0,1)**(1/2.2)*255;cv2.imwrite(f'img/{s}.jpg',np.round(o[...,::-1]).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,80,cv2.IMWRITE_JPEG_PROGRESSIVE,0]);import os;print(s,med.round(3),os.path.getsize(f'img/{s}.jpg')>>10,'KB')
for g,G in (('h','male'),('m','female')): faz(f'young_lightskinned_{G}_diffuse2',f'pele_{g}c');faz(f'young_darkskinned_{G}_diffuse',f'pele_{g}e');faz(f'old_lightskinned_{G}_diffuse',f'pele_{g}v')
# cabelos: brilho e transparência em cinza, um em cima do outro
for h,d in (('afro01','afro_diffuse'),('bob01','bob01_diffuse'),('bob02','bob02_diffuse'),('braid01','braid01_diffuse'),('long01','long01_diffuse'),('ponytail01','ponytail01_diffuse'),('short01','short01_diffuse'),('short02','short02_diffuse'),('short03','short03_diffuse'),('short04','short04_diffuse')):
    A=cv2.imread(f'full/hair/{h}/{d}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);al=A[...,3]/255 if A.shape[2]==4 else np.ones(A.shape[:2],np.float32);l=(A[...,:3]/255)**2.2@np.array([.15,.6,.25]);w=al>.5
    # tira a cor e a sombra grande, fica só o desenho dos fios
    b=cv2.GaussianBlur(l*al,(0,0),60)/np.maximum(cv2.GaussianBlur(al,(0,0),60),.02);q=l/np.maximum(b,.002);q=np.where(al>.02,q,1);q=np.clip(q/np.median(q[w])*.42,0,1)**(1/2.2)
    # brilho por baixo da borda transparente, para não aparecer contorno
    k=cv2.GaussianBlur(q*al,(0,0),8)/np.maximum(cv2.GaussianBlur(al,(0,0),8),.01);q=np.where(al>.3,q,np.where(cv2.GaussianBlur(al,(0,0),8)>.01,k,.6))
    S=1024;o=np.vstack([cv2.resize(q.astype(np.float32),(S,S),interpolation=cv2.INTER_AREA),cv2.resize(al,(S,S),interpolation=cv2.INTER_AREA)]);cv2.imwrite(f'img/cab_{h}.jpg',np.clip(o*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,74]);print(h,os.path.getsize(f'img/cab_{h}.jpg')>>10,'KB',end=' ')
# sobrancelhas e cílios: só transparência
o=[]
for i in range(1,13):
    a=cv2.imread(f'full/eyebrows/eyebrow{i:03d}/eyebrow{i:03d}.png',cv2.IMREAD_UNCHANGED)[...,3];o.append(cv2.resize(a,(512,512)) if a.shape[0]!=512 else a)
for i in (1,2,4): o.append(cv2.imread(f'full/eyelashes/eyelashes0{i}/eyelashes0{i}.png',cv2.IMREAD_UNCHANGED)[...,3])
o.append(np.zeros((512,512),np.uint8));cv2.imwrite('img/fios.jpg',np.vstack([np.hstack(o[i:i+4]) for i in range(0,16,4)]),[cv2.IMWRITE_JPEG_QUALITY,82]);print('fios',os.path.getsize('img/fios.jpg')>>10)
