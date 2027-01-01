// node testes/caixas.js — encaixe e descarte nas malhas reais dos veículos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},console});
g.window=g;
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD','jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/multimidia','jogo/caixas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
let n=0,kits=0;
for(const [m,cat] of Object.entries(g.CATALOGO.veiculos)) {
  const p=g.MIDIA5J.perfil(m,cat);
  if(cat.classe!=='carro') {assert(!p);continue;}
  n++;
  const V=g.VISUAL.criar(m), M=V.M, v={cat,V,M,m,d:{}};
  const anterior=V.corpo.children.length;
  for(const pol of [8,10,12,15]) for(const qtd of [1,2,4,6]) for(const agudos of [0,1]) {
    const config={pol,qtd,agudos,cor:2};
    const a=g.CAIXAS.medidas(m,cat,M,config);
    assert.equal(!!a,pol<=p.max && qtd<=2*p.col);
    if(!a) continue;
    kits++;
    assert(a.largura<=M.W*.85 && a.largura>a.col*a.passo,m);
    assert(a.base>0 && a.z<M.zc && a.z>=M.zc-M.L/2-.2,m+' '+a.z);
    for(const b of M.assentos) assert(b.p[2]>a.z+a.fundo || Math.abs(b.p[0])>a.largura/2,m+' assento');
  }
  v.d.caixa={pol:p.max,qtd:p.col*2,agudos:1,cor:3};
  g.CAIXAS.veste(v);
  const kit=V.caixa;
  assert(kit && kit.obj.parent===V.corpo && kit.obj.children.length===2,m);
  let saiu=0;
  for(const o of kit.obj.children) {
    assert(o.geometry.attributes.position.array.every(Number.isFinite));
    o.geometry.addEventListener('dispose',()=>saiu++);
  }
  g.CAIXAS.veste(v);
  assert.equal(V.caixa,kit);
  g.CAIXAS.quadro(v,70); assert(!kit.obj.visible);
  g.CAIXAS.quadro(v,5); assert(kit.obj.visible);
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(saiu,2);
  assert.equal(V.corpo.children.length,anterior);
  V.solta();
}
assert(n>40);
console.log(n+' carros, '+kits+' combinações, fixação, limites e descarte OK');
