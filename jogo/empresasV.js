// Telas do dono do cassino e da boate, a bilheteria e as portas dos salões. Nenhuma conta é feita aqui: tudo vem do servidor.
var EMPRESASV = (() => {
  const { hypot, abs, max, min } = Math, rs = v => TELA.rs(v), esc = v => TELA.esc(v), pede = (op, d) => REDE.pede('emp', { op, ...d }), ch = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), T3 = THREE, EST = {}, G = [];
  const hora = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), num = v => (+v || 0).toLocaleString('pt-BR'), quer = v => { let s = String(v ?? '').trim(); if (/,/.test(s) || /^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); const n = s === '' ? NaN : +s; return Number.isFinite(n) ? n : NaN; };
  let D = null, raiz = null, css = null; // D: último painel recebido
  const estilo = () => { if (css) return; css = document.createElement('style'); css.textContent = `.eP{display:grid;gap:12px}.eP h3{margin:2px 2px 0!important}.eS{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px 15px 11px;border-radius:12px;background:rgba(255,184,0,.09);border:1px solid rgba(255,184,0,.34)}.eS small,.eC small{display:block;color:var(--t2);font-size:13px;line-height:1.3}.eS b{display:block;font-size:31px;line-height:1.1;font-weight:900;font-variant-numeric:tabular-nums}.eS .r{text-align:right;max-width:330px}.eC{display:grid;grid-template-columns:repeat(auto-fit,minmax(158px,1fr));gap:7px}.eC>div{padding:9px 12px 7px;border:1px solid var(--li);border-radius:10px;background:rgba(255,255,255,.035)}.eC b{display:block;font-size:18px;line-height:1.25;font-variant-numeric:tabular-nums}.eT{overflow-x:auto}.eT table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:14.5px}.eT th{color:var(--t2);font-weight:600;font-size:13px;text-align:right;padding:3px 7px;white-space:nowrap}.eT td{text-align:right;padding:6px 7px 4px;border-top:1px solid var(--li);white-space:nowrap}.eT :is(th,td):first-child{text-align:left;padding-left:2px}.eT td:first-child{color:var(--t2)}.eP .mau{color:var(--mau)}.eP .bom{color:#3ecf7a}.eH{display:grid}.eH div{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:10px;padding:6px 2px 4px;border-top:1px solid var(--li);font-size:14.5px;line-height:1.3}.eH i{font-style:normal;color:var(--t2)}.eH small{display:block;color:var(--t2);font-size:13px}.eH b{white-space:nowrap}.eB{display:flex;gap:7px;flex-wrap:wrap}.eB button{flex:1;white-space:nowrap}.eI{display:grid;gap:4px;justify-items:center;text-align:center;padding:16px 14px 12px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--c1) 34%,#07070c),color-mix(in srgb,var(--c2) 30%,#07070c));border:1px solid var(--c1)}.eI img{width:min(100%,300px);height:62px;object-fit:contain;filter:drop-shadow(0 0 9px var(--c1))}.eI b{font-size:40px;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums}.eI small{font-size:14px;color:#e3e6ea}.eM{margin:2px;color:var(--mau);font-weight:700;min-height:0}.eM:empty{display:none}.eN{display:grid;grid-template-columns:1fr 1fr;gap:7px}.eN button{display:grid!important;text-align:center;min-height:52px!important}.eN button small{display:block;font-weight:500;font-size:13px}.eN .on small{color:#3a2a00}.aJ{display:grid;grid-template-columns:minmax(0,1fr) 236px;gap:4px 14px;align-items:center;padding:9px 12px 8px;border:1px solid var(--li);border-radius:10px;background:rgba(255,255,255,.035)}.aJ b{font-size:15.5px;line-height:1.25}.aJ small{display:block;color:var(--t2);font-size:13px;line-height:1.32}.aJ .cx{display:flex;align-items:center;gap:6px}.aJ .cx span{color:var(--t2);font-size:14px;min-width:26px}.aJ input{min-width:0;width:100%;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}.aJ .es{grid-column:1/-1;font-size:13px;color:#3ecf7a}.aJ .es.mau{color:var(--mau)}.aJ .es:empty{display:none}.aJ button{flex:none;min-height:0!important;padding:4px 9px 2px!important;font-size:12.5px!important}@container (max-width:560px){.aJ{grid-template-columns:1fr}.eS .r{text-align:left}}`; document.head.append(css); };
  // nome e cores da casa, os mesmos do letreiro lá de dentro
  const logos = {}; function marca(u) { if (logos[u]) return logos[u]; const v = SALAS.V.find(q => q.nome == u); let img = ''; try { const f = ARTESALAS.folha(), q = v.u.nomeU.value, x = q.x * f.width, y = q.y * f.height, w = (q.z - q.x) * f.width, h = (q.w - q.y) * f.height, c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.getContext('2d').drawImage(f, x, y, w, h, 0, 0, c.width, c.height); img = c.toDataURL(); } catch { } return logos[u] = { c: v?.D.p || ['#ffb800', '#6a7078'], img }; }
  const topo = (u, meio, pe) => { const m = marca(u); return `<div class="eI" style="--c1:${m.c[0]};--c2:${m.c[1]}">${m.img ? `<img src="${m.img}" alt="${esc(u)}">` : `<h3>${esc(u)}</h3>`}${meio}${pe ? `<small>${esc(pe)}</small>` : ''}</div>`; };
  // ---------- bilheteria ----------
  async function bilheteria(p) { const r = await REDE.pede('ingresso', { op: 'ver', pt: p.id }); if (!r.ok) return TELA.resp(r); estilo(); if (r.meu || r.seg || r.adm) return TELA.menu({ id: 'ingresso', t: 'Ingresso da boate', sub: r.u, itens: [{ html: topo(r.u, `<b>${r.meu ? 'Entrada livre' : r.seg ? 'Ingresso válido' : 'Entrada livre'}</b>`, r.meu ? 'A casa é sua.' : r.seg ? `Vale por mais ${tempo(r.seg)}. Pode sair e entrar de novo.` : 'Administração em serviço.') }, r.meu && { n: 'Abrir o painel da boate', k: 'p', f: () => abre(r.u) }, { n: 'Fechar', f: () => TELA.menu() }].filter(Boolean) });
    let meio = r.banco >= r.v || r.din < r.v ? 'banco' : 'din', indo = 0; const k = ch(); /* uma janela, um número: clicar duas vezes ou repetir por rede ruim não cobra de novo */
    const diz = t => { const e = document.querySelector('#menu .eM'); if (e) e.textContent = t; };
    TELA.menu({ id: 'ingresso', t: 'Ingresso da boate', sub: r.u, itens: [{ html: topo(r.u, `<small>Valor do ingresso</small><b>${rs(r.v)}</b>`, `Vale por ${tempo(r.val * 60)}, com entrada na área VIP. Dá para sair e voltar.`) }, { h: 'Forma de pagamento' },
      { html: `<div class="eN"><button data-m="banco">Banco<small>Saldo: ${rs(r.banco)}</small></button><button data-m="din">Dinheiro<small>Em mãos: ${rs(r.din)}</small></button></div>`, liga: e => { const poe = () => { for (const b of e.querySelectorAll('button')) b.classList.toggle('on', b.dataset.m == meio), b.style.background = b.dataset.m == meio ? 'var(--ac)' : '', b.style.color = b.dataset.m == meio ? '#1a1200' : ''; }; poe(); e.onclick = q => { const b = q.target.closest('button'); if (!b) return; SOM.toca('clique'); meio = b.dataset.m; diz(''); poe(); }; } }, { html: '<p class="eM" role="alert"></p>' },
      { n: 'Comprar ingresso', k: 'p', v: rs(r.v), f: async () => { if (indo) return; indo = 1; const q = await REDE.pede('ingresso', { op: 'compra', pt: p.id, v: r.v, meio, ch: k }); indo = 0; if (q.ok) { TELA.menu(); SOM.toca('dinheiro'); return TELA.resp(q); } SOM.toca('erro'); if (q.v && q.v != r.v) { TELA.resp(q); return bilheteria(p); } diz(q.msg); } }, { n: 'Cancelar', f: () => TELA.menu() },
      r.livre && { h: 'Esta boate está à venda' }, r.livre && { n: 'Comprar a boate', d: 'Receba pelos ingressos e pelas vendas do bar', v: rs(r.livre), f: () => compra({ u: r.u, t: 'boa', valor: r.livre, tem: r.banco + r.din }, () => bilheteria(p)) }].filter(Boolean) }); }
  const tempo = s => { const m = max(1, Math.ceil(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}`; };
  // ---------- compra ----------
  function compra(m, volta) { const k = ch(); let indo = 0; TELA.menu({ id: 'empCompra', t: m.t == 'cas' ? 'Comprar o cassino' : 'Comprar a boate', sub: m.u, volta, itens: [{ html: topo(m.u, `<b>${rs(m.valor)}</b>`, '') }, { p: m.t == 'cas' ? 'A conta recebe uma parte do resultado das apostas, descontados os prêmios. Se houver prejuízo, a reserva cobre as perdas e precisa ser recomposta antes de novos repasses.' : 'A boate recebe pelos ingressos e pela venda de bebidas e porções no bar. O salário sai do caixa da boate.' }, { p: `Você tem ${rs(m.tem)} contando banco e dinheiro.` }, { n: 'Confirmar a compra', k: 'p', v: rs(m.valor), f: async () => { if (indo) return; indo = 1; const r = await pede('compra', { u: m.u, v: m.valor, ch: k }); indo = 0; TELA.resp(r); if (r.ok) { SOM.toca('dinheiro'); abre(m.u); } } }, { n: 'Cancelar', f: volta }] }); }
  // balcão da gerência: o dono vê o painel; os outros, só se está à venda
  async function painel(p) { const r = await pede('ver', { pt: p.id }); if (!r.ok) return TELA.resp(r); estilo(); if (r.m.meu) return pinta(r.m); const m = r.m, casa = m.t == 'cas' ? 'cassino' : 'boate', art = m.t == 'cas' ? 'O' : 'A'; TELA.menu({ id: 'empPub', t: m.u, sub: 'Gerência', itens: [{ html: topo(m.u, `<b style="font-size:26px">${m.donoN ? esc(m.donoN) : rs(m.valor)}</b>`, m.donoN ? `Dono ${m.t == 'cas' ? 'do cassino' : 'da boate'}` : 'À venda') }, m.t == 'cas' && { p: `Nas mesas entre jogadores, a casa fica com ${num(m.rake)}% de cada pote.` }, m.donoN ? { p: `${art} ${casa} já tem dono. Só essa pessoa abre o painel e pode vender.` } : { n: `Comprar ${art.toLowerCase()} ${casa}`, k: 'p', v: rs(m.valor), f: () => compra(m, () => painel(p)) }].filter(Boolean) }); }
  // ---------- painel do dono ----------
  async function abre(u, adm) { const r = await pede('ver', { u, adm: adm ? 1 : 0 }); if (!r.ok) return TELA.resp(r); estilo(); if (!r.m.meu && !r.m.adm) return TELA.aviso('Só o dono abre este painel.', 'mau'); pinta(r.m); }
  const cor = v => `<span class="${v < 0 ? 'mau' : v > 0 ? 'bom' : ''}">${v < 0 ? '-' : ''}${rs(abs(v))}</span>`, lucro = (m, q) => m.t == 'cas' ? q.ap - q.pr + q.rake : q.resultado, cartao = (n, v, d) => `<div><small>${n}</small><b>${v}</b>${d ? `<small>${d}</small>` : ''}</div>`, histo = (l, vazio) => `<div class="eH">${l.length ? l.map(q => `<div><i>${hora(q.t)}</i><span>${esc(q.n)}${q.d ? `<small>${esc(q.d)}</small>` : ''}</span><b>${q.v}</b></div>`).join('') : `<div><i></i><span>${vazio}</span><b></b></div>`}</div>`;
  const SECOES = { topo: m => `<div class="eS"><div><small>Saldo disponível</small><b>${rs(m.disp)}</b></div><div class="r"><small>${m.preso ? `Na conta: ${rs(m.conta)}. ${rs(m.preso)} ficam presos enquanto há partida aberta ou prejuízo no período.` : !m.meu ? 'Conta da empresa.' : m.t == 'cas' ? 'Conta da empresa. O que você retira vai para o seu banco.' : 'Conta da boate. O que você retira vai para o seu banco.'}</small></div></div>`,
    tot: m => { const L = [['Hoje', m.hoje], ['Esta semana', m.sem], ['Este mês', m.mes], ['Desde o começo', m.ger]]; return `<h3>Faturamento</h3><div class="eT"><table>` + (m.t == 'cas' ? `<tr><th></th><th>Faturamento</th><th>Apostas</th><th>Prêmios pagos</th><th>Comissão</th><th>Lucro líquido</th><th>Partidas</th></tr>` + L.map(([n, q]) => `<tr><td>${n}</td><td>${rs(q.ap + q.rake)}</td><td>${rs(q.ap)}</td><td>${rs(q.pr)}</td><td>${rs(q.rake)}</td><td>${cor(lucro(m, q))}</td><td>${num(q.n)}</td></tr>`).join('') : `<tr><th></th><th>Entradas</th><th>Bilheteria</th><th>Parte do bar</th><th>Despesas e taxas</th><th>Resultado</th></tr>` + L.map(([n, q]) => `<tr><td>${n}</td><td>${num(q.iq)}</td><td>${rs(q.iv)}</td><td>${rs(q.bar)}</td><td>${rs(q.despesas)}</td><td>${cor(lucro(m, q))}</td></tr>`).join('')) + '</table></div>'; },
    renda: m => '<div class="eC">' +
      cartao('Salário do dono', rs(m.salDono), 'A cada 10 min em serviço, se houver saldo disponível na empresa') +
      (m.t == 'cas' ? cartao('Repasse de hoje', rs(m.hoje.par), 'A reserva cobre as perdas antes de novos repasses')
        : cartao('Bilheteria líquida hoje', rs(m.hoje.iv - m.hoje.it), num(100 - m.taxa) + '% de cada ingresso') +
          cartao('Bar hoje', rs(m.hoje.bar), num(m.bar) + '% das vendas antes do imposto')) + '</div>',
    per: m => { if (m.t != 'cas') return ''; const p = m.per; return `<h3>Período em andamento</h3><div class="eC">${p.ini ? cartao('Resultado até agora', cor(p.liq), 'Fecha às ' + new Date(Date.now() + p.falta * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) + cartao('Apostas', rs(p.ap)) + cartao('Prêmios', rs(p.pr)) + cartao('Comissão das mesas', rs(p.rake)) : cartao('Resultado até agora', rs(0), `Começa na próxima partida e fecha em ${num(p.min)} min`)}</div>`; },
    car: m => `<h3>${m.t == 'cas' ? 'Contas da casa' : 'A casa agora'}</h3><div class="eC">` + (m.t == 'cas' ? cartao('Reserva financeira', rs(m.res), `Mínimo: ${rs(m.resMin)}`) + cartao('Prejuízo a cobrir', m.prej ? `<span class="mau">${rs(m.prej)}</span>` : rs(0), 'Sai do próximo lucro') + cartao(m.meu ? 'Sua participação' : 'Participação do dono', num(m.parte) + '%', `Do lucro, até somar ${rs(m.cred)}. Esse limite sobe a cada partida`) + cartao('Comissão das mesas', num(m.rake) + '%', 'De cada pote entre jogadores') + cartao('Já recebido pelos donos', rs(m.ger.par)) + cartao('Jogadores presentes', num(m.gente)) : cartao('Valor do ingresso', rs(m.preco), `De ${rs(m.min)} a ${rs(m.max)}`) + cartao('Clientes presentes', num(m.gente)) + cartao('Ingressos valendo agora', num(m.ativos), `Cada um vale ${tempo(m.val * 60)}`) + cartao('Lucro disponível', rs(m.disp), `Taxa da cidade: ${num(m.taxa)}%`)) + '</div>',
    ven: m => m.t == 'boa' ? '<h3>Ingressos vendidos</h3>' + histo(m.vendas.map(q => ({ t: q.t, n: q.n, d: 'Pago com ' + q.obs, v: rs(q.v) })), 'Nenhum ingresso vendido ainda.') : '',
    his: m => `<h3>${m.t == 'cas' ? 'Histórico de movimentações' : 'Histórico de retiradas e negócios'}</h3>` + histo(m.hist.map(q => ({ t: q.t, n: q.n + (q.k == 'transf' || q.k == 'venda' ? (q.para ? ' para ' + q.para : '') : q.k == 'compra' ? ' por ' + q.de : ''), d: q.k == 'fecho' ? q.obs : q.k == 'retirada' ? 'Para o banco de ' + q.para : q.obs, v: q.k == 'fecho' ? cor(q.v) : rs(q.v) })), 'Nada aconteceu ainda.') };
  function atual(m) { D = m; if (!raiz) return; for (const k in SECOES) { const e = raiz.querySelector(`[data-s=${k}]`), h = SECOES[k](m); if (e && e._h !== h) { e._h = h; e.innerHTML = h; e.hidden = !h; } } }
  function pinta(m) { D = m; TELA.menu({ id: 'empresa', larga: 1, t: m.u, sub: m.dono ? 'De ' + m.donoN : 'Sem dono', aoFechar: fechou, itens: [{ html: '<div class="eP">' + Object.keys(SECOES).map(k => `<div data-s="${k}"></div>`).join('') + '</div>', liga: e => { raiz = e; atual(m); } }], pe: m.meu ? [{ html: `<div class="eB"><button class="p" data-b="retirar">Retirar lucros</button><button data-b="turno">${JOGO.E.serv?.u === m.u ? 'Encerrar serviço' : 'Entrar em serviço'}</button><button data-b="midia">Multimídia</button><button data-b="vip">Camarim VIP</button><button data-b="tablet">Equipe e contas</button>${m.t == 'boa' ? '<button data-b="preco">Mudar o ingresso</button>' : ''}<button data-b="vender">Vender</button><button data-b="passar">Transferir</button></div>`, liga: e => e.onclick = q => { const b = q.target.closest('[data-b]'); if (!b) return; SOM.toca('clique'); BOT[b.dataset.b](D); } }] : null }); }
  const fechou = () => { raiz = null; pede('fim'); };
  // confirmação que manda uma vez só, mesmo com clique duplo
  function confirma(m, t, txt, bot, op, d, k = 'p') { const n = ch(); let indo = 0; TELA.menu({ id: 'empConf', t, sub: m.u, volta: () => abre(m.u), itens: [...txt.map(p => ({ p })), { n: bot, k, f: async () => { if (indo) return; indo = 1; const r = await pede(op, { u: m.u, ch: n, ...d }); indo = 0; TELA.resp(r); if (r.ok && op == 'retira') SOM.toca('dinheiro'); if (r.ok && op == 'vende') { SOM.toca('dinheiro'); return TELA.menu(); } if (r.ok || op != 'oferta') abre(m.u); } }, { n: 'Cancelar', f: () => abre(m.u) }] }); }
  const BOT = {
    midia(m) { MULTIMIDIA.abre('s:'+m.u,m.u); },
    async vip(m) {
      const r = await pede('camarim', { u: m.u });
      if (r.ok) TELA.menu();
      TELA.resp(r);
    },
    async turno(m) {
      if (JOGO.E.serv && JOGO.E.serv.u !== m.u) return TELA.aviso('Encerre o expediente anterior primeiro.', 'mau');
      const r = await REDE.pede('negServico', { u: m.u });
      if (r.ok) TELA.menu();
      TELA.resp(r);
    },
    tablet(m) { TELA.menu(); FIRMAV.abre(m.u); },
    async retirar(m) { if (m.disp < 1) return TELA.aviso(m.preso ? 'O dinheiro da conta está preso enquanto há partida aberta.' : 'A conta está vazia.', 'mau'); const q = await TELA.pede('Retirar lucros', [['v', 'Quanto retirar', String(m.disp), { tipo: 'number' }]], 'Continuar', `Disponível: ${rs(m.disp)}`); if (!q) return abre(m.u); const v = quer(q.v); if (!(v >= 1)) { TELA.aviso('Digite um valor.', 'mau'); return abre(m.u); } confirma(m, 'Retirar lucros', [`${rs(v)} saem da conta da empresa e vão para o seu banco.`], 'Retirar ' + rs(v), 'retira', { v }); },
    async preco(m) { const q = await TELA.pede('Valor do ingresso', [['v', `De ${rs(m.min)} a ${rs(m.max)}`, String(m.preco), { tipo: 'number' }]], 'Salvar', `Hoje: ${rs(m.preco)}`); if (!q) return abre(m.u); const r = await pede('preco', { u: m.u, v: quer(q.v) }); TELA.resp(r); abre(m.u); },
    vender(m) { TELA.menu({ id: 'empVende', t: 'Vender', sub: m.u, volta: () => abre(m.u), itens: [{ p: m.t == 'cas' ? 'O saldo da conta vai para o seu banco. A reserva e o prejuízo ficam com o cassino.' : 'O saldo da conta vai para o seu banco. Os ingressos já vendidos continuam valendo.' }, { n: 'Vender para a cidade', d: `${num(m.volta)}% do preço de compra. Na hora`, v: rs(m.cidade), f: () => confirma(m, 'Vender para a cidade', [`Você recebe ${rs(m.cidade)} no banco, mais o saldo da conta.`, 'Depois disso você não é mais dono. Não dá para desfazer.'], 'Vender por ' + rs(m.cidade), 'vende', { v: m.cidade }, 'm') }, { n: 'Vender para um jogador', d: 'Você escolhe o valor. A pessoa precisa aceitar', f: async () => { const q = await TELA.pede('Vender para um jogador', [['cpf', 'CPF de quem compra'], ['v', 'Valor', '', { tipo: 'number' }]], 'Continuar', m.u); if (!q) return abre(m.u); const v = quer(q.v); confirma(m, 'Vender para um jogador', [`Oferecer ${m.u} por ${rs(v || 0)} para o CPF ${q.cpf || '-'}.`, 'A pessoa tem 1 minuto para aceitar. O dinheiro cai no seu banco na mesma hora.'], 'Mandar a oferta', 'oferta', { k: 'venda', cpf: String(q.cpf || '').trim(), v }); } }] }); },
    async passar(m) { const q = await TELA.pede('Transferir', [['cpf', 'CPF de quem vai receber']], 'Continuar', m.u); if (!q) return abre(m.u); confirma(m, 'Transferir sem cobrar', [`Passar ${m.u} para o CPF ${q.cpf || '-'}, de graça.`, 'A pessoa precisa aceitar. O saldo da conta vai para o seu banco e você deixa de ser dono.'], 'Mandar o pedido', 'oferta', { k: 'transf', cpf: String(q.cpf || '').trim() }, 'm'); } };
  REDE.quando('emp', m => { if (m.fim) { if (TELA.menuOn?.id == 'empresa') { TELA.menu(); TELA.aviso('Este lugar mudou de dono.'); } return; } if (raiz && TELA.menuOn?.id == 'empresa' && D?.u == m.m.u) atual(m.m); });
  // caiu a rede com o painel aberto: na volta pergunta de novo ao servidor, que pode ter outro dono
  REDE.quando('voltou', () => { if (raiz && TELA.menuOn?.id == 'empresa') { const m = D; TELA.menu(); abre(m.u, m.adm); } });
  // ---------- celular ----------
  async function minhas() { const r = await pede('minhas'); return r.ok ? r.l.map(q => ({ n: q.u, d: `Você é dono. Conta da empresa: ${rs(q.conta)}`, f: () => abre(q.u) })) : []; }
  // ---------- administração ----------
  async function nomear(p, volta, tipo) {
    const adm = dados => REDE.pede('firma', { op: 'adm', ...dados });
    const r = await adm({});
    if (!r.ok) return TELA.resp(r);
    const lista = () => nomear(p, volta, tipo);
    const locais = r.l.filter(u => (!tipo || u.t === tipo) &&
      (u.u === PLANTA.MASTER || u.t === 'cassino' || u.t === 'boate'));
    function confirma(u) {
      const retirar = u.dono === p.cpf;
      const aviso = u.dono ? 'O saldo disponível será transferido para o banco de ' + u.donoN + '.' : 'A casa está sem dono.';
      let enviando = false;
      TELA.menu({ t: PLANTA.nomeLocal(u.u), sub: p.nome, volta: lista, itens: [
        { p: aviso }, { n: retirar ? 'Retirar a posse' : 'Nomear ' + p.nome, k: u.dono ? 'm' : 'p', f: async () => {
          if (enviando) return;
          enviando = true;
          const q = await adm({ k: retirar ? 'tira' : 'nomeia', q: p.cpf, u: u.u, anterior: u.dono });
          TELA.resp(q);
          if (q.ok) TELA.aviso(retirar ? 'Posse retirada.' : p.nome + ' assumiu ' + PLANTA.nomeLocal(u.u) + '.', 'bom');
          lista();
        } }, { n: 'Cancelar', f: lista }
      ] });
    }
    TELA.menu({ t: 'Empregos • Proprietários', sub: p.nome, volta, itens: locais.map(u => ({
      n: u.u === PLANTA.MASTER ? 'Banqueiro • Banco Master' : u.u, d: u.dono ? 'Dono atual • ' + u.donoN : 'Sem dono', v: u.dono === p.cpf ? 'Retirar' : u.dono ? 'Transferir' : 'Nomear', f: () => confirma(u)
    })) });
  }
  async function adm(volta) { const r = await pede('adm'); if (!r.ok) return TELA.resp(r); TELA.menu({ id: 'admEmp', larga: 1, t: 'Cassinos e boates', sub: 'Preços, parte do dono e limites ficam em Ajustes', volta, itens: r.l.map(u => ({ n: u.u, d: u.dono ? 'De ' + u.donoN : 'Sem dono', v: u.dono ? rs(u.conta) : '', f: () => TELA.menu({ id: 'admEmp1', t: u.u, sub: u.dono ? 'De ' + u.donoN : 'Sem dono', volta: () => adm(volta), itens: [{ n: 'Ver as contas', k: 'p', f: () => abre(u.u, 1) }, { n: 'Passar a posse', d: 'Pelo CPF', f: async () => { const q = await TELA.pede('Passar a posse', [['cpf', 'CPF do novo dono']], 'Passar', u.u); if (q) TELA.resp(await pede('adm', { k: 'posse', u: u.u, cpf: q.cpf })); adm(volta); } }, u.dono && { n: 'Tirar o dono', k: 'm', d: 'O saldo da conta vai para o banco dele', f: async () => { TELA.resp(await pede('adm', { k: 'livre', u: u.u })); adm(volta); } }, { n: 'Marcar no mapa', f: () => { TELA.menu(); JOGO.marcar(u.x, u.z, u.u); } }].filter(Boolean) }) })) }); }
  // todos os ajustes numa tela só: escreveu e saiu do campo (ou Enter), está gravado
  function ajustes(l) { estilo(); const uni = q => q.un == 'R$' ? 'R$' : q.un || '', val = (q, v) => q.un == 'R$' ? rs(v) : num(v) + (q.un ? (q.un == '%' ? '' : ' ') + q.un : ''); return l.flatMap(g => [{ h: g.n }, ...g.l.map(q => ({ html: `<label class="aJ"><span><b>${esc(q.n)}</b><small>${q.d ? esc(q.d) + ' ' : ''}De ${val(q, q.de)} a ${val(q, q.a)}. De fábrica: ${val(q, q.v)}.</small></span><span class="cx"><span>${esc(uni(q))}</span><input inputmode="decimal" value="${num(q.at)}" aria-label="${esc(q.n)}"><button type="button" title="Voltar ao valor de fábrica">Fábrica</button></span><span class="es" role="status"></span></label>`, liga: e => { const x = e.querySelector('input'), s = e.querySelector('.es'), b = e.querySelector('button'); let at = q.at; const ve = () => { b.style.visibility = at == q.v ? 'hidden' : ''; }, grava = async v => { if (v === at) { x.value = num(at); return; } const r = await REDE.pede('ajustes', { op: 'muda', g: g.g, k: q.k, v }); s.className = 'es' + (r.ok ? '' : ' mau'); s.textContent = r.ok ? 'Salvo. Já está valendo.' : r.msg || 'Não deu para salvar.'; if (r.ok) at = v; x.value = num(at); ve(); SOM.toca(r.ok ? 'clique' : 'erro'); }; ve(); x.onkeydown = k => { k.stopPropagation(); if (k.key == 'Enter') x.blur(); if (k.key == 'Escape') { x.value = num(at); x.blur(); } }; x.onkeyup = k => k.stopPropagation(); x.onchange = () => { const v = quer(x.value); if (x.value.trim() === '' || !Number.isFinite(v)) { s.className = 'es mau'; s.textContent = 'Digite um número.'; x.value = num(at); return; } grava(v); }; b.onclick = k => { k.preventDefault(); grava(q.v); }; } }))]); }
  // ---------- porta da boate: balcão da bilheteria e cancela que desce para o chão quando a pessoa pode entrar ----------
  function malha(fn) { const K = MODELOS.K, a = new K.Malha(); K.novo(); const o = K.alvo(a); fn(K); K.alvo(o); return VISUAL.geo(a); }
  // Uma malha estática por camarim, com as mesmas medidas do controle de acesso no servidor.
  function cobertura(o, tipo, caixa, mat, cs) {
    const v = PLANTA.camarins[tipo], w = v.largura, d = v.fundo, a = w/2, b = d/2;
    const P = PREDIOS, { bx, ob } = P.F, ouro = P.cr('#cb9e56',.25,.84);
    const esc = P.cr('#151620',.34,.3), preto = P.cr('#080b12',.16,.5), luz = P.LED('#ffe4ae');
    const veludo = P.cr(tipo === 'cassino' ? '#732439' : '#45326f',.85,.02);
    const geo = malha(({ haste }) => {
      const bloco = (x,y,z,l,h,f,m) => {
        bx(x,y,z,l,h,f,m);
        caixa(v.x+x,v.h-.12+y+h/2,v.z+z,l/2,h/2,f/2);
      };
      bloco(0,-.12,0,w,.12,d,P.PISO('#27202a',.24));
      bloco(0,3.7,0,w+.14,.15,d+.14,esc);
      for (const s of [-1,1]) {
        bloco(s*(a-.07),0,0,.14,3.7,d,esc);
        bloco(0,0,s*(b-.07),w-.28,3.7,.14,esc);
        bx(s*(a-.21),3.62,0,.055,.055,d-.32,P.LED(cs[0]));
        bx(0,3.62,s*(b-.21),w-.32,.055,.055,luz);
        bx(0,3.48,s*(b+.01),w,.04,.035,P.LED(cs[0]));
        bx(s*(a+.01),3.48,0,.035,.04,d,P.LED(cs[0]));
        for(let i=-3;i<=3;i++) bx(s*(a-.145),0,i*.88,.035,3.56,.05,ouro);
      }
      // Penteadeira, espelho fumê com lâmpadas e duas araras com cabides.
      bloco(0,0,-b+.55,2.36,.87,.8,preto);
      bx(0,.87,-b+.55,2.42,.07,.84,ouro);
      bx(0,1.04,-b+.17,2.38,1.91,.06,ouro);
      bx(0,1.10,-b+.21,2.24,1.78,.04,P.cr('#77959f',.08,.92));
      for (const s of [-1,1]) {
        for (let i=0;i<6;i++) ob(s*1.03,1.19+i*.30,-b+.255,.109,.11,.09,luz,.04);
        const x = s*(a-.86);
        bloco(x,0,-b+.56,1.17,.16,.76,preto);
        for (const i of [-1,1]) bx(x+i*.54,.16,-b+.56,.04,2.18,.04,ouro);
        bx(x,2.3,-b+.56,1.13,.04,.04,ouro);
        for(let i=-2;i<=2;i++) {
          const q=x+i*.18, tecido = P.cr(['#1b3441','#b8a37d','#e5ddd1','#733944','#30303a'][i+2],.8,.05);
          haste([q,2.31,-b+.56],[q,2.06,-b+.56],.014,ouro,5);
          ob(q,.67,-b+.56,.155,1.42,.53,tecido,.05);
        }
      }
      P.letra('CAMARIM VIP',0,3.09,-b+.19,.28,'#ffe2a1',{max:2.6});
      P.letra('VIP',0,1.54,b+.025,.72,cs[0],{max:2.8});
      // Sofá, mesa lateral e porta do elevador.
      bloco(-a+.73,0,.28,1,.47,2.89,veludo);
      ob(-a+.35,.46,.28,.24,.68,2.9,veludo,.07);
      for (const s of [-1,1]) ob(-a+.73,.45,.28+s*1.35,1,.28,.21,veludo,.06);
      bloco(a-.79,0,.45,.77,.64,1.54,preto);
      bx(a-.79,.64,.45,.8,.048,1.57,ouro);
      bx(0,.006,0,2.6,.018,3.74,veludo);
      for (const s of [-1,1]) {
        bx(s*.53,0,b-.175,1.04,2.62,.05,preto);
        bx(s*1.08,0,b-.21,.047,2.7,.05,P.LED(cs[1]));
      }
      bx(0,2.67,b-.21,2.19,.04,.05,ouro);
      P.letra('SALÃO',0,2.86,b-.19,.2,'#ffd695',{ry:Math.PI});
    });
    const sala = new T3.Mesh(geo,mat);
    sala.position.set(v.x,v.h-.12,v.z);
    sala.receiveShadow = true;
    o.add(sala);
  }
  // Portas duplas de correr. Cada folha ocupa só o trecho ainda fechado do vão na grade de colisão.
  function liga(cena) {
    if (G.length) return;
    const P = PREDIOS, mat = P.mats()[0], { bx } = P.F, FE = P.cr('#17181d', .4, .5), OU = P.cr('#d7ab5c', .27, .88);
    for (const p of DADOS.pontos) {
      if (!p.pos || !['cassino', 'boate'].includes(p.k)) continue;
      const cas = p.k === 'cassino', [x, y, z, ry] = p.pos, c = Math.cos(ry), s = Math.sin(ry);
      const Z = cas ? 6.89 : 10.72, L = cas ? 2.80 : 2.2, H = cas ? 4.35 : 3.56;
      const cs = cas ? ['#ffd489', '#fff3cd'] : p.n === 'Boate Cais 9' ? ['#ff773f', '#4cdcff'] : ['#ea4bb2', '#89eaff'];
      const metal = cas ? OU : P.cr('#9e92ba', .21, .82), vidro = P.cr(cas ? '#19282b' : '#141227', .14, .55);
      const caixa = (a, h, b, hx, hy, hz) => FISICA.caixa(x + a*c + b*s, y + .12 + h, z - a*s + b*c, [c,0,s,0,1,0,-s,0,c], hx,hy,hz);
      const o = new T3.Group();
      o.position.set(x, y + .12, z);
      o.rotation.y = ry;
      if (!cas) {
        const fixa = malha(({ em, cx, haste }) => {
          em(2.02, 0, 11.55, 0, () => { bx(0, 0, 0, 1.0, .08, .56, FE); cx(0, .08, 0, .92, .96, .46, P.cr('#101116', .3, .3), { r: .03, n: 1 }); bx(0, .16, .235, .80, .04, .015, P.LED(cs[0])); bx(0, .92, .235, .80, .04, .015, P.LED(cs[1])); cx(0, 1.04, .02, 1.08, .05, .60, OU, { r: .015, n: 1 }); for (const q of [-.47, .47]) haste([q, 1.09, -.16], [q, 2.05, -.16], .022, OU, 8); cx(0, 2.0, -.16, 1.12, .34, .10, P.cr('#101116', .5, .1), { r: .02, n: 1 }); P.letra('Ingressos', 0, 2.09, -.105, .16, '#ffffff', { max: .98 }); em(0, 1.09, .06, 0, () => { bx(-.12, 0, 0, .30, .20, .03, FE); bx(-.12, .02, .017, .26, .15, .006, P.LED(cs[1])); }); });
        });
        const guiche = new T3.Mesh(fixa, mat);
        guiche.castShadow = guiche.receiveShadow = true;
        o.add(guiche);
        caixa(2.02, .55, 11.55, .54, .55, .30);
      }
      const folhas = [-1, 1].map(lado => {
        const geo = malha(({ haste }) => {
          bx(0, 0, 0, L, H, .075, vidro);
          for (const face of [-1, 1]) {
            const b = face * .046;
            for (const i of [-1, 1]) {
              bx(i*(L/2-.035), 0, b, .068, H, .018, metal);
              bx(0, i < 0 ? .04 : H-.15, b, L-.14, .11, .018, metal);
              bx(i*(L/2-.16), .24, b, .018, H-.48, .012, P.LED(cs[0]));
              // Diamante bicolor no fumê, com o puxador junto ao encontro das folhas.
              for (const j of [-1, 1]) haste([0, H*.55 + i*H*.29, b], [j*L*.32, H*.55, b], .017, cas ? OU : P.LED(cs[j>0?1:0]), 6);
            }
            bx(-lado*(L/2-.27), .88, face*.084, .055, 1.18, .10, metal);
            bx(0, .22, b, L-.30, .024, .012, P.LED(cs[1]));
          }
        });
        const mesh = new T3.Mesh(geo, mat);
        mesh.position.set(lado * L/2, 0, Z);
        mesh.receiveShadow = true;
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        o.add(mesh);
        return { mesh, lado, k: caixa(lado*L/2, H/2, Z, L/2, H/2, .071) };
      });
      cobertura(o,p.k,caixa,mat,cs);
      o.traverse(q => q.layers.set(2));
      cena.add(o);
      o.updateMatrixWorld(true);
      G.push({ n: p.n, cas, x, y, z, c, s, o, folhas, Z, L, H, p: 0, aberta: false });
    }
  }
  function quadro(dt, P) {
    for (const g of G) {
      const a = P[0]-g.x, b = P[2]-g.z, d = a*a + b*b;
      g.o.visible = d < 40000;
      if (d > 3600 && !g.p && !g.aberta) continue;
      const x = a*g.c - b*g.s, z = a*g.s + b*g.c - g.Z, y = P[1]-g.y;
      const perto = y > -1 && y < g.H && abs(x) < g.L+.15 && abs(z) < (g.aberta ? 4.1 : 3.15);
      const livre = g.cas || EST[g.n]?.ok || z < -.18 || (g.aberta && z < .62);
      const abrir = !!(perto && livre);
      if (abrir !== g.aberta) {
        g.aberta = abrir;
        if (d < 900) SOM.toca?.('trava', .35);
      }
      const p = abrir ? min(1, g.p + dt*3.6) : max(0, g.p - dt*2.4);
      if (g.p === p) continue;
      g.p = p;
      const curso = g.L*p*p*(3-2*p);
      for (const { mesh, lado, k } of g.folhas) {
        mesh.position.x = lado*(g.L/2 + curso);
        mesh.visible = p < 1;
        mesh.updateMatrix();
        mesh.updateMatrixWorld(true);
        const meio = lado*(g.L + curso)/2;
        k.hx = (g.L-curso)/2;
        k.x = g.x + meio*g.c + g.Z*g.s;
        k.z = g.z - meio*g.s + g.Z*g.c;
      }
    }
  }
  REDE.quando('porta', m => { EST[m.u] = m; });
  const txt = p => EST[p.lugar]?.ok ? 'Bilheteria da boate' : 'Comprar ingresso';
  return { liga, quadro, bilheteria, painel, abre, minhas, adm, nomear, ajustes, txt, EST, G };
})();
