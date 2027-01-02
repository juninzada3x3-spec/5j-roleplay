# Santa Ceia (Giampietrino, c. 1520, cópia da de Leonardo) e Canção dos Anjos (Bouguereau, 1881): domínio público, Wikimedia Commons.
from foto2tatu import *
B='/tmp/claude-tool-results/d2601e1b-9643-54e3-98b7-c95f0c2d2aa9/'
def abre(f,cx): return np.asarray(Image.open(B+f).convert('L').crop(cx),float)/255
def borda(h,w,mx=.06,my=.10,sem=5):
    y,x=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(x/(mx*w),(w-1-x)/(mx*w)),np.minimum(y/(my*h),(h-1-y)/(my*h)));r=nd.gaussian_filter(np.random.default_rng(sem).normal(size=(h,w)),w/45);r/=r.std();return np.clip((d+.28*r*(d<1.6))*1.0,0,1)**.8
def ceia():
    L=nivel(abre('mcp-remote-browser-blob-1798837166671-xir5ro-ff756b9c.jpg',(2,106,1525,560)),1,99);h,w=L.shape;y=np.arange(h)[:,None]/h;L=L**.62
    M=borda(h,w,.05,.13);return tatua(L,M,1400,1.15,.06,.5,.45)
def anjos():
    L=nivel(abre('mcp-remote-browser-blob-1798837466972-zee1xb-39fb86a7.jpg',(600,170,1266,789)),1,99);h,w=L.shape;L=L**.72
    y,x=np.mgrid[0:h,0:w];M=borda(h,w,.09,.12,8);return tatua(L,M,1024,1.1,.05,.5,.4)
if __name__=='__main__':
    for n,f in (('ceia',ceia),('anjos',anjos)):
        T=f();np.save(f'/tmp/tt/{n}.npy',T);grava(T,f'/tmp/tt/{n}.jpg');sobre_pele(T).save(f'/tmp/tt/{n}_p.jpg');print(n,T.shape)
# O Anjo Caído (Alexandre Cabanel, 1847): domínio público, Wikimedia Commons
CAIDO='mcp-remote-browser-blob-1798839714328-r00ydx-2bc04a66.jpg'
def recorte(f,cx,g):
    L=nivel(abre(f,cx),1,99)**g;h,w=L.shape;return tatua(L,borda(h,w,.07,.12,9),1024,1.1,.05,.5,.4)
