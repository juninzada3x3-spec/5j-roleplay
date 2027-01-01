// node testes/tuning.js — modificações da oficina: cada carro monta com cada peça, nada fica solto longe do carro, e o servidor cobra, só aceita na oficina e guarda.
const N = require('../jogo/nucleo.js'), C = globalThis.CATALOGO;
globalThis.THREE = require('../cidade/three.min.js');
for (const f of ['modelos', 'frota', 'frota2', 'frota3']) { const M = require('../jogo/' + f + '.js'); globalThis[f.toUpperCase()] = M; }
const T = globalThis.TUNING = require('../jogo/tuning.js');
let bom = 0; const ruim = [], ve = (n, c, x) => { if (c) bom++; else ruim.push(n + (x !== undefined ? ' => ' + JSON.stringify(x)?.slice(0, 200) : '')); };
const OPC = Object.fromEntries(T.CAMPOS.map(k => [k, C.MODS[k].op ? C.MODS[k].op.length - 1 : C.MODS[k].a]));
ve('pelo menos 6 modelos de roda novos', OPC.rodaM >= 6); ve('aerofólios: pelo menos 3', C.MODS.aero.op.length >= 4);
for (const k of [...T.CAMPOS, 'ar', 'aero', 'acab', 'lant', 'cambio']) ve(`${k}: um preço por opção`, (C.MODS[k].op ? C.MODS[k].ps?.length === C.MODS[k].op.length && C.MODS[k].ps[0] === 0 : C.MODS[k].p > 0) && C.MODS[k].carro);
ve('moto e caminhão não mudam de forma', T.chave('moto_popular', { saia: 1 }) === 'moto_popular' && T.chave('onibus', { saia: 1 }) === 'onibus');
ve('sem peça é o próprio modelo', T.chave('faisca', { saia: 0, motor: 3 }) === 'faisca');
const carros = Object.keys(C.veiculos).filter(T.serve), caixa = M => { const b = [9, 9, 9, -9, -9, -9]; let nan = 0, n = 0; for (const p of Object.values(M.partes)) for (const q of [p.op, p.vi]) for (let i = 0; i < q.P.length; i++) { const x = q.P[i] + p.piv[i % 3]; if (!Number.isFinite(x)) nan++; const e = i % 3; if (x < b[e]) b[e] = x; if (x > b[e + 3]) b[e + 3] = x; } for (const p of Object.values(M.partes)) n += p.op.I.length / 3; return { b, nan, n }; };
let maior = 0;
for (const id of carros) {
  const base = caixa(T.faz(id));
  for (let i = 1; i <= Math.max(...Object.values(OPC)); i++) {
    const q = Object.fromEntries(Object.entries(OPC).map(([k, m]) => [k, 1 + (i - 1) % m])), nome = T.chave(id, q), M = T.faz(nome), c = caixa(M); maior = Math.max(maior, c.n - base.n);
    ve(`${nome}: sem número quebrado`, !c.nan);
    // as peças saem no máximo um palmo da lataria e não descem até o chão
    ve(`${nome}: nada solto longe do carro`, c.b[0] > base.b[0] - .16 && c.b[3] < base.b[3] + .16 && c.b[2] > base.b[2] - .22 && c.b[5] < base.b[5] + .22, [base.b, c.b].map(b => b.map(v => +v.toFixed(2))));
    ve(`${nome}: não raspa no chão`, c.b[1] > Math.min(-.02, base.b[1] - .02), [c.b[1], base.b[1]]);
    ve(`${nome}: mesmos lugares e volante`, M.assentos.length === T.faz(id).assentos.length && !!M.partes.volante);
    if (id !== 'faisca') i += 2;
  }
}
ve('peças não pesam demais (triângulos a mais)', maior < 30000, maior);
// o que as peças fazem
const e = (q, v = 40, rua = true) => T.efeito(q, v, rua);
ve('aerofólio segura mais em velocidade e quase nada parado', e({ aero: 3 }).ade > e({}).ade + .04 && e({ aero: 3 }, 5).ade < 1.001);
ve('pneu alto vai melhor na terra e pior no asfalto', e({ perfil: 3 }, 20, false).ade > e({}, 20, false).ade && e({ perfil: 3 }).ade < e({}).ade);
ve('câmbio troca mais rápido', e({ cambio: 2 }).troca < e({ cambio: 1 }).troca && e({ cambio: 1 }).troca < 1);
// lataria esculpida: nada de forração para fora, táxi com a casca nova, faixa colada na lataria
const ID = globalThis.MODELOS.ID, pontos = (M, ids) => { const l = []; for (const [nm, p] of Object.entries(M.partes)) { if (nm !== 'corpo' && !/^porta/.test(nm)) continue; const A = p.op; for (let i = 0; i < A.n; i++) if (ids.includes(A.G[i * 4])) l.push([nm, A.P[i * 3] + p.piv[0], A.P[i * 3 + 1] + p.piv[1], A.P[i * 3 + 2] + p.piv[2]]); } return l; };
const so = (M, id) => { const P = {}; for (const [nm, p] of Object.entries(M.partes)) { const A = p.op, I = []; for (let i = 0; i < A.I.length; i += 3) if (A.G[A.I[i] * 4] === id) I.push(A.I[i], A.I[i + 1], A.I[i + 2]); P[nm] = { op: { P: A.P, G: A.G, I }, piv: p.piv }; } return P; };
for (const id of carros.filter(k => !C.veiculos[k].serv)) { const M = T.faz(id), F = globalThis.FROTA.C[id]; if (!F?.hd) continue; const z = pontos(M, [ID.int]).filter(q => q[2] < F.b + .12).map(q => q[3]); ve(`${id}: o assoalho de dentro não sai pela traseira`, Math.min(...z) > F.z0 + .22, [Math.min(...z), F.z0]); }
ve('táxi usa a lataria nova', T.faz('taxi').partes.corpo.op.I.length > T.faz('faisca').partes.corpo.op.I.length * .6);
for (const id of ['taxi', 'pm_suv', 'pc_sedan', 'prf_suv', 'samu', 'tv_carro']) { const M = T.faz(id), s = pontos(M, [ID.seg]), med = T.medidor(so(M, ID.pint)); let n = 0, fora = 0, dentro = 0, porta = 0;
  for (const [nm, x, y, z] of s) { const h = med(0, Math.sign(x), y, z); if (h == null) continue; const d = Math.abs(x) - Math.abs(h); n++; if (d < -.001) dentro++; if (d > .014) fora++; if (/^porta/.test(nm)) porta++; }
  ve(`${id}: faixa nem enterrada nem solta (${n} pontos)`, n > 100 && dentro <= n * .03 && fora <= n * .03, [n, dentro, fora]); ve(`${id}: o pedaço da porta abre com ela`, porta > n * .2, [porta, n]); }
// servidor
let T0 = 1.7e12, sem = 7; const W = N.criar({ civis: 0, agora: () => T0, sorte: () => (sem = sem * 16807 % 2147483647) / 2147483647, enviar() { }, erro: (x, a) => ruim.push(a + ': ' + x.message) });
const f = (s, a, x) => { T0 += 100; return W.age(s, a, x); }, J = s => W.on.get(s);
W.conecta(1); f(1, 'registrar', { usuario: 'user1', senha: 'segredo1' }); const cpf = f(1, 'criarPers', { nome: 'Ana Souza', ap: { g: 'h' } }).cpf; f(1, 'jogar', { cpf });
const of = [...W.pts.values()].find(q => q.t === 'oficina'), j = J(1), poe = m => { const pl = 'TUN' + (100 + Object.keys(W.E.veic).length); return W.E.veic[pl] = { placa: pl, m, cor: {}, mods: { vidro: .35 }, dono: cpf, local: 'rua', x: of.x, y: of.y, z: of.z, yaw: 0, comb: 30, dano: 0, oc: {}, tran: 0, mala: [], chaves: [], hist: [] }; };
const v = poe('faisca'), pos = (dx = 0) => Object.assign(j, { x: of.x + dx, y: of.y, z: of.z, livre: T0 + 1e9 });
const pede = (mods, x = {}) => f(1, 'oficina', { pt: of.id, placa: v.placa, mods, ...x });
J(1).serv = { emp: 'mecanico', u: of.lugar }; // só funcionário atende: aqui o próprio mecânico
pos(400); ve('fora da oficina não faz', !pede({ saia: 1 }).ok && !v.mods.saia);
pos(); j.p.banco = 0; j.p.din = 0; ve('sem dinheiro não faz', !pede({ wide: 2 }).ok && !v.mods.wide);
j.p.banco = 1e6;
let r = pede({ wide: 2, rodaM: 4, acab: 3, ar: 1 }, { so: 1 }); ve('orçamento certo e sem cobrar', r.ok && r.total === Math.round(28000 * W.E.cfg.economia) + Math.round(5200 * W.E.cfg.economia) + Math.round(16000 * W.E.cfg.economia) + Math.round(12000 * W.E.cfg.economia) && j.p.banco === 1e6, r);
const total = r.total; r = pede({ wide: 2, rodaM: 4, acab: 3, ar: 1 }); ve('compra cobra o orçamento e guarda', r.ok && j.p.banco === 1e6 - total && v.mods.wide === 2 && v.mods.rodaM === 4 && v.mods.acab === 3 && v.mods.ar === 1, [r, v.mods]);
r = pede({ saia: 99, capo: -5, inventado: 3 }); ve('opção fora da lista fica no limite e campo inventado é ignorado', r.ok && v.mods.saia === 2 && !v.mods.capo && !('inventado' in v.mods), v.mods);
const mt = poe('moto_popular'); ve('moto não recebe peça de carro', !f(1, 'oficina', { pt: of.id, placa: mt.placa, mods: { wide: 2 } }).ok && !mt.mods.wide);
ve('suspensão a ar: fora do volante não', !f(1, 'suspensaoAr', { n: 1 }).ok);
Object.assign(j, { vei: v.placa, as: 0 }); v.dir = j.sid; r = f(1, 'suspensaoAr', { n: 5 }); ve('sobe só um degrau', r.ok && v.mods.arN === 1, [r, v.mods]); f(1, 'suspensaoAr', { n: -1 }); ve('desce', v.mods.arN === -1);
v.mods.ar = 0; ve('sem o kit não mexe', !f(1, 'suspensaoAr', { n: 0 }).ok);
console.log(`${bom} certos, ${ruim.length} errados`); for (const q of ruim.slice(0, 40)) console.log('  ' + q); process.exit(ruim.length ? 1 : 0);
