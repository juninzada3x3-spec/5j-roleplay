// node testes/vidrosVip.js — permissões, migração e malhas reais sem GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const N=require('../jogo/nucleo.js');
let t=1.7e12;
const w=N.criar({agora:()=>t,civis:0,enviar(){},erro:e=>{throw e;}});
const age=(id,k,d)=>{ t+=1000; return w.age(id,k,d); };
function jogador(id,nome) {
  w.conecta(id);
  age(id,'registrar',{usuario:'teste'+id,senha:'segredo1'});
  const r=age(id,'criarPers',{nome,ap:{g:'h'}});
  assert.ok(age(id,'jogar',{cpf:r.cpf}).ok);
  return w.on.get(id);
}
const j=jogador(1,'Bruno Silva'), p=jogador(2,'Pedro Dias');
const placa='5JX7A21';
const v=w.E.veic[placa]={placa,m:'faisca',mods:{},local:'rua',x:j.x,y:j.y,z:j.z,yaw:0,comb:30,dano:0,oc:{},lig:1,chaves:[p.p.cpf],dono:j.p.cpf};
const muda=(baixos,id=1)=>age(id,'vidros',{placa,baixos}).ok;
const vip=m=>age(1,'vipCarro',{placa,m}).ok;
j.p.papel='jogador';
assert.ok(!muda(1));
assert.ok(age(1,'entrarVeic',{placa,as:0}).ok);
assert.ok(muda(1) && v.vidrosBaixos===1);
assert.ok(!vip({black:1}));
for(const b of [-1,16,1.2,'2',null]) assert.ok(!muda(b));
assert.ok(!age(1,'vidros',{placa:'outra',baixos:1}).ok);
assert.ok(muda(15) && muda(0));
v.m='cometa';
assert.ok(!muda(4) && muda(3));
v.m='moto_popular';
assert.ok(!muda(1));
v.m='faisca';
Object.assign(p,{x:v.x,y:v.y,z:v.z});
assert.ok(age(2,'entrarVeic',{placa,as:1}).ok);
assert.ok(!muda(1,2));
v.dono=p.p.cpf;
assert.ok(!muda(1,2) && !muda(2));
v.dono=j.p.cpf;
j.p.papel='dono';
v.vip={cor1:'#ab1234',cor2:'#abc123',vel:2,neon:2};
assert.ok(vip({cor1:'#774455',vel:1}));
assert.equal(v.vip.neon1,'#ab1234');
assert.equal(v.vip.neonVel,2);
assert.ok(vip({neon1:'#132abc',neon2:'blue',neonVel:9,black:1}));
assert.equal(v.vip.neonVel,4);
assert.equal(v.vip.neon2,'#abc123');
assert.equal(v.vip.cor1,'#774455');
assert.equal(v.vip.black,1);
assert.ok(vip({black:0}));
assert.equal(v.vip.neon1,'#132abc');
// Contexto gráfico separado do servidor.
const ctx=new Proxy({}, {get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},console,AMASSA:{aplica(){}},ESTAB:{pecas(){}}});
g.window=g;
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD','jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/veiculos','jogo/armas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
const {CATALOGO:C,VISUAL,VEICULOS,IMPACTOS}=g;
const armas=Object.keys(C.itens).filter(k=>C.itens[k].arma?.muni);
assert.equal(new Set(armas.map(k=>JSON.stringify(g.ARMAS5J.SOM_A[k]))).size,armas.length);
for(const k of armas) assert.ok(g.ARMAS5J.SOM_A[k],k);
const vidro=o=>o.children.find(x=>x.renderOrder===7).geometry;
let carros=0;
for(const [m,cat] of Object.entries(C.veiculos)){
  if(cat.classe!=='carro') continue;
  const V=VISUAL.criar(m);
  const mask=C.VIDROS.reduce((n,k,i)=>n|(V.M.partes[k]?.vi?1<<i:0),0);
  assert.equal(mask,C.vidrosDe(m),m);
  if(!mask) { V.solta(); continue; }
  carros++;
  const a={placa,cat,V,M:V.M,d:{vidrosBaixos:1}};
  const lado=vidro(V.pt.porta0E), outro=vidro(V.pt.porta0D), corpo=vidro(V.pt.corpo);
  const n=vidro(V.inteira).index.count;
  IMPACTOS.aplica(a);
  assert.equal(vidro(V.pt.porta0E).index.count,0,m);
  assert.equal(vidro(V.pt.porta0D),outro);
  assert.equal(vidro(V.pt.corpo),corpo);
  for(const grupo of [V.inteira,V.longe]) assert.equal(vidro(grupo).index.count,n-lado.index.count,m);
  a.d.vidrosBaixos=0;
  IMPACTOS.aplica(a);
  assert.equal(vidro(V.pt.porta0E),lado);
  // Usa o identificador de um impacto real. Algumas malhas não começam no vértice 0.
  V.g.updateWorldMatrix(true,true);
  const mesh=V.pt.porta0E.children.find(x=>x.renderOrder===7);
  const pontos=Array.from(lado.index.array.slice(0,3),i=>mesh.localToWorld(new g.THREE.Vector3().fromBufferAttribute(lado.attributes.position,i)));
  const tri=new g.THREE.Triangle(...pontos), dir=tri.getNormal(new g.THREE.Vector3()), fim=tri.getMidpoint(new g.THREE.Vector3());
  const hit=IMPACTOS.acerto({veic:a,dir,fim,s:.001});
  assert.equal(hit?.[0],'porta0E',m);
  assert.ok(hit[1]>=0,m);
  a.d.janelas=[hit];
  a.d.vidrosBaixos=mask;
  IMPACTOS.aplica(a);
  a.d.vidrosBaixos=0;
  IMPACTOS.aplica(a);
  assert.ok(vidro(V.pt.porta0E).index.count<lado.index.count,m);
  assert.equal(vidro(V.pt.porta0D),outro);
  if(m==='faisca'){
    a.d.vip={black:1,far:2,rgb:1,neon:5,neon1:'#ff1122',luzi:2};
    a.d.mods={neon:'#ffcc44',farol:3};
    VEICULOS.enfeita(a);
    assert.equal(V.u.uBlack.value,1);
    assert.equal(V.u.uFar.value.getHexString(),'ffffff');
    assert.ok(!a.neon?.visible && !a.vip);
    a.d.vip.black=0;
    VEICULOS.enfeita(a);
    assert.equal(V.u.uBlack.value,0);
    assert.ok(a.neon.visible && a.coresNeon.cor1==='#ff1122');
    a.d.vip.neon=6;
    VEICULOS.enfeita(a);
    assert.ok(!a.neon.visible);
  }
  V.solta();
}
console.log(carros+' modelos com vidros móveis, '+armas.length+' perfis de disparo, permissões, neon e All Black OK');
