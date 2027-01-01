// Pinturas das armas: só aparência (dano, peso, alcance e VIP não mudam). Catálogo, regra do servidor, variação do modelo na mão e tela na loja de armas.
var PINTURAS = (() => {
  // estilo: [textura, cor, aspereza, metal, tamanho do desenho em metros] para corpo, punho/coronha e detalhes
  const E_ = {
    mata: { corpo: ['folha', '#5f7040', .62, .15, .16], punho: ['folha', '#46522f', .7, .05, .13], det: ['liso', '#23261c', .45, .5] },
    deserto: { corpo: ['granito', '#c2a878', .66, .1, .10], punho: ['couro', '#8a6f48', .7, .05, .10], det: ['liso', '#4a3c28', .4, .6] },
    ouro: { corpo: ['escovado', '#d9a93a', .24, 1, .14], punho: ['madeira', '#3c1d0e', .3, .1, .25], det: ['escovado', '#f1d488', .18, 1, .14] },
    carbono: { corpo: ['croche', '#3b3e44', .34, .55, .045], punho: ['croche', '#24262a', .5, .3, .045], det: ['liso', '#c8202a', .35, .4] },
    marmore: { corpo: ['marmore', '#e9e6df', .16, .2, .22], punho: ['marmoreEsc', '#8d8d93', .2, .2, .18], det: ['escovado', '#d9a93a', .22, 1, .14] },
    jacaranda: { corpo: ['escovado', '#3d4148', .3, .9, .14], punho: ['madeira', '#8a3c1c', .28, .1, .22], det: ['escovado', '#cfd3d8', .16, 1, .14] },
    mare: { corpo: ['listrado', '#2f7fa8', .4, .35, .09], punho: ['liso', '#0f2d44', .55, .15], det: ['escovado', '#bfe8f2', .2, 1, .14] },
    brasa: { corpo: ['granito', '#b3261c', .3, .45, .08], punho: ['couro', '#1c1413', .65, .05, .10], det: ['escovado', '#ff9a3c', .25, 1, .14] },
    noite: { corpo: ['damasco', '#5b3f8c', .32, .5, .12], punho: ['veludo', '#1d1530', .8, .05, .10], det: ['escovado', '#c9b8ff', .2, 1, .14] },
    xadrez: { corpo: ['xadrez', '#c9ccd2', .35, .4, .07], punho: ['liso', '#17181b', .6, .2], det: ['escovado', '#d6d8da', .14, 1, .14] },
    cromada: { corpo: ['escovado', '#e4e7ea', .12, 1, .14], punho: ['liso', '#101113', .5, .2], det: ['escovado', '#8fb7ff', .15, 1, .14] },
    rosa: { corpo: ['botanico', '#d4688f', .34, .35, .12], punho: ['liso', '#2a1620', .55, .1], det: ['escovado', '#f3c9d8', .2, 1, .14] },
  };
  // três por arma: [estilo, nome, preço]
  const L = (a, b, c) => [a, b, c], mata = ['mata', 'Mata Fechada', 1800], des = ['deserto', 'Areia da Serra', 1800], ouro = ['ouro', 'Ouro de Lei', 6500], carb = ['carbono', 'Carbono', 3200], marm = ['marmore', 'Mármore', 4200], jaca = ['jacaranda', 'Jacarandá', 2800], mare = ['mare', 'Maré Alta', 2400], bras = ['brasa', 'Brasa Viva', 2600], noit = ['noite', 'Noite Roxa', 3000], xad = ['xadrez', 'Xadrez Urbano', 2200], crom = ['cromada', 'Cromada', 3800], rosa = ['rosa', 'Flor do Asfalto', 2400];
  const CAT = { pistola: L(carb, mare, ouro), m9: L(crom, xad, rosa), aguia: L(ouro, marm, bras), submetralhadora: L(xad, noit, carb), mini: L(bras, rosa, crom), mp5: L(mare, des, noit), fuzil: L(mata, des, carb), m4: L(carb, bras, marm), ak: L(jaca, mata, ouro), m24: L(mata, jaca, des), awm: L(des, noit, mare), barrett: L(carb, ouro, xad) };
  const qual = (arma, k) => Object.hasOwn(CAT, arma) && Number.isInteger(k) && CAT[arma][k - 1] || null, chave = (arma, k) => arma + ':' + CAT[arma][k - 1][0];
  const usada = (ap, arma) => qual(arma, ap?.pint?.[arma]) ? ap.pint[arma] : 0;
  function monta(X) {
    const { E, C, ok, no, noPt, pagaQ, falta, rs, log, mostra } = X;
    return { acoes: {
      pintura(J, a) {
        const arma = String(a.a), k = a.k, q = k === 0 ? null : qual(arma, k);
        if (!Object.hasOwn(CAT, arma) || k !== 0 && !q) return no('Essa pintura não existe.');
        if (J.caido || J.alg) return no('Você não consegue agora.');
        const minhas = J.p.pinturas || [];
        let pago = 0;
        if (q && !minhas.includes(chave(arma, k))) {
          const p = noPt(J, a.pt, 'loja'); if (!p || p.loja != 'armas') return no('Compre essa pintura na loja de armas.');
          pago = Math.round(q[2] * E.cfg.economia); if (!pagaQ(J, pago)) return no('Dinheiro insuficiente. ' + falta(J, pago));
          X.lucro(p, pago, 'Pintura ' + q[1], J.p.cpf); J.p.pinturas = [...minhas, chave(arma, k)]; log('compra', `pintura ${q[1]} (${C.itens[arma].nome}) por ${rs(pago)}`, J);
        }
        const troca = ap => { const pint = { ...ap.pint }; if (k) pint[arma] = k; else delete pint[arma]; return { ...ap, pint }; };
        J.p.ap = troca(J.p.ap); if (J.fardaAp) J.fardaAp = troca(J.fardaAp); mostra(J); J.sujo = 1;
        return ok(k ? `Pintura ${q[1]} na sua arma.` : 'Arma com a pintura de fábrica.');
      },
    } };
  }
  // ---------- jogo: a variação do modelo é registrada na primeira vez que alguém a segura ----------
  function variante(nome, ap) {
    const k = usada(ap, nome); if (!k || typeof ARMAS5J == 'undefined') return nome;
    const est = CAT[nome][k - 1][0], v = nome + '#' + est;
    if (!ATORES.OB[v]) ATORES.registraItens({ [v]: () => ARMAS5J.pintada(nome, E_[est]) });
    return v;
  }
  // ---------- tela na loja de armas ----------
  function tela(p, pede, E, volta) {
    const J = E, cores = e => `linear-gradient(135deg,${e.corpo[1]} 0 50%,${e.punho[1]} 50% 80%,${e.det[1]} 80%)`, rs = v => 'R$ ' + v.toLocaleString('pt-BR');
    let arma = Object.keys(CAT).find(a => J.E.inv.some(q => q.i == a)) || 'pistola';
    const pinta = () => {
      const Eu = J.E, usa = usada(Eu.ap, arma), minhas = Eu.pinturas || [];
      TELA.menu({ id: 'loja' + p.id, grupo: 'pint' + arma, larga: 1, t: 'Arsenal', sub: `Em mãos ${rs(Eu.din)}. Banco ${rs(Eu.banco)}.`, itens: [
        { abas: [['', 'Produtos'], ['led', 'Animação'], ['pint', 'Pinturas']], v: 'pint', f: k => k == 'pint' ? pinta() : volta(k) },
        { p: 'Pintura muda só a aparência da arma. Segure a arma para ver; os outros jogadores também veem.' },
        { abas: Object.keys(CAT).map(a => [a, CATALOGO.itens[a].nome]), v: arma, f: a => { arma = a; pinta(); } },
        usa && { n: 'Voltar à pintura de fábrica', f: async () => { await pede('pintura', { a: arma, k: 0 }); pinta(); } },
        ...CAT[arma].map(([e, nome, preco], i) => ({ html: `<button class="l"><i style="display:inline-block;width:64px;height:28px;border-radius:8px;margin-right:12px;background:${cores(E_[e])}"></i><span style="flex:1">${nome}</span><em>${usa == i + 1 ? 'Na arma' : minhas.includes(arma + ':' + e) ? 'Usar' : rs(preco)}</em></button>`, liga: el => { el.onclick = async () => { SOM.toca('clique'); await pede('pintura', { a: arma, k: i + 1, pt: p.id }); pinta(); }; } })),
      ] });
    };
    pinta();
  }
  return { CAT, ESTILOS: E_, qual, usada, monta, variante, tela };
})();
if (typeof module !== 'undefined') module.exports = PINTURAS;
