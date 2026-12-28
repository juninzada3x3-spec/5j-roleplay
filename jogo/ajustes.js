// Valores que a administração muda sem mexer no código. Cada sistema declara os seus com AJUSTES.add; quem usa lê com AJUSTES.le(E, grupo, chave), que já vem dentro do limite.
var AJUSTES = (() => {
  const { min, max } = Math, G = {};
  // l: [{ k: chave, n: nome na tela, de: menor, a: maior, v: valor de fábrica, un: 'R$' | '%' | 's' | 'min' | '', d: explicação curta }]
  const add = (g, n, l) => { G[g] = { n, l }; };
  const le = (E, g, k) => { const q = G[g]?.l.find(c => c.k == k); if (!q) throw new Error('ajuste sem nome: ' + g + '.' + k); const s = E.cfg?.aj?.[g]?.[k]; return typeof s == 'number' && Number.isFinite(s) ? min(q.a, max(q.de, s)) : q.v; };
  const tudo = E => Object.entries(G).map(([g, q]) => ({ g, n: q.n, l: q.l.map(c => ({ ...c, at: le(E, g, c.k) })) }));
  function monta(x) { const { E, ok, no, papel, log } = x; return { le: (g, k) => le(E, g, k), acoes: {
    ajustes(J, a) { if (papel(J) < 80) return no('Sem permissão.'); if (a.op == 'muda') { const q = G[a.g]?.l.find(c => c.k == a.k), v = typeof a.v == 'number' ? a.v : typeof a.v == 'string' && a.v.trim() ? Number(a.v) : NaN; if (!q || !Object.hasOwn(G, a.g)) return no('Esse ajuste não existe.'); if (!Number.isFinite(v)) return no('Digite um número.'); if (q.un == 'R$' && !Number.isInteger(v)) return no('Digite um valor inteiro.'); if (v < q.de || v > q.a) return no(`${q.n}: de ${q.de} a ${q.a}.`); const c = E.cfg.aj || (E.cfg.aj = {}); (c[a.g] || (c[a.g] = {}))[a.k] = v; log('admin', `ajuste ${G[a.g].n}, ${q.n}: ${v}`, J); x.suja(); return ok('Salvo.', { l: tudo(E) }); } return ok('', { l: tudo(E) }); } } }; }
  return { add, le, tudo, monta, G };
})();
if (typeof module !== 'undefined') module.exports = AJUSTES;
