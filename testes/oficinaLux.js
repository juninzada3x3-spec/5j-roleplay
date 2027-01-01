// node testes/oficinaLux.js — a oficina de luxo com a colisão e a física de verdade: entra a pé e de carro pelo portão, chega aos boxes, à recepção,
// sobe a escada iluminada, visita as salas de cima e ninguém cai do mezanino.
const assert = require('node:assert/strict'), fs = require('node:fs'), R = __dirname + '/../', G = globalThis, { hypot, sin, cos, PI, round, abs } = Math;
G.window = G; G.THREE = require(R + 'cidade/three.min.js'); G.TERRENO = { L: 5800, altura: () => 0, lim: (v, a, b) => v < a ? a : v > b ? b : v };
const F = G.FISICA = require(R + 'cidade/fisica.js').nova(() => 0);
const falso = () => new Proxy(function () { }, { get: (o, k) => k == Symbol.toPrimitive ? () => 0 : k == 'width' ? 10 : falso(), set: () => true, apply: () => falso() });
G.document = { createElement: () => falso() }; G.SOM = falso(); G.VISUAL = falso(); G.REDE = { quando() { } };
const roda = f => (0, eval)(fs.readFileSync(R + f, 'utf8').replace(/^(?:var|const) ([A-Za-z_0-9]+) = /m, 'globalThis.$1 = '));
G.PLANTA = require(R + 'jogo/planta.js'); G.MOVEIS = require(R + 'cidade/moveis.js'); G.DADOS = { pontos: [{ k: 'jogo', t: 'oficina', n: 'Oficina do Vale', luxo: 1, w: 28, d: 24, pos: [1000, 6, 1000, .43] }] };
G.MODELOS = require(R + 'jogo/modelos.js'); roda('jogo/saloes.js'); roda('jogo/oficinaLux.js');
const w = OFICINALUX.liga(F); assert(w, 'oficina montada'); for (const r of w.portas) if (r.d.t == 'vao') { r.k.y -= 400; r.k.y0 -= 400; r.k.y1 -= 400; } // o jogo solta o vão no primeiro quadro
F.caixa(1000, w.y - .2, 1000, [1, 0, 0, 0, 1, 0, 0, 0, 1], 30, .2, 30); // a laje do lote (no jogo vem do prédio)
const C = cos(.43), S = sin(.43), mundo = (a, y, b) => [1000 + a * C + b * S, w.y + y, 1000 - a * S + b * C], local = p => [(p[0] - 1000) * C - (p[2] - 1000) * S, p[1] - w.y, (p[0] - 1000) * S + (p[2] - 1000) * C];
// casas andadas a partir da rua
const Q = .25, vis = new Map(), fila = [], poe = q => { const k = round(q[0] / Q) + ',' + round(q[1] / .5) + ',' + round(q[2] / Q); if (!vis.has(k)) { vis.set(k, q); fila.push(q); } };
poe([-.4, 0, 9.5]);
for (let i = 0; i < fila.length && i < 60000; i++) { const a = fila[i]; for (const [da, db] of [[Q, 0], [-Q, 0], [0, Q], [0, -Q]]) { const p = mundo(...a), j = { p, vy: 0, chao: true, rampa: 0 }, [x, , z] = mundo(a[0] + da, a[1], a[2] + db);
  F.mover(j, x - p[0], z - p[2], 1 / 30); for (let k = 0; k < 3; k++) F.mover(j, 0, 0, 1 / 30); const q = local(j.p); if (abs(q[0] - a[0] - da) < .12 && abs(q[2] - a[2] - db) < .12 && abs(q[0]) < 16 && q[2] < 11 && q[2] > -13 && !(q[2] > 6.2 && abs(q[0]) > 13)) poe(q); } }
const L = [...vis.values()], chega = (a, y, b, r = .8) => L.some(q => hypot(q[0] - a, q[2] - b) < r && abs(q[1] - y) < .35);
let n = 0; if (process.argv[2]) console.log(Math.max(...L.map(q => q[1])), Math.min(...L.map(q => q[0])), Math.max(...L.map(q => q[0])), Math.min(...L.map(q => q[2]))); const ok = (v, m) => { if (v) n++; else { console.log('FALHOU', m); process.exitCode = 1; } };
for (const x of [-7.6, 0, 7.6]) ok(chega(x, 0, 1.2, .5), 'box em x ' + x);
ok(chega(11.2, 0, 3.4, .5), 'ponto de emprego'); ok(chega(9.0, 0, -1.6), 'sala de espera'); ok(chega(-4.2, 0, -9.8, 1.3), 'bancada de motores'); ok(chega(4.2, 0, -8.6, 1), 'balanceamento');
ok(chega(12.35, 4.8, -5.3), 'alto da escada');
for (const [a, b, nome] of OFICINALUX.L.salas) ok(chega(nome == 'lounge' ? b - 2.3 : b - .75, 4.8, -7.0, .6), 'porta da sala ' + nome);
for (const [x, z, nome] of [[-9.6, -8, 'dono'], [-5.8, -8.2, 'adm'], [1.6, -7.2, 'reuniao'], [4, -8, 'descanso'], [10.5, -7.5, 'lounge']]) ok(chega(x, 4.8, z, 1.2), 'dentro da sala ' + nome);
ok(!L.some(q => q[1] > 4.4 && q[2] > -4.6 && q[0] < 11.4), 'ninguém passa do guarda-corpo');
// portão: um carro largo cabe (2,6 m com folga) e a porta de vidro é o único outro vão da frente
for (const x of [-8.9, -7.6, 0, 7.6, 8.8]) ok([9.5, 7.5, 6.25, 5, 3.9].every(z => chega(x, 0, z, .3)), 'entrada do carro em x ' + x);
ok(!L.some(q => abs(q[2] - 6.35) < .13 && (q[0] < -11.2 || q[0] > 10.4 && q[0] < 10.8 || q[0] > 12.9)), 'parede da frente fechada');
ok(!L.some(q => q[2] < -11.4 || abs(q[0]) > 13.5 && q[2] < 6), 'ninguém sai pelos fundos nem pelos lados');
const lugares = SALOES.tudo(OFICINALUX.obra).usos.length; ok(lugares >= 20, 'lugares de sentar: ' + lugares);
const T_ = SALOES.tudo(OFICINALUX.obra).tri; console.log('triângulos', JSON.stringify(T_));
console.log('oficina de luxo:', n, 'verificações ok;', L.length, 'casas andadas;', lugares, 'lugares');
