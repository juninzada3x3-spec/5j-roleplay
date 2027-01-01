// As praças, os bosques e o verde dos morros: as casas da lista saíram, o chão não tem buraco, dá para atravessar a pé e o nome não repete. node testes/pracas.js
const R = __dirname + '/../', dir = R + 'cidade/'; for (const [k, f] of [['DADOS', 'dados'], ['TERRENO', 'terreno']]) global[k] = require(dir + f + '.js'); global.PODAS = require(dir + 'podas.js'); require(R + 'jogo/pontos.js'); for (const [k, f] of [['MALHA', 'malha'], ['FISICA', 'fisica'], ['PECAS', 'pecas'], ['MANSOES', 'mansoes'], ['FAVELA', 'favela'], ['CASAS', 'casas'], ['CIDADE', 'cidade']]) global[k] = require(dir + f + '.js');
for (const g of [TERRENO.construir(), MALHA.tracarTudo(), CIDADE.erguer()]) for (const _ of g); global.SOLIDOS = require(dir + 'solidos.js'); SOLIDOS.montar(); SOLIDOS.ligar();
const { hypot, sin, cos, PI, round, abs, max, min } = Math, ruim = {}, nota = (t, m) => (ruim[t] = ruim[t] || []).push(m); let certos = 0; const ok = (c, t, m) => { c ? certos++ : nota(t, m); };
// 1. saiu só o que estava na lista, e tudo o que estava
let sobrou = 0; for (const [n, g] of CIDADE.grupos) if (/^(casa|bairro)/.test(n)) for (let i = 0; i < g.n; i++) if (CLAREIRAS.tem(g.d[i * 15 + 3], g.d[i * 15 + 11])) sobrou++; ok(!sobrou, 'casa da lista ainda de pé', sobrou); const s = CIDADE.relato.saiu; ok(s.morro + s.bairro == CLAREIRAS.casas, 'número de casas que saiu', [s.morro + s.bairro, CLAREIRAS.casas]); for (const h of CASAS.lista) ok(!CLAREIRAS.tem(h.x, h.z), 'casa à venda na lista de saída', h.id);
// 2. nomes
const nomes = new Map(); for (const q of CLAREIRAS.lugares) if (q.nome) { const a = nomes.get(q.nome); ok(!a || q.t == 'bosque' && a.gr == q.gr, 'nome repetido', q.nome); nomes.set(q.nome, q); }
for (const n of nomes.keys()) ok(!DADOS.bairros.some(b => b.n == n), 'nome igual ao de bairro', n);
// 3. chão: solta a pessoa de 3 m de altura numa grade e vê onde ela para; 4. atravessa: anda da calçada até o meio e até o outro lado
const mundo = (q, u, v) => { const c = cos(q.g), s = sin(q.g); return [q.x + u * c + v * s, q.z - u * s + v * c]; }, nivel = (q, u, v) => q.A + q.B * u + q.C * v; let pontos = 0;
const passo = (p, x, z) => { const j = { p: [...p], vy: 0, chao: true }; FISICA.mover(j, x, z, .1); for (let k = 0; k < 14 && !j.chao; k++) FISICA.mover(j, 0, 0, .05); return j; };
// Caminho desimpedido entre o GPS e o balcão, inclusive na cidade gerada.
{
  const plano=require('../jogo/planta.js'), p=DADOS.praca.pos;
  const inicio=plano.prefeitura(p,true), fim=plano.prefeitura(p);
  const servidor=plano.prefeitura(require('../jogo/lugares.js').praca);
  ok(hypot(fim.x-servidor.x,fim.y-servidor.y,fim.z-servidor.z)<.1,'balcão fora de posição',fim);
  let pos=[inicio.x,inicio.y,inicio.z];
  for(let i=0;i<47;i++) pos=passo(pos,-sin(p[3])*.3,-cos(p[3])*.3).p;
  ok(hypot(pos[0]-fim.x,pos[1]-fim.y,pos[2]-fim.z)<.55,'entrada da prefeitura obstruída',pos);
  for(let i=0;i<14;i++) pos=passo(pos,-sin(p[3])*.3,-cos(p[3])*.3).p;
  ok(hypot(pos[0]-fim.x,pos[2]-fim.z)<2,'atravessou o balcão',pos);
}
for (const q of CLAREIRAS.lugares) { if (q.t != 'praca' && q.t != 'bosque') continue; const a = q.w / 2 - 1, b = q.d / 2 - 1; const lago = CIDADE.aguas.find(l => hypot(l.x - q.x, l.z - q.z) < 6);
  for (let u = -a; u <= a; u += 2.6) for (let v = -b; v <= b; v += 2.6) { const [x, z] = mundo(q, u, v), y0 = nivel(q, u, v), j = { p: [x, y0 + 3, z], vy: 0, chao: false }; for (let k = 0; k < 40 && !j.chao; k++) FISICA.mover(j, 0, 0, .04); const y = j.p[1] - y0; pontos++; if (lago && hypot(x - lago.x, z - lago.z) < lago.rx * 1.1) continue; ok(j.chao && y > -.75, 'buraco no chão', [q.nome, round(u), round(v), +y.toFixed(2)]); }
  // anda por uma grade larga e vê quanto do lugar alcança a partir da calçada
  const k = p => round(p[0] / .9) + ',' + round(p[2] / .9) + ',' + round(p[1] / 1.5), v = new Set(), [x0, z0] = mundo(q, -a - 1.4, 0), f = [[x0, max(TERRENO.altura(x0, z0), FISICA.piso(x0, nivel(q, -a, 0) + 1.2, z0)), z0]]; v.add(k(f[0])); let n = 0; const lados = [0, 0, 0, 0]; let meio = 0; while (f.length && n++ < 9000) { const p = f.pop(); for (let i = 0; i < 8; i++) { const j = passo(p, sin(i * PI / 4) * .9, cos(i * PI / 4) * .9), X = j.p[0] - q.x, Z = j.p[2] - q.z, c = cos(q.g), s = sin(q.g), U = X * c - Z * s, V = X * s + Z * c; if (abs(U) > a + 2.5 || abs(V) > b + 2.5 || hypot(j.p[0] - p[0], j.p[2] - p[2]) < .3) continue; const w = k(j.p); if (v.has(w)) continue; v.add(w); f.push(j.p); if (U > a - 1) lados[0]++; if (U < 1 - a) lados[1]++; if (V > b - 1) lados[2]++; if (V < 1 - b) lados[3]++; if (hypot(U, V) < 11) meio++; } }
  ok(lados.every(n => n > 3) && meio > 20, 'não atravessa', [q.nome, q.t, q.tema, lados.join(), meio]); }
console.log(`${certos} certos em ${pontos} pontos de chão e ${nomes.size} lugares com nome`); for (const k in ruim) console.log(k, ruim[k].length, JSON.stringify(ruim[k].slice(0, 12))); console.log(Object.keys(ruim).length ? 'Com defeito.' : 'Tudo certo.'); process.exitCode = Object.keys(ruim).length ? 1 : 0;
