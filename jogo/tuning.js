// Modificações que mudam a forma do carro: rodas, para-choques, saias, difusor, capô, alargador, escapamento, bancos e volante.
// Cada peça é medida na própria lataria do modelo (um raio em cada ponto), por isso assenta em qualquer carro. Opções e preços: CATALOGO.MODS.
var TUNING = (() => {
  if (typeof MODELOS === 'undefined') globalThis.MODELOS = require('./modelos.js');
  const G = MODELOS, { m, ID } = G, { em, cx, Q, pano, torno, cil, disco, haste, tubo, Malha } = G.K, { PI, sin, cos, min, max, abs, pow } = Math, TAU = PI * 2, mis = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const { PINT, PRETO, PRETOB, CROMO, ACO, LIGA, PNEU, FRESTA, INT, LANT } = G.mats;
  // campos que mudam o desenho (os outros, como pintura e desempenho, não precisam de modelo novo)
  const CAMPOS = ['rodaM', 'perfil', 'pchF', 'pchT', 'saia', 'difusor', 'capo', 'wide', 'escape', 'banco', 'volante', 'pol'];
  const serve = id => { const c = (typeof CATALOGO !== 'undefined' ? CATALOGO : require('./catalogo.js')).veiculos[id]; return !!c && c.classe === 'carro' && !c.pesado; };
  // nome do modelo com as peças: "faisca~rodaM3,saia1". Sem peça nenhuma é o próprio nome
  function chave(id, q) { if (!q || !serve(id)) return id; const l = []; for (const k of CAMPOS) if (q[k] > 0) l.push(k + (q[k] | 0)); return l.length ? id + '~' + l.join(',') : id; }
  function faz(nome) { const [id, cfg] = nome.split('~'), cat = (typeof CATALOGO !== 'undefined' ? CATALOGO : require('./catalogo.js')); if (!cfg) return cat.veiculos[id].faz(); const T = {}; for (const p of cfg.split(',')) { const q = /^([a-zA-Z]+)(\d+)$/.exec(p); if (q && CAMPOS.includes(q[1])) T[q[1]] = +q[2]; } G.tune = T; try { return cat.veiculos[id].faz(); } finally { G.tune = null; } }

  // ---------- medir a lataria: um raio de fora para dentro ----------
  // eixo 0: do lado (u = altura, v = comprimento). 1: de cima (u = lado, v = comprimento). 2: da frente ou de trás (u = lado, v = altura)
  function medidor(P) {
    const OUTROS = [[1, 2], [0, 2], [0, 1]], tri = [], grade = [null, null, null];
    for (const nm in P) { if (nm !== 'corpo' && !/^porta/.test(nm)) continue; const A = P[nm].op, o = P[nm].piv || [0, 0, 0]; for (let i = 0; i < A.I.length; i += 3) { const q = [A.I[i], A.I[i + 1], A.I[i + 2]], d = A.G[q[0] * 4]; if (d === ID.int || d === ID.preto) continue; tri.push(q.map(j => [A.P[j * 3] + o[0], A.P[j * 3 + 1] + o[1], A.P[j * 3 + 2] + o[2]])); } }
    const indice = e => { const [i, j] = OUTROS[e], B = new Map(); for (const t of tri) { const a0 = Math.floor(min(t[0][i], t[1][i], t[2][i]) * 8), a1 = Math.floor(max(t[0][i], t[1][i], t[2][i]) * 8), b0 = Math.floor(min(t[0][j], t[1][j], t[2][j]) * 8), b1 = Math.floor(max(t[0][j], t[1][j], t[2][j]) * 8); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a * 1000 + b; let l = B.get(k); if (!l) B.set(k, l = []); l.push(t); } } return grade[e] = B; };
    // ponto mais de fora no lado s (+1 ou -1). null quando o raio passa direto
    return (e, s, u, v) => { const B = grade[e] || indice(e), [i, j] = OUTROS[e]; let x = -1e9; for (const [a, b, c] of B.get(Math.floor(u * 8) * 1000 + Math.floor(v * 8)) || []) { const d = (b[j] - c[j]) * (a[i] - c[i]) + (c[i] - b[i]) * (a[j] - c[j]); if (abs(d) < 1e-12) continue; const p = ((b[j] - c[j]) * (u - c[i]) + (c[i] - b[i]) * (v - c[j])) / d, q = ((c[j] - a[j]) * (u - c[i]) + (a[i] - c[i]) * (v - c[j])) / d, r = 1 - p - q; if (p < -1e-6 || q < -1e-6 || r < -1e-6) continue; const h = s * (p * a[e] + q * b[e] + r * c[e]); if (h > x) x = h; } return x > -1e8 ? s * x : null; };
  }
  // fecha os buracos de uma linha de medidas com o vizinho e amacia os degraus
  const cheia = (l, pad) => { const r = l.slice(); for (let i = 0; i < r.length; i++) if (r[i] == null) { for (let d = 1; d < r.length && r[i] == null; d++) r[i] = l[i - d] ?? l[i + d] ?? null; if (r[i] == null) r[i] = pad; } for (let k = 0; k < 2; k++) for (let i = 1; i < r.length - 1; i++) r[i] = (r[i - 1] + r[i] * 2 + r[i + 1]) / 4; return r; };
  const interp = (l, u) => { const q = lim(u, 0, 1) * (l.length - 1), i = min(l.length - 2, Math.floor(q)); return mis(l[i], l[i + 1], q - i); };
  // tábua: 8 cantos (embaixo a, b, c, d e em cima e, f, g, h), todas as faces
  const bloco = (p, mat) => { const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [2, 6, 7, 3], [1, 5, 6, 2], [0, 3, 7, 4]]; for (const f of F) Q(p[f[0]], p[f[1]], p[f[2]], p[f[3]], mat, null, { dois: 1 }); };

  // ---------- rodas (eixo em y no desenho, deitada para x depois: igual à original) ----------
  const ARO = [null, .74, .80, .58]; // baixo, muito baixo, alto
  function roda(R, L, aro, est) {
    const r0 = R * aro, y = L / 2, terra = est === 6;
    em(0, 0, 0, 0, () => {
      torno(0, 0, 0, [[r0 * .98, -y * .86], [r0 * 1.03, -y], [max(r0 * 1.05, R * .90), -y], [R * .97, -y * .86], [R, -y * .62], [R, 0], [R, y * .62], [R * .97, y * .86], [max(r0 * 1.05, R * .90), y], [r0 * 1.03, y], [r0 * .98, y * .86]], PNEU, 32);
      if (terra) for (let i = 0; i < 20; i++) em(0, 0, 0, i / 20 * TAU, () => { for (const s of [-1, 1]) cx(R - .004, s * y * .52 - y * .22, 0, .026, y * .44, R * .12, PNEU, { r: .004 }); });
      else for (const s of [-.38, 0, .38]) torno(0, y * s - .003, 0, [[R + .0012, 0], [R + .0012, .006]], FRESTA, 32);
      torno(0, 0, 0, [[r0, y * .90], [r0 * .94, y * .80], [r0 * .90, y * .1], [r0 * .88, -y * .8]], LIGA, 32, { dentro: true });
      disco(0, -y * .35, 0, r0 * .62, ACO, 24, 1);
      // um raio: do cubo ao aro, com largura nas duas pontas e o giro entre elas
      const raio = (a0, a1, w0, w1, ri = .14, re = .91, y0 = .50, y1 = .80, mat = LIGA) => { const p = (a, r, w, h) => [cos(a) * r0 * r - sin(a) * w, y * h, sin(a) * r0 * r + cos(a) * w]; const A = p(a0, ri, w0, y0), B = p(a1, re, w1, y1), C = p(a1, re, -w1, y1), D = p(a0, ri, -w0, y0), a = p(a0, ri, w0, y0 - .14), b = p(a1, re, w1, y1 - .12), c = p(a1, re, -w1, y1 - .12), d = p(a0, ri, -w0, y0 - .14); Q(A, B, C, D, mat, null, { dois: 1 }); Q(a, b, B, A, mat, null, { dois: 1 }); Q(D, C, c, d, mat, null, { dois: 1 }); };
      const face = (rr, h, mat = LIGA) => disco(0, y * h, 0, r0 * rr, mat, 32, 1), furo = (n, rr, rf, h, ph = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + ph; em(cos(a) * r0 * rr, y * h, sin(a) * r0 * rr, 0, () => disco(0, 0, 0, r0 * rf, FRESTA, 10, 1)); } };
      const aro1 = (r, h, mat) => torno(0, y * h, 0, [[r0 * r, 0], [r0 * (r + .045), .004]], mat, 32);
      if (est === 1) for (let i = 0; i < 5; i++) raio(i / 5 * TAU, i / 5 * TAU, r0 * .10, r0 * .15);
      else if (est === 2) for (let i = 0; i < 16; i++) raio(i / 16 * TAU, i / 16 * TAU, r0 * .026, r0 * .030);
      else if (est === 3) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; raio(a, a, r0 * .085, r0 * .075, .14, .52, .50, .66); for (const s of [-1, 1]) raio(a, a + s * .30, r0 * .055, r0 * .055, .50, .91, .66, .80); }
      else if (est === 4) { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; raio(a, a + .55, r0 * .055, r0 * .15, .18, .91, .56, .82); } aro1(.86, .86, CROMO); }
      else if (est === 5) { face(.90, .56); face(.72, .66, CROMO); face(.34, .70, CROMO); furo(8, .81, .065, .58); aro1(.90, .80, CROMO); }
      else if (est === 6) { for (let i = 0; i < 6; i++) raio(i / 6 * TAU, i / 6 * TAU, r0 * .17, r0 * .20, .14, .90, .52, .74); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; em(cos(a) * r0 * .93, y * .905, sin(a) * r0 * .93, 0, () => disco(0, 0, 0, r0 * .025, CROMO, 6, 1)); } }
      else if (est === 7) { face(.90, .22); torno(0, y * .22, 0, [[r0 * .55, 0], [r0 * .58, y * .30], [r0 * .40, y * .42], [0, y * .44]], LIGA, 32); furo(6, .73, .10, .225, .2); aro1(.88, .86, CROMO); }
      else if (est === 8) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; for (const s of [-1, 1]) raio(a + s * .16, a + s * .07, r0 * .045, r0 * .075); }
      cil(0, y * .30, 0, r0 * .17, y * .30, LIGA, { n: 16 }); disco(0, y * .605, 0, r0 * .10, est === 6 ? PRETO : CROMO, 12, 1);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; em(cos(a) * r0 * .125, y * (est === 5 ? .72 : .61), sin(a) * r0 * .125, 0, () => disco(0, 0, 0, .008, ACO, 6, 1)); }
    }, 0, -PI / 2);
  }

  // ---------- bancos e volante esportivos ----------
  const banco = (T, x, y, z, w, M1, M2, o = {}) => { if (!T.banco) return false; const inc = o.inc ?? -.20, K = INT('#141518', .5), V = INT('#a3161c', .6);
    em(x, y, z, o.ry || 0, () => { cx(0, 0, .02, w, .12, .50, M1, { r: .045, n: 3 }); for (const s of [-1, 1]) cx(s * (w / 2 - .03), .07, .03, .065, .13, .46, M2, { r: .03, n: 2 }); em(0, .10, -.22, 0, () => { const h = (o.h || .58) + .10; cx(0, 0, 0, w * .80, h, .10, M1, { r: .045, n: 3 }); for (const s of [-1, 1]) { cx(s * (w / 2 - .045), .02, .05, .085, h * .55, .11, M2, { r: .035, n: 2 }); cx(s * (w / 2 - .075), h * .64, .02, .09, h * .34, .10, M2, { r: .03, n: 2 }); cx(s * w * .17, h * .80, .052, .07, .05, .012, K, { r: .004 }); if (T.banco > 1) cx(s * w * .13, .05, .056, .045, h * .80, .012, V, { r: .004 }); } if (T.banco > 1) cx(0, h * .14, .066, w * .52, .04, .012, V, { r: .004 }); }, inc); });
    return true; };
  const volante = (T, x, y, z, r, inc) => { if (!T.volante) return false; const M1 = INT('#121316', .45), V = INT('#c41c22', .5);
    G.K && G.parte('volante', [x, y, z], { inc }); G.dentro('volante', () => {
      const pts = Array.from({ length: 29 }, (_, i) => { const a = i / 28 * TAU; let px = cos(a) * r, py = sin(a) * r; if (T.volante === 1) py = max(py, -r * .70); else { px = lim(px * 1.22, -r, r); py = lim(py, -r * .66, r * .66); } return [px, py, 0]; });
      tubo(pts, .018, M1, 8, { aberto: 1 }); cx(0, -.045, -.012, .14, .09, .034, M1, { r: .012, n: 2 }); for (const a of [0, PI, -PI / 2]) haste([cos(a) * .05, sin(a) * .04 - .005, -.006], [cos(a) * r * .96, sin(a) * r * (T.volante === 1 ? .68 : .64), 0], .011, M1, 6);
      cx(0, (T.volante === 1 ? r : r * .66) - .018, .008, .024, .036, .030, V, { r: .004 }); em(0, 0, .006, 0, () => disco(0, 0, 0, .022, CROMO, 14, 1), PI / 2);
      if (T.volante === 2) for (let i = 0; i < 5; i++) cx((i - 2) * .018, -.012, .008, .012, .010, .006, m('luz', i < 2 ? '#2bd45a' : i < 4 ? '#ffb020' : '#ff2a2a', .2), { r: .002 });
    });
    return true; };

  // ---------- peças de fora ----------
  function veste(o) {
    const T = G.tune; if (!T) return; const { s, P, z0, z1, zr, zf, R, b, W } = o, Ra = R + (s.folga || .075);
    // rodas: modelo e perfil novos no mesmo raio (o pneu não muda de diâmetro)
    if (T.rodaM || T.perfil) { const aro = ARO[T.perfil] || s.aro || .66, est = T.rodaM || ({ aco: 5, liga: 1, esporte: 2, luxo: 2, bruta: 6 }[s.liga] || 1); for (const q of ['T', 'F']) for (const sx of [1, -1]) { const nm = 'roda' + q + (sx > 0 ? 'E' : 'D'); P[nm].op = new Malha(); G.dentro(nm, () => em(0, 0, 0, sx > 0 ? 0 : PI, () => roda(R, s.pneu, aro, est))); } }
    // aro maior ou menor no mesmo desenho da roda: o miolo cresce e o pneu fica mais fino (o diâmetro é o BAIXO.pose que muda)
    if (T.pol) { const a0 = R * .70, a1 = R * lim(.70 + (T.pol - 17) * .024, .60, .87); for (const q of ['T', 'F']) for (const sx of [1, -1]) { const A = P['roda' + q + (sx > 0 ? 'E' : 'D')].op; for (let i = 0; i < A.n; i++) { const y = A.P[i * 3 + 1], z = A.P[i * 3 + 2], r = Math.hypot(y, z); if (r < 1e-6) continue; const n = r <= a0 ? r * a1 / a0 : a1 + (r - a0) * (R - a1) / max(1e-6, R - a0), f = n / r; A.P[i * 3 + 1] = y * f; A.P[i * 3 + 2] = z * f; } } }
    if (!(T.pchF || T.pchT || T.saia || T.difusor || T.capo || T.wide || T.escape)) return;
    const sup = medidor(P), N = 30;
    // linha da frente (d = 1) ou de trás (d = -1) da lataria numa altura
    const linha = (d, y, k = .88) => cheia(Array.from({ length: N + 1 }, (_, i) => sup(2, d, mis(-W * k, W * k, i / N), y)), d > 0 ? z1 - .15 : z0 + .15);
    // lâmina rente à lataria: sai "fora" metros para a frente (ou para trás) e entra um pouco por baixo
    const lamina = (d, y0, y1, fora, k, mat, base = y0 + .03) => { const l = linha(d, base, k), x = u => mis(-W * k, W * k, u), z = u => interp(l, u); const borda = u => fora * (1 - .25 * pow(abs(u * 2 - 1), 6)); pano(N, 1, (u, v) => [x(u), y1, z(u) + d * mis(-.07, borda(u), v)], mat, { dois: 1 }); pano(N, 1, (u, v) => [x(u), y0, z(u) + d * mis(-.07, borda(u), v)], mat, { dois: 1 }); pano(N, 1, (u, v) => [x(u), mis(y0, y1, v), z(u) + d * borda(u)], mat, { dois: 1 }); for (const u of [0, 1]) Q([x(u), y0, z(u) - d * .07], [x(u), y0, z(u) + d * borda(u)], [x(u), y1, z(u) + d * borda(u)], [x(u), y1, z(u) - d * .07], mat, null, { dois: 1 }); };
    // pele nova sobre o para-choque: acompanha a lataria ponto a ponto, "fora" metros para fora
    const pele = (d, y0, y1, fora, k, mat, n = 5) => { const L = Array.from({ length: n + 1 }, (_, j) => linha(d, mis(y0, y1, j / n), k)); pano(N, n, (u, v) => { const j = Math.round(v * n), beira = j === n || u < .001 || u > .999 ? 0 : 1; return [mis(-W * k, W * k, u), mis(y0, y1, j / n), interp(L[j], u) + d * (.004 + fora * beira)]; }, mat, { dois: 1 }); };
    G.dentro('corpo', () => {
      if (T.pchF) { const g = T.pchF > 1;
        pele(1, b + .03, b + (g ? .20 : .15), g ? .040 : .026, .80, PINT);
        pele(1, b + .055, b + (g ? .135 : .105), g ? .055 : .040, g ? .44 : .34, PRETOB, 3);
        if (g) for (const x of [-.22, 0, .22]) { const zb = sup(2, 1, x * W, b + .095) ?? z1 - .15; cx(x * W, b + .058, zb + .030, .022, .075, .055, ACO, { r: .004 }); }
        lamina(1, b - .005, b + .022, g ? .115 : .065, .84, PRETOB, b + .045);
        for (const sx of [1, -1]) for (let i = 0; i < (g ? 2 : 1); i++) { const y = b + .16 + i * .085, x = sx * W * .80, zb = sup(2, 1, x, y) ?? z1 - .3, xb = sx * W * .64, za = sup(2, 1, xb, y) ?? z1 - .2; bloco([[xb, y + .012, za - .04], [xb, y + .004, za + .045], [x + sx * .02, y - .012, zb + .040], [x + sx * .02, y - .004, zb - .06], [xb, y + .022, za - .04], [xb, y + .014, za + .045], [x + sx * .02, y - .002, zb + .040], [x + sx * .02, y + .006, zb - .06]], PRETOB); } }
      if (T.pchT) { const g = T.pchT > 1;
        pele(-1, b + .04, b + (g ? .24 : .19), g ? .040 : .024, .82, PINT);
        pele(-1, b + .05, b + .12, g ? .050 : .034, .55, PRETOB, 3);
        if (g) for (const sx of [1, -1]) for (let i = 0; i < 3; i++) { const x = sx * W * (.66 + i * .055), zb = sup(2, -1, x, b + .16) ?? z0 + .15; cx(x, b + .125, zb - .040, .018, .085, .030, PRETOB, { r: .004 }); }
        lamina(-1, b + .015, b + .040, g ? .075 : .045, .84, g ? PRETOB : PINT, b + .06); }
      if (T.difusor) { const g = T.difusor > 1, n = g ? 5 : 3, larg = W * (g ? .66 : .52), l = linha(-1, b + .09, .70), zb = x => interp(l, (x / (W * .70) + 1) / 2);
        pano(N, 1, (u, v) => { const x = mis(-larg, larg, u); return [x, mis(b + .055, b - .012, v), zb(x) + mis(.24, -.035, v)]; }, PRETOB, { dois: 1 });
        for (let i = 0; i < n; i++) { const x = mis(-larg * .92, larg * .92, i / (n - 1)), z = zb(x), h = g ? .095 : .065; bloco([[x - .007, b + .05, z + .24], [x - .007, b - .012, z - .035], [x - .007, b - .012 - h * .5, z - (g ? .075 : .045)], [x - .007, b - .012, z + .10], [x + .007, b + .05, z + .24], [x + .007, b - .012, z - .035], [x + .007, b - .012 - h * .5, z - (g ? .075 : .045)], [x + .007, b - .012, z + .10]], PRETO); }
        if (g) haste([-larg * .35, b + .02, zb(-larg * .35) - .03], [larg * .35, b + .02, zb(larg * .35) - .03], .010, m('lant', '#c2151c', .1), 6); }
      if (T.escape) { const y = b + .115, l = linha(-1, y, .80), zb = x => interp(l, (x / (W * .80) + 1) / 2);
        const ponta = (x, py, r, z) => em(x, py, z, 0, () => { torno(0, 0, 0, [[r * .80, -.05], [r * .92, .085], [r, .095], [r * 1.14, .088], [r * 1.14, 0], [r * .9, -.05]], CROMO, 20); torno(0, 0, 0, [[r * .80, .088], [r * .74, -.04]], FRESTA, 20, { dentro: true }); disco(0, -.03, 0, r * .75, FRESTA, 20, 1); }, -PI / 2);
        const caixa = (x, w, h) => { const z = zb(x); cx(x, y - h / 2, z - .012, w, h, .05, PRETOB, { r: .016, n: 2 }); return z - .020; };
        if (T.escape === 1) for (const sx of [1, -1]) ponta(sx * W * .60, y, .058, caixa(sx * W * .60, .17, .135));
        else if (T.escape === 2) for (const sx of [1, -1]) { const z = caixa(sx * W * .56, .25, .115); for (const d of [-.058, .058]) ponta(sx * W * .56 + d, y, .044, z); }
        else if (T.escape === 3) { const z = caixa(0, .30, .135); for (const d of [-.068, .068]) ponta(d, y, .055, z); }
        else for (const sx of [1, -1]) for (const dz of [0, .13]) { const z = zr + Ra + .14 + dz, x = sup(0, sx, b + .07, z) ?? sx * (W - .04); em(x - sx * .02, b + .045, z, 0, () => em(0, 0, 0, sx * PI / 2, () => ponta(0, 0, .036, 0), .0)); } }
      // saia lateral entre as rodas
      if (T.saia) { const g = T.saia > 1, za = zr + Ra + .015, zc = zf - Ra - .015, n = 24;
        for (const sx of [1, -1]) { const l = cheia(Array.from({ length: n + 1 }, (_, i) => { const x = sup(0, sx, b + .10, mis(za, zc, i / n)); return x == null ? null : abs(x); }), W - .02), x = u => interp(l, u), z = u => mis(za, zc, u), fora = g ? .055 : .032;
          const perfil = [[-.005, b + .115], [fora * .75, b + .085], [fora, b + .030], [fora * .9, b - .018], [-.06, b - .012]];
          pano(n, perfil.length - 1, (u, v) => { const q = perfil[Math.round(v * (perfil.length - 1))]; return [sx * (x(u) + q[0]), q[1], z(u)]; }, PINT, { dois: 1 });
          for (const u of [0, 1]) for (let k = 1; k < perfil.length - 1; k++) Q([sx * (x(u) + perfil[0][0]), perfil[0][1], z(u)], [sx * (x(u) + perfil[k][0]), perfil[k][1], z(u)], [sx * (x(u) + perfil[k + 1][0]), perfil[k + 1][1], z(u)], [sx * (x(u) + perfil[0][0]), perfil[0][1], z(u)], PINT, null, { dois: 1 });
          if (g) { pano(n, 1, (u, v) => [sx * (x(u) + mis(-.02, fora + .045, v)), b - .020, z(u)], PRETOB, { dois: 1 }); for (const u of [0.06, .94]) bloco([[sx * (x(u) + fora), b - .02, z(u) - .012], [sx * (x(u) + fora + .045), b - .02, z(u) - .012], [sx * (x(u) + fora + .045), b - .02, z(u) + .012], [sx * (x(u) + fora), b - .02, z(u) + .012], [sx * (x(u) + fora), b + .03, z(u) - .012], [sx * (x(u) + fora + .03), b - .012, z(u) - .012], [sx * (x(u) + fora + .03), b - .012, z(u) + .012], [sx * (x(u) + fora), b + .03, z(u) + .012]], PRETOB); } } }
      // capô: medido por cima, no meio do caminho entre o para-brisa e o farol
      if (T.capo) { const v0 = s.v[0], za = v0 + (z1 - v0) * .22, zc = v0 + (z1 - v0) * .66, alto = (x, z) => sup(1, 1, x, z) ?? s.h;
        const calombo = (xc, w, h, boca) => { const nz = 10, nx = 10; const Y = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => alto(xc + mis(-w, w, i / nx), mis(za, zc, j / nz)))); pano(nx, nz, (u, v) => { const i = Math.round(u * nx), j = Math.round(v * nz), lado = pow(sin(u * PI), .45), sobe = j / nz < .75 ? pow(j / nz / .75, .8) : 1; return [xc + mis(-w, w, u) * (1 - .10 * (1 - v)), Y[j][i] + .003 + h * lado * sobe, mis(za, zc, v)]; }, PINT, { dois: 1 }); pano(nx, 1, (u, v) => { const i = Math.round(u * nx), lado = pow(sin(u * PI), .45); return [xc + mis(-w, w, u), Y[nz][i] + .002 + h * lado * v, zc - .002]; }, boca ? FRESTA : PINT, { dois: 1 }); if (boca) for (const k of [-.45, 0, .45]) haste([xc + k * w, Y[nz][5] + .006, zc + .003], [xc + k * w, Y[nz][5] + h * .85, zc + .003], .004, ACO, 5); };
        if (T.capo === 1) calombo(0, W * .26, .062, true);
        else if (T.capo === 2) for (const sx of [1, -1]) { const xc = sx * W * .40, w = W * .14; for (let k = 0; k < 4; k++) { const z = mis(za + .05, zc - .05, k / 3), q = (dx, dz, h) => [xc + dx, alto(xc + dx, z + dz) + h, z + dz]; Q(q(-w, -.028, .005), q(w, -.028, .005), q(w, .022, .005), q(-w, .022, .005), FRESTA, null, { dois: 1 }); Q(q(-w, -.030, .006), q(w, -.030, .006), q(w, -.004, .024), q(-w, -.004, .024), PRETOB, null, { dois: 1 }); } }
        else { calombo(0, W * .34, .105, true); for (const sx of [1, -1]) calombo(sx * W * .56, W * .09, .030, false); } }
      // alargador (preto, parafusado) ou widebody (pintado e mais largo, com as rodas para fora)
      if (T.wide) { const g = T.wide > 1, fora = g ? .070 : .034, mat = g ? PINT : PRETO, na = 26;
        for (const zc of [zr, zf]) for (const sx of [1, -1]) { const ang = i => mis(-.06, PI + .06, i / na), pt = (i, r) => [max(b - .005, R + sin(ang(i)) * r), zc - cos(ang(i)) * r];
          const xl = cheia(Array.from({ length: na + 1 }, (_, i) => { let x = null; for (const r of [Ra + .035, Ra + .075, Ra + .12]) { const [y, z] = pt(i, r), q = sup(0, sx, y, z); if (q != null) { x = abs(q); break; } } return x; }), W - .02);
          const xr = Array.from({ length: na + 1 }, (_, i) => { const [y, z] = pt(i, Ra + (g ? .125 : .085)), q = sup(0, sx, y, z); return q == null ? null : abs(q); }), xf = cheia(xr, W - .02);
          const perfil = (i, j) => { const r = [Ra + .002, Ra + .002, Ra + (g ? .055 : .040), Ra + (g ? .125 : .085)][j], [y, z] = pt(i, r), x = [xl[i] - .045, xl[i] + fora, max(xl[i], xf[i]) + fora * .72, xf[i] - .004][j]; return [sx * x, y, z]; };
          pano(na, 3, (u, v) => perfil(Math.round(u * na), Math.round(v * 3)), mat, { dois: 1 });
          for (const i of [0, na]) Q(perfil(i, 0), perfil(i, 1), perfil(i, 2), perfil(i, 3), mat, null, { dois: 1 });
          if (!g) for (let i = 2; i < na; i += 4) { const p = perfil(i, 2); em(p[0] + sx * .004, p[1], p[2], 0, () => cx(0, -.008, 0, .010, .016, .016, ACO, { r: .004 })); } } }
    });
    if (T.wide) for (const q of ['T', 'F']) for (const sx of [1, -1]) { const nm = 'roda' + q + (sx > 0 ? 'E' : 'D'); P[nm].piv[0] += sx * (T.wide > 1 ? .055 : .022); }
  }

  // ---------- o que as peças fazem de verdade ----------
  // q: mods do carro. vel em m/s; naRua falso = terra. Devolve multiplicadores de aderência, velocidade final e tempo de troca
  function efeito(q, vel, naRua) { const a = [0, .010, .030, .060, .018, .075][q.aero || 0] || 0, corre = lim((vel - 12) / 30, 0, 1); let ade = 1 + a * corre + [0, .020, .045][q.wide || 0] + [0, .010, .022, -.020][q.perfil || 0] + [0, .005, .010][q.difusor || 0] * corre + (q.arN < 0 ? .020 : q.arN > 0 ? -.020 : 0); if (!naRua) ade *= 1 + [0, -.03, -.06, .07][q.perfil || 0] + (q.rodaM === 6 ? .05 : 0) + (q.arN > 0 ? .06 : 0); return { ade, vm: 1 + [0, .015, .028][q.cambio || 0] - (a > .05 ? .01 : 0), troca: [1, .65, .40][q.cambio || 0] }; }
  return { CAMPOS, chave, faz, veste, banco, volante, roda, medidor, efeito, serve };
})();
if (typeof module !== 'undefined') module.exports = TUNING;
