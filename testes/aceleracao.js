// node testes/aceleracao.js — virar o volante não pode cortar o motor nem frear sozinho; tração dianteira, traseira e integral andam diferente.
const assert = require('node:assert/strict');
const D = require(process.env.DIR || '../jogo/direcao.js'), C = require('../jogo/catalogo.js');
const P = 1 / 120;
// arranca a partir de vel0 (km/h) por t segundos com o pé no fundo; est: volante. solo: aderência do chão (1 asfalto seco, .8 chuva, .74 terra)
function corre(K, vel0, t, est, solo = 1) {
  const moto = K.classe === 'moto', v = { v: vel0 / 3.6, vl: 0, wy: 0, est: 0, curva: 0, gas: 1, ax: 0, ay: 0 };
  const A = { K, ent: moto ? 1.42 : K.pesado ? 5 : 2.7, ade: K.ader * solo, pot: K.acel * 1.2, vm: K.vmax, fre: K.freio * 1.3, resto: 0, chao: true };
  let pior = 1e9, menor = v.v;
  for (let i = 0; i < t / P; i++) {
    const s = v.v; A.resto = -(s * .018 + Math.sign(s) * .32 + s * Math.abs(s) * .0006);
    (moto ? D.moto : D.carro)(v, { gas: 1, est, mao: 0 }, P, A);
    menor = Math.min(menor, v.v); pior = Math.min(pior, Math.hypot(v.v, v.vl) - vel0 / 3.6);
    assert.ok(Number.isFinite(v.v + v.vl + v.wy), K.id);
  }
  return { v: Math.hypot(v.v, v.vl) * 3.6, menor: menor * 3.6, wy: v.wy, beta: Math.atan2(v.vl, v.v) * 57.3 };
}
const rodam = Object.values(C.veiculos).filter(k => k.classe === 'carro' || k.classe === 'moto');
module.exports = { corre, rodam };
if (require.main === module) {
  const tabela = process.argv.includes('tabela'), linhas = []; let pior = 0, quem = '', freou = [];
  for (const K of rodam) for (const vel of [20, 60, 100]) {
    if (vel > K.vmax * 3.6 * .75) continue;
    const reto = corre(K, vel, 3, 0), curva = corre(K, vel, 3, 1), perda = (reto.v - curva.v) / (reto.v - vel || 1);
    if (perda > pior) { pior = perda; quem = `${K.id} a ${vel}`; }
    if (curva.menor < vel - 1) freou.push(`${K.id} ${vel}->${curva.menor.toFixed(0)}`);
    if (tabela && vel === 60) linhas.push(`${K.id.padEnd(20)} reto ${reto.v.toFixed(0).padStart(4)}  virando ${curva.v.toFixed(0).padStart(4)} (menor ${curva.menor.toFixed(0)}) km/h`);
  }
  if (tabela) console.log(linhas.join('\n'));
  console.log(`no asfalto seco: maior perda de ganho de velocidade ao virar ${(pior * 100).toFixed(0)}% (${quem}); veículos que ficaram mais lentos com o pé no fundo: ${freou.length}`);
  if (freou.length) console.log(freou.slice(0, 40).join(', '));
  assert.equal(freou.length, 0, 'virar não pode frear');
  assert.ok(pior < .15, 'virar tirou aceleração demais');
  // tração: mesmo carro, só muda quais rodas puxam
  const base = C.veiculos.faisca, com = tr => ({ ...base, id: 'faisca_' + tr, tr, jeito_: undefined });
  for (const [nome, solo] of [['chuva', .8], ['terra', .74]]) {
    const r = Object.fromEntries(['F', 'R', 'A'].map(t => [t, corre(com(t), 0, 4, 0, solo).v]));
    console.log(`${nome}: de 0, em 4 s: dianteira ${r.F.toFixed(1)}, traseira ${r.R.toFixed(1)}, integral ${r.A.toFixed(1)} km/h`);
    assert.ok(r.A > r.F + 2 && r.F > r.R + 1, 'tração não faz diferença na ' + nome);
  }
  const c = Object.fromEntries(['F', 'R', 'A'].map(t => [t, corre(com(t), 50, 1.5, .8)]));
  console.log(`curva acelerando a 50: giro (rad/s) dianteira ${c.F.wy.toFixed(3)}, traseira ${c.R.wy.toFixed(3)}, integral ${c.A.wy.toFixed(3)}`);
  assert.ok(c.R.wy > c.A.wy && c.A.wy > c.F.wy, 'na curva a traseira fecha mais e a dianteira abre mais');
  console.log('Aceleração em curva e tração OK');
}
