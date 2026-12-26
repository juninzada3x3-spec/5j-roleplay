# Retratos das armas de jogo/armas.js para a mochila: grava jogo/armasImg.js. Precisa da pasta servida em localhost:8125
import base64,io,json
import numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
W=H=512
JS='''async(id)=>{cena.children.filter(o=>o.isLineSegments||o.isMesh).forEach(o=>o.visible=false);const K=MODELOS.K,a=new K.Malha();K.novo();const o=K.alvo(a);ARMAS5J.M[id]();K.alvo(o);const m=new T3.Mesh(VISUAL.geo(a),VISUAL.mat(VISUAL.uniforme({uDentro:{value:new T3.Vector4(0,0,0,0)}})));cena.add(m);const b=new T3.Box3().setFromObject(m),s=b.getSize(new T3.Vector3()),c=b.getCenter(new T3.Vector3());cam.aspect=1;cam.fov=16;cam.near=.01;cam.far=50;cam.up.set(1,0,0);const L=Math.max(s.y*.98,s.x*1.35);const d=new T3.Vector3(.30,-.28,1).normalize().multiplyScalar(L*3.9);cam.position.copy(c).add(d);cam.lookAt(c);const q=new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,0,1),-.42);cam.quaternion.multiply(q);cam.updateProjectionMatrix();sol.position.set(4,-1,6);sol.intensity=6.5;sol.color.set('#ffffff');
const f=v=>{cena.background=new T3.Color(v,v,v);r.render(cena,cam);return r.domElement.toDataURL('image/png')};const x=f(0),y=f(1);cena.remove(m);return [x,y]}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':W,'height':H});pg.set_default_timeout(560000);pg.goto('http://localhost:8125/ferramentas/veiculos.html');pg.add_script_tag(url='/jogo/armas.js');pg.evaluate(f'liga({W},{H})');out={}
    for i in pg.evaluate('Object.keys(ARMAS5J.M)'):
        a,e=[np.asarray(Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB')).astype('float32') for q in pg.evaluate(JS,i)]
        al=1-np.clip((e-a).mean(2)/255,0,1); c=np.where(al[...,None]>.004,a/np.maximum(al[...,None],.004),0); c=255*(np.clip(c*1.7,0,255)/255)**.46
        c=52+c*(203/255)  # as armas pretas precisam aparecer no fundo escuro da mochila
        im=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA'); x0,y0,x1,y1=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); L=max(x1-x0,y1-y0)*1.06; mx,my=(x0+x1)/2,(y0+y1)/2; im=im.crop((int(mx-L/2),int(my-L/2),int(mx+L/2),int(my+L/2))).resize((184,184),Image.LANCZOS); t=Image.new('RGBA',(192,192)); t.paste(im,(4,4)); h=np.asarray(t.getchannel('A')); import cv2; h=cv2.dilate(h,np.ones((3,3),np.uint8)); t2=Image.fromarray(np.dstack([np.full((192,192,3),150,'uint8'),(h*.55).astype('uint8')]),'RGBA'); im=Image.alpha_composite(t2,t); f=io.BytesIO(); im.save(f,'WEBP',quality=82,method=6); out[i]=base64.b64encode(f.getvalue()).decode(); im.save('/tmp/fav/ar_'+i+'.png')
    b.close()
open('jogo/armasImg.js','w').write('// Feito por ferramentas/armasFotos.py\nvar ARMASIMG = '+json.dumps(out)+';\n'); print(len(out),sum(map(len,out.values()))//1024,'KB')
