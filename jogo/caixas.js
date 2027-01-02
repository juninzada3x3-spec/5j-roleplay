// Gabinetes solidários à carroceria. Duas malhas por instalação, sem luzes dinâmicas extras.
var CAIXAS = (()=>{
  const T=THREE;
  function medidas(m,c,M,g) {
    const p=MIDIA5J.perfil(m,c);
    if(!p||!M)return null;
    const pick=!!M.bagagem?.pick,traseira=M.zc-M.L/2;
    const H=M.bagagem||{tras:traseira+.20,frente:traseira+.90,piso:M.R+.20,teto:M.R+.80,larg:M.W*.62};
    // A cacamba e aberta: o paredao usa a altura de carga definida no perfil, sem atravessar a cabine.
    const teto=pick?Math.max(H.teto,H.piso+p.espaco.altura+.025):H.teto;
    const espaco={largura:Math.min(p.espaco.largura,H.larg-.024),altura:Math.min(p.espaco.altura,teto-H.piso-.025),profundidade:Math.min(p.espaco.profundidade,H.frente-H.tras-.085)};
    const a=MIDIA5J.layout(p,g,espaco);if(!a)return null;
    return {...a,teto,base:H.piso,z:H.tras+.065,pick};
  }
  // Junta as peças do gabinete. A iluminação de cada superfície já é gravada nos vértices.
  function lote() {
    const xyz=[],rgb=[];
    function add(geo,cor,x,y,z,acab=0) {
      const pos=geo.attributes.position,n=geo.attributes.normal,idx=geo.index, c=new T.Color(cor);
      for(let i=0;i<(idx?idx.count:pos.count);i++) {
        const j=idx?idx.getX(i):i, px=pos.getX(j),py=pos.getY(j),pz=pos.getZ(j);
        let k=.77+.19*n.getY(j)-.13*n.getX(j)-.07*n.getZ(j);
        // Texturas procedurais nos vértices, sem imagens ou materiais extras.
        if(acab) {
          const u=px+pz*.43, v=py+pz*.61, hash=Math.sin(u*163+v*297)*Math.cos(v*189-u*73);
          k*=acab===1?1+.07*hash:acab===2?.92+.11*Math.sin(v*82+2*Math.sin(u*17)):
            acab===3?1+.06*Math.sin(u*104)*Math.sin(v*98):
            acab===4?.91+.12*Math.sin((u+v)*95)*Math.sin((u-v)*91):.94+.085*Math.sin(v*215);
        }
        xyz.push(x+pos.getX(j),y+pos.getY(j),z+pos.getZ(j));
        rgb.push(c.r*k,c.g*k,c.b*k);
      }
      geo.dispose();
    }
    const box=(x,y,z,w,h,d,c,acab=0)=>{const seg=n=>acab?Math.max(1,Math.min(10,Math.ceil(n/.12))):1;add(new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d)),c,x,y,z,acab);};
    const anel=(x,y,z,r,t,c)=>add(new T.TorusGeometry(r,t,5,24),c,x,y,z);
    const cone=(x,y,z,r,R,d,c)=>add(new T.CylinderGeometry(r,R,d,8).rotateX(-Math.PI/2),c,x,y,z);
    // Baffle de MDF com furos reais, nao discos desenhados sobre painel solido.
    function face(x,w,y0,y1,furos,c,acab) {
      const s=new T.Shape();s.moveTo(-w/2,y0);s.lineTo(w/2,y0);s.lineTo(w/2,y1);s.lineTo(-w/2,y1);s.closePath();
      for(const o of furos){const h=new T.Path();h.absarc(-(o.x-x),o.y,o.r,0,Math.PI*2,true);s.holes.push(h);}
      add(new T.ShapeGeometry(s,24).rotateY(Math.PI),c,x,0,0,acab);
    }
    // Perfil de revolucao em XY, com a boca virada para tras (-z). Cada par
    // de aneis recebe normais suaves e cor propria, dando profundidade real.
    function perfil(x,y,aneis,n=32){
      for(let i=0;i<aneis.length-1;i++){
        const [r,z,cor]=aneis[i],[R,Z]=aneis[i+1],v=[],ix=[];
        for(let j=0;j<n;j++){const a=j*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);v.push(r*c,r*s,z,R*c,R*s,Z);}
        for(let j=0;j<n;j++){const a=2*j,b=2*((j+1)%n);ix.push(a,a+1,b,b,a+1,b+1);}
        const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
        add(geo,cor,x,y,0);
      }
    }
    function malha() {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.computeBoundingSphere();
      return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));
    }
    return {box,anel,cone,face,perfil,malha};
  }
  function fabrica(a,g,black) {
    g=MIDIA5J.normaliza(g);
    const {fundo:f,escala}=a, corpo=lote(),led=lote();
    const cor=black?'#16181b':g.modoLed===3?'#23252c':g.modoLed===2?'#ffffff':g.led,
      preto='#090a0c',metal=black?'#17181b':'#898b8e',aro=black?'#202123':'#44474b',
      acabamento=['#292a2e','#71523a','#242529','#303338','#777b82','#555964'];
    function gabinete(box,holes,principal) {
      const {x,y:y0,w,h:H,f:depth}=box,y1=y0+H,mid=y0+H/2,chapa=Math.min(.018,depth*.13),
        textura=principal?g.textura:g.texturaCorn,grafite=black?'#101114':principal?g.pintura:g.pinturaCorn,
        moldura=black?'#191a1c':acabamento[textura];
      corpo.box(x,mid,depth-chapa/2,w,H,chapa,grafite,textura+1);
      for(const k of [-1,1])corpo.box(x+k*(w/2-chapa/2),mid,depth/2,chapa,H,depth,grafite,textura+1);
      for(const y of [y0+chapa/2,y1-chapa/2])corpo.box(x,y,depth/2,w-2*chapa,chapa,depth,grafite,textura+1);
      corpo.face(x,w,y0,y1,holes,grafite,textura+1);
      const trim=Math.min(.009,H*.05),edge=Math.min(.012,w*.02);
      for(const k of [-1,1]){
        corpo.box(x+k*(w/2-edge/2),mid,-.004,edge,H,.009,moldura);
        if(principal)corpo.box(x+k*(w/2-chapa*.55),mid,depth*.65,chapa*.9,Math.min(H*.39,.14),Math.min(depth*.42,.15),preto);
      }
      for(const y of [y0+trim/2,y1-trim/2])corpo.box(x,y,-.004,w-2*edge,trim,.009,moldura);
      led.box(x,y0+trim*.55,-.011,w*.82,Math.min(.004,trim*.6),.004,cor);
    }
    const furo=o=>({...o,r:o.r*.94});
    gabinete(a.grave,[...a.falantes,...a.dutos].map(furo),true);
    if(a.corn){
      gabinete(a.corn,[...a.bocas,...a.tweeters].map(furo),false);
      // Pes de borracha da corneteira apoiada no gabinete de graves.
      if(a.pos===1)for(const sx of [-1,1])for(const z of [.045,Math.max(.045,a.corn.f-.045)])corpo.box(sx*Math.min(a.grave.w,a.corn.w)*.36,(a.grave.h+a.corn.y)/2,z,.036,a.corn.y-a.grave.h,.035,'#15171a');
    }
    const hornF=a.corn?.f||f;
    // Woofer: aro fundido, parafusos, suspensao de borracha, cone de papel
    // com relevo e calota central. O cone e concavo, nao um cilindro plano.
    for(const {x,y,r} of a.falantes){
      const q=Math.min(r*.36,f*.43),c=g.falante===2?'#5f5a51':g.falante===1?'#24272b':'#454649';
      corpo.perfil(x,y,[[r,0,aro],[r,-.011*escala,aro],[r*.93,-.015*escala,metal],[r*.86,-.015*escala,aro],[r*.84,-.009*escala,preto],
        [r*.79,-.016*escala,'#34363a'],[r*.73,-.012*escala,'#1d1e20'],[r*.69,.002,c],
        [r*.55,q*.34,c],[r*.35,q*.68,c],[r*.27,q*.84,'#25272a'],[r*.21,q*.84,'#45484b'],
        [r*.13,q*.54,'#3d4043'],[.0001,q*.43,'#35383b']],r<.14?28:32);
      for(let i=0;i<8;i++){const k=i*Math.PI/4;corpo.cone(x+Math.cos(k)*r*.91,y+Math.sin(k)*r*.91,-.017*escala,r*.023,r*.023,.003,metal);}
      // LED fino, sem pintar todo o anel do alto-falante.
      led.anel(x,y,-.017*escala,r*.969,Math.min(.0018,r*.013),cor);
      corpo.anel(x,y,q*.80,r*.264,Math.min(.0018,r*.012),'#1d1f22');
    }
    // Corneta reta de boca redonda: flange, garganta profunda e flare curvo.
    // O perfil vai para dentro do gabinete, com sombreado de plastico moldado.
    for(const {x,y,r} of a.bocas){
      const q=Math.min(hornF*.67,r*1.04);
      corpo.perfil(x,y,[[r,0,aro],[r,-.009*escala,metal],[r*.93,-.012*escala,'#35383b'],[r*.84,-.008*escala,'#66696b'],
        [r*.76,.006,'#4b4e50'],[r*.61,q*.24,'#303235'],[r*.43,q*.53,'#1c1e20'],[r*.27,q*.83,'#101113'],[r*.14,q,'#070809'],[.0001,q,'#070809']],32);
      for(let i=0;i<4;i++){const k=Math.PI/4+i*Math.PI/2;corpo.cone(x+Math.cos(k)*r*.945,y+Math.sin(k)*r*.945,-.013*escala,r*.035,r*.035,.003,metal);}
    }
    // Dutos de ar redondos, com rebordo e interior escuro (bass reflex).
    for(const {x,y,r} of a.dutos)corpo.perfil(x,y,[[r,0,aro],[r,-.008*escala,metal],[r*.88,-.009*escala,preto],[r*.76,.008,'#27292b'],[r*.73,Math.min(f*.55,.10),preto],[.0001,Math.min(f*.55,.10),preto]],24);
    for(const {x,y,r} of a.tweeters){
      corpo.perfil(x,y,[[r,0,aro],[r,-.008,metal],[r*.79,-.008,'#454950'],[r*.54,.005,preto],[r*.16,.009,'#d7d9dc'],[.0001,.009,'#d7d9dc']],20);
      led.anel(x,y,-.010,r*.96,.0009,cor);
    }
    if(g.modulo){
      const w=a.grave.w,x=a.grave.x,y=a.rodape*.48,mw=w*(.33+.13*g.modulo);
      corpo.box(x,y,-.012,mw,a.rodape*.65,.025,metal);
      for(let i=0;i<9;i++)corpo.box(x+(i-4)*mw*.10,y,-.028,mw*.035,a.rodape*.50,.006,'#3b3f49');
      for(let i=0;i<g.modulo;i++)led.box(x+mw*.5+.014+.012*i,y,-.021,.007,.014,.005,cor);
    }
    const obj=new T.Group(), luz=led.malha();
    obj.add(corpo.malha(),luz);
    obj.position.set(0,a.base,a.z);
    return {obj,luz};
  }
  function remove(V) {
    const c=V.caixa;
    if(!c) return;
    V.corpo.remove(c.obj);
    for(const o of c.obj.children){ o.geometry.dispose(); o.material.dispose(); }
    V.caixa=null;
  }
  function veste(v) {
    const V=v.V,g=v.d.caixa, black=!!v.d.vip?.black;
    const id=g && JSON.stringify([MIDIA5J.normaliza(g),black]);
    if(!V || V.caixa?.id===id) return;
    remove(V);
    if(!g) return;
    const a=medidas(v.m,v.cat,v.M,g);
    if(!a) return;
    if(!V.limpaCaixa) {
      const solta=V.solta;
      V.solta=()=>{remove(V);solta();}; V.limpaCaixa=true;
    }
    V.caixa={...fabrica(a,g,black),id,pick:a.pick,modo:black?1:g.modoLed??1};
    V.corpo.add(V.caixa.obj);
    V.caixa.obj.visible=a.pick || !!v.d.malaAberta;
  }
  // LED: 0 fixo, 1 no ritmo, 2 arco-íris, 3 apagado (a cor escura já vem na malha)
  function pinta(cor,modo,pulso) {
    if(modo===2) cor.setHSL((performance.now()/5000)%1,1,.5).multiplyScalar(1.2+1.6*pulso);
    else cor.setScalar(modo===3?1:modo===0?1.5:.6+1.8*pulso);
  }
  function quadro(v,d) {
    const c=v.V.caixa;
    c.obj.visible=d<48 && (c.pick || (v.malaV||0)>.22);
    if(c.obj.visible) pinta(c.luz.material.color,c.modo,globalThis.MULTIMIDIA?.pulso('v:'+v.placa)||0);
  }
  return {medidas,veste,quadro,fabrica,pinta};
})();
