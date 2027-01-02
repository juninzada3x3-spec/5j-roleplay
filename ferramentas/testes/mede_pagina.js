// Parte do mede.js que roda dentro do jogo. Define window.MEDE. Os lugares são fixos para as duas versões medirem o mesmo.
window.MEDE = (() => {
  const q = (l, p) => { l = l.slice().sort((a, b) => a - b); return l.length ? +l[Math.min(l.length - 1, l.length * p | 0)].toFixed(1) : 0; };
  const N = () => REDE.nucleo, eu = () => N().on.get('eu');
  const tecla = (c, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { code: c, bubbles: true }));
  const poe = (x, z, y) => { const E = ATORES.EU, j = CENA.estado.j, h = y ?? FISICA.piso(x, TERRENO.altura(x, z) + 3, z); E.vx = E.vz = 0; E.caido = E.nado = 0; E.mole = null; j.p = [x, h, z]; j.vy = 0; j.chao = true; E.topo = E.yv = h; const e = E.A.e; e.x = x; e.y = h; e.z = z; e.vx = e.vz = 0; E.A.S.pronto = false; const me = eu(); me.x = x; me.y = h; me.z = z; };
  const olha = (x, z, tx, tz, pit = -.08) => { const y = Math.atan2(-(tx - x), -(tz - z)); CAMERA.C.yaw = y; CAMERA.C.pit = pit; CENA.estado.yaw = y; };
  // um quadro inteiro: conta do jogo e preparo do desenho (a placa fica desligada)
  const quadro = (dt = 1 / 30) => { const a = performance.now(); CENA.passo(dt); MORADA.quadro(dt); const b = performance.now(); CENA.desenhar(); const c = performance.now(); return [b - a, c - b]; };
  async function corre(n, cada) { const P = [], D = [], T = [], O = [], M = []; const R = CENA.rend; for (let i = 0; i < n; i++) { cada?.(i); const [p, d] = quadro(); P.push(p); D.push(d); T.push(p + d); O.push(R.info.render.calls); M.push(R.info.render.triangles / 1000); if (i % 4 == 3) await esperar(0); }
    return { ms: [q(T, .5), q(T, .95), q(T, 1)], contaMs: q(P, .5), desenhoMs: q(D, .5), ordens: Math.round(q(O, .5)), ordensMax: q(O, 1), milTri: Math.round(q(M, .5)) }; }
  async function assenta() { for (let i = 0; i < 20; i++) { quadro(); await esperar(40); } }

  const morro = n => DADOS.comunidades.find(c => c.nome == n);
  // [nome, x, z, olharX, olharZ, noAlto]
  const VISTAS = () => {
    const l = [['centro', 3263, 3230, 3263, 3360], ['praia', 3690, 4500, 3660, 4300]];
    for (const n of ['Morro da Alvorada', 'Pedra Lisa', 'Morro do Cruzeiro']) { const c = morro(n), k = n.split(' ').pop().toLowerCase(); l.push([k + '_pe', c.x, c.z + c.r + 18, c.x, c.z], [k + '_alto', c.x, c.z + 8, 3263, 3230, 1]); }
    l.push(['estrada', 3960, 5080, 3830, 4980], ['serra', 3650, 2130, 3150, 3640, 1]);
    return l;
  };
  async function vistas() { const r = {}; for (const [n, x, z, tx, tz, alto] of VISTAS()) { poe(x, z, alto ? FISICA.piso(x, 400, z) : undefined); olha(x, z, tx, tz); await assenta(); olha(x, z, tx, tz); r[n] = await corre(30); } return r; }
  async function interiores() { const r = {};
    const o = LOCAIS5J.palacio(DADOS.praca.pos || LUGARES5J.praca), W = (a, h, b) => LOCAIS5J.noMundo(o, a, h, b);
    const a = W(0, .1, -12.5), b = W(0, .1, -22); poe(a[0], a[2], a[1]); olha(a[0], a[2], b[0], b[2], 0); await assenta(); await assenta(); olha(a[0], a[2], b[0], b[2], 0); r.palacio = await corre(30);
    const p = DADOS.pontos.find(p => (p.k == 'cassino' || p.t == 'cassino') && p.pos).pos, S = Math.sin(p[3]), C = Math.cos(p[3]), V = (u, v) => [p[0] + u * C + v * S, p[2] - u * S + v * C], c = V(0, -2), d = V(0, -12);
    poe(c[0], c[1], p[1] + .1); olha(c[0], c[1], d[0], d[1], 0); await assenta(); await assenta(); r.cassino = await corre(30); return r; }

  async function carroNovo(m, x, z) { poe(x, z); const o = await REDE.pede('admin', { c: 'veiculo', m }); const pl = o.msg?.match(/Placa (\S+)/)?.[1]; if (!pl) throw Error('carro ' + m + ': ' + o.msg); N().E.veic[pl].tr = 0; return pl; }
  // carro de modelo ainda não baixado aparecendo: maior trabalho parado que ele causa
  async function chegada(modelos) { const r = {}, longas = []; let obs = null; try { obs = new PerformanceObserver(l => { for (const e of l.getEntries()) longas.push(e.duration); }); obs.observe({ entryTypes: ['longtask'] }); } catch { }
    poe(3480, 3180); olha(3480, 3180, 3480, 3300); await assenta();
    for (let k = 0; k < modelos.length; k++) { const m = modelos[k]; await esperar(100); longas.length = 0; const Q = []; const pl = await carroNovo(m, 3480 + k * 4, 3180); olha(3480 + k * 4, 3180, 3480 + k * 4, 3300); let pronto = -1; const t0 = performance.now();
      for (let i = 0; i < 90; i++) { const [p, d] = quadro(); Q.push(p + d); await esperar(15); const v = VEICULOS.L.get(pl); if (pronto < 0 && v?.V && window.CARROHD?.pronto?.(m) !== false) pronto = Math.round(performance.now() - t0); }
      r[m] = { piorQuadroMs: q(Q, 1), meioMs: q(Q, .5), piorTarefaMs: Math.round(Math.max(0, ...longas)), prontoMs: pronto }; }
    obs?.disconnect(); if (window.FORJA) r.ajudante = FORJA.R; return r; }
  async function juntos() { const M = ['faisca', 'serrano', 'cordial', 'gaivota', 'aurora', 'fortaleza', 'vila', 'nimbo', 'kitsune', 'raio']; for (let k = 0; k < M.length; k++) { await carroNovo(M[k], 3300 + (k % 5) * 5, 3196 + (k / 5 | 0) * 8); await assenta(); } poe(3310, 3225); olha(3310, 3225, 3310, 3200, -.15); await assenta(); await assenta(); olha(3310, 3225, 3310, 3200, -.15); return corre(40); }
  // dirige de verdade na avenida mais comprida: o carro nasce no meio da pista, apontado para o fim dela
  async function dirigindo() { const e = MALHA.arestas.filter(e => e.t == 'av' && !e.camada).sort((a, b) => b.L - a.L)[0], k = CIDADE.corte(e, e.ta + 12), yaw = Math.atan2(k.nz, -k.nx), J = yaw - Math.PI / 2, x = k.x - Math.sin(J) * 3.6, z = k.z - Math.cos(J) * 3.6;
    poe(x, z); eu().yaw = J; const o = await REDE.pede('admin', { c: 'veiculo', m: 'faisca' }), pl = o.msg.match(/Placa (\S+)/)[1], v = N().E.veic[pl], me = eu(); v.tr = 0; await assenta(); me.x = v.x; me.y = v.y; me.z = v.z; poe(v.x + 1.5, v.z); const en = await REDE.pede('entrarVeic', { placa: pl, as: 0 }); await esperar(300); await assenta(); const V = VEICULOS.L.get(pl); if (!ATORES.EU.A.vei && V?.V) ATORES.entraNo(ATORES.EU.A, V, 0); await REDE.pede('motor', { lig: 1 }); if (ATORES.EU.A.vei?.d) ATORES.EU.A.vei.d.lig = 1;
    const p0 = [CENA.estado.j.p[0], CENA.estado.j.p[2]]; tecla('KeyW', 1); let r; try { r = await corre(150); } finally { tecla('KeyW', 0); } r.andou = Math.round(Math.hypot(CENA.estado.j.p[0] - p0[0], CENA.estado.j.p[2] - p0[1])); r.entrou = !!(en.ok && ATORES.EU.A.vei); tecla('KeyF', 1); tecla('KeyF', 0); await REDE.pede('sairVeic', {}); await assenta(); return r; }
  // atravessa a cidade a 40 m/s (144 km/h): é onde aparecem os engasgos de carregar pedaço
  async function rapido() { const rota = [[3263, 3230], [3600, 3250], [3850, 3600], [3800, 4100], [3690, 4500], [3300, 4200], [2600, 3700], [1960, 3650]]; const T = []; const longas = []; let obs = null; try { obs = new PerformanceObserver(l => { for (const e of l.getEntries()) longas.push(e.duration); }); obs.observe({ entryTypes: ['longtask'] }); } catch { }
    poe(...rota[0]); await assenta();
    for (let k = 1; k < rota.length; k++) { const [ax, az] = rota[k - 1], [bx, bz] = rota[k], n = Math.ceil(Math.hypot(bx - ax, bz - az) / (40 / 15)); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; poe(x, z); olha(x, z, x + bx - ax, z + bz - az); const [p, d] = quadro(1 / 15); T.push(p + d); await esperar(0); } }
    obs?.disconnect(); return { quadros: T.length, ms: [q(T, .5), q(T, .95), q(T, .99), q(T, 1)], acima33: T.filter(t => t > 33).length, acima100: T.filter(t => t > 100).length }; }
  const memoria = () => { window.gc?.(); window.gc?.(); return { jsMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), geometrias: CENA.rend.info.memory.geometries, texturas: CENA.rend.info.memory.textures, videoMB: Math.round(CENA.vram?.() || 0) }; };
  const arquivos = () => { const l = performance.getEntriesByType('resource').filter(e => /\.(js|png|jpg)(\?|$)/.test(e.name)); return { n: l.length, MB: +(l.reduce((s, e) => s + (e.decodedBodySize || 0), 0) / 1048576).toFixed(2), js: l.filter(e => /\.js/.test(e.name)).length }; };
  // VAZAMENTO: repete muitas vezes a mesma coisa e vê se a memória continua subindo. O primeiro décimo é aquecimento.
  async function some(pl) { const v = N().E.veic[pl]; v.local = 'garagem'; v.mudou = 1; await REDE.pede('ping'); delete N().E.veic[pl]; }
  async function vezes(n, f) { const passos = []; for (let i = 0; i < n; i++) { await f(i); if (i == (n / 10 | 0) || i == (n / 2 | 0) || i == n - 1) { await esperar(300); passos.push(memoria()); } } const [a, b, c] = passos; return { vezes: n, aquecido: a, meio: b, fim: c }; }
  const anda = async (k = 3) => { for (let i = 0; i < k; i++) quadro(); await esperar(25); };
  async function vazaVeiculos(n = 200) { poe(3480, 3180); olha(3480, 3180, 3480, 3300); await assenta(); const M = ['faisca', 'gaivota', 'serrano', 'cordial', 'imperador', 'aurora', 'fortaleza', 'vila']; return vezes(n, async i => { const pl = await carroNovo(M[i % M.length], 3484, 3186); for (let k = 0; k < 12 && !VEICULOS.L.get(pl)?.V; k++) await anda(1); await anda(3); await some(pl); await anda(2); if (VEICULOS.L.has(pl)) await anda(6); }); }
  async function vazaRoupa(n = 200) { const R = ROUPAS, ids = [...R.por.values()].filter(r => r.preco > 0 && !r.vip && (!r.g || r.g == 'h')).filter((r, i) => i % 17 == 0).slice(0, 12).map(r => r.id); const me = eu(); for (const id of ids) if (!me.p.roupas.includes(id)) me.p.roupas.push(id); poe(3300, 3200); await assenta(); return vezes(n, async i => { const r = await REDE.pede('vestir', { id: ids[i % ids.length] }); if (!r.ok) throw Error(r.msg); await anda(3); }); }
  async function vazaInterior(n = 40) { const o = LOCAIS5J.palacio(DADOS.praca.pos || LUGARES5J.praca), a = LOCAIS5J.noMundo(o, 0, .1, -12.5), p = DADOS.pontos.find(p => (p.k == 'cassino' || p.t == 'cassino') && p.pos).pos; return vezes(n, async i => { if (i % 2) poe(a[0], a[2], a[1]); else poe(p[0], p[2], p[1] + .1); await anda(6); poe(3600, 2130); await anda(6); }); }
  return { vazaVeiculos, vazaRoupa, vazaInterior, vistas, interiores, chegada, juntos, dirigindo, rapido, memoria, arquivos, quadro, poe, olha, assenta, corre, carroNovo, q };
})();
