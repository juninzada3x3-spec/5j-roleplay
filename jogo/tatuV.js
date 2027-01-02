// Tela do estúdio de tatuagem: catálogo por estilo, prévia no próprio corpo com a câmera em volta, ajustes, confirmação, compra e remoção.
var TATUV = (() => {
  const { round, min, max, PI } = Math, T = TATUAGENS, esc = t => TELA.esc(t), rs = v => 'R$ ' + v.toLocaleString('pt-BR');
  const minis = new Map(), mini = id => { let u = minis.get(id); if (!u) { const c = TATUD.desenho(id, 168); if (!c) { TATUD.pede([id]).then(r => r[0] && est && est.aba == 'cat' && !est.t && !est.pc && pinta()); return 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; } u = c.toDataURL(); minis.set(id, u); } return u; };
  // região: [osso de cima, osso de baixo, mistura, ângulo da câmera em volta da pessoa, distância]
  const OLHA = [['braD', 'antD', .5, -1.15, .95], ['braE', 'antE', .5, 1.15, .95], ['antD', 'maoD', .5, -.85, .85], ['antE', 'maoE', .5, .85, .85], ['maoD', 'med1D', .6, -1.25, .52], ['maoE', 'med1E', .6, 1.25, .52], ['med1D', 'med2D', .5, -1.25, .42], ['med1E', 'med2E', .5, 1.25, .42],
    ['braD', 'braD', 0, -.9, .85], ['braE', 'braE', 0, .9, .85], ['col3', 'col2', .35, 0, 1.15], ['col1', 'col2', .2, 0, 1.1], ['col3', 'col2', .5, PI, 1.35], ['pesc', 'cab', .45, 1.0, .65], ['cab', 'queixo', .8, .55, .55], ['coxaD', 'pernaD', .5, -.6, 1.25], ['coxaE', 'pernaE', .5, .6, 1.25], ['pernaD', 'peD', .4, PI + .25, 1.1], ['pernaE', 'peE', .4, PI - .25, 1.1],
    ['antD', 'antD', 0, -1.0, 1.5], ['antE', 'antE', 0, 1.0, 1.5], ['col2', 'col1', .3, 0, 1.6]];
  const PERNA = [15, 16, 17, 18];
  // o que a pessoa precisa tirar na prévia para a região aparecer (só na tela: a roupa dela não muda)
  function despido(ap, r) {
    const a = { ...ap };
    if ([0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 19, 20, 21].includes(r)) { a.top = ''; a.colete = 0; a.costas = ''; a.cordao = ''; a.relogio = 0; a.pulseira = ''; }
    if ([4, 5, 6, 7].includes(r)) { a.luva = 0; a.relogio = 0; a.pulseira = ''; if (r >= 4) a.top = ''; }
    if (PERNA.includes(r)) { a.base = 'short'; a.meia = 0; }
    if (r == 14 || r == 13) { a.mascara = ''; a.capuz = 0; a.oculos = 0; a.fone = ''; if (r == 14) a.chapeu = ''; }
    return a;
  }
  // abas por lugar do corpo (além das abas por estilo)
  const LUGARES = [['rosto', 'Rosto', [14]], ['pescoco', 'Pescoço', [13]], ['peito', 'Peito', [10]], ['barriga', 'Barriga', [11]], ['costas', 'Costas', [12]], ['braco', 'Braço', [0, 1, 2, 3, 8, 9]], ['mao', 'Mão', [4, 5, 6, 7]], ['perna', 'Perna', [15, 16, 17, 18]], ['fechado', 'Fechamento completo', [19, 20, 21]]];
  const FECHA = d => d.volta || ['fbr', 'fco', 'fpe', 'com'].includes(d.id.slice(0, 3));
  const doLugar = k => { const regs = LUGARES.find(q => q[0] == k)[2], l = [...T.CAT.values()].filter(d => k == 'fechado' ? FECHA(d) : !d.volta && d.regs.some(r => regs.includes(r))); const peso = d => d.nova ? 3 : d.inteira ? 2 : d.est == 'pcz' ? 1 : 0; return l.sort((a, b) => peso(b) - peso(a)).concat(k == 'perna' ? [...T.CAT.values()].filter(d => d.volta && d.regs.some(r => regs.includes(r))) : k == 'braco' ? [...T.CAT.values()].filter(d => d.volta && d.regs.includes(19)) : []).sort((a, b) => !!b.nova - !!a.nova); };
  // figura por foto: o próprio arquivo, invertido sobre a cor da pele; o navegador só baixa quando aparece na tela
  const figura = d => d.est == 'pcz' ? `<span style="width:56px;height:56px;flex:none;background:#d9b49a;border-radius:8px;margin-right:8px;isolation:isolate;display:block"><img src="jogo/tatu_${d.arq || d.id.slice(4)}.jpg" loading="lazy" decoding="async" alt="" style="width:100%;height:100%;object-fit:contain;filter:invert(1);mix-blend-mode:multiply"></span>` : `<img src="${mini(d.id)}" alt="" style="width:56px;height:56px;object-fit:contain;background:#d9b49a;border-radius:8px;margin-right:8px">`;
  let X = null, P = null, est = null, tVer = 0;
  const estado = () => ({ aba: 'cat', estilo: 'pcz', lugar: '', mais: 24, t: null, pc: null, giro: 0, zoom: 100, semRoupa: 1, regiao: 10, ocupado: false });
  function foco(e) {
    const r = est.t ? est.t[1] : est.regiao, o = OLHA[r], A = ATORES.EU.A, O = A?.at.O, z = 100 / est.zoom;
    if (!O || est.aba == 'cat' && !est.t && !est.pc) return { P: [e.x, e.y + 1.0, e.z], d: 2.5 * z, h: .08, a: e.yaw + .12 + est.giro };
    if (est.pc) return { P: [e.x, e.y + .98, e.z], d: 2.5 * z, h: .08, a: e.yaw + .12 + est.giro };
    const p = new THREE.Vector3(), q = new THREE.Vector3(); O[o[0]].getWorldPosition(p); O[o[1]].getWorldPosition(q); p.lerp(q, o[2]);
    const d = o[4] * z; return { P: [p.x, p.y, p.z], d, h: d * .06, a: e.yaw + (est.t && T.CAT.get(est.t[0]).frente ? .2 : o[3]) + est.giro };
  }
  // manda a prévia para o corpo (com um respiro, para o controle deslizante não repintar a cada ponto)
  function prova(ja) {
    clearTimeout(tVer); tVer = setTimeout(() => {
      if (!est) return; const E = JOGO.E, l = T.lista(E.ap), novas = est.pc ? T.pacote(est.pc).itens : est.t ? [est.t] : [];
      let ap = { ...E.ap, tats: [...l, ...novas].slice(0, T.LIMITE) };
      if (est.semRoupa) { const regs = novas.length ? novas.map(t => t[1]) : [est.regiao]; if (novas.length || est.aba == 'minhas') for (const r of regs) ap = despido(ap, r); }
      X.ver(ap);
    }, ja ? 0 : 140);
  }
  // controle deslizante com rótulo e valor
  const barra = (rot, de, ate, passo, val, f, mostra = v => v) => ({ html: `<label class="l" style="display:flex;gap:10px;align-items:center;cursor:default"><span style="width:112px">${rot}</span><input type="range" min="${de}" max="${ate}" step="${passo}" value="${val}" style="flex:1;min-width:0"><em style="width:48px;text-align:right">${mostra(val)}</em></label>`, liga: el => { const i = el.querySelector('input'), em = el.querySelector('em'); i.oninput = () => { em.textContent = mostra(+i.value); f(+i.value); }; } });
  const camera = () => [barra('Girar a câmera', -180, 180, 5, round(est.giro * 180 / PI), v => est.giro = v * PI / 180, v => v + '°'), barra('Zoom', 60, 220, 5, est.zoom, v => est.zoom = v, v => v + '%'),
    { n: est.semRoupa ? 'Ver com a minha roupa' : 'Ver a região sem roupa por cima', f: () => { est.semRoupa = est.semRoupa ? 0 : 1; prova(1); pinta(); } }];
  async function compra(args, titulo, valor) {
    const E = JOGO.E;
    TELA.menu({ id: 'tatuC', t: 'Confirmar', sub: `${titulo} por ${rs(valor)}. Você tem ${rs(E.din)} em mãos.`, aoFechar: fecha, volta: pinta, itens: [
      { n: 'Confirmar e pagar', k: 'p', v: rs(valor), f: async () => { if (est.ocupado) return; est.ocupado = true; const r = await X.pede(args[0], { pt: P.id, ...args[1] }); if (!est) return; est.ocupado = false; if (r?.ok !== false) { est.t = null; est.pc = null; est.aba = 'minhas'; } prova(1); pinta(); } },
      { n: 'Cancelar', f: pinta }] });
  }
  function ajuste() {
    const t = est.t, d = T.CAT.get(t[0]), muda = k => v => { t[k] = v; prova(); atual(); };
    const atual = () => { const el = document.querySelector('#menu [data-tot] em'); if (el) el.textContent = rs(T.preco(t)); };
    const erro = T.cabe(T.lista(JOGO.E.ap), [t]);
    return [{ h: d.nome }, { p: 'Escolha o lugar no corpo e ajuste. Nada é cobrado antes de confirmar.' },
      d.regs.length > 1 && { lista: d.regs.map(r => [T.REGIOES[r][0], () => { t[1] = r; est.regiao = r; est.giro = 0; prova(1); pinta(); }, r == t[1] ? 'p' : '']) },
      barra('Tamanho', 40, 160, 5, t[4], muda(4), v => v + '%'), barra('Para os lados', -100, 100, 2, t[2], muda(2)), barra('Para cima e baixo', -100, 100, 2, t[3], muda(3)), barra('Giro do desenho', -180, 180, 5, t[5], muda(5), v => v + '°'), barra('Força da tinta', 30, 100, 5, t[6], muda(6), v => v + '%'),
      d.est != 'pcz' && { n: t[7] ? 'Colorida (clique para preto)' : 'Preto (clique para colorida)', d: t[7] ? 'Custa 20% a mais' : '', f: () => { t[7] = t[7] ? 0 : 1; prova(1); pinta(); } },
      { h: 'Olhar' }, ...camera(), erro && { p: erro },
      { html: `<button class="l p" data-tot ${erro ? 'disabled' : ''}><span style="flex:1">Comprar</span><em>${rs(T.preco(t))}</em></button>`, liga: el => { el.onclick = () => { SOM.toca('clique'); if (!erro) compra(['tatuar', { t: [...t] }], `${d.nome} em ${T.REGIOES[t[1]][0].toLowerCase()}`, T.preco(t)); }; } },
      { n: 'Voltar ao catálogo', f: () => { est.t = null; prova(1); pinta(); } }];
  }
  function pacote() {
    const pc = T.pacote(est.pc), erro = T.cabe(T.lista(JOGO.E.ap), pc.itens);
    return [{ h: pc.nome }, { p: pc.itens.map(t => `${T.CAT.get(t[0]).nome} (${T.REGIOES[t[1]][0].toLowerCase()})`).join(', ') + '.' }, ...camera(), erro && { p: erro },
      !erro && { n: 'Comprar a composição', k: 'p', v: rs(pc.preco), f: () => compra(['tatuar', { pacote: pc.id }], 'Composição ' + pc.nome, pc.preco) },
      { n: 'Voltar ao catálogo', f: () => { est.pc = null; prova(1); pinta(); } }];
  }
  function catalogo() {
    const onde = est.lugar ? LUGARES.find(q => q[0] == est.lugar)[2] : null;
    const l = onde ? doLugar(est.lugar) : [...T.CAT.values()].filter(d => d.est == est.estilo).sort((a, b) => !!b.nova - !!a.nova || !!b.inteira - !!a.inteira);
    const pacotes = onde ? est.lugar == 'fechado' : est.estilo == 'com';
    return [{ p: 'Por lugar do corpo' }, { abas: LUGARES.map(([k, n]) => [k, n]), v: est.lugar, f: k => { est.lugar = k; est.mais = 24; pinta(); } },
      { p: 'Por estilo' }, { abas: T.ESTILOS.map(([k, n]) => [k, n]), v: onde ? '' : est.estilo, f: k => { est.estilo = k; est.lugar = ''; pinta(); } },
      ...(pacotes ? T.PACOTES.map(p => ({ n: p[1], v: rs(p[2]), d: p[3].length + ' peças de uma vez', f: () => { est.pc = p[0]; est.semRoupa = 1; est.giro = 0; prova(1); pinta(); } })) : []),
      ...(onde ? l.slice(0, est.mais) : l).map(d => ({ html: `<button class="l">${figura(d)}<span style="flex:1">${esc(d.nome)}<small>a partir de ${rs(T.preco(T.padrao(d.id, d.regs[0])))}</small></span></button>`, liga: el => { el.onclick = () => { SOM.toca('clique'); const r = onde?.find(q => d.regs.includes(q)) ?? (['pcz', 'bar', 'pes', 'rst'].includes(d.est) ? d.regs[0] : d.regs.includes(est.regiao) ? est.regiao : d.regs.includes(1) ? 1 : d.regs[0]); est.t = T.padrao(d.id, r); est.regiao = r; est.giro = 0; est.zoom = 100; est.semRoupa = 1; prova(1); pinta(); }; } })),
      onde && l.length > est.mais && { n: `Mostrar mais (${l.length - est.mais})`, f: () => { est.mais += 24; pinta(); } }];
  }
  function minhas() {
    const l = T.lista(JOGO.E.ap);
    if (!l.length) return [{ p: 'Você ainda não tem tatuagem feita em estúdio.' }];
    return [{ p: `${l.length} de ${T.LIMITE}. Clique para ver de perto ou remover.` }, ...l.map((t, i) => ({ n: T.CAT.get(t[0]).nome, d: T.REGIOES[t[1]][0], on: est.sel === i, f: () => { est.sel = i; est.regiao = t[1]; est.giro = 0; prova(1); pinta(); } })),
      l[est.sel] && { n: 'Remover ' + T.CAT.get(l[est.sel][0]).nome, k: 'm', v: rs(T.precoTirar(l[est.sel])), f: () => { const i = est.sel; compra(['tirarTatu', { i }], 'Remoção de ' + T.CAT.get(l[i][0]).nome, T.precoTirar(l[i])); } },
      { h: 'Olhar' }, ...camera()];
  }
  function fecha() { clearTimeout(tVer); est = null; X.foco(null); X.ver(null); }
  function pinta() {
    if (!est) return;
    TELA.menu({ id: 'tatu', grupo: [est.aba, est.estilo, est.lugar, est.t?.[0], est.pc].join(), t: P.lugar || 'Estúdio de tatuagem', sub: `Em mãos ${rs(JOGO.E.din)}.`, aoFechar: fecha, itens: [
      !est.t && !est.pc && { abas: [['cat', 'Desenhos'], ['minhas', 'Minhas tatuagens']], v: est.aba, f: k => { est.aba = k; est.sel = -1; prova(1); pinta(); } },
      ...(est.t ? ajuste() : est.pc ? pacote() : est.aba == 'cat' ? catalogo() : minhas())] });
  }
  function abre(p, ganchos) { if (JOGO.E.serv) return TELA.aviso('Saia do serviço antes de fazer tatuagem.', 'mau'); X = ganchos; P = p; est = estado(); X.foco(foco); pinta(); }
  return { abre, get est() { return est; }, OLHA };
})();
