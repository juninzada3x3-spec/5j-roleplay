// node testes/garagemInatividade.js — relógio controlado, sem esperar duas horas.
const assert = require('node:assert/strict'), N = require('../jogo/nucleo.js');
const H = 3600000, eventos = [];
let t = 1730000000000;
const cria = estado => N.criar({estado, agora:()=>t, civis:0, erro:e=>{throw e;},
  enviar:(s,m)=>eventos.push([s,m])});
let w = cria();
const avanca = ms => { t+=ms; w.tique(1); };
function ok(s,acao,d={}) {
  t+=500;
  const r=w.age(s,acao,d);
  assert(r.ok,acao+' '+r.msg);
  return r;
}
function vai(s,p) { Object.assign(w.on.get(s),{x:p.x,y:p.y,z:p.z}); }
const ponto = tipo => [...w.pts.values()].find(q=>q.t===tipo && q.ilha==null);
for (const s of [1,2]) {
  w.conecta(s);
  ok(s,'registrar',{usuario:'teste'+s,senha:'segredo1'});
  const {cpf}=ok(s,'criarPers',{nome:s===1?'Ana Souza':'Davi Reis',ap:{g:'h'}});
  ok(s,'jogar',{cpf});
  w.on.get(s).p.banco=1000000000;
}
function compra(m) {
  const q=ponto(({barco:'marina',jet:'marina',heli:'hangar'})[CATALOGO.veiculos[m].classe]||'concessionaria');
  vai(1,q);
  const {placa}=ok(1,'comprarVeic',{m,pt:q.id}), v=w.E.veic[placa];
  assert.equal(v.local,'rua',m);
  return v;
}
const a=w.on.get(1), b=w.on.get(2);
for (const [m,destino] of [['pinhal','garagem'],['moto_popular','garagem'],['heli_compacto','hangar'],['bote','marina'],['jetski','marina']]) {
  const v=compra(m), {placa}=v;
  v.comb=4; v.dano=43; v.mods.vidro=.72; v.mala=[{i:'agua',q:1}]; v.chaves=[b.p.cpf];
  const saldo=a.p.din+a.p.banco;
  avanca(2*H-1);
  assert.equal(v.local,'rua');
  eventos.length=0;
  avanca(1);
  assert.equal(v.local,'garagem');
  for (const sid of [1,2]) {
    const msgs=eventos.filter(([s])=>s===sid).map(([,m])=>m);
    assert(msgs.some(m=>m.t==='veiSai' && m.placa===placa));
    assert(msgs.some(m=>m.t==='eu' && m.eu.veics.some(q=>q.placa===placa && q.local==='garagem')));
  }
  assert(eventos.some(([s,m])=>s===1 && m.t==='aviso' && m.txt.includes(placa) && m.txt.includes(destino)));
  const q=ponto(destino);
  vai(1,q); ok(1,'retirar',{pt:q.id,placa});
  assert.equal(a.p.din+a.p.banco,saldo);
  assert.deepEqual([v.comb,v.dano,v.mods.vidro,v.mala],[4,43,.72,[{i:'agua',q:1}]]);
  avanca(H);
  assert.equal(v.local,'rua');
  avanca(H);
  assert.equal(v.local,'garagem');
}
const v=compra('pinhal'), {placa}=v;
for (const s of [1,2]) { vai(s,v); ok(s,'entrarVeic',{placa,as:s-1}); }
avanca(3*H);
assert.equal(v.local,'rua');
ok(1,'sairVeic');
avanca(3*H);
assert.equal(v.local,'rua','passageiro ainda dentro');
w.sai(2);
avanca(2*H-1);
assert.equal(v.local,'rua');
avanca(1);
assert.equal(v.local,'garagem');
const empurrado=compra('pinhal');
empurrado.x+=6; // libera a saída da concessionária
const outro=compra('moto_popular');
vai(1,outro); ok(1,'entrarVeic',{placa:outro.placa,as:0});
avanca(H);
ok(1,'empurra',{placa:empurrado.placa,x:empurrado.x+1,y:empurrado.y,z:empurrado.z,yaw:0});
avanca(H);
assert.equal(empurrado.local,'rua','movimento aceito reinicia o prazo');
avanca(H);
assert.equal(empurrado.local,'garagem');
ok(1,'sairVeic');
const frota=Object.values(w.E.veic).find(v=>v.org && v.serv);
Object.assign(frota,{local:'rua',quem:a.p.cpf,uso:t,x:100,z:100});
avanca(20*60*1000); w.tique(20);
assert.equal(frota.local,'rua','sem recolhimento antigo aos dez minutos');
avanca(100*60*1000);
assert.equal(frota.local,'garagem');
assert.equal(frota.quem,'');
const iate=compra('super_iate');
avanca(H);
const heli=compra('heli_exec');
heli.no=[iate.placa,0,10,0,0];
avanca(H);
assert.equal(iate.local,'rua');
assert.equal(heli.local,'rua','iate não pode recolher helicóptero antes do prazo');
avanca(H); avanca(1000);
assert.equal(heli.local,'garagem');
assert.equal(iate.local,'garagem');
// Uma operação ativa não deve perder o veículo ao completar o prazo.
const emUso=compra('pinhal');
vai(1,emUso);
ok(1,'bau',{id:'mala:'+emUso.placa});
avanca(2*H);
assert.equal(emUso.local,'rua','porta-malas em uso');
ok(1,'fechaBau');
avanca(1000);
assert.equal(emUso.local,'garagem');
const temporario=compra('pinhal');
Object.assign(temporario,{serv:'taxista',dono:'serv:'+a.p.cpf});
avanca(2*H);
assert(!w.E.veic[temporario.placa],'temporário devolvido sem virar propriedade do jogador');
const antigo=compra('pinhal');
antigo.x+=6;
const salvo=compra('moto_popular');
delete antigo.uso;
v.local='apreendido';
w.sai(1);
t+=H;
w=cria(JSON.parse(JSON.stringify(w.E)));
avanca(H);
assert.equal(w.E.veic[salvo.placa].local,'garagem','conta mesmo sem jogadores e após reinício');
assert.equal(w.E.veic[antigo.placa].local,'rua','sem data recebe prazo completo');
avanca(H);
assert.equal(w.E.veic[antigo.placa].local,'garagem');
assert.equal(w.E.veic[placa].local,'apreendido','sem burlar liberação');
const antes = w.E.veic[salvo.placa];
Object.assign(antes,{local:'rua',oc:{0:1},dir:1,uso:t-4*H});
w=cria(JSON.parse(JSON.stringify(w.E)));
avanca(2*H-1);
assert.equal(w.E.veic[antes.placa].local,'rua','reinício com motorista salvo');
avanca(1);
assert.equal(w.E.veic[antes.placa].local,'garagem');
console.log('Inatividade OK nas cinco classes, frota, iate, motorista, passageiro, impacto, reconexão e persistência.');
