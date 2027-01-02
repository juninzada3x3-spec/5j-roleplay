// Ilícitos (só regras de jogo): colheita nos canteiros da serra, venda entre jogadores no ponto da facção, chamado anônimo e canteiro destruído pela polícia.
var ILICITOS = (() => {
  const { floor, min, max, hypot, ceil, round } = Math;
  const CANT = { max: 30, repoe: 60000, de: 3, ate: 6, seg: 6, espera: 300000, vazio: 1200000 }, RISCO = { colher: .25, vender: .3, espera: 300000 };
  function monta(x) {
    const { E, C, on, pts, noPt, ok, no, env, agora, sorte, dado, log, rs, poe, cabe, tira, tem, pagaQ, falta, avisa, prop, prog, chamado, suja } = x;
    const policia = J => J.serv?.emp == 'policial', preso = J => J.caido || J.alg || J.vei || J.lev, avisado = new Map();
    // estoque do canteiro, já com o que brotou desde a última conta
    function est(id) {
      const t = agora(), c = (E.cant ||= {})[id] ||= { q: CANT.max, t, fim: 0 };
      if (c.fim > t) return c;
      if (c.fim) { c.t = c.fim; c.fim = 0; }
      const n = floor((t - c.t) / CANT.repoe); if (n > 0) { c.q = min(CANT.max, c.q + n); c.t += n * CANT.repoe; } if (c.q >= CANT.max) c.t = t;
      return c;
    }
    // denúncia anônima: local aproximado e um tempo sem repetir no mesmo lugar
    function risco(lugar, chance, q, txt) {
      if (sorte() >= chance || (avisado.get(lugar) || 0) > agora()) return;
      avisado.set(lugar, agora() + RISCO.espera);
      const erro = () => (sorte() < .5 ? -1 : 1) * (15 + sorte() * 25);
      chamado('policia', 'Denúncia anônima: ' + txt, q.x + erro(), q.z + erro());
    }
    // ---------- colheita ----------
    const pode = J => policia(J) ? 'Você está em serviço policial.' : preso(J) ? 'Você não consegue agora.' : J.prog || J.fb ? 'Termine o que está fazendo.' : '';
    function colher(J, a) {
      const q = noPt(J, a.pt, 'canteiro', 4); if (!q) return no('Chegue mais perto da plantação.');
      const e = pode(J); if (e) return no(e);
      const falta_ = (J.p.colheu || 0) + CANT.espera - agora(); if (falta_ > 0) return no(`Espere ${ceil(falta_ / 60000)} min para colher de novo.`);
      const c = est(q.id); if (c.fim || c.q < CANT.de) return no('Não tem folha no ponto de colher. Volte mais tarde.');
      const n = min(c.q, dado(CANT.de, CANT.ate)); if (!cabe(J.p.inv, 'planta', n)) return no('Sua mochila está cheia.');
      prog(J, 'Colhendo', CANT.seg, () => {
        const c = est(q.id), k = min(c.q, n);
        if (pode(J) || c.fim || k < 1) return avisa(J, 'Não deu para colher.', 'mau');
        if (!cabe(J.p.inv, 'planta', k)) return avisa(J, 'Sua mochila está cheia.', 'mau');
        c.q -= k; poe(J.p.inv, 'planta', k); J.p.colheu = agora(); J.sujo = 1; suja(); avisa(J, `Você colheu ${k}x ${C.itens.planta.nome}.`, 'bom'); log('ilicito', `colheu ${k}x ${C.itens.planta.nome}`, J);
        risco(q.id, RISCO.colher, q, 'gente mexendo no mato');
      }, 'mexer');
      J.prog.raio = 2.5;
      return ok('', { anim: 'mexer', seg: CANT.seg });
    }
    function destruirCanteiro(J, a) {
      if (!policia(J)) return no('Só a polícia em serviço destrói a plantação.');
      const q = noPt(J, a.pt, 'canteiro', 4); if (!q) return no('Chegue mais perto da plantação.');
      if (preso(J) || J.prog) return no('Você não consegue agora.');
      if (est(q.id).fim) return no('Essa plantação já foi destruída.');
      prog(J, 'Destruindo a plantação', 8, () => {
        const c = est(q.id); if (!policia(J) || preso(J) || c.fim) return;
        c.q = 0; c.fim = agora() + CANT.vazio; suja(); avisa(J, 'Plantação destruída.', 'bom'); log('policia', 'destruiu a plantação ' + q.lugar, J);
      }, 'mexer');
      J.prog.raio = 2.5;
      return ok('', { anim: 'mexer', seg: 8 });
    }
    // ---------- ponto de venda ----------
    const dono = (J, q) => J.p.fac != null && E.fac[J.p.fac]?.membros[J.p.cpf] != null && E.terr[q.fac] === J.p.fac;
    const bocaDe = (J, pt) => noPt(J, pt, 'boca', 6);
    const solta = (J, msg) => { if (!J.boca) return; J.boca = null; for (const [k, p] of prop) if (p.tipo == 'vendaBoca' && p.de == J.p.cpf) prop.delete(k); if (msg) avisa(J, msg); };
    const fica = (J, q) => !preso(J) && !J.serv && dono(J, q) && hypot(J.x - q.x, J.z - q.z) <= 8;
    const clientes = (J, q) => [...on.values()].filter(K => K.p && K != J && !K.inv && hypot(K.x - q.x, K.z - q.z) < 7 && Math.abs(K.y - q.y) < 3);
    const painel = (J, q) => { const sou = J.boca?.pt == q.id; return { sou, l: C.ILICITOS.filter(i => tem(J.p.inv, i)).map(i => [i, tem(J.p.inv, i), ...C.faixaBoca(i)]), cli: sou ? clientes(J, q).map(K => [K.sid, K.p.nome]) : [] }; };
    // confere a lista [item, quantidade, preço de cada]. devolve o total ou um texto de erro
    function soma(J, l) {
      if (!Array.isArray(l) || !l.length || l.length > C.ILICITOS.length) return 'Escolha os produtos.';
      let t = 0; const v = new Set();
      for (const e of l) {
        const [i, n, p] = Array.isArray(e) ? e : [];
        if (!C.ILICITOS.includes(i) || v.has(i)) return 'Produto inválido.'; v.add(i);
        if (!Number.isInteger(n) || n < 1 || n > 60) return 'Quantidade inválida.';
        const [de, ate] = C.faixaBoca(i); if (!Number.isInteger(p) || p < de || p > ate) return `O preço de ${C.itens[i].nome} vai de ${rs(de)} a ${rs(ate)}.`;
        if (tem(J.p.inv, i) < n) return `${J.p.nome} só tem ${tem(J.p.inv, i)}x ${C.itens[i].nome}.`;
        t += n * p;
      }
      return t;
    }
    // o cliente J aceitou a proposta de K: tudo é conferido de novo e troca de mão de uma vez
    function fecha(J, K, d) {
      const q = pts.get(d.pt);
      if (K.boca?.pt != d.pt || !fica(K, q)) return no('O vendedor saiu do ponto.');
      if (preso(J) || policia(J)) return no('Você não consegue agora.');
      if (hypot(J.x - q.x, J.z - q.z) > 7) return no('Volte para o ponto.');
      const t = soma(K, d.l); if (typeof t == 'string') { avisa(K, t, 'mau'); return no(t); }
      const inv = JSON.parse(JSON.stringify(J.p.inv));
      for (const [i, n] of d.l) { if (!ITENS.cabe(inv, i, n, x.PESO, x.MOCH)) { avisa(K, 'A mochila do cliente não aguenta.', 'mau'); return no('Não cabe na sua mochila.'); } ITENS.poe(inv, i, n); }
      if (!pagaQ(J, t)) { avisa(K, J.p.nome + ' não tem dinheiro para isso.', 'mau'); return no('Dinheiro insuficiente. ' + falta(J, t)); }
      for (const [i, n] of d.l) { tira(K.p.inv, i, n); poe(J.p.inv, i, n); }
      K.p.din += t; J.sujo = K.sujo = 1; suja();
      avisa(K, `Venda feita: + ${rs(t)} em dinheiro.`, 'bom');
      log('ilicito', `vendeu ${d.l.map(([i, n]) => `${n}x ${C.itens[i].nome}`).join(', ')} para ${J.p.nome} por ${rs(t)}`, K);
      risco(d.pt, RISCO.vender, q, 'movimento de venda na comunidade');
      return null;
    }
    const acoes = {
      colher, destruirCanteiro,
      bocaVe(J, a) { const q = bocaDe(J, a.pt); return q && dono(J, q) ? ok('', painel(J, q)) : no('Vá até o ponto da sua facção.'); },
      bocaPonto(J, a) {
        const q = bocaDe(J, a.pt); if (!q || !dono(J, q)) return no('Vá até o ponto da sua facção.');
        if (J.boca) { solta(J); return ok('Você saiu do ponto.', painel(J, q)); }
        if (J.serv || J.exp) return no('Saia do outro serviço primeiro.'); if (preso(J)) return no('Você não consegue agora.');
        J.boca = { pt: q.id }; log('ilicito', 'ficou no ponto de venda', J); return ok('Você está no ponto.', painel(J, q));
      },
      bocaProposta(J, a) {
        const q = bocaDe(J, a.pt); if (!q || J.boca?.pt != q.id || !fica(J, q)) return no('Fique no ponto primeiro.');
        const K = on.get(a.sid) || on.get(+a.sid); if (!K?.p || !clientes(J, q).includes(K)) return no('O cliente saiu do ponto.');
        if (policia(K)) return no('Aqui ninguém vende para a polícia.'); if (preso(K)) return no('Essa pessoa não pode comprar agora.');
        const t = soma(J, a.l); if (typeof t == 'string') return no(t);
        if ([...prop.values()].some(p => (p.tipo == 'vendaBoca' || p.tipo == 'vendaFac') && p.para == K.p.cpf && p.fim > agora())) return no('O cliente ainda está vendo outra proposta.');
        const id = E.seq++, l = a.l.map(e => [e[0], e[1], e[2]]);
        prop.set(id, { id, de: J.p.cpf, para: K.p.cpf, tipo: 'vendaBoca', dados: { pt: q.id, l }, fim: agora() + 60000 });
        env(K, { t: 'propVenda', id, de: J.p.nome, n: 'Ponto de venda', l: l.map(([i, n, p]) => [i, n, n * p]), tot: t });
        if (K.bot) setTimeout(() => x.responde(K, { id, sim: 1 }), 900);
        return ok('Proposta enviada para ' + K.p.nome + '.');
      },
    };
    const tique = J => { if (J.boca && !fica(J, pts.get(J.boca.pt))) solta(J, 'Você saiu do ponto de venda.'); };
    return { acoes, fecha, tique, some: solta, est };
  }
  return { monta, CANT, RISCO };
})();
if (typeof module !== 'undefined') module.exports = ILICITOS;
