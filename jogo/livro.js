// Livro-caixa do servidor: toda operação nova de dinheiro ou de baú vira uma linha com número único, por assunto. Cada assunto tem o seu teto de linhas para a cópia do mundo não crescer.
var LIVRO = (() => {
  const TETO = { compra: 200, venda: 200, transf: 200, retirada: 300, ingresso: 400, fecho: 300, partida: 300, bau: 500, arromba: 300, outro: 200 }, FEITOS = 2000;
  const base = E => { const l = E.livro || (E.livro = {}); l.s = l.s || 0; l.l = l.l || {}; l.f = l.f || {}; return l; };
  function monta(x) { const { E, agora } = x;
    // o: { u: estabelecimento ou baú, v: valor, de, para: CPF ou nome da conta, obs }. devolve o número da operação
    const reg = (tipo, o = {}) => { const L = base(E), t = agora(), id = t.toString(36) + '-' + (++L.s).toString(36), q = L.l[tipo] || (L.l[tipo] = []); q.push([id, t, o.u || '', Math.round(o.v || 0), o.de || '', o.para || '', o.obs || '']); const m = TETO[tipo] || TETO.outro; if (q.length > m) q.splice(0, q.length - m); x.suja(); return id; };
    // pedido repetido (rede ruim, clique duplo): a chave só vale uma vez. devolve 1 se já foi feito
    const feito = k => !!base(E).f[k], marca = k => { const L = base(E); L.f[k] = agora(); const c = Object.keys(L.f); if (c.length > FEITOS) for (const v of c.sort((a, b) => L.f[a] - L.f[b]).slice(0, c.length - FEITOS)) delete L.f[v]; };
    const lista = (tipo, u, n = 40) => (base(E).l[tipo] || []).filter(q => !u || q[2] == u).slice(-n).reverse();
    return { reg, feito, marca, lista }; }
  // duas cópias do mundo: junta as linhas pelo número, sem repetir
  function junta(A, B) { if (!B.livro) return; const L = base(A), M = base(B); L.s = Math.max(L.s, M.s); for (const [t, l] of Object.entries(M.l)) { const q = L.l[t] || (L.l[t] = []), tem = new Set(q.map(e => e[0])); for (const e of l) if (!tem.has(e[0])) q.push(e); q.sort((a, b) => a[1] - b[1]); const m = TETO[t] || TETO.outro; if (q.length > m) q.splice(0, q.length - m); } for (const [k, t] of Object.entries(M.f)) L.f[k] = Math.max(L.f[k] || 0, t); }
  return { monta, junta, TETO };
})();
if (typeof module !== 'undefined') module.exports = LIVRO;
