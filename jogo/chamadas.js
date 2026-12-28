// Ligações do celular: quem chama, quem atende, por que acabou e o que fica registrado. Só regras do servidor; as telas ficam em ligacao.js e o som em voz.js.
// A ligação em andamento mora só na memória do servidor. O histórico mora em cada personagem (p.ligs, com teto de linhas) e não vale dinheiro nem item.
var CHAMADAS = (() => {
  const TOCA = 30000, MAXL = 20; // toca por 30 segundos; cada pessoa guarda as últimas 20 ligações
  function monta(x) {
    const { E, on, ok, no, env, avisa, agora, porCpf, tem, numero, quemTel } = x, M = new Map(), A = {}; let prox = 0;
    const nome = (p, c) => p.cont.find(q => q[1] == c)?.[0] || '', foto = c => E.zap?.ft?.[c] || '', ficha = (J, c) => ({ num: numero(c), nome: nome(J.p, c), f: foto(c) });
    // por que a pessoa não consegue usar o telefone agora ('' = consegue)
    const impede = J => !J?.p ? 'caiu' : !tem(J.p.inv, 'celular') ? 'sem' : J.caido ? 'desmaiou' : J.alg ? 'algemado' : '';
    // histórico: f = fez, r = recebeu, p = perdida. A mesma pessoa insistindo vira uma linha só, com a conta
    function anota(eu, c, k, d) { const p = E.pers[eu]; if (!p || p.bot) return; const l = p.ligs || (p.ligs = []), u = l.at(-1); if (k == 'p' && u?.k == 'p' && u.c == c) { u.n = (u.n || 1) + 1; u.t = agora(); } else l.push({ c, t: agora(), k, ...(d ? { d } : {}) }); if (l.length > MAXL) l.splice(0, l.length - MAXL); const K = porCpf(eu); if (K) K.sujo = 1; x.suja(); }
    const perdidas = J => (J.p.ligs || []).reduce((n, q) => n + (q.k == 'p' && q.t > (J.p.ligV || 0) ? q.n || 1 : 0), 0);
    // acaba para os dois na mesma hora. por = quem causou; cada lado recebe o motivo que lhe cabe (o outro só sabe que a ligação caiu)
    function acaba(q, por, m) { if (!M.delete(q.id)) return; const s = q.ok ? Math.max(1, Math.round((agora() - q.ok) / 1000)) : 0, seco = /^(desligou|recusou|desistiu|nao)$/.test(m); anota(q.ca, q.cb, 'f', s); anota(q.cb, q.ca, s || m == 'recusou' ? 'r' : 'p', s); for (const sid of [q.a, q.b]) { const K = on.get(sid); if (K?.lig != q.id) continue; K.lig = K.conv = K.vv = 0; if (K.p) env(K, { t: 'ligFim', id: q.id, m: seco || sid == por ? m : 'caiu', eu: sid == por ? 1 : 0, s }); } }
    A.ligar = (J, a) => { if (!tem(J.p.inv, 'celular')) return no('Você está sem celular.'); if (J.alg) return no('Algemado você não consegue ligar.'); const eu = J.p.cpf, c = quemTel(a.num), K = c && porCpf(c), q = M.get(J.lig); if (c && c == eu) return no('Esse número é o seu.');
      // os dois ligaram um para o outro ao mesmo tempo: a segunda ligação atende a primeira
      if (q) return !q.ok && q.b == J.sid && K && q.a == K.sid ? A.atender(J, { sim: 1 }) : no('Você já está em uma ligação.');
      if (!c || !E.pers[c]) return no('Esse número não existe.'); J.nLig = (J.nLig || []).filter(t => agora() - t < 10000); if (J.nLig.length >= 5) return no('Você ligou muitas vezes. Espere um instante.'); J.nLig.push(agora());
      const falhou = t => { anota(eu, c, 'f'); anota(c, eu, 'p'); return no(t); }; if (impede(K)) return falhou('Fora de área.'); if (K.lig) { avisa(K, `${nome(K.p, eu) || numero(eu)} tentou ligar para você.`); return falhou('Ocupado.'); }
      const id = E.seq++; M.set(id, { id, a: J.sid, b: K.sid, ca: eu, cb: c, t: agora(), ok: 0 }); J.lig = K.lig = id; const f = ficha(K, eu); env(K, { t: 'liga', id, de: f.num, ...f, nome: f.nome || f.num }); return ok('Chamando...', { id, anim: 'ligar', ...ficha(J, c) }); };
    // a: sim = atender; sem ele, recusa, desiste ou desliga. id (opcional) evita que um toque atrasado mexa em outra ligação
    A.atender = (J, a) => { const q = M.get(J.lig); if (!q || a.id && a.id != q.id) return no(a.id ? 'Essa ligação já acabou.' : ''); if (!a.sim) { acaba(q, J.sid, q.ok ? 'desligou' : q.b == J.sid ? 'recusou' : 'desistiu'); return ok(''); }
      const K = on.get(q.a); if (q.ok || q.b != J.sid) return no(''); const m = impede(J), n = impede(K); if (m || n) { acaba(q, m ? q.b : q.a, m || n); return no(''); } q.ok = agora(); J.conv = K.conv = q.id; J.vv = K.vv = 0; env(K, { t: 'ligOk', id: q.id, sid: J.sid }); env(J, { t: 'ligOk', id: q.id, sid: K.sid }); return ok(''); };
    A.vivaVoz = (J, a) => { if (!J.conv) return no(''); J.vv = a.on ? 1 : 0; return ok(''); };
    A.ligacoes = J => { if (!tem(J.p.inv, 'celular')) return no('Você está sem celular.'); if (perdidas(J)) { J.p.ligV = agora(); J.sujo = 1; x.suja(); } return ok('', { l: (J.p.ligs || []).map(q => ({ ...ficha(J, q.c), t: q.t, k: q.k, n: q.n || 1, d: q.d || 0 })).reverse() }); };
    const cai = (J, m = 'caiu') => { const q = J && M.get(J.lig); if (q) acaba(q, J.sid, m); };
    // cinco vezes por segundo, e só quando há ligação: caiu, desmaiou, foi algemado, ficou sem o aparelho ou ninguém atendeu
    function tique(t) { if (!M.size || t < prox && prox - t < 1000) return; prox = t + 200; for (const q of [...M.values()]) { const a = on.get(q.a), b = on.get(q.b), ma = a?.lig == q.id && a.p?.cpf == q.ca ? impede(a) : 'caiu', mb = b?.lig == q.id && b.p?.cpf == q.cb ? impede(b) : 'caiu'; if (ma || mb) acaba(q, ma ? q.a : q.b, ma || mb); else if (!q.ok && t - q.t >= TOCA) acaba(q, 0, 'nao'); } }
    return { acoes: A, tique, cai, perdidas };
  }
  // duas cópias do mundo: de cada pessoa valem as ligações das duas, sem repetir. Roda antes de os personagens serem trocados
  function junta(A, B) { for (const c in B.pers) { const a = A.pers[c], b = B.pers[c]; if (!a || !a.ligs && !b.ligs) continue; const m = new Map([...(a.ligs || []), ...(b.ligs || [])].map(q => [q.t + q.c + q.k, q])), l = [...m.values()].sort((p, q) => p.t - q.t).slice(-MAXL); a.ligs = l; b.ligs = l.map(q => ({ ...q })); a.ligV = b.ligV = Math.max(a.ligV || 0, b.ligV || 0); } }
  return { monta, junta, TOCA, MAXL };
})();
if (typeof module !== 'undefined') module.exports = CHAMADAS;
