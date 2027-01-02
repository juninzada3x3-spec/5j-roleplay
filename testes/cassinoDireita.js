// node testes/cassinoDireita.js — a galeria da direita do cassino (1.50): escada, corredor, sala de pôquer privativa, escritório e segurança; e no servidor, quem pode entrar.
const R = __dirname + '/../', dir = R + 'cidade/', jg = R + 'jogo/', fs = require('fs'), G = globalThis, { hypot, abs, round } = Math;
G.window = G; G.THREE = require(dir + 'three.min.js'); const roda = f => (0, eval)(fs.readFileSync(f, 'utf8').replace(/^(?:var|const) ([A-Za-z_0-9]+) = /m, 'globalThis.$1 = '));
const falso = () => new Proxy(function () { }, { get: (o, k) => k == Symbol.toPrimitive ? () => 0 : k == 'width' ? 10 : falso(), set: () => true, apply: () => falso() }); G.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => falso() }) };
G.TERRENO = { L: 5800, altura: () => 0, lim: (v, a, b) => v < a ? a : v > b ? b : v }; const F = require(dir + 'fisica.js').nova(() => 0); G.MOVEIS = require(dir + 'moveis.js'); G.MODELOS = require(jg + 'modelos.js'); G.PLANTA = require(jg + 'planta.js'); G.APOSTAS = require(jg + 'apostas.js');
const malhas = []; G.VISUAL = { geo: A => { malhas.push(A); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(A.P), 3)); g.computeBoundingSphere(); return g; } }; G.PILHA = { solta: g => g }; G.CENA = { uni: { tR: { value: null }, tempo: { value: 0 }, noite: { value: 0 } } }; G.MUNDO = { povo() { } }; G.CONFIG = { video: {} };
roda(jg + 'arteSalas.js'); roda(jg + 'mezanino.js'); roda(jg + 'salas.js');
G.DADOS = { pontos: [{ k: 'cassino', n: 'Cassino Imperial', pos: [1000, 5, 1000, .7] }] }; SALAS.montar({ add() { } }, F);
const v = SALAS.V[0], C = PLANTA.CAS, Y = C.mez.y, M = (a, y, b) => { const [x, z] = SALAS.mundo(v, a, b); return [x, v.y + y, z]; };
const Q = .22, vis = new Map(), fila = [], poe = q => { const k = round(q[0] / Q) + ',' + round(q[1] / .4) + ',' + round(q[2] / Q); if (!vis.has(k)) { vis.set(k, q); fila.push(q); } };
poe([17.6, 0, 6.1]);
for (let i = 0; i < fila.length && i < 150000; i++) { const a = fila[i]; for (const [da, db] of [[Q, 0], [-Q, 0], [0, Q], [0, -Q]]) { const p = M(...a), j = { p, vy: 0, chao: true, rampa: 0 }, [x, , z] = M(a[0] + da, a[1], a[2] + db), ax = p[0], az = p[2];
  F.mover(j, x - ax, z - az, 1 / 30); for (let k = 0; k < 6 && !j.chao; k++) F.mover(j, 0, 0, 1 / 30); const [qa, qb] = SALAS.local(v, j.p[0], j.p[2]), q = [qa, j.p[1] - v.y, qb]; if (abs(qa - a[0] - da) < .11 && abs(qb - a[2] - db) < .11 && qa > 8 && qa < C.X && qb > C.Z0 && qb < C.Z1) poe(q); } }
const L = [...vis.values()], chega = (a, y, b, r = .7) => L.some(q => hypot(q[0] - a, q[2] - b) < r && abs(q[1] - y) < .3);
let bom = 0, ruim = 0; const ok = (c, m) => { if (c) bom++; else { ruim++; console.log('FALHOU', m); } };
ok(chega(17.6, Y, -.8), 'alto da escada'); ok(chega(15.9, Y, -1.75), 'segurança'); ok(chega(15.6, Y, -5.25), 'escritório'); ok(chega(16.4, Y, -9.7, .6), 'sala privativa');
ok(!L.some(q => q[1] > Y - .3 && q[0] < 11.4), 'ninguém cai da galeria para o salão');
// servidor
const N = require(jg + 'nucleo.js'); let T0 = 1.7e12, sem = 7; const W = N.criar({ agora: () => T0, sorte: () => (sem = sem * 16807 % 2147483647) / 2147483647, enviar() { }, erro: (e, a) => ok(0, a + ': ' + e) });
const f = (s, a, x) => { T0 += 800; return W.age(s, a, x); }, passa = s => { for (let t = 0; t < s; t += .25) { T0 += 250; W.tique(.25); } };
W.conecta(1); f(1, 'registrar', { usuario: 'cas1', senha: 'segredo1' }); const c = f(1, 'criarPers', { nome: 'Vera Visita', ap: { g: 'm' } }); f(1, 'jogar', { cpf: c.cpf }); const J = W.on.get(1); J.p.papel = 'jogador';
const p = globalThis.LUGARES5J.pontos.find(q => q.k == 'cassino' && q.pos), [x, y, z, ry] = p.pos, co = Math.cos(ry), se = Math.sin(ry), vai = (a, b) => { Object.assign(J, { x: x + a * co + b * se, y: y + 3.75, z: z - a * se + b * co, vei: null, livre: T0 + 1e4 }); passa(1.5); const X = J.x - x, Z = J.z - z; return [X * co - Z * se, X * se + Z * co]; };
for (const [n, a, b] of [['sala privativa', 14, -9.7], ['escritório', 14, -5], ['segurança', 14, -1.7]]) { const l = vai(a, b); ok(hypot(l[0] - 17.6, l[1] + .8) < 1, n + ' sem VIP: ' + l); }
W.E.contas[J.p.conta].vip = { ate: 0 }; let l = vai(14, -9.7); ok(hypot(l[0] - 14, l[1] + 9.7) < .5, 'com VIP fica na sala privativa ' + l); l = vai(14, -5); ok(hypot(l[0] - 17.6, l[1] + .8) < 1, 'VIP não entra no escritório do dono ' + l);
console.log(`galeria do cassino: ${bom} certos, ${ruim} errados`); process.exit(ruim ? 1 : 0);
