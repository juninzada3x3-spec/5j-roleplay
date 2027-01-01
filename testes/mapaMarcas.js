// node testes/mapaMarcas.js — cada marcação do mapa aponta para o lugar certo: compara com PLANTA.pontos, com as bases das facções e com o chão da praia.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), R = __dirname + '/../';
global.DADOS = require(R + 'cidade/dados.js'); global.TERRENO = require(R + 'cidade/terreno.js'); for (const _ of TERRENO.construir());
const L = require(R + 'jogo/lugares.js'), PLANTA = require(R + 'jogo/planta.js'), ICONES = require(R + 'jogo/icones.js'), noop = () => {};
const el = new Proxy({}, { get: (o, k) => o[k] ||= { querySelector: () => ({ querySelector: () => cv, onclick: null }) } });
const cv = { parentNode: { clientWidth: 900, clientHeight: 700 }, getContext: () => new Proxy({ measureText: t => ({ width: t.length * 7 }) }, { get: (o, k) => o[k] || noop }), addEventListener: noop, classList: { add: noop, remove: noop }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 900 }) };
const dados = { pontos: L.pontos, praca: { pos: L.praca }, orla: DADOS.orla, comunidades: [], bairros: [] };
const sandbox = { window: { JOGO: {} }, LUGARES5J: L, DADOS: dados, PLANTA, ICONES, CATALOGO: require(R + 'jogo/catalogo.js'), CIDADE: { urbano: () => null }, CENA: { estado: { j: { p: [3000, 3, 3000] } }, LUGARES: [] }, document: { getElementById: k => el[k] }, devicePixelRatio: 1, addEventListener: noop, setInterval: noop, clearInterval: noop, requestAnimationFrame: () => 1, HUD: { icone: k => k, ruas: noop }, REDE: { pede: async () => ({ ok: false }) }, ATORES: { EU: {} } };
vm.runInNewContext(fs.readFileSync(R + 'jogo/mapa.js', 'utf8'), sandbox);
const lista = sandbox.MAPA.lista(), P = PLANTA.pontos(L.pontos, dados.praca?.pos || L.praca);
const USA = { hospital: 'hospital', samu: 'emprego', delegacia: 'delegacia', empregos: 'agencia', empresa: 'emprego', bombeiros: 'emprego', garagem: 'garagem', posto: 'loja', oficina: 'oficina', lavajato: 'desmanche', concessionaria: 'concessionaria', mercadinho: 'loja', farmacia: 'loja', roupas: 'roupas', barbearia: 'barbearia', tatuagem: 'tatuagem', banco: 'banco', armas: 'loja', imobiliaria: 'imobiliaria', marina: 'marina', aeroclube: 'hangar', torre: 'elevador' };
const conta = {}; let noPonto = 0, noLote = 0, erros = [];
for (const m of lista) {
  conta[m.cat || m.g] = (conta[m.cat || m.g] || 0) + 1;
  if (m.lote == null) continue;
  const p = L.pontos[m.lote], t = p.t || p.k, [x, , z, g] = p.pos, dx = m.x - x, dz = m.z - z, u = dx * Math.cos(g) - dz * Math.sin(g), v = dx * Math.sin(g) + dz * Math.cos(g);
  // sempre dentro do lote, ou na calçada logo em frente (entrada do cassino, da boate e da sede do banco)
  if (Math.abs(u) > p.w / 2 + 1 || v < -p.d / 2 - 1 || v > p.d / 2 + 6) erros.push(`${m.n}: fora do lote (${u.toFixed(1)}, ${v.toFixed(1)}) de ${p.w}x${p.d}`); else noLote++;
  if (USA[t] && m.cat !== 'central') { const q = P.find(q => q.n === m.lote && q.t === USA[t]); if (!q) erros.push(m.n + ': o lugar não tem ponto ' + USA[t]); else if (Math.hypot(q.x - m.x, q.z - m.z) > .01) erros.push(`${m.n}: a marca está a ${Math.hypot(q.x - m.x, q.z - m.z).toFixed(1)} m de onde se usa`); else noPonto++; }
}
// todo lugar com ponto de uso no mundo tem marca
for (const [i, p] of L.pontos.entries()) if (USA[p.t || p.k] && !p.oculto && P.some(q => q.n === i) && !lista.some(m => m.lote === i)) erros.push('sem marca: ' + p.n);
// bases: a marca da facção fica na entrada da própria base (o ponto de assumir está poucos metros dali)
let bases = 0; for (const m of lista) if (m.fac != null) { const q = P.find(q => q.t === 'facBase' && q.fac === m.fac); const d = q ? Math.hypot(q.x - m.x, q.z - m.z) : 999; if (d > 25) erros.push(`${m.base}: marca a ${d.toFixed(0)} m do ponto da facção`); else bases++; }
const pref = lista.find(m => m.cat === 'governo'), alvo = PLANTA.prefeitura(dados.praca.pos, true); assert.deepEqual([pref.x, pref.z], [alvo.x, alvo.z]);
const praia = lista.find(m => m.cat === 'praia'), h = TERRENO.altura(praia.x, praia.z); if (!(h > .3 && h < 6)) erros.push('praia fora da areia: altura ' + h);
for (const m of lista) if (m.cat) assert(ICONES.CAT[m.cat], 'categoria sem cor: ' + m.cat);
console.log('marcas por categoria', JSON.stringify(conta));
console.log(`${noLote} no lote, ${noPonto} exatamente no ponto de uso, ${bases} bases, praia a ${h.toFixed(2)} m`);
assert.deepEqual(erros, []);
for (const m of lista) if (m.cat === 'outros') conta['x:' + (L.pontos[m.lote]?.t || L.pontos[m.lote]?.k)] = (conta['x:' + (L.pontos[m.lote]?.t || L.pontos[m.lote]?.k)] || 0) + 1; console.log(JSON.stringify(Object.entries(conta).filter(q => q[0][0] == 'x')));
console.log('Mapa: todas as marcas apontam para o lugar certo. OK');
