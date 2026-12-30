// node testes/danos.js
const assert = require('node:assert/strict');
const N = require('../jogo/nucleo.js');
let t = 1700000000000, eventos = [];
const w = N.criar({agora:()=>t, civis:0, enviar:(sid,m)=>{if(sid===1) eventos.push(m)}, erro:e=>{throw e}});
const age = (id,a,d) => { t+=1000; return w.age(id,a,d); };
const p = id => w.on.get(id);
for (const id of [1,2,3]) {
  w.conecta(id);
  age(id,'registrar',{usuario:'teste'+id,senha:'segredo1'});
  const r=age(id,'criarPers',{nome:['','Bruno Silva','Lucas Reis','Beto Dias'][id],ap:{g:'h'}});
  assert.ok(age(id,'jogar',{cpf:r.cpf}).ok);
  assert.equal(p(id).p.vida,200);
  Object.assign(p(id),{x:2912+id,y:6,z:2160});
}
const cura=()=>age(2,'admin',{c:'curar',cpf:'perto'});
p(2).p.papel='jogador';
assert.ok(!cura().ok);
p(2).p.papel='suporte';
p(1).x-=1;
p(1).p.vida=p(3).p.vida=10;
assert.ok(cura().ok);
assert.equal(p(3).p.vida,200);
assert.equal(p(1).p.vida,10);
p(2).z+=100;
assert.ok(!cura().ok);
p(1).p.inv=[{i:'pistola',q:1,d:100,s:1},{i:'municao',q:200,s:2}];
age(1,'recarregar',{i:'pistola'});
for(const classe of ['carro','heli','moto','barco','jet']){
  const m=classe==='carro'?'faisca':Object.keys(CATALOGO.veiculos).find(k=>CATALOGO.veiculos[k].classe===classe && !CATALOGO.veiculos[k].blindado);
  assert.ok(m,classe);
  const v=w.E.veic[classe]={placa:classe,m,mods:{},local:'rua',x:2902,y:6,z:2160,yaw:0,comb:30,dano:0,oc:{},lig:1,chaves:[]};
  const tiro=tipo=>age(1,'atacar',{i:'pistola',vl:classe,impacto:['corpo',tipo===4?12:-1,0,1,0,0,0,1],ate:[v.x,7,v.z,tipo]});
  eventos=[];
  if (classe==='carro'||classe==='heli') {
    assert.ok(tiro(4).ok);
    assert.equal(v.janelas[0][1],12);
    tiro(4);
    assert.equal(v.janelas.length,1);
  } else assert.ok(tiro(3).ok);
  assert.ok(!v.explodiu);
  v.dano=99.99;
  tiro(3); tiro(3);
  assert.equal(v.lig,0);
  assert.ok(!v.explodiu);
  assert.equal(v.dano,100);
  assert.ok(v.furos.length>=2);
  assert.equal(eventos.filter(e=>e.t==='explosao').length,0);
  p(2).p.papel='moderador';
  assert.ok(age(2,'admin',{c:'veicPerto',placa:classe,op:'conserta'}).ok);
  assert.equal(v.dano,0); assert.ok(!v.janelas && !v.furos);
}
console.log('Vida, cura por proximidade, vidros, pane sem explosão e reparos OK');
