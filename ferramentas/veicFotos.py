# Miniaturas dos veículos para os menus: tira do modelo de verdade e grava jogo/veicImg.js. Precisa da pasta servida em localhost:8125
import base64,io,json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H=640,360
JS='''async(id)=>{const c0=CATALOGO.veiculos[id];cena.children.filter(o=>o.isLineSegments||o.isMesh).forEach(o=>o.visible=false);cena.background=new T3.Color(.0,.35,.0);const V=VISUAL.criar(id,{pint:c0.cor||'#b9bcbf',seg:c0.seg,liga:c0.liga,texto:c0.texto},'5JR2A26');V.detalhe(true);cena.add(V.g);const b=new T3.Box3().setFromObject(V.g),s=b.getSize(new T3.Vector3()),m=b.getCenter(new T3.Vector3()),R=Math.max(s.z,s.x*1.25,s.y*1.45);cam.aspect=16/9;cam.fov=20;cam.near=.05;cam.far=900;cam.updateProjectionMatrix();const d=new T3.Vector3(.70,.26,.72).normalize().multiplyScalar(R*2.05);cam.position.copy(m).add(d);cam.lookAt(m);
const f=cor=>{cena.background=new T3.Color(...cor);r.render(cena,cam);return r.domElement.toDataURL('image/png')};const a=f([0,0,0]),e=f([1,1,1]);cena.remove(V.g);V.solta();return [a,e]}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H});pg.set_default_timeout(560000);pg.goto('http://localhost:8125/ferramentas/veiculos.html');pg.evaluate(f'liga({W},{H})');ids=pg.evaluate('Object.keys(CATALOGO.veiculos)');out={}
    import numpy as np
    for i in ids:
        a,e=[np.asarray(Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB')).astype('float32') for q in pg.evaluate(JS,i)]
        al=1-np.clip((e-a).mean(2)/255,0,1); c=np.where(al[...,None]>.004,a/np.maximum(al[...,None],.004),0); c=255*(np.clip(c,0,255)/255)**.62
        im=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA').resize((224,126),Image.LANCZOS); f=io.BytesIO(); im.save(f,'WEBP',quality=74,method=6); out[i]=base64.b64encode(f.getvalue()).decode()
    b.close()
open('jogo/veicImg.js','w').write('// Feito por ferramentas/veicFotos.py\nvar VEICIMG = '+json.dumps(out)+';\n'); print(len(out),sum(map(len,out.values()))//1024,'KB')
