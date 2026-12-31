// node testes/garagemCasa.js — compra, portões, chaves e garagem com dois jogadores
const assert=require('node:assert/strict'), N=require('../jogo/nucleo.js');
const vagas=require('../jogo/lugares.js').garagensCasa;
let t=1700000000000;
const eventos=[];
const mundo=N.criar({agora:()=>t,civis:0,enviar(s,m){if(m.t==='casa')eventos.push([s,m.c]);},erro(e){throw e;}});
const acao=(s,k,d)=>{t+=300;return mundo.age(s,k,d)};
function ok(s,k,d){const r=acao(s,k,d);assert.ok(r.ok,k+' '+r.msg);return r}
const mover=(j,x,y,z)=>Object.assign(j,{x,y,z});
for(const s of [1,2]){
  mundo.conecta(s);
  ok(s,'registrar',{usuario:'garagem'+s,senha:'teste1234'});
  const p=ok(s,'criarPers',{nome:s===1?'Pedro Rocha':'Carlos Lima',ap:{g:'h'}});
  ok(s,'jogar',{cpf:p.cpf});
  mundo.on.get(s).p.banco=50000000;
}
const a=mundo.on.get(1),b=mundo.on.get(2);
const loja=[...mundo.pts.values()].find(p=>p.t==='concessionaria');
mover(a,loja.x,loja.y,loja.z);
const {placa}=ok(1,'comprarVeic',{pt:loja.id,m:'pinhal'}),v=mundo.E.veic[placa];
for(const mansao of [1,0]){
  const h=[...mundo.casas.values()].find(h=>h.mansao===mansao),id=h.id,pt='casa:'+id;
  const [x,y,z,ry,gx,gz,sx,sz]=vagas[id];
  mover(a,h.x,h.y,h.z);mover(b,h.x,h.y,h.z);
  ok(1,'comprarCasa',{id});
  ok(1,'chaveCasa',{id,cpf:b.p.cpf});
  assert.ok(!ok(2,'casa',{id}).pode);
  assert.ok(!acao(2,'trancarCasa',{id}).ok);
  ok(1,'trancarCasa',{id});assert.ok(ok(2,'casa',{id}).pode);ok(1,'trancarCasa',{id});
  if(mansao){
    assert.ok(!acao(1,'portaoCasa',{id}).ok);
    mover(a,gx+4,y,gz);mover(b,gx+4,y,gz);
    assert.ok(!acao(2,'portaoCasa',{id}).ok);
    ok(1,'portaoCasa',{id});
    assert.deepEqual(eventos.at(-1)[1].slice(3),[1,0]);
    mover(b,gx,y,gz);assert.ok(!acao(1,'portaoCasa',{id}).ok);
    t+=13000;mundo.tique(.05);assert.equal(eventos.at(-1)[1][3],1);
    mover(b,0,0,0);t+=1500;mundo.tique(.05);assert.equal(eventos.at(-1)[1][3],0);
    mover(a,sx+2,y,sz);ok(1,'portaoCasa',{id,social:1});
    assert.deepEqual(eventos.at(-1)[1].slice(3),[0,1]);
    ok(1,'portaoCasa',{id,social:1});assert.deepEqual(eventos.at(-1)[1].slice(3),[0,0]);
  }
  mover(a,x,y,z);mover(b,x+3,y,z);
  if(v.local==='rua'){
    mover(v,x,y,z);ok(1,'entrarVeic',{placa,as:0});
    ok(1,'guardar',{pt,placa});assert.equal(a.vei,null);
  }
  assert.equal(v.local,'garagem');
  assert.ok(!acao(2,'retirar',{pt,placa}).ok);
  assert.ok(!acao(1,'retirar',{pt,placa}).ok); // pessoa na vaga
  mover(a,x-2,y,z);
  // Uma saída bloqueada não consome a taxa nem repara o carro pelo seguro.
  mover(b,x,y,z);
  const estado=mansao?'apreendido':'desmanchado',saldo=()=>a.p.banco+a.p.din;
  const antes=saldo();
  Object.assign(v,{local:estado,dano:75,pn:1});
  assert.match(acao(1,'retirar',{pt,placa}).msg,/ocupadas/);
  assert.equal(saldo(),antes);
  assert.deepEqual([v.local,v.dano,v.pn],[estado,75,1]);
  // Um pedestre em outro nível da rua não ocupa a vaga.
  mover(b,x,y+10,z);
  ok(1,'retirar',{pt,placa});
  const taxa=mansao?900:Math.round(require('../jogo/catalogo.js').veiculos.pinhal.preco*.12);
  assert.equal(antes-saldo(),taxa);
  assert.deepEqual([v.dano,v.pn],mansao?[75,1]:[0,0]);
  v.dano=v.pn=0;
  assert.deepEqual([v.x,v.y,v.z,v.yaw],[x,y,z,ry]);
  assert.equal(v.local,'rua');assert.ok(!acao(1,'retirar',{pt,placa}).ok);
  mover(a,x+50,y,z);assert.ok(!acao(1,'guardar',{pt,placa}).ok);
  mover(a,x-2,y,z);ok(1,'guardar',{pt,placa});
  ok(1,'devolverCasa',{id});assert.ok(!acao(1,'retirar',{pt,placa}).ok);
}
// Exercita também os comandos que o cliente oferece no volante e a pé.
const fonte=require('fs').readFileSync(__dirname+'/../jogo/jogo.js','utf8');
const ctx={LUGARES5J:{garagensCasa:vagas},EU:{A:{as:0}},CASAS:{lista:[]},casasD:new Map(),
  abs:Math.abs,hypot:Math.hypot,pede:(cmd,d)=>[cmd,d.id,d.social],menuGaragem:q=>q.id};
require('vm').runInNewContext(fonte.slice(fonte.indexOf('  function residencial('),fonte.indexOf('  function procura()')),ctx);
const id=Object.keys(vagas).find(k=>vagas[k].length===8),[x,y,z,,gx,gz,sx,sz]=vagas[id];
const opcoes=(p,v,meu=true)=>{
  const l=[];ctx.residencial(l,{casas:[{id,meu}]},p,v);
  return l.sort((a,b)=>a[0]-b[0]);
};
const auto={v:0};
assert.deepEqual(opcoes([gx,y,gz],auto)[0][3](),['portaoCasa',id,0]);
assert.deepEqual(opcoes([sx,y,sz],null)[0][3](),['portaoCasa',id,1]);
assert.equal(opcoes([x,y,z],auto)[0][3](),'casa:'+id);
assert.equal(opcoes([x+2,y,z],null)[0][3](),'casa:'+id);
assert.equal(opcoes([gx,y,gz],auto,false).length,0);
assert.equal(opcoes([gx,y,gz],{v:15}).length,0);
console.log('Casa e mansão, autorização, portões, retirada, bloqueio e devolução OK');
