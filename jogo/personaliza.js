// Tela de personalização da oficina: câmera em volta do carro com aproximação, prévia das peças, antes e depois e confirmação da compra.
// O preço e a cobrança são do servidor (nucleo.js, 'oficina'); aqui só se mostra. Sair sem comprar devolve o carro como estava.
var PERSONALIZA = (() => {
  const { round } = Math;
  const ABAS = [['cores', 'Pintura'], ['corpo', 'Carroceria'], ['susp', 'Rodas'], ['dentro', 'Interior'], ['motor', 'Desempenho'], ['prot', 'Blindagem']];
  const G = { cores: ['pint', 'seg', 'fosco', 'acab', 'liga', 'vidro', 'farol', 'lant', 'neon'], corpo: ['pchF', 'pchT', 'saia', 'difusor', 'capo', 'wide', 'aero', 'escape'], susp: ['rodaM', 'perfil', 'pol', 'tala', 'roda', 'sf', 'st', 'cambf', 'cambt', 'ar'], dentro: ['banco', 'volante'], motor: ['motor', 'turbo', 'cambio', 'freio', 'kd'], prot: ['blind'] };
  const SO_CARRO = ['sf', 'st', 'cambf', 'cambt', 'vidro', 'neon'];
  // onde a câmera olha enquanto cada peça é escolhida (vistas de olhar.js)
  const VISTA = { pchF: 'farol', capo: 'motor', pchT: 'tras', difusor: 'tras', escape: 'tras', aero: 'tras', lant: 'tras', saia: 'neon', wide: '', rodaM: 'roda', perfil: 'roda', ar: 'roda', banco: 'vidro', volante: 'vidro', cambio: 'motor' };
  const CORES = ['#e8e8e4', '#17181b', '#b8241c', '#1458c8', '#e0a010', '#3f7f5a', '#7a4ab0', '#e2571c'];
  const DICA = { blind: 'Quanto maior o nível, menos bala entra e menos o carro estraga. No nível 3 os pneus não furam.', ar: 'Dentro do carro, Page Up sobe e Page Down desce.', aero: 'Dá um pouco mais de aderência em velocidade.', wide: 'Alarga o carro e dá um pouco mais de aderência.', perfil: 'Baixo segura mais no asfalto; alto vai melhor na terra.', cambio: 'Marchas mais rápidas e um pouco mais de final.' };
  let S = null;
  function abre(v, p, ctx) {
    const C = CATALOGO, M0 = { ...v.d.mods }, C0 = { ...v.d.cor }, n = {}; let aba = 'cores', tot = 0, cons = 0, pago = 0, antes = 0, confirma = 0;
    const rs = TELA.rs, dono = () => v.d.mods;
    const conta = async () => { const r = await REDE.pede('oficina', { pt: p.id, placa: v.placa, mods: n, conserta: cons, so: 1 }); tot = r.ok ? r.total : 0; const e = document.querySelector('#menu [data-tot]'); if (e) e.textContent = rs(tot); };
    const val = k => n[k] ?? (k == 'neon' ? M0.neon || '' : C.MODS[k].cor ? C0[k] : M0[k] ?? C.MODS[k].pad ?? (k == 'roda' ? 1 : k == 'vidro' ? .35 : 0));
    // o carro na tela: como estava mais o que foi escolhido (ou só como estava, no "antes")
    const aplica = () => { const m = { ...M0 }, c = { ...C0 }; if (!antes) for (const k in n) { if (k == 'neon') m.neon = n[k]; else if (C.MODS[k].cor) c[k] = n[k]; else m[k] = n[k]; } v.d.mods = m; v.d.cor = c; VEICULOS.enfeita(v); if (v.neon) v.neon.visible = !!m.neon; };
    const muda = (k, x) => { n[k] = x; antes = 0; confirma = 0; OLHAR.foca(VISTA[k] ?? k); aplica(); clearTimeout(muda.t); muda.t = setTimeout(conta, 150); };
    const opcoes = k => { const m = C.MODS[k]; if (m.cor) return { cores: CORES, n: m.n, v: val(k), f: x => muda(k, x) };
      if (m.op) return { html: `<h3>${m.n}</h3><div class="ab">${m.op.map((o, i) => `<button data-i="${i}" class="${i == val(k) ? 'on' : ''}">${o}${m.ps && i ? ' ' + rs(round(m.ps[i] * 1)) : ''}</button>`).join('')}</div>${DICA[k] ? `<p class="t">${DICA[k]}</p>` : ''}`, liga: e => e.onclick = b => { const t = b.target.closest('button'); if (t) { muda(k, +t.dataset.i); pinta(); } } };
      return { faixa: [m.de, ctx.vip && m.vip || m.a, m.passo], n: m.n + (m.vip && !ctx.vip ? ' (VIP vai até 100%)' : ''), v: val(k), m: x => k == 'pol' ? 'aro ' + x : k == 'tala' ? round(x * 100) + '%' : k.startsWith('camb') ? x + '°' : k == 'vidro' || k == 'roda' ? round(x * 100) + '%' : (x * 100).toFixed(0) + ' cm', f: x => muda(k, x) }; };
    const camera = { html: '<div class="ab"><button data-c="e" aria-label="Girar para a esquerda">Girar ‹</button><button data-c="d" aria-label="Girar para a direita">Girar ›</button><button data-c="p">Aproximar</button><button data-c="l">Afastar</button></div><p class="t">' + (globalThis.TOQUE5J ? 'Arraste fora do painel para girar.' : 'Arraste fora do painel para girar; a rodinha do mouse aproxima.') + '</p>', liga: e => e.onclick = b => { const c = b.target.closest('button')?.dataset.c; if (c == 'e') OLHAR.gira(-.6); else if (c == 'd') OLHAR.gira(.6); else if (c) OLHAR.aproxima(c == 'p' ? .82 : 1.22); } };
    const mudancas = () => Object.keys(n).filter(k => n[k] !== (k == 'neon' ? M0.neon || '' : C.MODS[k].cor ? C0[k] : M0[k] ?? C.MODS[k].pad ?? (k == 'roda' ? 1 : k == 'vidro' ? .35 : 0))).map(k => { const m = C.MODS[k]; return `${m.n}: ${m.op ? m.op[n[k]] : m.cor ? 'nova cor' : k == 'pol' ? 'aro ' + n[k] : k == 'vidro' || k == 'roda' || k == 'tala' ? round(n[k] * 100) + '%' : k.startsWith('camb') ? n[k] + '°' : (n[k] * 100).toFixed(0) + ' cm'}`; });
    const compra = async () => { const r = await ctx.pede('oficina', { pt: p.id, placa: v.placa, mods: n, conserta: cons }); if (r.ok && r.esperando) return TELA.menu(); if (r.ok) { pago = 1; TELA.menu(); SOM.toca('trava'); SOM.toca('ferramenta'); } else { confirma = 0; pinta(); } };
    const pinta = () => {
      const carro = v.cat.classe == 'carro', abas = [...ABAS.filter(([k]) => carro || !['corpo', 'dentro', 'prot'].includes(k)), ctx.vip && ['vip', 'VIP']].filter(Boolean);
      const itens = confirma ? [{ p: `Confirma a compra por ${rs(tot)}?` }, { html: `<ul>${[...mudancas(), cons ? 'Conserto' : ''].filter(Boolean).map(q => `<li>${q}</li>`).join('')}</ul>` },
        { html: `<button class="l p"><span>Confirmar compra</span><em style="color:inherit" data-tot>${rs(tot)}</em></button>`, liga: e => e.onclick = compra }, { n: 'Voltar', f: () => { confirma = 0; pinta(); } }]
        : [MULTIMIDIA.item(v), { abas, v: aba, f: k => { aba = k; antes = 0; aplica(); OLHAR.foca({ cores: '', corpo: '', susp: 'roda', dentro: 'vidro', motor: 'motor', prot: 'blind' }[k] ?? ''); pinta(); } },
          camera, { n: antes ? 'Mostrando como estava — ver com as mudanças' : 'Comparar: ver como estava antes', on: antes, f: () => { antes = antes ? 0 : 1; aplica(); pinta(); } },
          ...(aba == 'vip' ? VIP.carro(Object.assign(v, { depois: pinta })) : []),
          ...(G[aba] || []).filter(k => (carro || !SO_CARRO.includes(k) && !C.MODS[k].carro) && !(C.MODS[k].carro && v.cat.pesado && k != 'blind')).map(opcoes),
          (v.d.dano > 1 || v.d.pn || v.d.janelas?.length || v.d.furos?.length) && { n: v.d.pn ? 'Consertar também, com os pneus' : 'Consertar também', d: v.d.pn ? 'Pneu furado: ' + PNEUS.nomes(v).join(', ') : '', on: cons, f: () => { cons = cons ? 0 : 1; OLHAR.foca(!cons ? '' : !v.d.pn ? 'conserto' : v.d.pn & 3 ? 'roda' : 'pneuT'); conta(); pinta(); } },
          { html: `<button class="l p"><span>Fazer o serviço</span><em style="color:inherit" data-tot>${rs(tot)}</em></button>`, liga: e => e.onclick = async () => { await conta(); if (!mudancas().length && !cons) return TELA.aviso('Escolha alguma mudança.', 'mau'); confirma = 1; antes = 0; aplica(); pinta(); } }];
      TELA.menu({ id: 'ofi', t: p.lugar, sub: `${v.cat.nome}, ${v.placa}. Dano ${round(v.d.dano)}%.`, aoFechar: () => { if (!pago) { v.d.mods = M0; v.d.cor = C0; VEICULOS.enfeita(v); } S = null; ctx.fechou(); OLHAR.fecha(); }, itens });
    };
    S = { v, muda, pinta }; OLHAR.abre(v); pinta();
  }
  return { abre, ABAS, G, get S() { return S; } };
})();
if (typeof module !== 'undefined') module.exports = PERSONALIZA;
