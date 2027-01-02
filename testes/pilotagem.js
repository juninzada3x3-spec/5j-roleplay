// Gera as mesmas malhas do cliente e testa física, pivôs e limites de geometria.
const assert = require('node:assert/strict');
const D = require('../jogo/direcao.js');
global.THREE = require('../cidade/three.min.js');
global.MOVEIS = require('../cidade/moveis.js');
global.MODELOS = require('../jogo/modelos.js');
global.FROTA = require('../jogo/frota.js');
global.FROTA2 = require('../jogo/frota2.js');
global.FROTA3 = require('../jogo/frota3.js');
const C = require('../jogo/catalogo.js');
const motos = Object.values(C.veiculos).filter(k => k.classe === 'moto');
for (const K of motos) {
  const M = K.faz(), { partes } = M;
  assert.equal(M.assentos.length, 2, K.id);
  assert.ok(M.assentos.every(a => a.p.every(Number.isFinite)), K.id);
  assert.ok(partes.guidao && partes.rodaT && partes.rodaF, K.id);
  assert.equal(partes.rodaF.piv[2], M.eixos[1], K.id);
  assert.equal(partes.rodaT.piv[2], M.eixos[0], K.id);
  assert.ok(M.eixos[1] - M.eixos[0] > 1.2, K.id);
  if (K.id === 'moto_vesper') assert.ok(K.preco > 0 && !K.vip && !K.serv, K.id + ' modelo');
  let vertices = 0;
  for (const p of Object.values(partes)) for (const q of [p.op, p.vi]) {
    vertices += q.n;
    assert.ok(q.P.every(Number.isFinite), K.id + ' geometria');
    assert.ok(q.I.every(i => Number.isInteger(i) && i >= 0 && i < q.n), K.id + ' índices');
  }
  // as motos esculpidas (hd_*.js) têm 45–70 mil triângulos de perto (pedido do dono), com versões leves para longe
  const esculpida = !!M.medio;
  assert.ok(vertices < (esculpida ? 90000 : 60000), K.id + ' limite HD');
  if (esculpida) assert.ok(M.medio.op.I.length / 3 < 11000 && M.leve.op.I.length / 3 < 2500, K.id + ' níveis de longe');
  if (['moto_classica','moto_arara'].includes(K.id))
    assert.ok(vertices < 22000 && K.preco > 0 && !K.vip && !K.serv, K.id + ' orçamento/modelo');
  for (const fps of [30,60,120]) for (const piso of [1,.8,.55]) {
    const v = {v:14,vl:0,wy:0,est:0,gas:1,ax:0,ay:0}, dt=1/fps;
    const A={K,ent:M.eixos[1]-M.eixos[0],ade:K.ader*piso,pot:K.acel,vm:K.vmax,fre:K.freio,resto:0,chao:true};
    const roda = (est,n,mao=0) => { for(let i=0;i<n;i++){
      A.resto=-(v.v*.018+Math.sign(v.v)*.32+v.v*Math.abs(v.v)*.0006);
      D.moto(v,{gas:v.gas,est,mao},dt,A);
      assert.ok([v.v,v.wy,v.est,v.tomb,v.wt,v.slip].every(Number.isFinite),K.id);
      assert.ok(Math.abs(v.tomb)<=1.06,K.id+' inclinacao');
    }};
    roda(1,fps); assert.ok(v.wy>0,K.id);
    roda(-1,fps); assert.ok(v.wy<0,K.id);
    roda(0,fps*2); assert.ok(Math.abs(v.tomb)<.015 && Math.abs(v.wy)<.02,K.id+' centro');
    v.gas=0; roda(1,fps*5,1); assert.equal(v.v,0,K.id+' freio'); assert.equal(v.wy,0,K.id+' giro parado');
    A.chao=false; roda(1,fps); assert.ok(Math.abs(v.tomb)<.02,K.id+' salto');
  }
}
console.log(motos.length+' motos: geometria válida, assentos, rodas, três pisos e 30/60/120 Hz OK');
