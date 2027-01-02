// A pé em número: node testes/andar.js. Partida, parada, curva correndo, ladeira e queda, em 30/60/120/144 quadros.
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const codigo = fs.readFileSync(__dirname + '/../jogo/jogador.js', 'utf8');
function novo(fps, ladeira = 0) {
  const piso = (x) => x * ladeira, fis = { piso: x => piso(x), mover(j, dx, dz) { j.p[0] += dx; j.p[2] += dz; if (j.chao) j.p[1] = piso(j.p[0]); } };
  const ctx = { THREE: { Vector3: class {}, Vector4: class {}, Quaternion: class {} }, FISICA: fis, MORADA: { dentro: false, fis }, CAMERA: { C: { pit: 0 }, raio: () => 20, treme() {} },
    VEICULOS: { L: new Map() }, CENA: { trafego: [] }, GENTE: { perto: () => [] }, REDE: { pede: async () => ({}) }, JOGO: {}, ILHAS5J: { naAgua: () => 0, poca: () => null }, TERRENO: { altura: () => 0 },
    SOM: { toca() {} }, PASSOS: { tipo() {}, folego() {} }, BOMBAS: { mao() {} }, ANIMA: { AC: {}, avanco: (_, t) => t, atualiza() {} }, CATALOGO: { itens: {} } };
  vm.runInNewContext(codigo, ctx, { filename: 'jogo/jogador.js' });
  const { EU, corpoFixo } = ctx.ATORES, j = { p: [0, 0, 0], chao: true, vy: 0 };
  EU.A = { e: { x: 0, y: 0, z: 0, yaw: Math.PI / 2, vx: 0, vz: 0 }, S: { pes: { E: {}, D: {} } } };
  const anda = (s, x, z, corre) => { for (let i = 0; i < Math.round(s * fps); i++) corpoFixo(j, { x, z, corre }, 1 / fps, 0); return Math.hypot(EU.vx, EU.vz); };
  return { EU, j, anda };
}
function mede(fps) {
  let o = novo(fps); const topo = o.anda(3, 1, 0, true); o = novo(fps); let t = 0; while (o.anda(1 / fps, 1, 0, true) < topo * .9 && t < 4) t += 1 / fps;
  o = novo(fps); o.anda(3, 1, 0, true); let x = o.j.p[0]; o.anda(1.5, 0, 0); const para = o.j.p[0] - x;
  o = novo(fps); o.anda(3, 1, 0, true); const z0 = o.j.p[2]; let abre = 0; x = o.j.p[0]; for (let i = 0; i < fps; i++) { o.anda(1 / fps, 0, 1, true); abre = Math.max(abre, o.j.p[0] - x); }
  const plano = novo(fps).anda(3, 1, 0, false), sobe = novo(fps, .35).anda(3, 1, 0, false);
  return { topo, t90: t, para, abre, ladeira: sobe / plano };
}
const R = [30, 60, 120, 144].map(mede);
console.log('fps   máx m/s  90% em s  para em m  abre na curva m  subida 35% (vel/plano)');
R.forEach((r, i) => console.log(String([30, 60, 120, 144][i]).padEnd(5), r.topo.toFixed(2), '   ', r.t90.toFixed(2), '    ', r.para.toFixed(2), '     ', r.abre.toFixed(2), '          ', r.ladeira.toFixed(2)));
for (const r of R) { assert.ok(r.t90 > .3 && r.t90 < 1, 'partida com inércia curta'); assert.ok(r.para > .5 && r.para < 2, 'parada curta'); assert.ok(r.abre > .3 && r.abre < 2, 'virando correndo abre um pouco'); assert.ok(r.ladeira < .95, 'subida mais devagar'); }
for (const k of ['topo', 't90', 'para', 'abre', 'ladeira']) assert.ok(Math.max(...R.map(r => r[k])) - Math.min(...R.map(r => r[k])) < .06, k + ' igual em 30/60/120/144');
console.log('Andar OK');
