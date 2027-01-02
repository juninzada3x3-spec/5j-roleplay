// node testes/motos.js — as motos do catálogo montam inteiras (rodas, guidão, dois lugares, sem número quebrado), o Bravo tem quatro portas.
const assert = require('assert/strict');
require('../jogo/nucleo.js'); const C = globalThis.CATALOGO;
globalThis.THREE = require('../cidade/three.min.js');
for (const f of ['modelos', 'frota', 'frota2', 'frota3']) globalThis[f.toUpperCase()] = require('../jogo/' + f + '.js');
let n = 0;
for (const [k, v] of Object.entries(C.veiculos)) {
  if (v.classe != 'moto') continue; const M = v.faz ? v.faz() : v.modelo();
  for (const nome of ['corpo', 'guidao', 'rodaF', 'rodaT']) assert.ok(M.partes[nome], k + ' sem ' + nome);
  for (const p of Object.values(M.partes)) for (const q of [p.op, p.vi]) for (const x of q.P) assert.ok(Number.isFinite(x), k + ' com número quebrado');
  assert.equal(M.assentos.length, 2, k + ' lugares'); n++;
}
assert.ok(n >= 12, 'motos no catálogo: ' + n);
const HD = globalThis.CARROHD || require('../jogo/carroHD.js'); for (const k of ['moto_esportiva', 'moto_alta', 'moto_policial', 'gov_moto']) assert.ok(HD.de(k) && HD.tem(HD.de(k)), k + ' no desenho detalhado');
// quatro portas no Bravo: duas de cada lado, e a de trás com largura de porta de verdade
const B = FROTA.C.bravo; assert.equal(B.portas.length, 2); assert.ok(B.portas[1][1] - B.portas[1][0] >= .9, 'porta de trás estreita');
console.log(n + ' motos montadas; Falcão, Trovão, PM e escolta no desenho detalhado.');
