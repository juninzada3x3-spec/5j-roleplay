// Peso do carro em número: node testes/peso.js [--tabela]. Mergulho na freada, agachada na arrancada, rolagem na curva (pico, balanços e tempo
// para assentar), o que o acelerador faz no limite (frente ou traseira) e quanto o carro perde de velocidade só de tirar o pé.
const assert = require('node:assert/strict');
const T = require('./direcao.js'), D = global.DIRECAO, C = require('../jogo/catalogo.js');
const { abs, max, atan2, hypot, sign } = Math, P = 1 / 120;
const roda = (o, c, s, cada) => { for (let i = 0; i < s * 120; i++) { T.passo(o, c); D.corpo(o, o.K, P); cada?.(i * P); } };
// solta depois de segurar: pico enquanto segura, quanto passa para o outro lado, quantos balanços e quando para de mexer
function mola(K, eixo, forca, fps = 120) {
  const o = { ax: 0, ay: 0, inX: 0, inZ: 0 }, dt = 1 / fps, k = eixo === 'inX' ? 'ax' : 'ay'; let pico = 0, volta = 0, balancos = 0, assenta = 0, dir = 0, ult = 0, ext = 0;
  o[k] = forca; for (let t = 0; t < 1.5; t += dt) { D.corpo(o, K, dt); pico = max(pico, abs(o[eixo])); }
  const s0 = sign(o[eixo]); o[k] = 0; ult = ext = o[eixo];
  for (let t = 0; t < 2.5; t += dt) { D.corpo(o, K, dt); const y = o[eixo], d = sign(y - ult);
    if (d && dir && d !== dir) { if (abs(ult - ext) > .0015) { balancos++; ext = ult; } } if (d) dir = d; ult = y;
    volta = max(volta, -y * s0); if (abs(y) > .002) assenta = t + dt; }
  return { pico, volta, balancos, assenta };
}
function limite(K, gas) {
  const o = T.novo(K), vel = Math.min(75 / 3.6, K.vmax * .8); while (o.v < vel) T.passo(o, { gas: 1, est: 0, mao: 0 });
  o.yaw = 0; let beta = 0; const v0 = o.v;
  for (let i = 0; i < 240; i++) { T.passo(o, { gas: gas || (o.v < v0 ? .35 : 0), est: 1, mao: 0 }); beta = max(beta, abs(atan2(o.vl, max(o.v, 1)))); }
  return { raio: o.v / abs(o.wy), beta: beta * 57.3, v: o.v * 3.6 };
}
function solta(K) { const o = T.novo(K), vel = Math.min(60 / 3.6, K.vmax * .8); while (o.v < vel) T.passo(o, { gas: 1, est: 0, mao: 0 }); o.gas = 0; const v0 = o.v; for (let i = 0; i < 360; i++) T.passo(o, { gas: 0, est: 0, mao: 0 }); return (v0 - o.v) / 3; }
function mede(K) {
  return { mergulho: mola(K, 'inX', -20), agacha: mola(K, 'inX', K.acel), rola: mola(K, 'inZ', 18), sem: limite(K, 0), fundo: limite(K, 1), solta: solta(K), tr: D.tracaoDe(K) };
}
module.exports = { mede, mola, limite, solta };
function confere() {
  const V = C.veiculos, m = id => mede(V[id]), pop = m('pinhal'), esp = m('zumbi'), alta = m('bravo'), g = 57.3;
  for (const r of [pop, esp, alta]) { assert.ok(r.mergulho.balancos >= 1 && r.mergulho.balancos <= 2, 'mergulho assenta em 1 a 2 balanços'); assert.ok(r.mergulho.volta < .004 && r.mergulho.assenta < .8, 'sem cabeçada'); assert.ok(r.rola.assenta < 1.3); }
  assert.ok(pop.rola.pico > 1.5 * esp.rola.pico && alta.rola.pico > pop.rola.pico, 'popular mole, esportivo firme, caminhonete alta');
  for (const id of ['pinhal', 'zumbi', 'bravo']) for (const eixo of [['inX', -20], ['inZ', 18]]) { const a = mola(V[id], ...eixo, 30), b = mola(V[id], ...eixo, 144); assert.ok(abs(a.pico - b.pico) < .004, id + ' igual em 30 e 144 quadros'); }
  assert.ok(esp.fundo.beta > 2.5 && esp.fundo.beta < 9, 'tração traseira solta um pouco a traseira com o pé embaixo');
  assert.ok(pop.fundo.beta < 1.5, 'tração dianteira não roda');
  assert.ok(pop.solta > .9 && pop.solta < 2, 'freio motor');
  { // meio-fio de 12 cm só do lado esquerdo, a 30 km/h
    const o = { v: 8, chao: true, ax: 0, ay: 0 }; let pico = 0; D.solavanco(o, 0); for (let i = 0; i < 120; i++) { D.solavanco(o, .12); D.corpo(o, V.pinhal, 1 / 120); pico = max(pico, o.inZ || 0); }
    assert.ok(pico * g > .4 && pico * g < 3 && abs(o.inZ) < .01, 'solavanco de um lado: ' + (pico * g).toFixed(2)); }
  console.log('Peso do carro OK');
}
if (require.main === module && !process.argv.includes('--tabela')) confere();
else if (require.main === module) {
  const ids = ['pinhal', 'faisca', 'aurora', 'jacaranda', 'bravo', 'combate', 'zumbi', 'vendaval', 'lince', 'andorinha', 'onibus'].filter(i => C.veiculos[i]), g = 57.3;
  console.log('carro        tr | mergulho° volta bal assenta | agacha° | rolagem° volta bal assenta | raio sem→fundo (m) derrapa° | tirou o pé m/s²');
  for (const id of ids) { const r = mede(C.veiculos[id]), m = r.mergulho, l = r.rola;
    console.log(`${id.padEnd(11)} ${r.tr}  | ${(m.pico * g).toFixed(2)} ${(m.volta * g).toFixed(2)} ${m.balancos} ${m.assenta.toFixed(2)}s | ${(r.agacha.pico * g).toFixed(2)} | ${(l.pico * g).toFixed(2)} ${(l.volta * g).toFixed(2)} ${l.balancos} ${l.assenta.toFixed(2)}s | ${r.sem.raio.toFixed(1)}→${r.fundo.raio.toFixed(1)} ${r.fundo.beta.toFixed(1)} | ${r.solta.toFixed(2)}`); }
}
