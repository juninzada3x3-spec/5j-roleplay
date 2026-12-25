# junta.py: reduz as fotos, clareia as peças pretas e grava tudo numa folha só em jogo/itensImg.js
import glob,os,base64,io,json,sys
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
T=int(os.environ.get('T','176'));Q=int(os.environ.get('Q','84'));A=os.path.dirname(os.path.abspath(__file__));L=sorted(os.path.basename(f)[:-4] for f in glob.glob('/tmp/itens/*.png'));C=8;R=-(-len(L)//C);O=Image.new('RGBA',(C*T,R*T),(0,0,0,0))
for i,n in enumerate(L):
    a=Image.open(f'/tmp/itens/{n}.png').convert('RGBA');v=np.asarray(a).astype(np.float32)/255;al=v[...,3:];pre=v[...,:3]*al
    # reduz com a cor já multiplicada pela transparência, para a borda não escurecer
    def red(x): return np.stack([np.asarray(Image.fromarray(x[...,k]).resize((T,T),Image.LANCZOS)) for k in range(x.shape[-1])],-1)
    p=np.clip(red(pre),0,1);b=np.clip(red(al),0,1);rgb=np.where(b>1e-3,p/np.maximum(b,1e-3),0);rgb=np.clip(rgb,0,1);m=(rgb.mean(-1)*b[...,0]).sum()/max(1,b.sum())
    if m<.30: k=min(1.0,(.30-m)/.20);rgb=np.clip(rgb**(1-.26*k)*(1+.10*k),0,1)
    c=rgb.mean(-1,keepdims=True);rgb=np.clip(c+(rgb-c)*1.14,0,1);O.paste(Image.fromarray((np.concatenate([rgb,b],-1)*255+.5).astype(np.uint8),'RGBA'),(i%C*T,i//C*T))
f=io.BytesIO();O.save(f,'WEBP',quality=Q,method=6,alpha_quality=88);b=f.getvalue();O.save('/tmp/itens_folha.png')
open(f'{A}/../../jogo/itensImg.js','w').write('// Retratos dos itens, feitos com os modelos 3D de ferramentas/itens (tira.py e junta.py). Uma folha só, com fundo transparente.\nvar ITENS_IMG = { n: '+json.dumps({n:i for i,n in enumerate(L)},separators=(',',':'))+f", col: {C}, lin: {R}, url: 'data:image/webp;base64,"+base64.b64encode(b).decode()+"' };\n");print(len(L),'itens',O.size,len(b)//1024,'KB')
