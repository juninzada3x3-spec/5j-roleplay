// O carro montado no ajudante (jogo/forja.js), sem tela, sai igual ao montado no jogo? node testes/forja.js
const fs = require('fs'), vm = require('vm'), crypto = require('crypto'), R = __dirname + '/../';
const ARQ = ['cidade/three.min', 'cidade/texturasCasa', 'cidade/moveis', 'jogo/modelos', 'jogo/frota', 'jogo/frota2', 'jogo/carrosHD', 'jogo/carroHD', 'jogo/frota3', 'jogo/barcos', 'jogo/catalogo', 'jogo/tuning', 'jogo/forja'];
function monta(comTela) { const pincel = new Proxy({}, { get: () => () => ({ data: [], addColorStop() { }, width: 0 }) }); const g = vm.createContext({ console: { log() { }, warn() { }, error() { } }, atob, performance }); vm.runInContext('globalThis.window = globalThis; globalThis.self = globalThis', g);
  if (comTela) g.document = { createElement: () => ({ getContext: () => pincel }) };
  for (const f of ARQ) vm.runInContext(fs.readFileSync(R + f + '.js', 'utf8'), g, { filename: f }); return g; }
const tela = monta(true), fora = monta(false), hd = new Set();
const carrega = (g, n) => vm.runInContext(fs.readFileSync(R + 'jogo/hd_' + n + '.js', 'utf8'), g);
const resumo = (g, id) => { g.__id = id; return vm.runInContext('(() => { const [r] = FORJA.empacota(__id.includes("~") ? TUNING.faz(__id) : CATALOGO.veiculos[__id].faz()); return JSON.stringify(r, (k, v) => ArrayBuffer.isView(v) || Array.isArray(v) && typeof v[0] == "number" ? Array.from(v, x => +x.toFixed(4)) : v); })()', g); };
const ids = Object.keys(tela.CATALOGO.veiculos).filter(id => tela.CARROHD.de(id)); let igual = 0; const ruim = [];
// e três com peças de oficina (a chave leva as peças escolhidas)
const mexidos = ids.map(id => tela.TUNING.chave(id, new Proxy({}, { get: () => 1 }))).filter(k => k.includes('~')).slice(0, 3);
for (const id of [...ids.slice(0, +process.env.QUANTOS || ids.length), ...mexidos]) { const n = tela.CARROHD.de(id.split('~')[0]); if (!hd.has(n)) { carrega(tela, n); carrega(fora, n); hd.add(n); }
  try { const a = resumo(tela, id), b = resumo(fora, id); if (a === b) igual++; else ruim.push(id + ' sai diferente'); } catch (e) { ruim.push(id + ': ' + e.message.slice(0, 90)); } }
console.log(`${igual} certos, ${ruim.length} errados`); ruim.slice(0, 12).forEach(l => console.log('- ' + l)); process.exit(ruim.length ? 1 : 0);
