// node testes/caixas.js — encaixe e descarte nas malhas reais dos veículos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},performance,console});
g.window=g;
const hd=fs.readdirSync(__dirname+'/../jogo').filter(f=>/^hd_.*\.js$/.test(f)).map(f=>'jogo/'+f.slice(0,-3));
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD',...hd,'jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/multimidia','jogo/caixas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
const cfgParedao=(pol=15)=>({pol,qtd:2,agudos:1,cornetas:4,cor:5,modelo:1,posCorn:1,arranjo:0,arranjoCorn:0});
let n=0,kits=0,recusas=0,maxVertices=0;
for(const [m,cat] of Object.entries(g.CATALOGO.veiculos)) {
  const p=g.MIDIA5J.perfil(m,cat);
  if(cat.classe!=='carro') {assert(!p);continue;}
  n++;
  const V=g.VISUAL.criar(m), M=V.M, v={cat,V,M,m,d:{}};
  const pre=g.MIDIA5J.padraoCaixa(p),padrao=g.CAIXAS.medidas(m,cat,M,pre);assert(padrao,m+' preset valido');
  if(['aurora','vila','cordial','imperador','relampago','zumbi'].includes(m))assert(!M.bagagem.hatch,m+' vidro traseiro nao pode abrir junto com a tampa');
  const anterior=V.corpo.children.length;
  function confere(config){
    const a=g.CAIXAS.medidas(m,cat,M,config);
    assert.equal(!!a,g.MIDIA5J.aceita(p,config),m+' divergencia servidor/cliente');
    if(!a){recusas++;return null;}
    kits++;
    assert.equal(a.d,config.pol*.0254,m+' diametro reduzido');
    assert.equal(a.falantes.length,config.qtd);assert.equal(a.bocas.length,config.cornetas??(config.agudos?2:0));assert.equal(a.tweeters.length,config.tweeters??0);
    const grupos=[[a.grave,[...a.falantes,...a.dutos]],[a.corn,[...a.bocas,...a.tweeters]]];
    for(const [b,os] of grupos){
      if(!b){assert.equal(os.length,0);continue;}
      for(let i=0;i<os.length;i++){const o=os[i];assert(Math.abs(o.x-b.x)+o.r<=b.w/2+1e-6&&o.y-o.r>=b.y-1e-6&&o.y+o.r<=b.y+b.h+1e-6,m+' peca fora de seu gabinete');
        for(let j=0;j<i;j++){const c=os[j];assert(Math.hypot(o.x-c.x,o.y-c.y)>=o.r+c.r-1e-6,m+' componentes sobrepostos');}}
      assert(Math.abs(b.x)+b.w/2<=a.largura/2+1e-6&&b.y>=0&&b.y+b.h<=a.altura+1e-6&&b.f<=a.fundo+1e-6,m+' gabinete fora');
    }
    if(a.corn){if(a.pos===1)assert(a.corn.y>=a.grave.y+a.grave.h+.017);else {assert(Math.abs(a.corn.x-a.grave.x)>=(a.grave.w+a.corn.w)/2+.017);assert.equal(a.pos===2,a.corn.x>a.grave.x);}if(config.posCorn)assert.equal(a.pos,config.posCorn);}
    assert(a.base>0&&a.z<M.zc&&a.z>=M.zc-M.L/2-.2,m+' local');
    if(M.bagagem){const b=M.bagagem;
      assert(a.z-.052>=b.tras-1e-6&&a.z+a.fundo<=b.frente+1e-6,m+' comprimento');
      assert(a.base+a.altura<=(b.pick?Math.max(b.teto,b.piso+p.espaco.altura):b.teto)+1e-6&&a.largura<=b.larg+1e-6,m+' volume');
      if(!b.pick)for(const ass of M.assentos)assert(ass.p[2]>a.z+a.fundo||Math.abs(ass.p[0])>a.largura/2,m+' assento');
    }
    return a;
  }
  for(const pol of [8,10,12,15,18])for(const qtd of [1,2,3,4,5,6,7,8])for(const cornetas of [0,2,4,6])for(const posCorn of [0,1,2,3]){
    const cfg={pol,qtd,cornetas,agudos:+(cornetas>0),cor:2,posCorn};confere(cfg);
  }
  for(const modelo of [0,1,2,3,4])for(const posCorn of [0,1,2,3])for(const arranjoCorn of [0,1,2]){
    confere({...pre,modelo,posCorn,arranjoCorn,tweeters:2,modulo:2,cornetas:4,agudos:1,largCaixa:1,largCorn:2});
  }
  if(M.bagagem?.pick){
    const bh=cfgParedao(15);for(const posCorn of [1,2,3]){const a=confere({...bh,posCorn});assert(a,m+' paredao');assert.equal(a.d,.381);assert.equal(a.bocas.length,4);assert.equal(a.falantes.length,2);if(posCorn===1)assert.equal(a.hornCols,4);}
    const maior=confere({...bh,pol:18,qtd:2,cornetas:0,agudos:0});assert(maior&&maior.d===18*.0254);
    for(const modelo of [1,2])for(const arranjo of [0,5]){
      const tres=confere({...bh,modelo,arranjo,qtd:3,tweeters:4,modulo:3});assert(tres&&tres.col===3&&tres.lin===1&&tres.d===.381);
      const seis=confere({...bh,modelo,arranjo,qtd:6,tweeters:4,modulo:3});assert(seis&&seis.col===3&&seis.lin===2&&seis.d===.381&&seis.corn.y>seis.grave.h);
      assert(seis.base+seis.altura>M.H,m+' paredao deve poder passar do teto');
      for(const y of [...new Set(seis.falantes.map(o=>o.y))])assert.equal(seis.falantes.filter(o=>o.y===y).length,3);
    }
    assert(!confere({...bh,pol:18,qtd:3,arranjo:1}),m+' 18 polegadas nao cabem 3 na mesma fileira');
    assert(g.MIDIA5J.normaliza({...bh,modelo:4}).modelo===1,m+' preserva projeto legado');

  }
  v.d.caixa={...pre,textura:3,falante:1,pintura:'#15a0f1',led:'#ff0000',texturaCorn:5,pinturaCorn:'#ff11aa',modoLed:2};
  if(M.bagagem?.pick)v.d.caixa={...v.d.caixa,...cfgParedao(15),qtd:6,posCorn:1,tweeters:4,modulo:3,modoLed:2};
  g.CAIXAS.veste(v);
  const kit=V.caixa;
  assert(kit && kit.obj.parent===V.corpo && kit.obj.children.length===2,m);
  if(M.bagagem){
    const box=new g.THREE.Box3().setFromObject(kit.obj), b=M.bagagem;
    assert(box.min.z>=b.tras-1e-4 && box.max.z<=b.frente+1e-4,m+' geometria fora em z');
    assert(box.min.y>=b.piso-1e-4 && box.max.y<=(b.pick?Math.max(b.teto,b.piso+p.espaco.altura):b.teto)+1e-4,m+' geometria fora em y');
    assert(box.max.x<=b.larg/2+1e-4 && box.min.x>=-b.larg/2-1e-4,m+' geometria fora em x');
  }
  maxVertices=Math.max(maxVertices,kit.obj.children.reduce((n,o)=>n+o.geometry.attributes.position.count,0));
  let saiu=0;
  for(const o of kit.obj.children) {
    assert(o.geometry.attributes.position.array.every(Number.isFinite));
    o.geometry.addEventListener('dispose',()=>saiu++);
  }
  g.CAIXAS.veste(v);
  assert.equal(V.caixa,kit);
  g.CAIXAS.quadro(v,70); assert(!kit.obj.visible);
  g.CAIXAS.quadro(v,5); assert.equal(kit.obj.visible,!!M.bagagem?.pick,m+' tampa fechada');
  v.malaV=1;g.CAIXAS.quadro(v,5);assert(kit.obj.visible,m+' tampa aberta');
  if(M.bagagem){
    assert(V.pt.tampaMala && M.partes.tampaMala.op?.index.count>0,m+' tampa sem malha');
    assert(M.partes.corpo.op.index.count>0,m+' lataria');
      const fixa=M.partes.corpo.op,movel=M.partes.tampaMala.op,pivos=M.partes.tampaMala.piv;
      let area=0;
      const pts=movel.attributes.position, mat=movel.attributes.aG.array, v3=(i)=>new g.THREE.Vector3().fromBufferAttribute(pts,i);
      for(let i=0;i<movel.index.count;i+=3){const a=movel.index.array[i],b=movel.index.array[i+1],c=movel.index.array[i+2];if([1,2].includes(mat[a*4]))area+=v3(b).sub(v3(a)).cross(v3(c).sub(v3(a))).length()*.5;}
      assert(area>.045,m+' tampa deve conter lataria, nao apenas luzes: '+area);
      // Uma lente conectada nao pode ter vertices coincidentes em grupos
      // separados: quando a dobradica girar ela se rasgaria novamente.
      const juntas=(geo,piv)=>{const s=new Set(),p=geo.attributes.position.array,mat=geo.attributes.aG.array;for(const i of geo.index.array){const t=mat[i*4];if([8,9,12,19].includes(t))s.add(t+':'+[0,1,2].map(k=>Math.round((p[i*3+k]+piv[k])*1000)).join(','));}return s;};
      const estaticas=juntas(fixa,[0,0,0]);for(const k of juntas(movel,pivos))assert(!estaticas.has(k),m+' lente dividida '+k);
    const pos=V.pt.tampaMala.position.clone(), ang=V.pt.tampaMala.userData.angulo;
    V.pt.tampaMala.rotation.x=ang;assert.equal(V.pt.tampaMala.rotation.x,ang);assert(pos.equals(V.pt.tampaMala.position));
  }
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(saiu,2);
  // cada modo de LED: fixo, ritmo, arco-íris e apagado; caixa antiga continua valendo
  for(const modoLed of [0,1,2,3]) {
    v.d.caixa={pol:8,qtd:1,agudos:0,cor:0,modoLed};g.CAIXAS.veste(v);assert.equal(V.caixa.modo,modoLed);
    g.CAIXAS.quadro(v,5);const c=V.caixa.luz.material.color;assert([c.r,c.g,c.b].every(Number.isFinite));
    if(modoLed===0) assert.equal(c.r,1.5);
    if(modoLed===2) assert(!(c.r===c.g&&c.g===c.b));
  }
  v.d.caixa={...pre,cor:4};g.CAIXAS.veste(v);assert.equal(V.caixa.modo,1);
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(V.corpo.children.length,anterior);
  V.solta();
}
// Um projeto grande com todos os componentes e um de 18" precisam continuar leves e finitos.
const p=g.MIDIA5J.perfil('bravo',g.CATALOGO.veiculos.bravo);
for(const cfg of [{...cfgParedao(8),qtd:8,tweeters:4,modulo:3,cornetas:6,posCorn:0},{...cfgParedao(18),qtd:2,tweeters:2,modulo:2,cornetas:4,posCorn:0}]){
  const a=g.MIDIA5J.layout(p,cfg);if(!a)continue;const kit=g.CAIXAS.fabrica({...a,base:0,z:0},cfg,false);
  assert.equal(kit.obj.children.length,2);for(const o of kit.obj.children)assert(o.geometry.attributes.position.array.every(Number.isFinite));
  maxVertices=Math.max(maxVertices,kit.obj.children.reduce((n,o)=>n+o.geometry.attributes.position.count,0));for(const o of kit.obj.children){o.geometry.dispose();o.material.dispose();}
}
assert(n>40&&recusas>0&&maxVertices<70000);
console.log(n+' carros, '+kits+' encaixes, '+recusas+' recusas; '+maxVertices+' vertices max; caixas separadas, fixação, limites e descarte OK');
