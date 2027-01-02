// node testes/boate.js — a boate de dois andares com a colisão e a física de verdade: entra, sobe a escada iluminada, anda pelos camarotes, bar,
// escritório e banheiros, chega ao camarim e ao palco, e ninguém cai do andar de cima.
const R = __dirname + '/../', dir = R + 'cidade/', jg = R + 'jogo/', fs = require('fs'), G = globalThis, { hypot, abs, round } = Math;
G.window = G; G.THREE = require(dir + 'three.min.js'); const roda = f => (0, eval)(fs.readFileSync(f, 'utf8').replace(/^(?:var|const) ([A-Za-z_0-9]+) = /m, 'globalThis.$1 = '));
const falso = () => new Proxy(function () { }, { get: (o, k) => k == Symbol.toPrimitive ? () => 0 : k == 'width' ? 10 : falso(), set: () => true, apply: () => falso() }); G.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => falso() }) };
G.TERRENO = { L: 5800, altura: () => 0, lim: (v, a, b) => v < a ? a : v > b ? b : v }; const F = require(dir + 'fisica.js').nova(() => 0); G.MOVEIS = require(dir + 'moveis.js'); G.MODELOS = require(jg + 'modelos.js'); G.PLANTA = require(jg + 'planta.js'); G.APOSTAS = require(jg + 'apostas.js');
const malhas = []; G.VISUAL = { geo: A => { malhas.push(A); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(A.P), 3)); g.computeBoundingSphere(); return g; } }; G.PILHA = { solta: g => g }; G.CENA = { uni: { tR: { value: null }, tempo: { value: 0 }, noite: { value: 0 } } }; G.MUNDO = { povo() { } }; G.CONFIG = { video: {} };
roda(jg + 'arteSalas.js'); roda(jg + 'mezanino.js'); roda(jg + 'salas.js');
G.DADOS = { pontos: [{ k: 'boate', n: 'Boate Neblina', pos: [1000, 5, 1000, .7] }] }; SALAS.montar({ add() { } }, F);
const v = SALAS.V[0], B = PLANTA.BOA, Y = B.andar, M = (a, y, b) => { const [x, z] = SALAS.mundo(v, a, b); return [x, v.y + y, z]; };
const Q = .22, vis = new Map(), fila = [], poe = q => { const k = round(q[0] / Q) + ',' + round(q[1] / .4) + ',' + round(q[2] / Q); if (!vis.has(k)) { vis.set(k, q); fila.push(q); } };
poe([0, 0, 8]);
for (let i = 0; i < fila.length && i < 120000; i++) { const a = fila[i]; for (const [da, db] of [[Q, 0], [-Q, 0], [0, Q], [0, -Q]]) { const p = M(...a), j = { p, vy: 0, chao: true, rampa: 0 }, [x, , z] = M(a[0] + da, a[1], a[2] + db), ax = p[0], az = p[2];
  F.mover(j, x - ax, z - az, 1 / 30); for (let k = 0; k < 6 && !j.chao; k++) F.mover(j, 0, 0, 1 / 30); const [qa, qb] = SALAS.local(v, j.p[0], j.p[2]), q = [qa, j.p[1] - v.y, qb]; if (abs(qa - a[0] - da) < .11 && abs(qb - a[2] - db) < .11 && abs(qa) < B.X && qb > B.Z0 && qb < B.Z1) poe(q); } }
const L = [...vis.values()], chega = (a, y, b, r = .7) => L.some(q => hypot(q[0] - a, q[2] - b) < r && abs(q[1] - y) < .3);
let bom = 0, ruim = 0; const ok = (c, m) => { if (c) bom++; else { ruim++; console.log('FALHOU', m); } };
ok(chega(0, 0, -.8, .4), 'pista'); ok(chega(-3.6, Y * 1 / 17, 8.0, .5) || chega(-4.1, Y / 17, 8, .5), 'pé da escada'); ok(chega(-10, Y, 8, .6), 'alto da escada');
for (const c of [-4.6, -.6, 3.35]) ok(chega(-8.5, Y, c + .9), 'camarote em z ' + c);
ok(chega(8.2, Y, -2.6, .9), 'camarote do dono'); ok(chega(7.3, Y, 2.2, .7), 'bar VIP'); ok(chega(0, Y, 6.2), 'área de convidados'); ok(chega(5.05, Y, 7.6), 'banheiro de cima'); ok(chega(8.4, Y, 6.6, .9), 'escritório');
ok(chega(9.2, 0, 7.5), 'banheiro de baixo'); ok(chega(0, .85, -9.9, 1.2), 'palco'); ok(chega(-8.5, .82, -8.4, .9), 'camarim');
ok(!L.some(q => q[1] > Y - .4 && q[0] > -5.9 && q[0] < 6.3 && q[2] < 5.0), 'ninguém passa do guarda-corpo para cima da pista');
ok(!L.some(q => q[1] > Y + 1.3), 'ninguém sobe em cima das coisas além do andar');
console.log(`boate: ${bom} certos, ${ruim} errados; ${L.length} casas andadas, ${L.filter(q => q[1] > Y - .2).length} em cima; lugares VIP ${B.vip.length}`); process.exit(ruim ? 1 : 0);
