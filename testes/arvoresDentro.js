// node testes/arvoresDentro.js — nenhuma árvore, copa ou poste entra no cômodo dos prédios novos: lotes marcados, oficina de luxo e ala privada do prefeito.
// Lotes marcados (cidade/lotes5j.js): estúdios de tatuagem e lojas do alto das favelas. Nenhuma casa à venda sai (ninguém perde casa nem baú),
const R = __dirname + '/../', dir = R + 'cidade/'; for (const [k, f] of [['DADOS', 'dados'], ['TERRENO', 'terreno']]) global[k] = require(dir + f + '.js'); require(R + 'jogo/pontos.js'); for (const [k, f] of [['MALHA', 'malha'], ['FISICA', 'fisica'], ['PECAS', 'pecas'], ['MANSOES', 'mansoes'], ['FAVELA', 'favela'], ['CASAS', 'casas'], ['CIDADE', 'cidade']]) global[k] = require(dir + f + '.js');
for (const g of [TERRENO.construir(), MALHA.tracarTudo(), CIDADE.erguer()]) for (const _ of g);
const { cos, sin, abs, hypot, max } = Math; let bom = 0; const ruim = [];
const raio = n => /^arv[456]/.test(n) ? 3.5 : /^arv/.test(n) ? 1.8 : /^coq/.test(n) ? 1.6 : /^arb/.test(n) ? .6 : /^(poste|transformador|antenaCel|semaforo)/.test(n) ? .25 : 0;
// cômodo = retângulo no espaço de [x, z, giro]: centro (a, b), meia largura, meia profundidade, piso e altura
const salas = [];
for (const p of DADOS.pontos.filter(p => p.lote)) { const [x, y, z, g] = p.pos; salas.push({ n: p.nome || p.n, x, y, z, g, a: 0, b: p.topo ? -.4 : -.4, u: p.w / 2 - .5, v: p.d / 2 - .9, h: 3.2 }); }
const of = DADOS.pontos.find(p => p.luxo && p.t == 'oficina'), [ox, oy, oz, og] = of.pos; salas.push({ n: of.n, x: ox, y: oy, z: oz, g: og, a: 0, b: -2.5, u: 13.7, v: 9, h: 9 });
const G = require(R + 'jogo/lugares.js'), [px, py, pz, pg] = require(R + 'jogo/locais.js').palacio(G.praca); salas.push({ n: 'Ala privada do prefeito', x: px, y: py + 4.6, z: pz, g: pg, a: -9.18, b: -15.3, u: 1.05, v: 4.95, h: 4.2 });
for (const s of salas) { const dentro = []; for (const [nome, gr] of CIDADE.grupos) { const r = raio(nome); if (!r) continue; const d = gr.d; for (let i = 0; i < gr.n; i++) { const o = i * 15, X = d[o + 3] - s.x, Y = d[o + 7], Z = d[o + 11] - s.z; if (abs(X) > 40 || abs(Z) > 40 || Y < s.y - 9 || Y > s.y + s.h) continue;
      const a = X * cos(s.g) - Z * sin(s.g) - s.a, b = X * sin(s.g) + Z * cos(s.g) - s.b, esc = hypot(d[o], d[o + 4], d[o + 8]); if (hypot(max(0, abs(a) - s.u), max(0, abs(b) - s.v)) < r * esc) dentro.push(`${nome} em ${(a + s.a).toFixed(1)}, ${(b + s.b).toFixed(1)} (altura ${(Y - s.y).toFixed(1)}, escala ${esc.toFixed(2)})`); } }
  if (dentro.length) ruim.push(s.n + ': ' + dentro.slice(0, 4).join('; ')); else bom++; }
for (const e of ruim) console.log('ERRO ' + e); console.log(`${bom} cômodos limpos, ${ruim.length} com árvore ou poste`); process.exit(ruim.length ? 1 : 0);
