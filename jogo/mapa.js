// Mapa grande do jogo. À direita, a lista de serviços, imóveis e facções. Arrasta, aproxima, procura pelo nome e marca o destino do GPS.
var MAPA = (() => {
  const $ = i => document.getElementById(i), { min, max, abs, hypot, floor, round, PI } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // [chave do desenho, nome do tipo, tipos de lugar]. Só entra em Serviços o que está aqui
  const CAT = [['hospital', 'Hospital', ['hospital','samu']], ['delegacia', 'Polícia', ['delegacia']], ['emprego', 'Emprego', ['empregos', 'empresa', 'bombeiros']], ['garagem', 'Garagem pública', ['garagem']], ['bomba', 'Posto de combustível', ['posto']], ['oficina', 'Oficina', ['oficina', 'lavajato']], ['carros', 'Concessionária', ['concessionaria']], ['loja', 'Mercado', ['mercadinho', 'mercado', 'shopping']], ['farmacia', 'Farmácia', ['farmacia']], ['roupas', 'Loja de roupa', ['roupas']], ['barbearia', 'Barbearia', ['barbearia']], ['banco', 'Banco', ['banco']], ['armas', 'Loja de armas', ['armas']], ['cassino', 'Cassino', ['cassino']], ['boate', 'Boate', ['boate']], ['festa', 'Mirante', ['mirante']], ['lugar', 'Estádio', ['estadio']], ['lugar', 'Parque', ['parque']], ['ilha', 'Ilha', ['ilha']], ['lugar', 'Galpão', ['abandono']], ['transporte', 'Salto de paraquedas', ['torre']], ['transporte', 'Barco e voo', ['marina', 'aeroclube', 'rodoviaria']], ['lugar', 'Imobiliária', ['imobiliaria']], ['lugar', 'Estúdio de tatuagem', ['tatuagem']]];
  // categoria da legenda de cada tipo de lugar (as cores e os ícones ficam em icones.js)
  const DE_TIPO = { hospital: 'hospital', samu: 'hospital', delegacia: 'policia', empregos: 'emprego', empresa: 'empresa', bombeiros: 'servico', garagem: 'garagem', posto: 'posto', oficina: 'oficina', lavajato: 'oficina', concessionaria: 'concessionaria', mercadinho: 'mercado', mercado: 'mercado', shopping: 'mercado', farmacia: 'farmacia', roupas: 'roupas', barbearia: 'barbearia', tatuagem: 'tatuagem', banco: 'banco', armas: 'armas', cassino: 'cassino', boate: 'boate', mirante: 'mirante', estadio: 'lazer', parque: 'lazer', torre: 'lazer', ilha: 'turismo', abandono: 'outros', marina: 'servico', aeroclube: 'servico', rodoviaria: 'servico', imobiliaria: 'servico' };
  // o ponto onde se usa cada lugar (jogo/planta.js): é para lá que a marca e a rota apontam
  const USA = { hospital: 'hospital', samu: 'emprego', delegacia: 'delegacia', empregos: 'agencia', empresa: 'emprego', bombeiros: 'emprego', garagem: 'garagem', posto: 'loja', oficina: 'oficina', lavajato: 'desmanche', concessionaria: 'concessionaria', mercadinho: 'loja', mercado: 'gerencia', shopping: 'gerencia', farmacia: 'loja', roupas: 'roupas', barbearia: 'barbearia', tatuagem: 'tatuagem', banco: 'banco', armas: 'loja', mirante: 'som', estadio: 'gerencia', parque: 'gerencia', torre: 'elevador', marina: 'marina', aeroclube: 'hangar', rodoviaria: 'gerencia', imobiliaria: 'imobiliaria' };
  const CT = () => typeof ICONES !== 'undefined' ? ICONES.CAT : {};
  const ORDEM = ['servico', 'governo', 'policia', 'hospital', 'emprego', 'empresa', 'banco', 'central', 'oficina', 'garagem', 'concessionaria', 'posto', 'roupas', 'barbearia', 'tatuagem', 'armas', 'mercado', 'farmacia', 'lazer', 'boate', 'cassino', 'facA', 'facI', 'venda', 'casas', 'mirante', 'praia', 'turismo', 'outros', 'marcas'];
  const nomeCat = k => k === 'regioes' ? 'Bairros' : k === 'fav' ? 'Favoritos' : k === 'casas' ? 'Minhas propriedades' : k === 'facA' ? 'Facções ativas' : k === 'facI' ? 'Facções inativas' : CT()[k]?.[0] || k;
  const catDe = l => l.g === 'serv' ? l.cat || 'outros' : l.g;
  const ico = l => (l.fac == null && typeof ICONES !== 'undefined' && ICONES.daCategoria(catDe(l))) || HUD.icone(l.ic || l.c);
  // o que o jogador escolheu fica guardado: categorias escondidas, favoritos e marcas dele
  const guardado = () => { try { return JSON.parse(localStorage.getItem('5j.mapa')) || {}; } catch { return {}; } };
  const EU_ = guardado(), escondida = { venda: 1, ...EU_.escondida }, favoritos = new Set(EU_.fav || []), marcas = (EU_.marcas || []).filter(q => q && isFinite(q.x) && isFinite(q.z));
  const guarda = () => { try { localStorage.setItem('5j.mapa', JSON.stringify({ escondida, fav: [...favoritos], marcas })); } catch { } };
  const chave = l => l.fac != null ? 'fac' + l.fac : l.n + '|' + Math.round(l.x) + '|' + Math.round(l.z);
  let venda = [], extras = null;
  const L = 5800, V = { x: 2900, z: 2900, e: .2, aberto: 0 }, IM = {}; let cv, g, lugares, W = 0, H = 0, dp = 1, alvos = [], tim = 0, pede = 0, busca = '', grupo = '', sel = null;
  const jog = () => CENA.estado.j.p, joga = () => window.JOGO;
  function bairroDe(x, z) { const fv = DADOS.comunidades.find(o => abs(o.x - x) < 430 && abs(o.z - z) < 430 && o.zona(x, z)); if (fv) return fv.favela.nome; if (x > 3520 && x < 3760 && z > 3960 && z < 4900) return 'Praia do Farol'; return CIDADE.urbano(x, z)?.n || (z < 1900 ? 'Serra' : 'Rio da Serra'); }
  const QUE = { bombeiros: 'Bombeiros', samu: 'SAMU', prf: 'PRF' };
  // empregos de cada lugar, pela mesma regra da contratação: a busca acha pelo trabalho ("frentista" acha os postos, "médico" acha o hospital)
  const APEL = { policial: 'policia', medico: 'enfermeiro', taxista: 'taxi', caminhoneiro: 'caminhao', entregador: 'motoboy', comerciante: 'vendedor', lixeiro: 'gari' };
  function trabalhos() { const M = new Map(); for (const q of PLANTA.pontos(DADOS.pontos)) { const k = q.emprego || { hospital: 'medico', delegacia: 'policial' }[q.t] || (q.loja == 'mercadinho' ? 'comerciante' : ''), e = CATALOGO.EMP[k]; if (!e || e.oculto) continue; const l = M.get(q.lugar) || M.set(q.lugar, []).get(q.lugar); if (!l.some(t => t.k == k)) l.push({ k, n: e.n, q: semAcento([k, e.n, APEL[k] || ''].join(' ')) }); } return M; }
  function lista() {
    if (lugares) return lugares;
    lugares = [];
    const TR = trabalhos();
    const usos = new Map(); for (const q of PLANTA.pontos(DADOS.pontos)) if (q.n >= 0) { const k = q.n + ':' + q.t; if (!usos.has(k)) usos.set(k, q); }
    for (const [iP, p] of DADOS.pontos.entries()) {
      const t = p.t || p.k, c = CAT.find(c => c[2].includes(t));
      if (!c || !p.pos || p.oculto) continue;
      const master = p.n === PLANTA.MASTER, n = master ? 'Banco Master' : p.n;
      const b = bairroDe(p.pos[0], p.pos[2]), tipo = master ? 'Banco central • Banqueiro' : QUE[t] || QUE[p.farda] || c[1];
      // O destino fica na calçada da entrada, nunca no centro da torre ou sobre a pista.
      const [x,y,z,g=0] = p.pos, a = master ? 1 : 0;
      const recuo = master ? 6.2 : t === 'cassino' ? 8.4 : t === 'boate' ? 12.15 : 0;
      const destaque = master ? 2 : t === 'cassino' ? 3 : t === 'boate' ? 4 : 0;
      const extra = master ? 'sede central caixa bancario gerente emprego banco master' :
        destaque ? 'vip camarim gerencia dono festa ' + (t === 'boate' ? 'balada bar ingresso' : 'apostas roleta') : '';
      const cat = master ? 'central' : DE_TIPO[t] || 'outros', u = recuo || a ? null : usos.get(iP + ':' + USA[t]);
      lugares.push({ n, c: master ? 'master' : c[0], ...(master || cat === 'cassino' || cat === 'boate' ? {} : { ic: cat }), cat, g: 'serv', t: tipo, ba:b, destaque, lote: iP,
        x: u ? u.x : x+a*Math.cos(g)+recuo*Math.sin(g), z: u ? u.z : z-a*Math.sin(g)+recuo*Math.cos(g),
        ...(u ? { y: u.y } : recuo ? {y:y+.12} : {}), o:CAT.indexOf(c), tr:TR.get(p.n),
        q:semAcento([n,p.n,t,tipo,b,extra,...(TR.get(p.n)||[]).map(k=>k.q)].join(' ')) });
    }
    const praca=DADOS.praca?.pos || LUGARES5J.praca;
    if(praca){
      const p=PLANTA.prefeitura(praca,true);
      lugares.push({n:'Prefeitura',c:'prefeitura',cat:'governo',g:'serv',destaque:1,t:'Palácio Municipal',ba:'Praça da Matriz',
        x:p.x,y:p.y,z:p.z,o:-1,q:'prefeitura prefeito palacio municipal praca da matriz praca central governo gabinete recepcao'});
    }
    if (globalThis.LOCAIS5J?.EMI.pos) { const [x, , z] = LOCAIS5J.noMundo(LOCAIS5J.EMI.pos, -4.6, 0, 13.5); lugares.push({ n: 'TV 5J', c: 'lugar', cat: 'servico', g: 'serv', destaque:5, t: 'Emissora de TV', ba: bairroDe(x, z), x, z, o: 0, q: 'tv 5j televisao emissora jornal noticia reporter estudio imprensa' }); }
    /* mirantes no topo das favelas: nome da placa e a favela; a rota vai até a entrada */ for (const m of CIDADE.viario?.topos || []) { const p = m.boca || [m.x, 0, m.z]; lugares.push({ n: m.n, c: 'lugar', ic: 'mirante', cat: 'mirante', g: 'serv', t: 'Mirante', ba: m.f, x: p[0], z: p[2], o: CAT.length, q: semAcento([m.n, 'mirante vista banco', m.f].join(' ')) }); }
    /* cada facção aparece uma vez só, no lugar da entrada da base */ LUGARES5J.bases.forEach((b, i) => lugares.push({ n: '', fac: i, base: b.n, c: 'facI', g: 'facI', t: 'Facção', ba: b.n, x: b.x, z: b.z, q: '' })); facPinta();
    const tem = n => lugares.some(q => q.n == n || n === PLANTA.MASTER && q.c === 'master'); for (const c of DADOS.comunidades) { const n = c.favela?.nome; if (n) lugares.push({ n, c: 'favela', t: 'Favela', x: c.x, z: c.z, b: 1, q: semAcento(n + ' favela morro') }); } for (const l of CENA.LUGARES) if (l.p && !l.casa && !l.com && !tem(l.n)) lugares.push({ n: l.n, c: /^Ilha/.test(l.n) ? 'ilha' : 'lugar', t: /^Ilha/.test(l.n) ? 'Ilha' : 'Lugar', x: l.p[0], z: l.p[2], b: 2, q: semAcento(l.n) }); for (const b of DADOS.bairros) if (b.n && !tem(b.n)) lugares.push({ n: b.n, c: 'lugar', t: 'Bairro', x: b.x, z: b.z, b: 1, q: semAcento(b.n + ' bairro') }); /* praças e bosques: o bosque de vários quarteirões entra uma vez só, no meio dele */ const ver = new Map(); for (const q of window.CLAREIRAS?.lugares || []) if (q.nome) ver.set(q.nome, (ver.get(q.nome) || []).concat([q])); for (const [n, l] of ver) lugares.push({ n, c: 'lugar', t: l[0].t == 'praca' ? 'Praça' : 'Bosque', verde: 1, x: l.reduce((s, q) => s + q.x, 0) / l.length, z: l.reduce((s, q) => s + q.z, 0) / l.length, b: 2, q: semAcento(n + ' praça parque bosque') });
    const O = DADOS.orla; if (O && !lugares.some(q => q.n === 'Praia do Farol') && !CENA.LUGARES.some(q => q.n === 'Praia do Farol')) lugares.push({ n: 'Praia do Farol', c: 'lugar', ic: 'praia', cat: 'praia', g: 'serv', t: 'Praia', ba: 'Orla', x: 3690, z: O.pier - 170, o: 0, q: 'praia do farol mar areia banho orla' });
    // o que vem das vistas da cidade entra na legenda: ilhas e marcos como pontos turísticos, píer como praia
    for (const l of lugares) if (!l.g && l.b && l.c !== 'favela') { l.cat = /^praia|píer|pier/i.test(l.n) ? 'praia' : /mirante/i.test(l.n) ? 'mirante' : /^praça|campinho/i.test(l.n) ? 'lazer' : l.c === 'ilha' && l.n !== 'Ilha inteira' || /porto|farol|estátua|museu|igreja|catedral|monumento|cristo|torre/i.test(l.n) ? 'turismo' : ''; if (l.cat) { l.g = 'serv'; l.t = CT()[l.cat]?.[0] || 'Lugar'; l.ba = bairroDe(l.x, l.z); } }
    /* se as vistas da cidade já trouxeram a praia, fica só a delas */ { const i = lugares.findIndex(q => q.ic === 'praia'); if (i >= 0 && lugares.some((q, j) => j !== i && q.n === lugares[i].n)) lugares.splice(i, 1); }
    for (const l of lugares) if (!l.g && l.b) { l.g = 'regioes'; l.ba = bairroDe(l.x,l.z); }
    return lugares;
  }
  // facção com dono é ativa, sem dono é inativa
  function facPinta() { const F = joga()?.fac || []; for (const l of lugares || []) if (l.fac != null) { const f = F.find(q => q.i == l.fac); l.n = f?.n || CATALOGO.NOMES_FAC[l.fac]; l.g = l.c = f?.lider ? 'facA' : 'facI'; l.t = 'Facção'; l.cor = f?.cor; l.q = semAcento(l.n + ' ' + l.base + ' faccao'); } }
  // a cidade avisou que uma facção ganhou ou perdeu dono: troca de lista sem mexer no mapa
  function facMudou() { facPinta(); if (V.aberto) { if (sel?.fac != null && grupo && grupo != sel.g) grupo = sel.g; painel(); pinta(); } }
  // A lista pública é compartilhada com a busca de comandos. Os imóveis são
  // privados e vêm do estado do personagem, inclusive depois de uma venda.
  let cadastro, casas = [], chaveCasas = '', pontosMapa, rotaCasa;
  function proprias() {
    const E = joga()?.E;
    const minhas = (E?.casas || []).filter(h => h.meu);
    const chave = [E?.cpf, ...minhas.map(h => h.id)].join('|');
    if (chave === chaveCasas) return casas;
    chaveCasas = chave;
    cadastro ||= new Map(LUGARES5J.casas.map(h => [h[0], h]));
    casas = [];
    for (const h of minhas) {
      const d = cadastro.get(h.id);
      if (!d) continue;
      const [id, tipo, , ba, x, y, z] = d;
      const t = ['Casa', 'Mansão', 'Ilha'][tipo];
      const n = t + ' ' + (casas.length + 1) + ' · ' + ba;
      casas.push({id, g:'casas', c:'minhaCasa', t, n, ba, x, y, z,
        vaga:LUGARES5J.garagensCasa[id], q:semAcento(n + ' minha casa minhas casas suas casas imóvel imóveis')});
    }
    if (rotaCasa && !casas.some(h => h.id === rotaCasa.id)) {
      // Uma venda só cancela o trajeto se ele ainda for o escolhido no mapa.
      if (rotaCasa.destino && joga()?.rota === rotaCasa.destino) joga().desmarcar();
      rotaCasa = null;
    }
    pontosMapa = null;
    if (sel?.g === 'casas') sel = casas.find(h => h.id === sel.id) || null;
    return casas;
  }
  function maisPontos() {
    return extras ||= venda.concat(marcas.map((m, i) => ({ n: m.n, c: 'lugar', ic: 'marcas', cat: 'marcas', g: 'serv', t: 'Marca sua', ba: bairroDe(m.x, m.z), x: m.x, z: m.z, minha: i, q: semAcento(m.n + ' minha marca') })));
  }
  function mudouExtras() { extras = null; pontosMapa = null; antL = ''; }
  // casas sem dono: o servidor manda uma amostra (as mais baratas, as mais caras e outras pelo meio)
  function buscaVenda() {
    REDE.pede('casasVenda').then(r => {
      if (!r.ok) return;
      cadastro ||= new Map(LUGARES5J.casas.map(h => [h[0], h]));
      venda = r.l.flatMap(([id, preco]) => { const d = cadastro.get(id); if (!d) return []; const [, tipo, , ba, x, y, z] = d, t = ['Casa', 'Mansão', 'Ilha'][tipo], v = 'R$ ' + preco.toLocaleString('pt-BR'); return [{ n: t + ' à venda · ' + ba, c: 'lugar', ic: 'venda', cat: 'venda', g: 'serv', t: v, ba, x, y, z, q: semAcento(t + ' à venda imóvel ' + ba) }]; });
      mudouExtras(); if (V.aberto) refaz();
    });
  }
  // só quem é de facção: as plantações e o ponto de venda dos territórios que ela domina
  let ilic = [], chaveIlic = '';
  function ilicitos() {
    const F = joga()?.E?.fac, T = joga()?.terr || [], chave = F ? F.i + ':' + T.join() : '';
    if (chave === chaveIlic) return ilic;
    chaveIlic = chave; pontosMapa = null;
    return ilic = !F ? [] : PLANTA.pontos(DADOS.pontos).filter(p => p.t == 'canteiro' || p.t == 'boca' && T[p.fac] === F.i).map(p => { const n = p.t == 'boca' ? 'Ponto de venda' : p.lugar, ba = bairroDe(p.x, p.z); return { n, c: 'lugar', ic: 'marcas', cat: 'outros', g: 'serv', t: p.t == 'boca' ? 'Facção' : 'Plantação', ba, x: p.x, y: p.y, z: p.z, q: semAcento(n + ' ' + ba) }; });
  }
  function pontos() {
    const minhas = proprias(), meus = ilicitos();
    return pontosMapa ||= lista().concat(minhas, maisPontos(), meus);
  }
  function marcaMinha(x, z, n) {
    if (marcas.length >= 30) return window.TELA?.aviso('Você já tem 30 marcas. Apague uma antes.', 'mau');
    marcas.push({ n: n || `Marca ${marcas.length + 1} · ${bairroDe(x, z)}`, x: Math.round(x), z: Math.round(z) }); delete escondida.marcas; guarda(); mudouExtras(); refaz();
  }
  function enquadraCasas() {
    const l = proprias();
    if (!l.length) return;
    const xs = l.map(h => h.x), zs = l.map(h => h.z);
    V.x = (min(...xs) + max(...xs)) / 2;
    V.z = (min(...zs) + max(...zs)) / 2;
    const w = $('mjE').clientWidth || W, h = $('mjE').clientHeight || H;
    V.e = min(2, max(40, w - 116) / max(1, max(...xs) - min(...xs)),
      max(40, h - 136) / max(1, max(...zs) - min(...zs)));
  }
  function rotas(l) {
    if (l !== sel) return '';
    const fav = `<button data-fav="1" class="sub">${favoritos.has(chave(l)) ? 'Tirar dos favoritos' : 'Favoritar'}</button>`;
    if (l.g === 'casas') return '<button data-rota="porta" class="rota">GPS até a entrada</button>' +
      (l.vaga ? '<button data-rota="vaga" class="rota">GPS até a garagem</button>' : '') + fav;
    return '<button data-rota="1" class="rota">Marcar a rota no GPS</button>' + (l.minha != null ? '<button data-apaga="1" class="sub">Apagar esta marca</button>' : fav);
  }
  // ---------- montagem ----------
  function monta() {
    const cx = $('p-mapa').querySelector('.caixa'); cx.id = 'mapaJ'; cx.innerHTML = `<div id="mjE"><canvas aria-label="Mapa da cidade. Clique para marcar o destino."></canvas><div id="mjZ"><button data-z="1" aria-label="Aproximar">+</button><button data-z="-1" aria-label="Afastar">−</button><button data-z="0" aria-label="Voltar para onde estou"><svg viewBox="0 0 24 24"><path d="M12 2l8 19-8-4.600L4 21z"/></svg></button></div><p id="mjD"></p></div><aside aria-label="Lugares da cidade"><header><h2>Mapa</h2><button class="fecha" id="mjF">Fechar</button></header><div id="mjR" hidden><div><b></b><span></span></div><div class="bt"><button data-r="tira">Tirar a marca</button><button data-r="guarda">Guardar</button></div></div><input id="mjB" type="search" placeholder="Procurar lugar" autocomplete="off" aria-label="Procurar lugar"><div id="mjT"><button data-t="1">Mostrar tudo</button><button data-t="0">Esconder tudo</button></div><div id="mjL"></div></aside>`;
    cv = cx.querySelector('canvas'); g = cv.getContext('2d', { alpha: false }); $('mjF').onclick = () => { CENA.fechar(); joga().foco(); }; $('mjR').onclick = e => { const b = e?.target?.closest('button'); if (!b) return; if (b.dataset.r === 'guarda') { const a = GPS.alvo; if (a) marcaMinha(a.x, a.z, a.n && !/^Ponto|^Marca/.test(a.n) ? a.n : ''); } else { joga().desmarcar(); refaz(); } };
    const mjT = $('mjT'); if (mjT) mjT.onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const k of ORDEM) if (b.dataset.t === '1' && k !== 'venda') delete escondida[k]; else escondida[k] = 1; guarda(); refaz(); };
    cv.addEventListener('contextmenu', e => { e.preventDefault?.(); const r = cv.getBoundingClientRect(), k = W / (r.width || W || 1); marcaMinha(V.x + ((e.clientX - r.left) * k - W / 2) / V.e, V.z + ((e.clientY - r.top) * k - H / 2) / V.e); }); $('mjB').oninput = e => { busca = semAcento(e.target.value.trim()); $('mjL').scrollTop = 0; painel(); }; $('mjB').onkeydown = e => { e.stopPropagation(); if (e.key == 'Escape') { if (e.target.value) { e.target.value = busca = ''; painel(); } else { CENA.fechar(); joga().foco(); } } if (e.key == 'Enter') $('mjL').querySelector('[data-i]')?.click(); };
    $('mjL').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { const k = b.dataset.v; if (escondida[k]) delete escondida[k]; else escondida[k] = 1; guarda(); return refaz(); }
      if (b.dataset.fav) { if (sel) { const k = chave(sel); favoritos.has(k) ? favoritos.delete(k) : favoritos.add(k); guarda(); antL = ''; } return refaz(); }
      if (b.dataset.apaga) { if (sel?.minha != null) { marcas.splice(sel.minha, 1); sel = null; guarda(); mudouExtras(); } return refaz(); }
      if (b.dataset.g) { const k = b.dataset.g; grupo = grupo == k ? '' : k; if (sel && catDe(sel) != grupo) sel = null;
        if (grupo === 'casas') enquadraCasas();
        return refaz();
      }
      if (b.dataset.rota) {
        if (!sel) return;
        if (b.dataset.rota === 'vaga' && sel.vaga) {
          const [x,y,z] = sel.vaga;
          marca(x, z, 'Garagem · ' + sel.n, y);
        } else marca(sel.x, sel.z, sel.n, sel.y);
        rotaCasa = sel.g === 'casas' ? {id:sel.id, destino:joga().rota} : null;
        return refaz();
      }
      const l = pontos()[b.dataset.i]; if (l) escolhe(l, 1); };
    $('mjZ').onclick = e => { const b = e.target.closest('button'); if (!b) return; const z = +b.dataset.z; if (z) aprox(z > 0 ? 1.6 : 1 / 1.6, W / 2, H / 2); else { const p = jog(); V.x = p[0]; V.z = p[2]; V.e = .7; pinta(); } };
    /* a tela inteira encolhe ou estica conforme a janela: ponto do mouse vira ponto do mapa, senão a marca cai longe do clique */ const esc_ = r => W / (r.width || W || 1); const dedos = new Map(); let mexeu = 0, ab = 0; cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), k = esc_(r); aprox(e.deltaY < 0 ? 1.25 : .8, (e.clientX - r.left) * k, (e.clientY - r.top) * k); }, { passive: false });
    cv.addEventListener('pointerdown', e => { if (!dedos.size) mexeu = 0; dedos.set(e.pointerId, [e.clientX, e.clientY]); ab = 0; try { cv.setPointerCapture(e.pointerId); } catch { } cv.classList.add('pega'); });
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), k = esc_(r), a = dedos.get(e.pointerId); if (!a) { const h = acha((e.clientX - r.left) * k, (e.clientY - r.top) * k); cv.style.cursor = h ? 'pointer' : ''; return; } const n = dedos.size, dx = (e.clientX - a[0]) / n, dy = (e.clientY - a[1]) / n; mexeu += abs(dx) + abs(dy); a[0] = e.clientX; a[1] = e.clientY; if (n == 2) { const [p, q] = [...dedos.values()], d = hypot(p[0] - q[0], p[1] - q[1]); if (ab) aprox(d / ab, ((p[0] + q[0]) / 2 - r.left) * k, ((p[1] + q[1]) / 2 - r.top) * k); ab = d; mexeu += 9; } if (mexeu > 5) { V.x -= dx * k / V.e; V.z -= dy * k / V.e; pinta(); } });
    const solta = e => { cv.classList.remove('pega'); if (dedos.delete(e.pointerId) && !dedos.size && mexeu <= 5 && e.type == 'pointerup') { const r = cv.getBoundingClientRect(), k = esc_(r), X = (e.clientX - r.left) * k, Y = (e.clientY - r.top) * k, h = acha(X, Y); if (h?.junto) { anim = 0; V.x = h.x; V.z = h.z; V.e = min(3.2, max(1.15, V.e * 1.9)); pinta(); } else if (h?.marca) joga().desmarcar(); else if (h?.g) escolhe(h); else if (h) marca(h.x, h.z, h.n); else marca(V.x + (X - W / 2) / V.e, V.z + (Y - H / 2) / V.e); refaz(); } ab = 0; }; cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta); }
  const marca = (x, z, n, y) => joga().marcar(x, z, n, 1, y), acha = (X, Y) => { let b = null, m = 1e9; for (const a of alvos) { const d = hypot(a.X - X, a.Y - Y); if (d < a.r && d < m) { m = d; b = a.l; } } return b; };
  // escolheu um lugar, na lista (centro o mapa nele) ou no mapa (abro a lista dele)
  function escolhe(l, centro) { if (sel == l && !centro) sel = null; else { sel = l; if (l.g && !busca && grupo !== 'fav') grupo = catDe(l); } if (centro) { anim = 0; V.x = l.x; V.z = l.z; V.e = max(V.e, l.g === 'casas' ? 2 : .5); } painel(); pinta(); if (sel) $('mjL').querySelector('[data-i].on')?.scrollIntoView({ block: sel.g === 'casas' ? 'center' : 'nearest' }); }
  let anim = 0, ate = 0, foco_ = [0, 0];
  function aprox(f, X, Y) { const menor = min(W, H) / L * .92; ate = lim((anim ? ate : V.e) * f, menor, 3.2); foco_ = [X, Y]; if (!anim) anim = requestAnimationFrame(passo); }
  function passo() { if (!anim) return; const e0 = V.e; let e = e0 + (ate - e0) * .35; if (abs(ate - e) < ate * .01) e = ate; V.e = e; const u = foco_[0] - W / 2, v = foco_[1] - H / 2; V.x += u * (1 / e0 - 1 / e); V.z += v * (1 / e0 - 1 / e); pinta(); anim = e === ate ? 0 : requestAnimationFrame(passo); }
  // ---------- desenho ----------
  const pinta = () => { if (!pede) pede = requestAnimationFrame(() => { pede = 0; if (V.aberto) desenha(); }); };
  function desenha() {
    dp = min(2, devicePixelRatio || 1); const r = cv.parentNode; if (W != r.clientWidth || H != r.clientHeight || cv.width != round(W * dp)) { W = r.clientWidth; H = r.clientHeight; cv.width = round(W * dp); cv.height = round(H * dp); } if (!W || !H) return; const mx = W / 2 / V.e, mz = H / 2 / V.e, fx = max(0, L / 2 - mx) + 300, fz = max(0, L / 2 - mz) + 300; if (grupo === 'casas') { V.x = lim(V.x, 0, L); V.z = lim(V.z, 0, L); } else { V.x = lim(V.x, L / 2 - fx, L / 2 + fx); V.z = lim(V.z, L / 2 - fz, L / 2 + fz); } const s = V.e, X = v => W / 2 + (v - V.x) * s, Z = v => H / 2 + (v - V.z) * s; alvos = [];
    g.setTransform(dp, 0, 0, dp, 0, 0); g.fillStyle = '#24628a'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(CENA.plantaC, X(0), Z(0), L * s, L * s); g.setTransform(dp * s, 0, 0, dp * s, dp * X(0), dp * Z(0)); HUD.ruas(g, null, 1 / s, [V.x, V.z, mx + 60, mz + 60]); if (grupo !== 'casas') for (const q of ACOES.zonas()) { g.beginPath(); for (const p of ACOES.cantos(q)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = 'rgba(46,204,113,.28)'; g.fill(); g.lineWidth = 2 / s; g.strokeStyle = 'rgba(39,174,96,.95)'; g.stroke(); } if (GPS.alvo) GPS.risca(g, 1 / s, 6); g.setTransform(dp, 0, 0, dp, 0, 0); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    // o que já ocupa lugar: botões, rota e marca
    const cx = [[W - 62, H - 170, 62, 170], [0, H - 46, 170, 46], [W / 2 - 230, H - 56, 460, 56]], livre = r => r[0] > 3 && r[1] > 3 && r[0] + r[2] < W - 3 && r[1] + r[3] < H - 3 && !cx.some(q => q[0] < r[0] + r[2] && r[0] < q[0] + q[2] && q[1] < r[1] + r[3] && r[1] < q[1] + q[3]); if (GPS.rota) { let ux = -99, uy = -99; for (const p of GPS.rota.P) { const a = X(p[0]), b = Z(p[1]); if (hypot(a - ux, b - uy) < 12) continue; ux = a; uy = b; if (a > 0 && b > 0 && a < W && b < H) cx.push([a - 5, b - 5, 10, 10]); } } if (GPS.alvo) { const a = X(GPS.alvo.x), b = Z(GPS.alvo.z); cx.push([a - 16, b - 40, 32, 44]); }
    const texto = (t, x, y, f, cor, borda, w = 3.4) => { g.font = f; g.lineWidth = w; g.strokeStyle = borda; g.strokeText(t, x, y); g.fillStyle = cor; g.fillText(t, x, y); }, F = '"Overpass","Segoe UI",Arial,sans-serif', P = pontos(), R = lim(9 + s * 5, 10, 15), ic = [];
    const mostra = l => l.g && (l === sel || (grupo === 'fav' ? favoritos.has(chave(l)) : grupo ? catDe(l) === grupo : l.g !== 'regioes' && !escondida[catDe(l)])); for (const l of P) { if (!mostra(l)) continue; const a = X(l.x), b = Z(l.z); if (a < -20 || b < -20 || a > W + 20 || b > H + 20) continue; ic.push([l, a, b]); } ic.sort((a, b) => (a[0] == sel) - (b[0] == sel) || (!!a[0].destaque - !!b[0].destaque) || (a[0].g == 'casas') - (b[0].g == 'casas') || (a[0].fac != null) - (b[0].fac != null)); /* de longe, marcas quase em cima umas das outras viram um círculo com a quantidade; clicar aproxima */ const grupos = []; if (s < 1.1 && ic.length > 12) { const solto = q => q[0] !== sel && !q[0].destaque && q[0].g !== 'casas' && q[0].fac == null; for (let i = 0; i < ic.length; i++) { const q = ic[i]; if (!q || !solto(q)) continue; let G = null; for (let j = i + 1; j < ic.length; j++) { const o = ic[j]; if (!o || !solto(o) || hypot(o[1] - q[1], o[2] - q[2]) > R * 1.7) continue; G ||= { a: q[1], b: q[2], l: [q[0]] }; G.l.push(o[0]); ic[j] = null; } if (G) { grupos.push(G); ic[i] = null; } } for (let i = ic.length; i--;) if (!ic[i]) ic.splice(i, 1); }
    for (const G of grupos) cx.push([G.a - R, G.b - R, R * 2, R * 2]);
    for (const [l, a, b] of ic) cx.push([a - R, b - R, R * 2, R * 2]);
    for (const G of grupos) { const so = G.l.every(q => catDe(q) === catDe(G.l[0])); g.beginPath(); g.arc(G.a, G.b, R + 2, 0, 7); g.fillStyle = so ? CT()[catDe(G.l[0])]?.[1] || '#243044' : '#243044'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `800 ${R + 2}px ${F}`; g.fillText(String(G.l.length), G.a, G.b + 1); alvos.push({ X: G.a, Y: G.b, r: R + 4, l: { junto: 1, x: G.l.reduce((t, q) => t + q.x, 0) / G.l.length, z: G.l.reduce((t, q) => t + q.z, 0) / G.l.length } }); }
    for (const [l, a, b] of ic) { const src = ico(l), im = IM[src] || (IM[src] = Object.assign(new Image(), { src, onload: pinta })), r = l == sel ? R * 1.45 : l.destaque ? R * 1.28 : l.fac != null ? R * 1.18 : R; if (l == sel) { g.beginPath(); g.arc(a, b, r + 7, 0, 7); g.fillStyle = 'rgba(255,184,0,.38)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffb800'; g.stroke(); } if (im.complete) g.drawImage(im, a - r, b - r, r * 2, r * 2); alvos.push({ X: a, Y: b, r: r + 3, l }); }
    /* nomes: primeiro o escolhido e as facções; os serviços só de perto ou filtrados */ for (const [l, a, b] of ic.slice().reverse()) { const fc = l.destaque || l.g == 'casas' || l.fac != null || l == sel; if (!fc && !(s > .28 || grupo && s > .16)) continue; const f = `${fc ? 800 : 700}px`.replace('px', '') + ` ${s > .7 ? 15 : 13}px ${F}`; g.font = f; const m = g.measureText(l.n).width, h = 17, d = l == sel ? R * 1.45 + 7 : R, op = [[a - m / 2, b + d + 2, m, h], [a + d + 4, b - h / 2, m, h], [a - d - 4 - m, b - h / 2, m, h], [a - m / 2, b - d - h - 2, m, h]], r = op.find(livre) || (l == sel ? op[0] : null); if (r) { texto(l.n, r[0] + m / 2, r[1] + h / 2, f, l.g == 'facA' ? '#ffd9cf' : '#fff', l.g == 'facA' ? 'rgba(120,26,8,.95)' : 'rgba(10,20,34,.92)', 4); cx.push(r); } }
    for (const l of P) if (l.c == 'ilha' && l.b || l.c == 'favela') { const a = X(l.x), c = Z(l.z), t = l.n.toUpperCase(), f = `800 ${s > .35 ? 15 : 12}px ${F}`; g.font = f; const m = g.measureText(t).width, r = [a - m / 2, c - 9, m, 18]; if (!livre(r)) continue; cx.push(r); texto(t, a, c, f, l.c == 'favela' ? '#8a2f14' : '#1d4c66', 'rgba(255,255,255,.88)'); }
    for (const b of DADOS.bairros) { const t = (b.n || '').toUpperCase(), a = X(b.x), c = Z(b.z), f = `800 ${s > .35 ? 15 : 12}px ${F}`; if (!t) continue; g.font = f; const m = g.measureText(t).width; if (!livre([a - m / 2, c - 9, m, 18])) continue; cx.push([a - m / 2, c - 9, m, 18]); texto(t, a, c, f, b.k == 'nobre' ? '#5d2f7c' : '#2f3640', 'rgba(255,255,255,.88)'); }
    if (s > .5) for (const l of lugares) if (l.verde) { const a = X(l.x), c = Z(l.z), f = `800 ${s > .9 ? 13 : 11}px ${F}`; g.font = f; const m = g.measureText(l.n).width, r = [a - m / 2, c - 8, m, 16]; if (!livre(r)) continue; cx.push(r); texto(l.n, a, c, f, '#1f5a2c', 'rgba(240,250,232,.9)'); }
    if (s > .55) nomesRuas(X, Z, s, livre, cx, F);
    if (grupo !== 'casas') for (const x of joga().E?.veics || []) { const w = VEICULOS.L.get(x.placa); if (w) { const a = X(w.x), b = Z(w.z); g.fillStyle = '#e9edf2'; g.strokeStyle = '#1b222c'; g.lineWidth = 2; g.beginPath(); g.roundRect(a - 6, b - 6, 12, 12, 3); g.fill(); g.stroke(); alvos.push({ X: a, Y: b, r: 10, l: { x: w.x, z: w.z, n: 'Seu veículo ' + x.placa } }); } }
    const pino = (a, b, cor) => { g.fillStyle = cor; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); g.arc(a, b - 21, 13, PI * .85, PI * 2.15); g.lineTo(a, b); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(a, b - 21, 5, 0, 7); g.fill(); }; if (GPS.alvo) { const a = X(GPS.alvo.x), b = Z(GPS.alvo.z); pino(a, b, GPS.COR); alvos.push({ X: a, Y: b - 18, r: 20, l: { marca: 1, n: GPS.alvo.n } }); }
    if (grupo !== 'casas') for (const q of ACAO.vivos()) { const a = X(q.x), b = Z(q.z); g.beginPath(); g.arc(a, b, 26 + 6 * Math.sin(performance.now() / 180), 0, 7); g.fillStyle = 'rgba(255,42,42,.28)'; g.fill(); pino(a, b, '#ff2a2a'); texto('ROUBO: ' + q.n, a, b - 48, `800 14px ${F}`, '#fff', 'rgba(140,0,0,.95)', 4); alvos.push({ X: a, Y: b - 18, r: 22, l: { x: q.x, z: q.z, n: 'Roubo: ' + q.n } }); }
    // escolta do governo: só a equipe em serviço e o prefeito recebem estas posições
    if (grupo !== 'casas') globalThis.GOVERNOV?.mapa((x, z, cor, n) => { const a = X(x), b = Z(z); pino(a, b, cor); texto(n, a, b - 46, `800 13px ${F}`, '#fff', 'rgba(12,26,40,.92)', 4); alvos.push({ X: a, Y: b - 18, r: 20, l: { x, z, n } }); });
    { const p = jog(), a = X(p[0]), b = Z(p[2]), v = ATORES.EU.A?.vei; g.save(); g.translate(a, b); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill(); g.rotate(PI - (v ? v.yaw : ATORES.EU.A?.e.yaw || 0)); g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 11); g.lineTo(0, 6); g.lineTo(-9, 11); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#101722'; g.lineWidth = 3; g.stroke(); g.fill(); g.restore(); }
    const e = [2000, 1000, 500, 200, 100, 50, 20].find(v => v * s < 130) || 20; g.fillStyle = 'rgba(14,17,22,.72)'; g.beginPath(); g.roundRect(12, H - 42, e * s + 22, 30, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(23, H - 20, e * s, 3); g.textAlign = 'left'; g.font = `700 13px ${F}`; g.fillText(e >= 1000 ? e / 1000 + ' km' : e + ' m', 23, H - 29); }
  // nome escrito ao longo do trecho reto mais comprido que aparece de cada rua
  function nomesRuas(X, Z, s, livre, cx, F) { const N = GPS.rede(), por = new Map(); for (const e of N.A) { if (!e.nome) continue; for (let k = 1; k < e.c.length; k++) { const a = e.c[k - 1], b = e.c[k], x0 = X(a[0]), y0 = Z(a[1]), x1 = X(b[0]), y1 = Z(b[1]), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; if (mx < 40 || my < 20 || mx > W - 40 || my > H - 20) continue; const d = hypot(x1 - x0, y1 - y0), q = por.get(e.nome); if (!q || d > q[0]) por.set(e.nome, [d, mx, my, Math.atan2(y1 - y0, x1 - x0)]); } } g.font = `700 13px ${F}`; for (const [n, [d, x, y, an]] of por) { const m = g.measureText(n).width; if (d < m * .35 && d < 60) continue; const a = abs(an) > PI / 2 ? an - Math.sign(an) * PI : an, w = abs(Math.cos(a)) * m + 14, h = abs(Math.sin(a)) * m + 14; if (!livre([x - w / 2, y - h / 2, w, h])) continue; cx.push([x - w / 2, y - h / 2, w, h]); g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 3.6; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(n, 0, 0); g.fillStyle = '#27303c'; g.fillText(n, 0, 0); g.restore(); } }
  // ---------- lista ----------
  // quando a busca achou o lugar pelo trabalho, a linha diz qual é
  const trab = l => busca && l.tr?.find(k => busca.split(/\s+/).some(t => t.length > 2 && k.q.includes(t) && !semAcento(l.n + ' ' + l.t).includes(t)));
  const linha = (l, i, p) => `<button data-i="${i}" class="${l == sel ? 'on' : ''}"${l == sel ? ' aria-current="true"' : ''}><i style="background-image:url(${ico(l)})"></i><span><b>${esc(l.n)}</b><small>${esc(l.g == 'casas' ? (l.vaga ? 'Entrada e garagem' : 'Entrada') : l.fac != null ? l.base : l.g ? (trab(l) ? 'Emprego: ' + trab(l).n : l.t) + ', ' + l.ba : l.t)}</small></span><em>${GPS.metros(hypot(l.x - p[0], l.z - p[2]))}</em></button>${rotas(l)}`;
  let antL = '', exibidas; function painel() { const p = jog(), P = pontos(), todos = P.map((l, i) => [l, i]); exibidas = casas; let h; if (busca) { const l = todos.filter(([q]) => (grupo !== 'casas' || q.g === 'casas' || q.destaque) && busca.split(/\s+/).every(t => q.q.includes(t))).sort((a, b) => hypot(a[0].x - p[0], a[0].z - p[2]) - hypot(b[0].x - p[0], b[0].z - p[2])).slice(0, 40); h = l.map(([q, i]) => linha(q, i, p)).join('') || '<p>Nenhum lugar com esse nome.</p>'; }
    else h = ['fav', ...ORDEM, 'regioes'].map(k => { const on = grupo == k, l = todos.filter(([q]) => k === 'fav' ? q.g && favoritos.has(chave(q)) : q.g && catDe(q) === k).sort((a, b) => (a[0].o ?? 0) - (b[0].o ?? 0) || /* no mesmo tipo, o mais perto primeiro */ hypot(a[0].x - p[0], a[0].z - p[2]) - hypot(b[0].x - p[0], b[0].z - p[2])); if (!l.length && !['casas', 'facA', 'facI'].includes(k)) return ''; const some = !!escondida[k], olho = k !== 'fav' && k !== 'regioes', cor = CT()[k], im = cor ? ICONES.daCategoria(k) : typeof ICONES !== 'undefined' ? ICONES.marca(k === 'fav' ? 'estrela' : 'pino', '#5c6370') : ''; return `<div class="cr${some ? ' some' : ''}"><button data-g="${k}" class="gru${on ? ' on' : ''}" aria-expanded="${on}"><i${im ? ` style="background-image:url(${im})"` : ''}></i><span>${nomeCat(k)}</span><em>${l.length}</em></button>${olho ? `<button data-v="${k}" class="olho" aria-pressed="${!some}" aria-label="${some ? 'Mostrar' : 'Esconder'} no mapa: ${nomeCat(k)}" title="${some ? 'Mostrar no mapa' : 'Esconder do mapa'}">${typeof ICONES !== 'undefined' ? ICONES.svg(some ? 'fechado' : 'olho') : ''}</button>` : ''}</div>` + (on ? `<div class="gl">${l.length ? l.slice(0, 120).map(([q, i]) => linha(q, i, p)).join('') : `<p>${k === 'casas' ? 'Você ainda não comprou nenhum imóvel.' : 'Nenhuma agora.'}</p>`}</div>` : ''); }).join('');
    if (!grupo && !busca) {
      const destaques = todos.filter(([q]) => q.destaque).sort(([a],[b]) => a.destaque-b.destaque);
      h = '<div class="gl">' + destaques.map(([q,i]) => linha(q,i,p)).join('') + '</div>' + h;
    }
    if (h == antL) return; antL = h; const e = $('mjL'), t = e.scrollTop; e.innerHTML = h; e.scrollTop = t; }
  function cabeca() { const a = GPS.alvo, b = $('mjR'); b.hidden = !a; if (a) { b.querySelector('b').textContent = a.n || 'Destino'; const q = joga().gps, tot = q?.resta ?? (GPS.rota ? max(0, GPS.rota.L - GPS.feito) + GPS.rota.fora : 0), ape = min(tot, q?.aPe || 0), ruas = tot - ape; const naRua = ATORES.EU.A?.vei ? 12 : 3.2, seg = GPS.rota ? (tot - ape) / naRua + ape / 3.2 : 0, tempo = seg ? ' · cerca de ' + (seg < 60 ? '1' : Math.round(seg / 60)) + ' min' : ''; b.querySelector('span').textContent = (GPS.rota ? (ape >= 3 ? (ruas >= 8 ? GPS.metros(ruas) + ' pelas ruas e ' : '') + GPS.metros(ape) + ' a pé' : GPS.metros(tot) + ' pelas ruas') : GPS.metros(hypot(a.x - jog()[0], a.z - jog()[2])) + ' em linha reta') + tempo; } $('mjD').textContent = a ? (globalThis.TOQUE5J ? 'Toque' : 'Clique') + ' na marca roxa para tirar.' : grupo === 'casas' ? 'Selecione seu imóvel para traçar uma rota.' : globalThis.TOQUE5J ? 'Toque para marcar o destino. Segure para guardar.' : 'Clique para marcar o destino. Botão direito guarda uma marca sua.'; }
  const refaz = () => { painel(); cabeca(); pinta(); };
  function abre() { if (!cv) monta(); const p = jog(); V.aberto = 1; V.x = p[0]; V.z = p[2]; V.e = .42; if (GPS.alvo) { const a = GPS.alvo, d = max(abs(a.x - p[0]), abs(a.z - p[2])) + 300; V.x = (a.x + p[0]) / 2; V.z = (a.z + p[2]) / 2; V.e = lim(($('mjE').clientHeight || 700) / d * .9, .12, .8); } $('mjB').value = busca = ''; grupo = ''; sel = null; antL = ''; anim = 0; buscaVenda(); $('mjL').innerHTML = ''; $('mjL').scrollTop = 0; facPinta(); refaz(); REDE.pede('facs').then(r => { if (r.ok) { joga().fac = r.l; facMudou(); } }); clearInterval(tim); tim = setInterval(() => { if ($('p-mapa').hidden) { V.aberto = 0; return clearInterval(tim); } if (proprias() !== exibidas) { painel(); if (grupo === 'casas') enquadraCasas(); } cabeca(); pinta(); }, 400); }
  addEventListener('resize', () => V.aberto && pinta());
  return { abre, pinta, V, lista, proprias, desenha, facMudou, bairroDe, get grupo() { return grupo; }, get sel() { return sel; }, escolhe };
})();
