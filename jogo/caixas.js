// Gabinetes solidários à carroceria. Duas malhas por instalação, sem luzes dinâmicas extras.
var CAIXAS = (()=>{
  const T=THREE;
  function medidas(m,c,M,g) {
    const p=MIDIA5J.perfil(m,c);
    if(!MIDIA5J.aceita(p,g)) return null;
    const pick=p.tipo==='picape', alto=p.tipo==='alto', carga=p.tipo==='pesado';
    const col=g.qtd<3?g.qtd:g.qtd/2, lin=g.qtd/col;
    const d=g.pol*.0254, borda=.045, passo=d+.036, corneta=g.agudos?.122:0;
    const largura=Math.min(M.W*.84,Math.max(g.agudos?.55:.38,col*passo+2*borda));
    const altura=lin*passo+2*borda+corneta;
    const fundo=pick?.32:p.tipo==='baixo'?.15:alto?.23:.19;
    const lanterna=M.tras?.[0], fim=M.zc-M.L/2;
    const zTras=Math.min(fim,lanterna?.[2]??fim);
    // Na picape o painel olha para trás por cima da tampa, livre dos bancos da caçamba.
    // Nos fechados o suporte vai entre as lanternas, acima da placa, sem cobrir o aerofólio.
    const base=pick?(m==='bravo'||m==='bope_picape'?1.17:1.22):
      carga?(m==='onibus'?1.34:1.06):Math.min(M.H*.76,(lanterna?.[1]??M.H*.52)+.145);
    const z=pick?zTras+.095:zTras-.042;
    return {col,lin,d,passo,largura,altura,fundo,base,z,pick,agudos:g.agudos};
  }
  // Junta as peças do gabinete. A iluminação de cada superfície já é gravada nos vértices.
  function lote() {
    const xyz=[],rgb=[];
    function add(geo,cor,x,y,z) {
      const pos=geo.attributes.position,n=geo.attributes.normal,idx=geo.index, c=new T.Color(cor);
      for(let i=0;i<(idx?idx.count:pos.count);i++) {
        const j=idx?idx.getX(i):i, k=.77+.19*n.getY(j)-.13*n.getX(j)-.07*n.getZ(j);
        xyz.push(x+pos.getX(j),y+pos.getY(j),z+pos.getZ(j));
        rgb.push(c.r*k,c.g*k,c.b*k);
      }
      geo.dispose();
    }
    const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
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
    const {largura:w,altura:h,fundo:f,d,passo,col,lin}=a, corpo=lote(), led=lote();
    const cor=MIDIA5J.cores[black?5:g.cor], grafite='#282a33', cinza='#555968', preto='#0b0d14';
    corpo.box(0,h/2,f/2,w,h,f,grafite);
    corpo.box(0,h/2,-.004,w-.032,h-.032,.012,preto);
    for(const s of [-1,1]) {
      corpo.box(s*(w/2-.018),h/2,-.015,.036,h,.038,'#373b48');
      led.box(s*(w/2-.024),h/2,-.036,.009,h-.05,.005,cor);
      corpo.box(s*w*.34,-.034,f*.62,.045,.09,f*.76,preto);
      for(const y of [.023,h-.023]) corpo.cone(s*(w/2-.018),y,-.038,.006,.006,.004,cinza);
    }
    for(let i=0;i<col;i++) for(let j=0;j<lin;j++) {
      const x=(i-(col-1)/2)*passo, y=.045+passo*(.5+j);
      corpo.cone(x,y,-.016,d*.5,d*.5,.013,cinza);
      corpo.cone(x,y,-.024,d*.47,d*.47,.012,preto);
      led.anel(x,y,-.031,d*.461,.005,cor);
      corpo.anel(x,y,-.033,d*.38,d*.058,'#343744');
      corpo.cone(x,y,-.034,d*.175,d*.34,.016,'#22242f');
      corpo.cone(x,y,-.044,d*.16,d*.18,.012,'#494e5a');
      corpo.anel(x,y,-.05,d*.143,.003,preto);
    }
    if(a.agudos) for(const s of [-1,1]) {
      const x=s*w*.235,y=h-.093;
      corpo.box(x,y,-.019,w*.38,.091,.025,cinza);
      corpo.box(x,y,-.035,w*.36,.075,.014,preto);
      corpo.anel(x,y,-.044,.027,.005,cor);
      corpo.cone(x,y,-.045,.014,.02,.01,cinza);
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
    const id=g && [g.qtd,g.pol,g.agudos,g.cor,black].join('/');
    if(!V || V.caixa?.id===id) return;
    remove(V);
    if(!g) return;
    const a=medidas(v.m,v.cat,v.M,g);
    if(!a) return;
    if(!V.limpaCaixa) {
      const solta=V.solta;
      V.solta=()=>{remove(V);solta();}; V.limpaCaixa=true;
    }
    V.caixa={...fabrica(a,g,black),id};
    V.corpo.add(V.caixa.obj);
  }
  function quadro(v,d) {
    const c=v.V.caixa;
    c.obj.visible=d<48;
    if(c.obj.visible) c.luz.material.color.setScalar(.6+1.8*(globalThis.MULTIMIDIA?.pulso('v:'+v.placa)||0));
  }
  return {medidas,veste,quadro};
})();
