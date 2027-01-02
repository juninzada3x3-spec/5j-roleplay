# Estampas fotográficas das roupas: junta 24 desenhos nossos (ferramentas/tatu3d) em jogo/fotoEstampas.jpg, 6 x 4 quadros de 512.
# Vermelho = claridade do desenho, verde = onde há tinta. uso: python3 ferramentas/fotoEstampas.py /tmp/tt jogo/fotoEstampas.jpg
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd
T=512;L='catrina medusa freira ninja bandido palhaca mascaras anjo_chora santa relogio cartas maquina chefeso jesus palhaco anjo_venda anjo_shh guerreiro coracao pomba roleta carro20 mao_dinheiro rosa'.split()
S=np.zeros((T*4,T*6,3),np.uint8)
for i,n in enumerate(L):
    a=np.asarray(Image.open(f'{sys.argv[1]}/{n}0.png').convert('RGBA')).astype(np.float32)/255;al=a[...,3];ys,xs=np.where(al>.1);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;l=int(max(y1-y0,x1-x0)*1.02);cx=(x0+x1)//2;cy=(y0+y1)//2
    def rec(m):
        q=np.zeros((l,l),np.float32);oy,ox=cy-l//2,cx-l//2;Y0,Y1,X0,X1=max(0,oy),min(m.shape[0],oy+l),max(0,ox),min(m.shape[1],ox+l);q[Y0-oy:Y1-oy,X0-ox:X1-ox]=m[Y0:Y1,X0:X1];return np.asarray(Image.fromarray(q).resize((T,T),Image.LANCZOS))
    A=np.clip(rec(al),0,1);g=rec(a[...,:3].mean(2)*al)/np.maximum(A,.05);v=g[A>.6];lo,hi=np.percentile(v,2),np.percentile(v,98.5);g=np.clip((g-lo)/(hi-lo),0,1);g=np.clip(g+.9*(g-nd.gaussian_filter(g,9))+.5*(g-nd.gaussian_filter(g,2)),0,1)
    # a peça cortada pela foto some aos poucos embaixo, em vez de acabar reta
    y,x=np.mgrid[0:T,0:T]/T;r=np.random.default_rng(i);ru=nd.gaussian_filter(r.standard_normal((T,T)),9);ru/=np.abs(ru).max();fim=np.where((A>.3).sum(1)>T*.03)[0].max();larg=(A[max(0,fim-10):fim+1]>.5).mean()
    if larg>.2:A=A*np.clip((fim/T-.022-y+ru*.05)/.16,0,1)
    bx=np.minimum(x,1-x)/.02;A=A*np.clip(bx,0,1)*np.clip(y/.02,0,1)
    Y,X=i//6*T,i%6*T;S[Y:Y+T,X:X+T,0]=(g*A*255).astype(np.uint8);S[Y:Y+T,X:X+T,1]=(A*255).astype(np.uint8);S[Y:Y+T,X:X+T,2]=(A*128).astype(np.uint8)
Image.fromarray(S).save(sys.argv[2],quality=80,subsampling=0,optimize=True)
R=S[...,0].astype(float)/255;G=S[...,1].astype(float)/255
def prova(fundo,claro,esc):f=np.array(fundo);return (f*(1-G[...,None])+np.array(claro)*R[...,None]+np.array(esc)*(G-R).clip(0)[...,None])
Image.fromarray(np.vstack([prova((24,25,29),(238,236,230),(14,14,16)),prova((236,233,226),(236,233,226),(20,20,22))]).clip(0,255).astype(np.uint8)).resize((1500,2000)).save('/tmp/prova.jpg')
