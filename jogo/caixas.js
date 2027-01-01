// Gabinetes solidários à carroceria. Duas malhas por instalação, sem luzes dinâmicas extras.
var CAIXAS = (()=>{
  const T=THREE;
  function medidas(m,c,M,g) {
    const p=MIDIA5J.perfil(m,c);
    if(!MIDIA5J.aceita(p,g)) return null;
    g=MIDIA5J.normaliza(g);
    // Usa o compartimento do próprio modelo, e reserva espaço para a tampa e a forração.
    const pick=!!M.bagagem?.pick, traseira=M.zc-M.L/2;
    const H=M.bagagem||{tras:traseira+.20,frente:traseira+.90,piso:M.R+.20,teto:M.R+1.4,larg:M.W*.62};
    const preferida=g.modelo===2?g.qtd:g.modelo===1?Math.min(2,g.qtd):g.qtd<3?g.qtd:Math.ceil(g.qtd/2);
    const borda=.025,d0=g.pol*.0254,p0=d0+.022,cornetas=g.cornetas;
    // tweeters no alto e módulo no rodapé ocupam uma faixa da frente
    const tw=g.tweeters?.06:0, rodape=g.modulo?.07:0, extra=tw+rodape;
    const f0=g.modelo===1?.32:g.modelo===3?.27:g.modelo===2?.20:.24;
    const esp=H.frente-H.tras-.085, borda_=H.teto-H.piso-.025, larguraMax=H.larg-.024;
    // Só o Paredão na caçamba pode passar da borda, quando os falantes não couberem abaixo dela.
    const alturaMax=pick&&g.modelo===1?Math.max(borda_,M.H-.08-H.piso-.025):borda_;
    if(![esp,alturaMax,larguraMax].every(n=>Number.isFinite(n)&&n>0)) return null;
    // A profundidade do gabinete nao deve encolher a frente: em hatchs e SUVs
    // com pouco espaco atras do banco, use uma caixa slim, com cones de tamanho real.
    // Escolha a disposicao que preserva os maiores diametros; cornetas podem ir ao lado.
    let melhor=null;
    for(let col=1;col<=g.qtd;col++) {
      const lin=Math.ceil(g.qtd/col), sw=col*p0+2*borda, sh=lin*p0+2*borda;
      for(let hc=cornetas?1:0;hc<=Math.min(3,cornetas);hc++) {
        const hr=hc?Math.ceil(cornetas/hc):0, hw=hc*.165, hh=hr*.105;
        for(const lado of cornetas?[false,true]:[false]) {
          const w0=Math.max(lado?sw+hw+borda:Math.max(sw,hw+2*borda),g.tweeters*.07+2*borda),h0=(lado?Math.max(sh,hh+2*borda):sh+hh)+extra;
          const escala=Math.min(1,larguraMax/w0,alturaMax/h0);
          const nota=escala-.009*Math.abs(col-preferida)-.003*(lado?1:0)-.001*(hr>2?hr-2:0);
          if(!melhor||nota>melhor.nota) melhor={nota,escala,col,lin,hornCols:hc,hornRows:hr,hw,hh,sw,sh,w0,h0,lado};
        }
      }
    }
    const {escala,col,lin,hornCols,hornRows,sw,sh,hw,hh,w0,h0,lado}=melhor;
    const largura=Math.min(larguraMax,Math.max(w0*escala,larguraMax*(g.modelo===1?.96:g.modelo===3?.90:g.modelo===2?.90:g.qtd===1?.62:.82)));
    const altura=Math.min(alturaMax,Math.max(h0*escala,g.modelo===1?borda_*.9:0)),fundo=Math.min(f0,esp);
    const falantesX=lado?(-w0/2+sw/2)*escala:0;
    const falantesY=(altura-(lado?(sh+extra)*escala:h0*escala))/2+rodape*escala;
    const cornetasX=lado?(w0/2-hw/2)*escala:0;
    const cornetasY=lado?(altura-(hh+extra)*escala)/2+rodape*escala:falantesY+sh*escala;
    return {col,lin,d:d0*escala,passo:p0*escala,largura,altura,fundo,borda:borda*escala,
      falantesX,falantesY,cornetasX,cornetasY,passoCornetaX:.165*escala,corneta:.105*escala,tw:tw*escala,rodape:rodape*escala,hornCols,hornRows,escala,
      base:H.piso,z:H.tras+.065,pick,agudos:cornetas,slim:fundo<f0-.005};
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
    const box=(x,y,z,w,h,d,c,acab=0)=>add(new T.BoxGeometry(w,h,d,acab?16:1,acab?12:1,acab?6:1),c,x,y,z,acab);
    const anel=(x,y,z,r,t,c)=>add(new T.TorusGeometry(r,t,5,24),c,x,y,z);
    const cone=(x,y,z,r,R,d,c)=>add(new T.CylinderGeometry(r,R,d,24).rotateX(-Math.PI/2),c,x,y,z);
    function malha() {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.computeBoundingSphere();
      return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));
    }
    return {box,anel,cone,malha};
  }
  function fabrica(a,g,black) {
    g=MIDIA5J.normaliza(g);
    const {largura:w,altura:h,fundo:f,d,passo,col,lin,borda,escala}=a, corpo=lote(), led=lote();
    const cor=black?'#16181b':g.modoLed===3?'#23252c':g.modoLed===2?'#ffffff':g.led, grafite=black?'#101114':g.pintura, cinza='#555968', preto='#0b0d14',
      moldura=['#343641','#71523a','#26282f','#323944','#747c88'][g.textura];
    corpo.box(0,h/2,f/2,w,h,f,grafite,g.textura+1);
    corpo.box(0,h/2,-.003,w-.025*escala,h-.025*escala,.010*escala,g.textura===1?'#34261c':preto);
    // padrão geométrico de fibra, madeira ou metal: poucas peças, sem textura externa.
    if(g.textura!==0) for(let i=0;i<Math.min(10,Math.ceil(w/.06));i++){
      const x=(i/Math.max(1,Math.min(10,Math.ceil(w/.06))-1)-.5)*w*.88;
      corpo.box(x,h-.012*escala,f*.54,.007*escala,.008*escala,f*.82,moldura);
    }
    for(const s of [-1,1]) {
      corpo.box(s*(w/2-.014*escala),h/2,-.011,.028*escala,h,.026*escala,moldura);
      led.box(s*(w/2-.020*escala),h/2,-.020,.006*escala,Math.max(.02,h-.04*escala),.005,cor);
      for(const y of [.021*escala,h-.021*escala]) corpo.cone(s*(w/2-.014*escala),y,-.023,.005*escala,.005*escala,.004,cinza);
    }
    if(g.modelo===1||g.modelo===3) {
      for(const xf of [-1,1]) led.box(xf*w*.25,h-.009*escala,-.019,w*.42,.006*escala,.004,cor);
    } else if(g.modelo===2) corpo.box(0,.009*escala,-.013,w*.88,.012*escala,.015,moldura);
    for(let j=0;j<lin;j++) for(let i=0;i<Math.min(col,g.qtd-j*col);i++) {
      const n=Math.min(col,g.qtd-j*col),x=a.falantesX+(i-(n-1)/2)*passo, y=a.falantesY+borda+passo*(.5+j);
      corpo.cone(x,y,-.016,d*.5,d*.5,.013,cinza);
      corpo.cone(x,y,-.024,d*.47,d*.47,.012,preto);
      led.anel(x,y,-.031,d*.461,.005,cor);
      corpo.anel(x,y,-.033,d*.38,d*.058,'#343744');
      corpo.cone(x,y,-.034,d*(g.falante===1?.22:.175),d*.34,.016, g.falante===2?'#655d52':'#22242f');
      corpo.cone(x,y,-.044,d*.16,d*.18,.012,'#494e5a');
      corpo.anel(x,y,-.05,d*.143,.003,preto);
    }
    for(let j=0;j<a.hornRows;j++) for(let i=0;i<Math.min(a.hornCols,a.agudos-j*a.hornCols);i++) {
      const n=Math.min(a.hornCols,a.agudos-j*a.hornCols), x=a.cornetasX+(i-(n-1)/2)*a.passoCornetaX, y=a.cornetasY+a.corneta*(j+.5);
      const hw=.145*escala;
      corpo.box(x,y,-.016,hw,.085*escala,.023,cinza);
      corpo.box(x,y,-.027,hw*.86,.067*escala,.012,preto);
      led.anel(x,y,-.036,.023*escala,.004*escala,cor);
      corpo.cone(x,y,-.038,.012*escala,.018*escala,.008,cinza);
    }
    // tweeters no alto e o módulo de potência no rodapé
    for(let i=0;i<g.tweeters;i++) {
      const x=(i-(g.tweeters-1)/2)*w/Math.max(g.tweeters,3), y=h-borda-a.tw/2;
      corpo.cone(x,y,-.018,.024*escala,.026*escala,.012,cinza);
      corpo.cone(x,y,-.029,.006*escala,.018*escala,.012,'#c9ced8');
      led.anel(x,y,-.028,.026*escala,.003*escala,cor);
    }
    if(g.modulo) {
      const y=borda*.6+a.rodape/2, mw=w*(.34+.16*g.modulo);
      corpo.box(0,y,-.020,mw,a.rodape*.82,.030,'#8a909c');
      for(let i=0;i<9;i++) corpo.box((i-4)*mw*.1,y,-.038,mw*.035,a.rodape*.66,.006,'#3b3f49');
      for(let i=0;i<g.modulo;i++) led.box(mw*.5+(.014+.016*i)*escala,y,-.026,.008*escala,.020*escala,.006,cor);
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
