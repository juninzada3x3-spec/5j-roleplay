// Painel VIP (F10): cores que mudam no carro, peças a mais e o neon da arma do jeito que a pessoa quiser. O servidor confere de novo se ela é VIP.
var VIP = (() => {
  const C = CATALOGO, E = () => JOGO.E, EU = () => ATORES.EU, CORES = ['#ff1f3d', '#ff7a12', '#ffd52b', '#2bff6a', '#19e0ff', '#1f6bff', '#8a2bff', '#ff2fd0', '#ffffff', '#111214']; const pendentes = new WeakMap(); let aba = 'inicio', tE = 0;
  const op = (n, l, v, f) => ({ html: `<h3>${TELA.esc(n)}</h3><div class="ab vipEscolha">${l.map((o, i) => `<button aria-pressed="${i == v}" data-i="${i}" class="${i == v ? 'on' : ''}">${TELA.esc(o)}</button>`).join('')}</div>`, liga: e => e.onclick = b => { const t = b.target.closest('button'); if (!t) return; SOM.toca('clique'); for (const k of e.querySelectorAll('button')) { k.classList.remove('on'); k.setAttribute('aria-pressed',String(k===t)); } t.classList.add('on'); f(+t.dataset.i); } });
  const meuCarro = () => { const v = EU().A?.vei || JOGO.veicPerto(12); return v && v.M && !v.d.serv && (v.d.dono == E().cpf || ADM.nivel() >= 80) ? v : null; };
  // Cada carro mantém a sua fila, mesmo quando o jogador troca de aba.
  function envia(v, delta) {
    const fila = pendentes.get(v) || { m:{} };
    Object.assign(fila.m, delta);
    clearTimeout(fila.timer);
    fila.timer = setTimeout(async () => {
      pendentes.delete(v);
      const r = await REDE.pede('vipCarro', { placa:v.placa, m:fila.m });
      if (!r.ok) TELA.resp(r);
    },260);
    pendentes.set(v,fila);
  }
  function carro(v0, secao) {
    const v = v0 || meuCarro();
    if (!v) return [{ p:'Entre no seu veículo ou chegue perto dele para personalizar.' }];
    const auto = v.cat.classe === 'carro', M=C.MODS_VIP;
    const atual = () => ({ ...v.d.vip, ...pendentes.get(v)?.m });
    const w = atual(), val = (k,p) => w[k] ?? p;
    if (auto) Object.assign(w,C.neonDe(w));
    const grupos = {
      black: auto ? ['black'] : [],
      carro: [...(auto?['black']:[]),'acab','rgb','cor1','cor2','vel','liga','fum'],
      neon: auto ? ['neon','neon1','neon2','neonVel'] : [],
      luz: ['far','farC','lant','lantC','seta',...(auto?['filme','luzi']:[])],
      pecas: [...(auto?['aro','alt',...(v.M.tampa?['aero']:[]),'blind']:[]),'buz','placa']
    };
    function muda(k,x) {
      if (OLHAR.on) OLHAR.foca(VISTA[k] || '');
      const antes=atual(), delta={ [k]:x };
      if (k==='farC' && !antes.far) delta.far=1;
      if (k==='lantC' && ![2,3].includes(antes.lant)) delta.lant=2;
      if (auto && (antes.neon || k.startsWith('neon'))) {
        Object.assign(delta,C.neonDe(antes),{[k]:x});
        if (k==='neon1' && ![2,3,4,5].includes(antes.neon)) delta.neon=5;
        if (k==='neon2' && ![2,4].includes(antes.neon)) delta.neon=2;
      }
      v.d.vip={ ...antes,...delta };
      Object.assign(w,delta);
      envia(v,delta);
      VEICULOS.enfeita(v);
      if (k==='black' || (delta.neon!==undefined && k!=='neon') || delta.far || delta.lant) {
        if (v0) v0.depois?.(); else abre(secao);
      }
    }
    const cab = { html:`<div class="vipId"><span><small>GARAGEM VIP</small><strong>${TELA.esc(v.cat.nome)}</strong></span><b>${TELA.esc(v.placa)}</b></div>` };
    const campos = (so) => so.map(k => {
      const m=M[k];
      if (m.op) return op(m.n,m.op,val(k,0),x=>muda(k,x));
      if (m.cor) return { cores:CORES, n:m.n, v:val(k,{cor1:'#ff1f5a',farC:'#7fd4ff',lantC:'#ff2f8f'}[k] || '#19c8ff'), f:x=>muda(k,x) };
      if (m.txt) return { campo:val(k,''), n:m.n, max:m.txt, dica:'Até 7 caracteres. Vazio usa a placa original', f:x=>muda(k,x.toUpperCase().replace(/[^A-Z0-9 ]/g,'')) };
      return { faixa:[m.de,m.a,m.passo], n:m.n, v:val(k,m.pad),
        m:x=>k==='vel'||k==='neonVel'?x.toFixed(1)+'×':k==='aro'?Math.round(x*100)+'%':(x>0?'+':'')+Math.round(x*100)+' cm',f:x=>muda(k,x) };
    });
    const itens=[cab];
    if (w.black) itens.push({ p:'All Black ativo. As cores e o neon voltam ao selecionar Personalizado em Pintura.' });
    for (const [id,so] of Object.entries(grupos)) {
      if (secao ? secao!==id : id==='black') continue;
      if (id==='black' && !auto) { itens.push({p:'O All Black é exclusivo dos carros.'}); continue; }
      if (id==='black') itens.push({ p:'Escurece pintura, rodas e vidros. As suas cores ficam guardadas e voltam em Personalizado.' });
      if (id==='neon') {
        if (!auto) { if (secao) itens.push({p:'O neon inferior é exclusivo dos carros.'}); continue; }
        if (!secao) itens.push({h:'Neon independente'});
        itens.push({ p:'A cor principal liga o neon fixo. A segunda ativa a mistura. A pintura fica como está.' });
      }
      itens.push(...campos(so));
    }
    if (!secao || secao==='pecas') itens.push({ n:'Restaurar ajustes VIP do veículo', k:'m', f:async()=>{
      clearTimeout(pendentes.get(v)?.timer);
      pendentes.delete(v);
      const r=await JOGO.pede('vipCarro',{ placa:v.placa, limpa:1 });
      if (!r.ok) return;
      v.d.vip=null;
      if (v.V) VEICULOS.enfeita(v);
      v0 ? v0.depois?.() : abre('carro');
    } });
    return itens;
  }
  // na oficina a câmera vai até a peça
  const VISTA = { far: 'farol', farC: 'farol', lant: 'tras', lantC: 'tras', seta: 'tras', filme: 'vidro', luzi: 'vidro', neon: 'neon', neon1:'neon', neon2:'neon', neonVel:'neon', liga: 'roda', aro: 'roda', alt: 'roda', aero: 'tras', placa: 'tras', fum: 'pneuT', blind: 'blind' };
  const lido = () => { const [t, c, v, l] = (E().ledV || 'arco|#ff1f5a,#19c8ff|1.0|1.0').split('|'); return { tipo: t, cor: (c || '').split(','), vel: +v || 1, larg: +l || 1 }; }; let L = null;
  function arma() { L = L || lido(); const falta = n => { for (let i = 0; i < n; i++) L.cor[i] = L.cor[i] || CORES[(i * 3) % 9]; L.cor.length = Math.max(1, n); }, on = String(E().led || '').startsWith('vip:'); const manda = () => { clearTimeout(tE); const dados={...L,cor:[...L.cor]}; tE = setTimeout(async () => { const r = await REDE.pede('vipLed', dados); if (!r.ok) TELA.resp(r); }, 220); }, T = C.LED_VIP, usa = { fixa: 1, troca: 3, pulso: 2, fogo: 3, raio: 2, arco: 0 }[L.tipo] ?? 1;
    return [{ p: 'O neon aparece na ponta da arma e deixa um rastro quando você corre. Todo mundo vê.' }, op('Efeito', T.map(q => q[1]), Math.max(0, T.findIndex(q => q[0] == L.tipo)), i => { L.tipo = T[i][0]; falta({ fixa: 1, troca: 3, pulso: 2, fogo: 3, raio: 2 }[L.tipo] || 1); manda(); abre('arma'); }), ...Array.from({ length: usa }, (_, i) => ({ cores: CORES, n: usa > 1 ? 'Cor ' + (i + 1) : 'Cor', v: L.cor[i] || CORES[(i * 3) % 9], f: x => { falta(usa); L.cor[i] = x; manda(); } })), ['arco', 'troca', 'pulso'].includes(L.tipo) && { faixa: [.2, 4, .1], n: 'Velocidade', v: L.vel, m: x => x.toFixed(1) + 'x', f: x => { L.vel = x; manda(); } }, { faixa: [.6, 2.4, .1], n: 'Grossura do rastro', v: L.larg, m: x => Math.round(x * 100) + '%', f: x => { L.larg = x; manda(); } }, { lista: [[on ? 'Desligar o neon' : 'Ligar o neon', async () => { clearTimeout(tE); if (on) await JOGO.pede('vipLed', { off: 1 }); else await JOGO.pede('vipLed', L); setTimeout(() => abre('arma'), 60); }, on ? 'm' : 'p'], ['Ver na arma', () => { TELA.menu(); const l = E().inv.filter(q => RASTRO.PONTA[q.i]); if (l.length) JOGO.equipa(l[0].i); else TELA.aviso('Você não tem arma na mochila para ver.', 'mau'); }]] }]; }
  // armas exclusivas: ficam presas a quem comprou
  function armas() { return [{ p: 'Só quem é VIP tem e usa estas armas. Elas não podem ser dadas, vendidas nem guardadas em baú dividido.' }, ...C.VIP_ARMAS.map(i => { const t = C.itens[i], n = ITENS.tem(E().inv, i); return { img: i, n: t.nome, d: ITENS.info(i).txt || `Dano ${t.arma.dano}, pente de ${t.arma.pente}. Usa ${C.itens[t.arma.muni].nome.toLowerCase()}.` + (n ? ` Você tem ${n}.` : ''), v: TELA.rs(t.preco), f: async () => { const r = await JOGO.pede('vipArma', { i }); if (r.ok) setTimeout(() => abre('armas'), 120); } }; })]; }
  // ---------- painel ----------
  const CARRO = ['inicio', 'carro', 'black', 'neon', 'luz', 'pecas'];
  const BENS = [
    ['carro', 'roda', 'Pintura viva', 'Cores que mudam, acabamento próprio e fumaça colorida.'],
    ['black', 'carro', 'All Black', 'O carro inteiro escurecido de uma vez, e volta quando quiser.'],
    ['neon', 'raio', 'Neon independente', 'Duas cores sob o carro, sem mexer na pintura.'],
    ['luz', 'farol', 'Luzes e vidros', 'Faróis, lanternas e setas do seu jeito.'],
    ['pecas', 'engrenagem', 'Peças exclusivas', 'Rodas maiores, altura, aerofólio, buzina e nome na placa.'],
    ['armas', 'arma', 'Armas VIP', 'Armas presas à sua conta.'],
    ['arma', 'estrela', 'Neon da arma', 'Rastro de luz na ponta da arma, na cor que quiser.']
  ];
  const fechou = () => JOGO.olhaVeic?.(null);
  function validade(w) {
    const dias = w.ate ? Math.max(0, Math.ceil((w.ate - Date.now()) / 864e5)) : 0, quando = w.ate ? new Date(w.ate).toLocaleDateString('pt-BR') : '';
    const t = w.ate ? 'Ativo até ' + quando : w.conta ? 'VIP permanente' : 'Acesso da equipe';
    const d = w.ate ? (dias == 1 ? 'Falta 1 dia.' : `Faltam ${dias} dias.`) : w.conta ? 'Não vence.' : 'Vale enquanto você fizer parte da equipe.';
    return { t, d, dias };
  }
  function inicio(w) {
    const v = validade(w), c = meuCarro();
    return [
      { html: `<div class="vipTopo">${ICONES.svg('coroa')}<div><small>SUA ASSINATURA</small><b>${TELA.esc(v.t)}</b><span>${TELA.esc(v.d)}</span>${w.ate ? `<i><u style="width:${Math.min(100, Math.round(v.dias / 30 * 100))}%"></u></i>` : ''}</div></div>` },
      { html: c ? `<div class="vipId"><span><small>VEÍCULO NA PRÉVIA</small><strong>${TELA.esc(c.cat.nome)}</strong></span><b>${TELA.esc(c.placa)}</b></div>` : '<p class="t">Chegue perto do seu veículo para ver a prévia em 3D.</p>' },
      { html: `<div class="vipCartas">${BENS.map(([k, i, n, d]) => `<button type="button" data-k="${k}">${ICONES.svg(i)}<b>${n}</b><span>${d}</span></button>`).join('')}</div>`, liga: e => e.onclick = q => { const b = q.target.closest('button'); if (b) { SOM.toca('clique'); abre(b.dataset.k); } } }
    ];
  }
  function abre(a=aba) {
    if (!E()) return;
    const w=E().vip;
    if (!w) { fechou(); return TELA.menu({id:'vip', vip:true, larga:1, t:'Painel VIP', sub:'Acesso VIP necessário', itens:[
      { html: `<div class="vipTopo">${ICONES.svg('coroa')}<div><small>VOCÊ AINDA NÃO É VIP</small><b>A equipe da cidade libera o acesso</b><span>Veja abaixo o que ele abre.</span></div></div>` },
      { html: `<div class="vipCartas">${BENS.map(([, i, n, d]) => `<div>${ICONES.svg(i)}<b>${n}</b><span>${d}</span></div>`).join('')}</div>` }
    ]}); }
    aba=a;
    if (a!=='arma') L=null;
    const abas=[['inicio','Início'],['carro','Pintura'],['black','All Black'],['neon','Neon'],['luz','Luzes'],['pecas','Peças'],['armas','Armas VIP'],['arma','Neon da arma']];
    TELA.menu({id:'vip'+a, vip:true, larga:1, t:'Painel VIP', sub:validade(w).t, aoFechar: fechou,
      itens:[{abas,v:a,f:abre}, ...(a==='inicio'?inicio(w):a==='arma'?arma():a==='armas'?armas():carro(null,a))]
    });
    // prévia: a câmera do jogo roda em volta do veículo (arraste para girar)
    const c = CARRO.includes(a) ? meuCarro() : null;
    JOGO.olhaVeic?.(c);
  }
  return { abre, carro };
})();
