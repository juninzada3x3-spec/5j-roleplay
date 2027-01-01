# Transforma uma imagem (render 3D nosso ou pintura de domínio público) em tatuagem preta e cinza: quanto mais escuro, mais tinta. Saída: cinza, 255 = tinta cheia, 0 = pele.
import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as nd
def nivel(L,a=2,b=98):
    p,q=np.percentile(L,[a,b]);return np.clip((L-p)/(q-p),0,1)
def tatua(L,M=None,larg=1024,gama=1.25,claro=.0,linha=.55,local=.35,graos=.05,sem=3):
    """L: luz 0..1; M: onde há desenho 0..1 (borda macia); claro: pele que aparece nas luzes"""
    h,w=L.shape;f=larg/w;L=np.asarray(Image.fromarray((L*255).astype('uint8')).resize((larg,round(h*f)),Image.LANCZOS),float)/255
    M=np.ones_like(L) if M is None else np.asarray(Image.fromarray((M*255).astype('uint8')).resize(L.shape[::-1],Image.LANCZOS),float)/255
    # contraste local: o tatuador separa cada forma da vizinha
    s=larg/22;m=nd.gaussian_filter(L*M,s)/np.maximum(nd.gaussian_filter(M,s),.05);L2=np.clip(L+local*(L-m),0,1)
    L2=np.clip(L2+.55*(L2-nd.gaussian_filter(L2,larg/420)),0,1)
    T=(1-L2)**gama;T=np.clip((T-claro)/(1-claro),0,1)
    # contorno fino e escuro nas bordas fortes
    g=nd.gaussian_gradient_magnitude(nd.gaussian_filter(L,larg/700),larg/700);g=np.clip(g/np.percentile(g[M>.5],98.5),0,1)**1.6
    T=np.clip(T+linha*g*(1-T)*.8,0,1)
    r=np.random.default_rng(sem).normal(size=T.shape);r=nd.gaussian_filter(r,.7);r/=r.std();T=np.clip(T+graos*r*np.sqrt(T*(1-T))*2,0,1)
    T*=M;return (T*255).astype('uint8')
def sobre_pele(T,pele=(176,120,88)):
    a=(T/255.)[...,None]*.93;c=np.array(pele)*(1-a)+np.array((20,24,28))*a;return Image.fromarray(c.astype('uint8'))
def grava(T,p,q=86): Image.fromarray(T).save(p,quality=q,optimize=True)
