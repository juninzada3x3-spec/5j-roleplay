// node testes/colecao.js
const assert = require('node:assert/strict');
const N = require('../jogo/nucleo.js'), R=globalThis.ROUPAS;
let t=1700000000000;
const w=N.criar({agora:()=>t,civis:0,enviar(){},erro(e){throw e;}});
const loja=[...w.pts.values()].find(q=>q.t==='roupas');
assert.equal(R.colecao.length,10);
assert.equal(new Set(R.colecao.flatMap(q=>q.ids)).size,30);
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
  assert.equal(opcoes.length,8);
  for (const q of opcoes) {
    const [a,b,c]=q.ids, valor=id=>R.por.get(id).preco;
    assert.ok(age('comprarRoupa',{pt:loja.id,id:a}).ok);
    const saldo=p.din;
    assert.ok(compra(q.id).ok);
    assert.equal(p.din,saldo-valor(b)-valor(c));
    assert.ok(compra(q.id).ok);
    assert.equal(p.din,saldo-valor(b)-valor(c));
    assert.equal(p.ap.g,g);
    for(const id of q.ids){
      assert.equal(p.roupas.filter(k=>k===id).length,1);
      assert.equal(p.ap[R.por.get(id).cat],R.por.get(id).set[R.por.get(id).cat]);
    }
  }
}
console.log('5J Rio OK');
