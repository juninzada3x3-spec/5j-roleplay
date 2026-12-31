// node testes/colecao.js
const assert = require('node:assert/strict');
const N = require('../jogo/nucleo.js'), R=globalThis.ROUPAS;
let t=1700000000000;
const w=N.criar({agora:()=>t,civis:0,enviar(){},erro(e){throw e;}});
const loja=[...w.pts.values()].find(q=>q.t==='roupas');
assert.equal(R.colecao.length,16);
assert.equal(new Set(R.colecao.flatMap(q=>q.ids)).size,48);
for (const [sid,g] of [[1,'h'],[2,'m']]) {
  const age=(a,d)=>{ t+=500;return w.age(sid,a,d); };
  w.conecta(sid);
  age('registrar',{usuario:'colecao'+sid,senha:'teste1234'});
  const r=age('criarPers',{nome:sid===1?'Marcos Costa':'Luiza Costa',ap:{g}});
  assert.ok(age('jogar',{cpf:r.cpf}).ok);
  const j=w.on.get(sid),p=j.p;
  Object.assign(j,{x:loja.x,y:loja.y,z:loja.z});
  const compra=id=>age('comprarLook',{pt:loja.id,id});
  p.din=p.banco=0;
  const antes=JSON.stringify([p.roupas,p.ap]);
  assert.ok(!compra('asfalto').ok);
  assert.equal(JSON.stringify([p.roupas,p.ap]),antes);
  p.din=100000;
  assert.ok(!compra('inexistente').ok);
  assert.ok(!compra(g==='m'?'noite':'aurora').ok);
  j.serv={emp:'medico'};assert.ok(!compra('asfalto').ok);j.serv=null;
  const opcoes=R.colecao.filter(q=>!q.so||q.so===g);
  assert.equal(opcoes.length,14);
  for (const q of opcoes) {
    const [a,b,c]=q.ids, valor=id=>R.por.get(id).preco;
    assert.ok(age('comprarRoupa',{pt:loja.id,id:a}).ok);
    const saldo=p.din;
    assert.ok(compra(q.id).ok);
    assert.equal(p.din,saldo-valor(b)-valor(c));
    assert.ok(compra(q.id).ok);
    assert.equal(p.din,saldo-valor(b)-valor(c));
    assert.equal(p.ap.g,g);
    assert.equal(p.ap.capuz,R.por.get(a).set.capuz);
    if(p.ap.capuz) assert.equal(R.por.get(a).gr,'Com capuz');
    for(const id of q.ids){
      assert.equal(p.roupas.filter(k=>k===id).length,1);
      assert.equal(p.ap[R.por.get(id).cat],R.por.get(id).set[R.por.get(id).cat]);
    }
  }
  for(const id of ['mkp_9','mkp_10','mkp_11','mkp_12','mka_22','mka_23','mka_24','mka_25','mka_26']){
    assert.ok(age('comprarRoupa',{pt:loja.id,id}).ok);
    assert.ok(age('vestir',{id}).ok);
    assert.equal(p.ap.mascara,R.por.get(id).set.mascara);
    assert.equal(p.ap.capuz,3);
  }
  assert.ok(age('conjunto',{op:'salva',n:'Capuz'}).ok);
  assert.ok(compra('asfalto').ok);
  assert.equal(p.ap.capuz,0);
  assert.ok(age('conjunto',{op:'veste',i:0}).ok);
  assert.equal(p.ap.capuz,3);
  assert.equal(p.ap.mascara,'morcego');
}
console.log('5J Rio OK');
