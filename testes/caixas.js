// node testes/caixas.js — encaixe e descarte nas malhas reais dos veículos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},console});
g.window=g;
const hd=fs.readdirSync(__dirname+'/../jogo').filter(f=>/^hd_.*\.js$/.test(f)).map(f=>'jogo/'+f.slice(0,-3));
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD',...hd,'jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/multimidia','jogo/caixas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
let n=0,kits=0;
for(const [m,cat] of Object.entries(g.CATALOGO.veiculos)) {
  const p=g.MIDIA5J.perfil(m,cat);
  if(cat.classe!=='carro') {assert(!p);continue;}
  n++;
  const V=g.VISUAL.criar(m), M=V.M, v={cat,V,M,m,d:{}};
  const anterior=V.corpo.children.length;
  for(const pol of [8,10,12,15]) for(const qtd of [1,2,3,4,5,6]) for(const agudos of [0,1]) {
    const config={pol,qtd,agudos,cor:2};
    const a=g.CAIXAS.medidas(m,cat,M,config);
    assert.equal(!!a,pol<=p.max && qtd<=2*p.col);
    if(!a) continue;
    kits++;
    assert(a.largura<=M.W*.85 && a.largura>a.col*a.passo,m);
    assert(a.base>0 && a.z<M.zc && a.z>=M.zc-M.L/2-.2,m+' '+a.z);
    if(M.bagagem) {
      const b=M.bagagem;
      assert(a.z-.052>=b.tras-1e-6 && a.z+a.fundo<=b.frente+1e-6,m+' comprimento');
      assert(a.base+a.altura<=b.teto+1e-6 && a.largura<=b.larg+1e-6,m+' volume');
      if(!b.pick) for(const ass of M.assentos) assert(ass.p[2]>a.z+a.fundo || Math.abs(ass.p[0])>a.largura/2,m+' assento');
    }
  }
  for(const modelo of [0,1,2,3]) for(const cornetas of [0,1,2,3,4,5,6]) {
    const a=g.CAIXAS.medidas(m,cat,M,{pol:p.max,qtd:p.col*2,agudos:+(cornetas>0),cor:1,modelo,cornetas});
    assert(a && a.escala>0 && Number.isInteger(a.col) && a.col*a.lin>=p.col*2,m+' layout');
    if(M.bagagem) assert(a.base+a.altura<=M.bagagem.teto && a.z+a.fundo<=M.bagagem.frente,m+' layout cabe');
    kits++;
  }
  v.d.caixa={pol:p.max,qtd:p.col*2,agudos:1,cor:3,cornetas:6,modelo:1,textura:3,falante:1,pintura:'#15a0f1',led:'#ff0000'};
  g.CAIXAS.veste(v);
  const kit=V.caixa;
  assert(kit && kit.obj.parent===V.corpo && kit.obj.children.length===2,m);
  if(M.bagagem){
    const box=new g.THREE.Box3().setFromObject(kit.obj), b=M.bagagem;
    assert(box.min.z>=b.tras-1e-4 && box.max.z<=b.frente+1e-4,m+' geometria fora em z');
    assert(box.min.y>=b.piso-1e-4 && box.max.y<=b.teto+1e-4,m+' geometria fora em y');
    assert(box.max.x<=b.larg/2+1e-4 && box.min.x>=-b.larg/2-1e-4,m+' geometria fora em x');
  }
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
    const pos=V.pt.tampaMala.position.clone(), ang=V.pt.tampaMala.userData.angulo;
    V.pt.tampaMala.rotation.x=ang;assert.equal(V.pt.tampaMala.rotation.x,ang);assert(pos.equals(V.pt.tampaMala.position));
  }
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(saiu,2);
  assert.equal(V.corpo.children.length,anterior);
  V.solta();
}
assert(n>40);
console.log(n+' carros, '+kits+' combinações, fixação, limites e descarte OK');
