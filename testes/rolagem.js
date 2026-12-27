// Exercita a entrada de pulo e o movimento em chão plano sem renderizar a cena.
const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const codigo = fs.readFileSync(__dirname + '/../jogo/jogador.js', 'utf8');
function simula(op) {
  const fis = { piso: () => 0, mover(j, dx, dz) { j.p[0] += dx; j.p[2] += dz; } };
  const ctx = {
    THREE: { Vector3: class {}, Vector4: class {}, Quaternion: class {} },
    FISICA: fis, MORADA: { dentro: true, fis }, CAMERA: { C: { pit: 0 }, raio: () => 2 },
    SOM: { toca() {} }, PASSOS: { tipo() {}, folego() {} }, BOMBAS: { mao() {} },
    ANIMA: { AC: {}, avanco: (_, t) => t, atualiza() {} }, CATALOGO: { itens: {} }
  };
  vm.runInNewContext(codigo, ctx, { filename: 'jogo/jogador.js' });
  const { EU, corpoFixo } = ctx.ATORES, j = { p: [0, 0, 0], chao: true, vy: 0 };
  EU.A = { e: { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0 }, S: { pes: { E: {}, D: {} } }, item: 'fuzilD' };
  Object.assign(EU, { arma: 'fuzil', mira: 1, ferida: 1 }, op);
  const passo = pula => corpoFixo(j, { x: 1, z: 0, pula }, 1 / 60, 0);
  passo(1);
  return { EU, j, passo };
}
for (const ferida of [0, 1]) { // 1 é o grau máximo de ferimento, inclusive com 1 de vida
  const { EU, j, passo } = simula({ ferida });
  assert.equal(EU.A.e.pose, 'rola');
  assert.ok(EU.fol >= 88 && EU.fol < 89);
  for (let i = 0; i < 61; i++) passo(0);
  assert.ok(j.p[0] > 1 && !EU.rola && EU.tRola > 0);
  passo(1);
  assert.ok(!EU.rola, 'respeita o intervalo entre rolamentos');
}
for (const op of [{ caido: 1 }, { alg: 1 }, { fol: 10 }]) assert.ok(!simula(op).EU.rola);
console.log('Rolagem com e sem ferimentos OK');
