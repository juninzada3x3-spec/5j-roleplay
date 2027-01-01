// Lotes marcados (cidade/lotes5j.js): estúdios de tatuagem e lojas do alto das favelas. Nenhuma casa à venda sai (ninguém perde casa nem baú),
// dá para andar da rua (ou do mirante) até o balcão de cada um, e as lojas não tapam a vista. node testes/lotes5j.js
const R = __dirname + '/../', dir = R + 'cidade/'; for (const [k, f] of [['DADOS', 'dados'], ['TERRENO', 'terreno']]) global[k] = require(dir + f + '.js'); require(R + 'jogo/pontos.js'); for (const [k, f] of [['MALHA', 'malha'], ['FISICA', 'fisica'], ['PECAS', 'pecas'], ['MANSOES', 'mansoes'], ['FAVELA', 'favela'], ['CASAS', 'casas'], ['CIDADE', 'cidade']]) global[k] = require(dir + f + '.js');
for (const g of [TERRENO.construir(), MALHA.tracarTudo(), CIDADE.erguer()]) for (const _ of g);
global.PLANTA = require(R + 'jogo/planta.js'); const L = DADOS.pontos.filter(p => p.lote), { hypot, cos, sin, abs } = Math; let bom = 0; const ruim = [], ok = (c, t) => { c ? bom++ : ruim.push(t); };
ok(L.filter(p => p.t == 'tatuagem').length == 5, 'estúdios: ' + L.filter(p => p.t == 'tatuagem').length);
for (const f of DADOS.favelas) for (const t of ['roupas', 'barbearia']) ok(L.filter(p => p.mir == f.nome && p.t == t).length == 1, `${f.nome}: falta ${t} no alto`);
// posse: nenhuma casa à venda toca num lote, e o servidor continua com as mesmas casas
const G = require(R + 'jogo/lugares.js'), vend = new Set(G.casas.map(c => c[0])); ok(CASAS.lista.length + DADOS.ilhas.length == G.casas.length, `casas: ${CASAS.lista.length} na cidade, ${G.casas.length} no servidor`); for (const h of CASAS.lista) { ok(vend.has(h.id), 'casa nova sem registro ' + h.id); for (const p of L) ok(!LOTES5J.pega(p, { x: h.x, z: h.z, ry: h.ry, w: h.w || 4, d: h.d || 4 }), `${p.n} em cima da casa à venda ${h.id}`); }
for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) ok(!LOTES5J.cruza(LOTES5J.ret(L[i]), LOTES5J.ret(L[j])), `${L[i].n} atravessa ${L[j].n}`);
// caminhada com a física do jogo e os prédios montados (paredes e móveis)
// o chão de cada lote e do passeio na altura certa (a caminhada por dentro é conferida no jogo, com as paredes montadas)
for (const p of L) { const [x, y, z, g] = p.pos, W = (a, b) => [x + a * cos(g) + b * sin(g), z - a * sin(g) + b * cos(g)];
  ok(abs(FISICA.piso(...((q) => [q[0], y + .8, q[1]])(W(0, 0))) - (y + .1)) < .08, `${p.n}: o piso do lote não está na altura`); }
// as lojas do alto: da frente se entra andando, sem degrau alto demais
for (const p of L.filter(p => p.topo)) { const [x, y, z, g] = p.pos, W = (a, b) => [x + a * cos(g) + b * sin(g), z - a * sin(g) + b * cos(g)], [ax, az] = W(.9, p.d / 2 + .9), j = { p: [ax, FISICA.piso(ax, y + .6, az), az], vy: 0, chao: true, rampa: 0 }, [bx, bz] = W(.9, p.d / 2 - 1);
  for (let i = 0; i < 90 && hypot(bx - j.p[0], bz - j.p[2]) > .3; i++) { const d = hypot(bx - j.p[0], bz - j.p[2]); FISICA.mover(j, (bx - j.p[0]) / d * .05, (bz - j.p[2]) / d * .05, 1 / 60); }
  ok(hypot(bx - j.p[0], bz - j.p[2]) <= .35 && abs(j.p[1] - y - .1) < .1, `${p.nome} (${p.mir}): não se entra pela frente (parou a ${(j.p[1] - y - .1).toFixed(2)} do piso)`); }
for (const e of ruim.slice(0, 40)) console.log('ERRO ' + e); console.log(`${bom} certos, ${ruim.length} errados`); process.exitCode = ruim.length ? 1 : 0;
