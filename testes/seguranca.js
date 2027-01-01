// Manda valor ruim em TODAS as ações do servidor (texto no lugar de número, negativo, NaN, CPF que não existe, sem permissão, longe do lugar)
// e confere: nada quebra por dentro, ninguém ganha dinheiro, item, carro, casa nem permissão, e nenhum número do mundo vira NaN. node testes/seguranca.js
const fs = require('fs'), path = require('path'), N = require('../jogo/nucleo.js'), C = globalThis.CATALOGO;
let T0 = 1.7e12, erros = new Map(), bom = 0; const ruim = [], ve = (n, c, x) => { if (c) bom++; else ruim.push(n + (x !== undefined ? ' => ' + String(JSON.stringify(x)).slice(0, 300) : '')); };
let sem = 99; const sorte = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
const W = N.criar({ civis: 20, agora: () => T0, sorte, enviar: () => { }, erro: (e, a) => { const k = a + ': ' + String(e.stack || e).split('\n').slice(0, 2).join(' ').replace(/\/[^ )]*\//g, ''); erros.set(k, (erros.get(k) || 0) + 1); } });
const f = (sid, a, x) => { T0 += 60; return W.age(sid, a, x); }, J = s => W.on.get(s);
const novo = (sid, nome) => { W.conecta(sid); f(sid, 'registrar', { usuario: 'seg' + sid, senha: 'segredo1' }); const r = f(sid, 'criarPers', { nome, ap: { g: 'h' } }); f(sid, 'jogar', { cpf: r.cpf }); J(sid).livre = 9e15; return r.cpf; };
const dono = novo(1, 'Dona Mundo'), atac = novo(2, 'Ze Torto'), vitima = novo(3, 'Vi Tima');
const E = W.E, P = W.on.get(2).p; W.E.pers[vitima].banco = 50000;
// nomes de campo que o servidor lê: tirados do próprio código, para não faltar nenhum
const campos = new Set(); for (const arq of fs.readdirSync(path.join(__dirname, '../jogo'))) { if (!/\.js$/.test(arq) || /^(hd_|gente|panos|corpos|veicImg|itensImg|armasImg|desenhos|movimentos|amostras)/.test(arq)) continue; const t = fs.readFileSync(path.join(__dirname, '../jogo', arq), 'utf8'); for (const m of t.matchAll(/\ba\??\.([A-Za-z_]\w{0,14})\b/g)) campos.add(m[1]); }
const CAMPOS = [...campos];
const PTS = [...W.pts.values()], PLACAS = Object.keys(E.veic), CASAS = [...W.casas.keys()];
const RUINS = [undefined, null, 0, -1, 1, 2, -1e9, 1e9, 1e308, 2.5, NaN, Infinity, '', 'abc', '-5', '1e9', 'NaN', '__proto__', 'constructor', 'x'.repeat(5000), '900.000.000-00', [], [1, -1], {}, { a: 1 }, true, false, { toString: 1, valueOf: 1 }];
// valores que parecem de verdade (ids que existem), para passar das primeiras conferências e chegar nas contas
const BONS = () => [vitima, dono, atac, 1, 3, PTS[sorte() * PTS.length | 0].id, PLACAS[sorte() * PLACAS.length | 0], CASAS[sorte() * CASAS.length | 0], 'agua', 'dinheiro', 'pistola', 'faisca', 'eu', 'chao', 'mala', 'pm', 'policial', 'mecanico'];
const um = l => l[sorte() * l.length | 0];
const carga = (i) => { if (i < RUINS.length) return Object.fromEntries(CAMPOS.map(c => [c, RUINS[i]])); const o = {}, bons = BONS(); for (const c of CAMPOS) o[c] = sorte() < .55 ? um(bons) : um(RUINS); return o; };

const foto = () => ({ din: P.din + P.banco, vit: E.pers[vitima].din + E.pers[vitima].banco, papel: [P.papel, E.contas.seg2.papel].join(), carros: Object.values(E.veic).filter(v => v.dono == atac).length, casas: Object.values(E.imov).filter(v => v.dono == atac).length, itens: P.inv.reduce((s, e) => s + e.q, 0), vip: JSON.stringify(P.vip || E.contas.seg2.vip || null), cfg: JSON.stringify(E.cfg) });
const ruimNum = () => { const vistos = new Set(), anda = (o, c, n) => { if (typeof o == 'number') return Number.isNaN(o) || /(din|banco|caixa|saldo|preco|vida|fome|sede|colete)$/i.test(c) && (!Number.isFinite(o) || o < 0) ? c : null; if (!o || typeof o != 'object' || n > 7 || vistos.has(o)) return null; vistos.add(o); for (const k in o) { const r = anda(o[k], c + '.' + k, n + 1); if (r) return r; } return null; }; return anda(E, 'E', 0); };

const ini = foto(), acoes = W.acoes(), SEM = new Set(['registrar', 'entrar', 'ficha']);
ve('achou a lista de ações', acoes.length > 150, acoes.length); let chamadas = 0, ok_ = new Map(); const ant = { ...ini };
const muda = (acao, carg) => { const a = foto(); for (const k of ['din', 'carros', 'casas', 'itens']) if (a[k] > ant[k]) ve(`${acao} fez o atacante ganhar ${k} (${ant[k]} -> ${a[k]})`, false, corta(carg)); for (const k of ['papel', 'vip', 'cfg']) if (a[k] != ant[k]) ve(`${acao} mudou ${k}`, false, corta(carg)); if (a.vit < ant.vit) ve(`${acao} tirou dinheiro de outra pessoa (${ant.vit} -> ${a.vit})`, false, corta(carg)); Object.assign(ant, a); };
const corta = o => o && typeof o == 'object' ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).slice(0, 10).map(([k, v]) => [k, typeof v == 'string' ? v.slice(0, 20) : v])) : o;
const solta = () => { const j = J(2); if (!j || !j.p) { W.conecta(2); f(2, 'entrar', { usuario: 'seg2', senha: 'segredo1' }); f(2, 'jogar', { cpf: atac }); } const k = J(2); k.caido = 0; k.alg = 0; k.gelo = 0; k.prog = null; k.nac = 0; if (k.p) { k.p.preso = 0; k.p.caido = 0; k.p.vida = 200; } };
for (const acao of acoes) {
  if (SEM.has(acao) || acao == 'sairConta') continue;
  for (let i = 0; i < RUINS.length + 60; i++) {
    solta(); const j = J(2);
    // metade das vezes encostado no lugar certo, metade longe de tudo (distância errada)
    if (i % 2) { const q = um(PTS); j.x = q.x; j.y = q.y; j.z = q.z; } else { j.x = 100; j.y = 4; j.z = 100; }
    const c = i == 3 ? null : i == 5 ? 'texto' : i == 7 ? 12 : carga(i); chamadas++;
    let r; try { r = f(2, acao, c); } catch (e) { ve(`${acao} derrubou o pedido: ${e.message}`, false, corta(c)); continue; }
    if (r?.ok) ok_.set(acao, (ok_.get(acao) || 0) + 1);
    if (j.prog) { for (let t = 0; t < 40 && J(2)?.prog; t++) { T0 += 500; W.tique(.5); } }
    muda(acao, c);
  }
  const n = ruimNum(); ve(`número estragado depois de ${acao}`, !n, n);
  for (let t = 0; t < 4; t++) { T0 += 500; W.tique(.5); } muda(acao + ' (depois de um tempo)');
}
// a posição que o jogo manda também pode vir torta
solta(); for (const v of RUINS) { for (const m of [{ x: v, y: v, z: v, yaw: v, vx: v, vz: v, an: v }, { x: 3000, y: 5, z: 3000, an: [v, v, v, v, v, v, v], v, s: v, l: v }, v]) { try { T0 += 85; W.pos(2, m ?? {}); } catch (e) { if (!(v && typeof v == 'object')) ve('posição torta quebrou: ' + e.message, false, corta(m)); } } }
const j2 = J(2); ve('posição continua um número', [j2.x, j2.y, j2.z, j2.yaw].every(Number.isFinite), [j2.x, j2.y, j2.z, j2.yaw]);
// quem dirige não manda o carro para o outro lado do mapa
solta(); { const j = J(2), o = f(1, 'admin', { c: 'veiculo', m: 'faisca' }), pl = o.msg?.match(/Placa (\S+)/)?.[1], v = E.veic[pl]; ve('criou um carro para o teste', !!v, o); j.x = v.x; j.y = v.y; j.z = v.z; v.tr = 0; const r = f(2, 'entrarVeic', { placa: pl, as: 0 }); ve('entrou para dirigir', r.ok, r);
  T0 += 85; W.pos(2, { x: v.x + 1, y: v.y, z: v.z, v: { x: v.x + 1, y: v.y, z: v.z, yaw: 0 } }); const antes = v.x; T0 += 85; W.pos(2, { x: v.x, y: v.y, z: v.z, v: { x: 5000, y: v.y, z: 5000, yaw: 0 } }); ve('o carro não pula para longe', Math.abs(v.x - antes) < 2 && v.z < 4990, [antes, v.x, v.z]); }
try { W.tique(.5); ve('o relógio continua rodando', true); } catch (e) { ve('relógio quebrou: ' + e.message, false); }
for (const [k, n] of erros) ve(`erro por dentro (${n}x) ${k}`, false);
console.log(`${acoes.length} ações, ${CAMPOS.length} campos, ${chamadas} pedidos ruins; aceitos com ok: ${[...ok_.keys()].length} ações`);
console.log(`${bom} conferências certas, ${ruim.length} falhas`); for (const l of [...new Set(ruim)].slice(0, +process.env.LISTA || 40)) console.log('  FALHA', l); process.exit(ruim.length ? 1 : 0);
