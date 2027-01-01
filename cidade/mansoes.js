// Bairros nobres: mansões em lotes grandes, com muro, portão, jardim e piscina. E a praça central.
const MANSOES = (() => {
  const Math = CONTA; // contas iguais em todo lugar (cidade/conta.js)
  const { K, BR, cor, Q, bx, tubo, cil, em } = PECAS, PI = Math.PI, W = 36, D = 42, NM = 12; // lote: 36 m de frente por 42 m de fundo; frente em +z
  const CORES = ['#f4f1ea', '#efe5d2', '#e6d5b8', '#f7f5f0', '#dcc7a6', '#e9e3da', '#d9a986', '#ece9e4'];
  const GR = '#6f8f48', PEDRA = [214, 206, 192], ACO = '#2b3033', MAD = [196, 150, 108];
  // volume com vãos: n andares, camada de cada lado (frente, fundo, lados)
  let perto = 0, est = 0; const CLAS = () => est == 1 || est == 2 || est == 4, BRC = '#f7f3ea';
  // de perto cada parede vira vãos de verdade: janela funda com moldura, caixilho saltando no vidro, faixa entre andares, cunhal e rodapé de pedra
  function volP(x, y, z, w, d, n, h, g, k, t) { const a = x - w / 2, b = x + w / 2, m = z - d / 2, q = z + d / 2, H = n * h, S = [[[a, q], [b, q], g[0], w], [[b, m], [a, m], g[1] ?? g[0], w], [[b, q], [b, m], g[2] ?? g[0], d], [[a, m], [a, q], g[3] ?? g[2] ?? g[0], d]], cl = CLAS();
    S.forEach(([p0, p1, c, L], e) => { const u = Math.max(1, Math.round(L / 3)), at = v => [p0[0] + (p1[0] - p0[0]) * v, p0[1] + (p1[1] - p0[1]) * v]; if (c == K.finaJan) { for (let i = 0; i < n; i++) for (let j = 0; j < u; j++) PECAS.folha(at(j / u), at((j + 1) / u), y + i * h, y + (i + 1) * h, i == 0 && e == 0 && cl && j % 2 == 0 ? K.finaPorta : c, k, t, .9, cl ? { k: BRC } : { k: ACO, fino: 1 }); return; }
      Q([p0[0], y, p0[1]], [p1[0], y, p1[1]], [p1[0], y + H, p1[1]], [p0[0], y + H, p0[1]], c, k, [0, 0, u, n], t, .9); if (c == K.vidro) { const ang = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]), M = u * 2; for (let j = 0; j <= M; j++) { const p = at(j / M); em(p[0], y, p[1], ang, () => bx(0, 0, .03, j % 2 ? .05 : .09, H, j % 2 ? .08 : .13, K.liso, ACO, { topo: null })); } const c2 = at(.5); em(c2[0], y, c2[1], ang, () => { for (let i = 0; i <= n; i++) bx(0, Math.min(H - .1, i * h), .04, L, .1, .12, K.liso, ACO, { fundo: true }); bx(0, 2.45, .03, L, .06, .09, K.liso, ACO, { fundo: true }); }); } });
    if (cl) { for (let i = 1; i < n; i++) bx(x, y + i * h - .12, z, w + .2, .2, d + .2, K.liso, BRC, { fundo: true }); for (const p of [a, b]) for (const r of [m, q]) for (let i = 0; i < H / .55 - .5; i++) { const L = i % 2 ? .42 : .575; bx(p + (p < x ? 1 : -1) * (L / 2 - .05), y + i * .55, r + (r < z ? 1 : -1) * (L / 2 - .05), L, .5, L, K.liso, BRC, { topo: null }); } bx(x, y - .02, z, w + .174, .5, d + .16, K.pedra, PEDRA); }
    Q([a, y + H, q], [b, y + H, q], [b, y + H, m], [a, y + H, m], K.laje, [225, 222, 216], [0, 0, 4, 3]); }
  function vol(x, y, z, w, d, n, h, g, k, t = 255) { if (perto) return volP(x, y, z, w, d, n, h, g, k, t); const a = x - w / 2, b = x + w / 2, m = z - d / 2, q = z + d / 2, H = n * h, u = Math.max(1, Math.round(w / 3)), v = Math.max(1, Math.round(d / 3)); Q([a, y, q], [b, y, q], [b, y + H, q], [a, y + H, q], g[0], k, [0, 0, u, n], t, .9); Q([b, y, m], [a, y, m], [a, y + H, m], [b, y + H, m], g[1] ?? g[0], k, [0, 0, u, n], t, .9); Q([b, y, q], [b, y, m], [b, y + H, m], [b, y + H, q], g[2] ?? g[0], k, [0, 0, v, n], t, .9); Q([a, y, m], [a, y, q], [a, y + H, q], [a, y + H, m], g[3] ?? g[2] ?? g[0], k, [0, 0, v, n], t, .9); Q([a, y + H, q], [b, y + H, q], [b, y + H, m], [a, y + H, m], K.laje, [225, 222, 216], [0, 0, u, v]); }
  // casa e terreno saem separados: quando alguém entra, a casca da mansão some e o jardim continua na janela
  let bCasa = null, bLote = null; const noLote = f => { PECAS.usar(bLote); f(); PECAS.usar(bCasa); };
  // porta da frente: [x (vezes o lado), y, z] de cada estilo
  const PORTAS = [[3.4, 0, 2.5], [0, .7, 1.0], [-3.4, .3, .5], [3.4, .2, -3], [1.8, .3, .5], [3.4, 0, 2.5]];
  function entrada(i, s, l) { const [px, y, z] = PORTAS[i], x = px * s, mod = i == 0 || i == 3 || i == 5, m = mod ? [128, 84, 52] : i == 2 ? [40, 84, 120] : [112, 70, 40]; bx(x, y, z + .05, 1.75, 2.85, .16, K.liso, mod ? '#23262a' : '#f4efe4'); bx(x - .08, y + .03, z + .10, 1.24, 2.70, .14, K.madeira, m, { e: 1.6 }); bx(x + .68, y + .03, z + .11, .22, 2.70, .06, K.vidro, [200, 220, 224], { e: 2 }); if (l < 2) { bx(x - .55, y + .7, z + .22, .05, 1.4, .05, K.liso, mod ? '#d9dcdc' : '#d8ab5c'); for (const q of [-1, 1]) { bx(x + q * 1.15, y + 1.75, z + .10, .14, .46, .14, K.neon, '#ffd9a0'); } bx(x, y, z + .75, 1.5, .04, .8, K.tecido, '#6b5a48', { e: .5 }); } noLote(() => { const z0 = z + (i == 1 ? 5 : i == 2 ? 8.6 : i == 4 ? 4.1 : i == 3 ? 4 : .2); if (l < 2 && z0 < 8.6) { bx(x, -.1, (z0 + 8.8) / 2, 1.7, .13, 8.8 - z0, K.calcada, [232, 226, 214], { e: 2 }); const a = Math.min(x, s * 3.4), b = Math.max(x, s * 3.4); if (b - a > .5) bx((a + b) / 2, -.1, 8.6, b - a + 1.7, .125, 1.7, K.calcada, [232, 226, 214], { e: 2 }); } }); }
  const laje = (x, y, z, w, d, e = .32, k = [244, 242, 236]) => bx(x, y, z, w, e, d, K.liso, k, { fundo: true });
  function telhado(x, y, z, w, d, h = 2.4, b = .8) { const A = w / 2 + b, B = d / 2 + b, c = Math.max(0, d / 2 - w / 2), e = Math.max(0, w / 2 - d / 2), P = [[x - A, y, z + B], [x + A, y, z + B], [x + A, y, z - B], [x - A, y, z - B]], F = [x - e, y + h, z + c], G = [x + e, y + h, z - c], F2 = e ? [x + e, y + h, z] : F, G2 = e ? [x - e, y + h, z] : G, u = w / 3; if (e) { Q(P[0], P[1], [x + e, y + h, z], [x - e, y + h, z], K.telha, BR, [0, 0, u, d / 5]); Q(P[2], P[3], [x - e, y + h, z], [x + e, y + h, z], K.telha, BR, [0, 0, u, d / 5]); Q(P[1], P[2], [x + e, y + h, z], [x + e, y + h, z], K.telha, BR, [0, 0, d / 3, d / 5]); Q(P[3], P[0], [x - e, y + h, z], [x - e, y + h, z], K.telha, BR, [0, 0, d / 3, d / 5]); } else { Q(P[0], P[1], [x, y + h, z + c], [x, y + h, z + c], K.telha, BR, [0, 0, u, w / 5]); Q(P[2], P[3], [x, y + h, z - c], [x, y + h, z - c], K.telha, BR, [0, 0, u, w / 5]); Q(P[1], P[2], [x, y + h, z - c], [x, y + h, z + c], K.telha, BR, [0, 0, d / 3, w / 5]); Q(P[3], P[0], [x, y + h, z + c], [x, y + h, z - c], K.telha, BR, [0, 0, d / 3, w / 5]); } Q(P[3], P[2], P[1], P[0], K.madeira, MAD, [0, 0, u, d / 3], 0, .7); if (perto) { const c1 = '#9d5a40', t = (a, b) => tubo([[a[0], a[1] + .03, a[2], .12], [b[0], b[1] + .03, b[2], .12]], 6, K.liso, c1), T1 = e ? [x - e, y + h, z] : [x, y + h, z + c], T2 = e ? [x + e, y + h, z] : [x, y + h, z - c]; t(T1, T2); if (e) { t(P[0], T1); t(P[3], T1); t(P[1], T2); t(P[2], T2); } else { t(P[0], T1); t(P[1], T1); t(P[2], T2); t(P[3], T2); } for (const s of [-1, 1]) { bx(x, y - .12, z + s * (B + .05), 2 * A + .2, .13, .12, K.liso, '#ded9cc', { fundo: true }); bx(x + s * (A + .05), y - .12, z, .12, .13, 2 * B, K.liso, '#ded9cc', { fundo: true }); } } }
  const coluna = (x, y, z, h, r = .34, n = 12) => { tubo([[x, y, z, r * 1.35], [x, y + .3, z, r * 1.3], [x, y + .32, z, r], [x, y + h - .4, z, r * .88], [x, y + h - .38, z, r * 1.25], [x, y + h, z, r * 1.35]], n, K.liso, '#f6f2e8'); };
  const guarda = (x, y, z, w, ao = 0) => { const c = CLAS() ? [246, 242, 232] : [74, 80, 86]; if (ao) { bx(x, y, z, .04, 1, w, K.grade, c, { e: 1, topo: null }); bx(x, y + 1, z, .09, .06, w, K.liso, c, { fundo: true }); bx(x, y, z, .07, .06, w + .02, K.liso, c); } else { bx(x, y, z, w, 1, .04, K.grade, c, { e: 1, topo: null }); bx(x, y + 1, z, w, .06, .09, K.liso, c, { fundo: true }); bx(x, y, z, w + .02, .06, .07, K.liso, c); } };
  // piscina elevada, funda de verdade: deck alto, degraus do lado, parede de pastilha e escada por dentro. POCA guarda as medidas para a água, a colisão e quem deita
  const POCA = [], PH = 1.24, PM = 1.7, PN = 1.5; let qualM = -1;
  function piscina(x, z, w, d, l) { if (l == 2 && qualM >= 0) POCA[qualM] = { x, z, w, d, h: PH, agua: PH - .13, sol: [0, 1, 2].map(i => [x - w / 2 + 1.4 + i * 2.1, z - d / 2 - .66]) }; noLote(() => piscinaL(x, z, w, d, l)); }
  function piscinaL(x, z, w, d, l) { const k = [238, 233, 222], mad = [226, 200, 170], az = K.azulejo, ka = '#8fdbe6', X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, ez = Z1 + PN - .95;
    if (l) { bx(x, 0, z, w + PM * 2, PH - .16, d + PN * 2, K.liso, k, { topo: K.madeira, kt: mad, e: 2 }); Q([X0, PH - .15, Z1], [X1, PH - .15, Z1], [X1, PH - .15, Z0], [X0, PH - .15, Z0], K.piscina ?? az, K.piscina ? BR : '#38b6c4', [0, 0, w / 5, d / 5]); return; }
    // deck em volta (o lado da escada tem o recorte dos degraus)
    bx(x, 0, Z0 - PN / 2, w + PM * 2, PH, PN, K.liso, k, { topo: K.madeira, kt: mad, e: 2 }); bx((X0 + X1 + PM) / 2, 0, Z1 + PN / 2, w + PM, PH, PN, K.liso, k, { topo: K.madeira, kt: mad, e: 2 }); bx(X1 + PM / 2, 0, z, PM, PH, d, K.liso, k, { topo: K.madeira, kt: mad, e: 2 }); bx(X0 - PM / 2, 0, (Z0 + ez - .85) / 2, PM, PH, ez - .85 - Z0, K.liso, k, { topo: K.madeira, kt: mad, e: 2 });
    for (let i = 0; i < 5; i++) bx(X0 - PM + .17 + i * .34, 0, ez, .34, PH / 5 * (i + 1) - (i == 4 ? .001 : 0), 1.7, K.liso, k, { topo: K.madeira, kt: mad, e: 2 });
    // por dentro: fundo, paredes (um dedo para dentro do deck, senão as duas faces piscam), borda e a escada de sair
    { const X0 = x - w / 2 + .03, X1 = x + w / 2 - .03, Z0 = z - d / 2 + .03, Z1 = z + d / 2 - .03;     Q([X0, .02, Z1], [X1, .02, Z1], [X1, .02, Z0], [X0, .02, Z0], az, ka, [0, 0, w / 1.6, d / 1.6]); Q([X0, .02, Z0], [X1, .02, Z0], [X1, PH, Z0], [X0, PH, Z0], az, ka, [0, 0, w / 1.6, .8]); Q([X1, .02, Z1], [X0, .02, Z1], [X0, PH, Z1], [X1, PH, Z1], az, ka, [0, 0, w / 1.6, .8]); Q([X0, .02, Z1], [X0, .02, Z0], [X0, PH, Z0], [X0, PH, Z1], az, ka, [0, 0, d / 1.6, .8]); Q([X1, .02, Z0], [X1, .02, Z1], [X1, PH, Z1], [X1, PH, Z0], az, ka, [0, 0, d / 1.6, .8]); }
    for (const [a, b, c, e] of [[x, Z0 - .15, w + .6, .3], [x, Z1 + .15, w + .6, .3], [X0 - .15, z, .3, d], [X1 + .15, z, .3, d]]) bx(a, PH - .02, b, c, .05, e, K.liso, '#efeae0'); for (let i = 0; i < 3; i++) bx(X0 + .18 + i * .36, .02, Z1 - .7, .36, .93 - i * .31, 1.4, az, ka);
    for (const s of [-1, 1]) tubo([[X0 - .30, PH, Z1 - .7 + s * .74, .022], [X0 - .30, PH + .82, Z1 - .7 + s * .74, .022], [X0 + .55, PH + .55, Z1 - .7 + s * .74, .022], [X0 + .75, .4, Z1 - .7 + s * .74, .022]], 6, K.liso, '#d5d9da');
    for (let i = 0; i < 3; i++) em(X0 + 1.4 + i * 2.1, PH, Z0 - .66, 0, () => { bx(0, .25, .1, .66, .08, 1.0, K.liso, '#ffffff'); bx(0, .36, -.60, .66, .08, .5, K.liso, '#ffffff'); for (const a of [-.28, .28]) bx(a, 0, .4, .05, .25, .05, K.liso, '#8a8f90'); }); em(X1 + .9, PH, z, 0, () => { bx(0, 0, 0, .06, 2.4, .06, K.madeira); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, b = (i + 1) / 8 * 2 * PI; Q([1.5 * Math.sin(a), 2.15, 1.5 * Math.cos(a)], [1.5 * Math.sin(b), 2.15, 1.5 * Math.cos(b)], [0, 2.65, 0], [0, 2.65, 0], K.tecido, '#f3ead8', [0, 0, .5, .5], 0, 1, true); } }); }
  // caixas de colisão da piscina: [x, z, largura, fundura, altura, de]
  const caixasP = q => { const X0 = q.x - q.w / 2, X1 = q.x + q.w / 2, Z0 = q.z - q.d / 2, Z1 = q.z + q.d / 2, ez = Z1 + PN - .95, l = [[q.x, Z0 - PN / 2, q.w + PM * 2, PN, PH], [(X0 + X1 + PM) / 2, Z1 + PN / 2, q.w + PM, PN, PH], [X1 + PM / 2, q.z, PM, q.d, PH], [X0 - PM / 2, (Z0 + ez - .85) / 2, PM, ez - .85 - Z0, PH], [q.x, q.z, q.w, q.d, .02]]; for (let i = 0; i < 5; i++) l.push([X0 - PM + .17 + i * .34, ez, .34, 1.7, PH / 5 * (i + 1)]); for (let i = 0; i < 3; i++) l.push([X0 + .18 + i * .36, Z1 - .7, .36, 1.4, .95 - i * .31]); return l; };
  function lote(s, l, moderno) { noLote(() => loteL(s, l, moderno)); }
  function loteL(s, l, moderno) { // muro, portão, caminho de carro e canteiros
    const x0 = -W / 2, z1 = D / 2, gx = s * 9.4, hm = 2.5, kM = moderno ? [236, 233, 226] : [240, 230, 212], g = moderno ? K.reb : K.reb, esp = .28; const seg = (a, b, z) => bx((a + b) / 2, -2.6, z, b - a, 2.6 + hm, esp, g, kM, { topo: K.liso }); const g0 = gx - 2.6, g1 = gx + 2.6, p0 = s * 3.4 - .7, p1 = s * 3.4 + .7; const v = [[g0, g1], [p0, p1]].sort((a, b) => a[0] - b[0]); let a = x0; for (const [u, w] of v) { seg(a, u, z1 - .15); a = w; } seg(a, W / 2, z1 - .15); for (const q of [-1, 1]) bx(q * (W / 2 - .15), -2.6, 0, esp, 2.6 + hm - .2, D, g, kM, { topo: K.liso }); bx(0, -2.6, -D / 2 + .15, W, 2.6 + hm - .2, esp, g, kM, { topo: K.liso });
    // As duas folhas móveis e suas colisões são montadas em PORTAOV.
    Q([x0 + .3, -.03, z1 - .3], [W / 2 - .3, -.03, z1 - .3], [W / 2 - .3, -.03, -D / 2 + .3], [x0 + .3, -.03, -D / 2 + .3], K.grama, BR, [0, 0, W / 2.2, D / 2.2]); if (l == 2) return; for (const x of [g0 - .34, g1 + .34]) { bx(x, 0, z1 - .15, .7, hm + .45, .7, moderno ? K.pedra : K.reb, moderno ? PEDRA : kM); if (!l) cil(x, hm + .45, z1 - .15, .16, .34, K.neon, '#ffe2a6', { n: 8 }); }
    bx(gx, -.1, 14, 5, .14, 14, K.calcada, [226, 218, 204], { e: 2 }); bx(s * 3.4, -.1, 14.6, 1.7, .14, 12.6, K.calcada, [232, 226, 214], { e: 2 }); if (!l) { const bola = (x, z, q, y0 = 0) => tubo([[x, y0, z, q * .3], [x, y0 + q * .25, z, q * .8], [x, y0 + q * .8, z, q], [x, y0 + q * 1.35, z, q * .82], [x, y0 + q * 1.7, z, q * .3], [x, y0 + q * 1.76, z, .02]], 10, K.sebe, BR, { uv: (a, b) => [a, b] }), flor = (x, z, w, d, k) => { bx(x, -.05, z, w, .22, d, K.pedra, PEDRA, { topo: K.barro, e: 1.4 }); const n = Math.round(w * d * 9); for (let i = 0; i < n; i++) { const u = (i * .618034) % 1, v = (i * .754877) % 1, X = x - w / 2 + .15 + u * (w - .3), Z = z - d / 2 + .12 + v * (d - .24), h = .2 + (i % 4) * .05; tubo([[X, .14, Z, .10], [X, .14 + h * .7, Z, .13], [X, .14 + h, Z, .03]], 5, K.sebe, BR, { uv: (a, b) => [a * .3, b * .3] }); for (let q = 0; q < 3; q++) { const a = i * 2.4 + q * 2.1, c = [X + Math.cos(a) * .075, .10 + h + (q % 2) * .05, Z + Math.sin(a) * .075]; tubo([[c[0], c[1], c[2], .012], [c[0], c[1] + .035, c[2], .042], [c[0], c[1] + .06, c[2], .012]], 5, K.liso, k[i % k.length]); } } };
      const px = s * 3.4, FL = [['#d8436a', '#f2a7bd', '#ffffff'], ['#f3c43a', '#e8742c', '#ffffff'], ['#8a5fc4', '#d9c5f2', '#ffffff']][est % 3]; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const x = px + q * 1.15, z = 19 - i * 3; bx(x, 0, z, .1, .62, .1, K.liso, ACO); bx(x, .62, z, .13, .1, .13, K.neon, '#ffdfa8'); } flor(px - s * 1.9, 14.6, .8, 9, FL); for (const q of [-1, 1]) bola(px + q * 1.75, 19.2, .5); bola(s * 15.4, 16.6, .62); bola(s * 13.6, 6, .55);
      for (const q of [-1, 1]) for (const z of [-14, -6, 2, 10]) { bx(q * (W / 2 - .32), 1.9, z, .1, .2, .16, K.liso, ACO); bx(q * (W / 2 - .39), 1.95, z, .05, .1, .1, K.neon, '#ffdca0'); } }
    { let a = x0; const pe = (a, b) => { if (b - a > .4) bx((a + b) / 2, -2.6, z1 - .13, b - a, 3.3, esp + .1, K.pedra, PEDRA, { e: 2 }); }; for (const [u, w] of v) { pe(a, u); a = w; } pe(a, W / 2); a = x0; const pi = (a, b) => { if (b - a > .4) bx((a + b) / 2, hm, z1 - .15, b - a + .04, .09, esp + .16, K.liso, '#efeae0', { fundo: true }); }; for (const [u, w] of v) { pi(a, u); a = w; } pi(a, W / 2); }
    const hd = K.sebe ?? K.reb, kh = K.sebe ? BR : GR; for (const [x, w] of [[(x0 + v[0][0]) / 2, v[0][0] - x0 - 1.6], [(v[1][1] + W / 2) / 2, W / 2 - v[1][1] - 1.6]]) if (w > 1.5) bx(x, 0, z1 - 1.1, w, 1.25, .9, hd, kh, { e: 1.4 }); for (const q of [-1, 1]) bx(q * (W / 2 - .9), 0, -2, .8, 1.5, D - 9, hd, kh, { e: 1.4 }); }
  // ---------- estilos ----------
  const ESTILO = [
    (s, l) => { // moderna em balanço
      lote(s, l, true); vol(s * -2, 0, -3, 17, 11, 1, 3.4, [K.vidro, K.vidro, K.fina], [240, 238, 232]); laje(s * -2, 3.35, -2.4, 19, 13.4); vol(s * 1.4, 3.7, -1.6, 18, 9.6, 1, 3.3, [K.vidro, K.finaJan, K.fina], [244, 242, 237]); laje(s * 1.4, 6.95, -1.6, 19.4, 11); bx(s * 9.4, 0, -3.4, 5.6, 3.35, 9, K.pedra, PEDRA); bx(s * -6.6, 3.7, 3.3, 2.2, 3.25, .5, K.madeira, MAD); if (l < 2) { bx(s * 7.4, 3.7, 3.28, 4.6, 3.25, .4, K.madeira, MAD); for (const x of [7, 11.8]) bx(s * x, 0, 2.6, .3, 3.4, .3, K.liso, ACO); bx(s * -8, 3.68, -3, 5, .06, 10, K.madeira, [226, 200, 170], { e: 2 }); guarda(s * -8.6, 3.7, 3.9, 4); guarda(s * -10.6, 3.7, -1, 9.8, 1); } piscina(s * -7.4, 11.4, 10, 4.6, l); return [[s * -2, -3, 17, 11, 6.9], [s * 9.4, -3.4, 5.6, 9, 3.4]]; },
    (s, l) => { // neoclássica
      lote(s, l, false); const k = [246, 236, 214]; bx(0, 0, -5, 23, .7, 14.6, K.pedra, PEDRA); vol(0, .7, -5, 21, 12, 2, 3.7, [K.finaJan, K.finaJan, K.finaJan], k); for (const y of [4.3, 8]) laje(0, y, -5, 21.8, 12.8, .3, [250, 246, 236]); telhado(0, 8.35, -5, 20.4, 11.4, 3.1); const z = 3.4; if (l < 2) for (const x of [-4.8, -1.7, 1.7, 4.8]) coluna(x, .7, z, 7.2, .42, l ? 8 : 14); else for (const x of [-4.8, 4.8]) bx(x, .7, z, .7, 7.2, .7, K.liso, '#f6f2e8'); bx(0, 0, 2.6, 12, .712, 4, K.liso, '#efe9dc'); bx(0, 7.9, 2.4, 11.6, .8, 3.6, K.liso, '#faf6ec', { fundo: true }); Q([-6, 8.7, 4.25], [6, 8.7, 4.25], [0, 11, 4.25], [0, 11, 4.25], K.liso, '#faf6ec'); Q([6, 8.7, 4.25], [6, 8.7, 0], [0, 11, 0], [0, 11, 4.25], K.telha); Q([-6, 8.7, 0], [-6, 8.7, 4.25], [0, 11, 4.25], [0, 11, 0], K.telha); if (!l) { for (let i = 0; i < 4; i++) bx(0, i * .17, 5.7 - i * .34, 8 - i * .1, .18, .4, K.liso, '#efe9dc'); bx(0, .7, 1.06, 2.2, 3, .1, K.madeira, [120, 78, 48]); } if (l < 2) { cil(s * -8, 0, 13, 2.6, .55, K.pedra, PEDRA, { n: l ? 10 : 20 }); cil(s * -8, .5, 13, 2.2, .08, K.piscina ?? K.azulejo, K.piscina ? BR : '#38b6c4', { n: l ? 10 : 20 }); cil(s * -8, .5, 13, .3, 1.5, K.liso, '#efe9dc', { n: 10 }); cil(s * -8, 1.9, 13, 1.1, .16, K.liso, '#efe9dc', { n: 14, r2: 1.25 }); } piscina(s * 5, -16, 14, 5, l); return [[0, -5, 21, 12, 8.4]]; },
    (s, l) => { // colonial em L
      lote(s, l, false); const k = [250, 247, 240]; vol(s * -3, .3, -4, 18, 9, 2, 3.2, [K.finaJan, K.finaJan, K.finaJan], k); telhado(s * -3, 6.75, -4, 18, 9, 2.6); vol(s * 9, .3, 1.5, 8, 14, 1, 3.3, [K.finaJan, K.finaJan, K.finaJan], k); telhado(s * 9, 3.65, 1.5, 8, 14, 2); bx(0, -.2, -1, 28, .5, 20, K.calcada, [214, 150, 116], { e: 1.5 }); const x = s * -3.4, zv = .5; Q([x - 9.4, 3, zv + 3.4], [x + 9.4, 3, zv + 3.4], [x + 9.4, 4.1, zv], [x - 9.4, 4.1, zv], K.telha, BR, [0, 0, 6, 1.2], 0, 1, true); if (l < 2) for (let i = 0; i < 6; i++) bx(x - 9 + i * 3.6, .3, zv + 3.1, .3, 2.75, .3, K.madeira, [128, 86, 56]); bx(x, .3, .55, 1.6, 2.5, .1, K.liso, '#2f5f8a'); piscina(s * -7.4, 13.0, 10.4, 5, l); return [[s * -3, -4, 18, 9, 6.7], [s * 9, 1.5, 8, 14, 3.7]]; },
    (s, l) => { // pavilhão de pedra e vidro
      lote(s, l, true); vol(s * -4, .2, -7, 20, 8, 1, 3.7, [K.vidro, K.finaJan, K.pedra], [236, 232, 224], 60); laje(s * -4, 3.85, -5.6, 23, 12.4, .38, [238, 234, 226]); bx(s * -4, 3.79, -5.6, 22.6, .07, 12, K.madeira, MAD, { fundo: true, e: 2 }); bx(s * 9, 0, -3, 7, 6.6, 14, K.pedra, PEDRA, { topo: K.laje }); vol(s * 8.6, 6.6, -4, 9, 10, 1, 3, [K.vidro, K.vidro, K.fina], [240, 238, 232]); laje(s * 8.6, 9.6, -4, 10.4, 11.4); if (l < 2) { for (const x of [-14, -7.4, -.8]) bx(s * x, 0, .2, .22, 3.85, .22, K.liso, ACO); bx(s * -4, 0, -2, 22, .2, 6, K.madeira, [226, 200, 170], { e: 2 }); bx(s * 9, 0, 4.05, 4.8, 2.9, .1, K.madeira, [150, 108, 74]); } piscina(s * -7.8, 9.2, 11.6, 5.0, l); return [[s * -4, -7, 20, 8, 4], [s * 9, -3, 7, 14, 9.7]]; },
    (s, l) => { // mediterrânea com torre e arcos
      lote(s, l, false); const k = [236, 196, 150]; vol(s * -2, .3, -5, 19, 11, 2, 3.3, [K.finaJan, K.finaJan, K.finaJan], k); telhado(s * -2, 6.95, -5, 19, 11, 2.3, .45); vol(s * 9.5, .3, -2, 6, 6, 3, 3.315, [K.finaJan, K.finaJan, K.finaJan], k); telhado(s * 9.5, 10.25, -2, 6, 6, 1.9); const x = s * -2, z = 3.2; bx(x, 0, 2, 19, .3, 5, K.calcada, [220, 160, 124], { e: 1.5 }); laje(x, 3.55, 2, 19.4, 5.2, .3, [240, 205, 164]); if (l < 2) { guarda(x, 3.85, 4.5, 19); const n = 5, w = 3.8; for (let i = 0; i <= n; i++) bx(x - 9.5 + i * w, .3, z + 1.1, .55, 3.3, .55, K.fina, k); for (let i = 0; i < n; i++) for (let j = 0; j < (l ? 4 : 8); j++) { const m = l ? 4 : 8, a = j / m * PI, b = (j + 1) / m * PI, R = w / 2 - .28, cx = x - 9.5 + (i + .5) * w, y = 1.95, X = q => cx - Math.cos(q) * R, Y = q => y + Math.sin(q) * R * .86; Q([X(a), Y(a), z + 1.36], [X(b), Y(b), z + 1.36], [X(b), 3.58, z + 1.36], [X(a), 3.58, z + 1.36], K.fina, k, [0, 0, .3, .3], 0, 1, true); } } piscina(s * -6, 12.6, 10, 4.6, l); return [[s * -2, -5, 19, 11, 7], [s * 9.5, -2, 6, 6, 10.2]]; },
    (s, l) => { // três andares em terraços
      lote(s, l, true); const k = [246, 245, 241];
      // Embasamento recuado sob o pavimento térreo, também na versão espelhada.
      bx(-s, -.85, -4, 21.96, .85, 12.96, K.pedra, PEDRA, { topo: null }); for (const [i, w, d, z] of [[0, 22, 13, -4], [1, 18, 10.4, -5], [2, 12, 7.6, -6]]) { vol(s * (i * 1.4 - 1), i * 3.5, z, w, d, 1, 3.2, [K.vidro, K.vidro, K.fina], k); laje(s * (i * 1.4 - 1), i * 3.5 + 3.2, z, w + 1.6, d + 1.8); if (l < 2 && i) guarda(s * (i * 1.4 - 2.4), i * 3.5, z + d / 2 + 1.7, w + 2); } bx(s * 9.7, 0, -4, 1.2, 10.6, 9, K.pedra, PEDRA); if (l < 2) { bx(s * -10.4, 0, 3, .5, 3.2, 4, K.madeira, MAD); cil(s * -8.4, 7, .6, .1, .01, K.liso, ACO); } piscina(s * -6.6, 11.6, 12, 5, l); return [[s * -1, -4, 22, 13, 3.5], [s * .4, -5, 18, 10.4, 7], [s * 1.8, -6, 12, 7.6, 10.4]]; },
  ];
  // parte: 0 tudo, 1 só a casa, 2 só o terreno
  function emitir(i, l, parte = 0) { const real = PECAS.atual(), lixo = parte ? new PECAS.Balde(64) : real, s = i < 6 ? 1 : -1; bCasa = parte == 2 ? lixo : real; bLote = parte == 1 ? lixo : real; PECAS.usar(bCasa); perto = l === 0; est = i % 6; const r = ESTILO[i % 6](s, l); perto = 0; entrada(i % 6, s, l); PECAS.usar(real); return r; }
  const solidos = []; { const lixo = new PECAS.Balde(64); for (let i = 0; i < NM; i++) { PECAS.usar(lixo); lixo.nv = lixo.ni = 0; PECAS.zerar(); qualM = i; solidos.push(emitir(i, 2)); } qualM = -1; }
  // ---------- distribuição nos bairros nobres ----------
  const lista = []; // toda mansão construída, com a porta na medida do lote
  // o que a pessoa pisa antes da porta: varanda e degraus
  const PISOS = [[], [[0, 2.6, 12, 4, .7], [0, 4.7, 7.8, .5, .56], [0, 5.02, 7.9, .5, .42], [0, 5.36, 8, .5, .28], [0, 5.7, 8, .5, .14]], [[0, -1, 28, 20, .3]], [[-4, -2, 22, 6, .2]], [[-2, 2, 19, 5, .3]], []];
  function lotear(C) { const { H, N, P, altura, costa, rio, morro, mis, sua, sorteio } = TERRENO; let r = null; C.relato.mansoes = {}; let ult = -1; for (const F of [0, 1]) { C.fase(F); r = sorteio(F ? 9191 : 9090); ult = -1;
    for (const e of C.viasDe(F).slice().sort((a, b) => b.L - a.L)) { if (e.camada || e.t == 'ladeira') continue; for (const q of [-1, 1]) { let s = e.ta + 1; while (s < e.L - e.tb - 20) { const k0 = C.corte(e, s), b = C.urbano(k0.x, k0.z); if (!b || b.k != 'nobre' || e.ponte[k0.i]) { s += 6; continue; } let ok = 0; for (const [w, d] of [[40, 46], [36, 42], [32, 37], [28, 33]]) { if (s + w > e.L - e.tb + 1) continue; const k = C.corte(e, s + w / 2), ab = c => Math.max(0, ((c.x - k.x) * k.nx + (c.z - k.z) * k.nz) * q), av = Math.max(ab(C.corte(e, s)), ab(C.corte(e, s + w))), o = e.m + e.k + .2 + av + d / 2, x = k.x + k.nx * q * o, z = k.z + k.nz * q * o, ry = Math.atan2(-k.nx * q, -k.nz * q); if (av > 5 || costa(x, z) < 48 || rio(x, z) < 26 || !C.livre(x, z, ry, w, d)) continue; const [m, dm] = morro(x, z); if (m && dm < 1.2) continue; let mi = 1e9, ma = -1e9; C.ret(x, z, ry, w, d, (_, X, Z) => { const h = altura(X, Z); mi = Math.min(mi, h); ma = Math.max(ma, h); }); if (ma - k.y > 9 || k.y - mi > 8) continue; const y = k.y + .12, some = C.tomado(x, z, ry, w, d), inst = some ? () => { } : C.inst;
        const R = Math.hypot(w, d) / 2 + 16; if (!some) for (let j = Math.floor((z - R) / P); j <= (z + R) / P; j++) for (let i = Math.floor((x - R) / P); i <= (x + R) / P; i++) { const X = i * P - x, Z = j * P - z, u = Math.max(Math.abs(X * Math.cos(ry) - Z * Math.sin(ry)) - w / 2, Math.abs(X * Math.sin(ry) + Z * Math.cos(ry)) - d / 2), g = j * N + i; if (u < 14 && MALHA.dVia[g] > 1 && !(C.OC[Math.min(DADOS.lado - 1, j * P) * DADOS.lado + i * P] == 3 && u > 0)) H[g] = mis(y - .22, H[g], sua(0, 14, u)); }
        let i; do i = r() * NM | 0; while (i % 6 == ult); ult = i % 6; const sx = w / W, sz = d / D, c = PECAS.cor(CORES[r() * CORES.length | 0]).map(v => v / 255); inst('mansao' + i, x, y, z, ry, sx, c, 1, sz); inst('lote' + i, x, y, z, ry, sx, c, 1, sz); { const p = PORTAS[i % 6], q = i < 6 ? 1 : -1; if (!some) lista.push({ i, s: q, x, y, z, ry, sx, sz, w, d, bairro: b.n, porta: [p[0] * q * sx, p[1], p[2] * sz] }); } C.marca(x, z, ry, w, d, 3); const casaF = some ? () => { } : FISICA.casa, loc = (a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)]; for (const [a, b, ww, dd, h] of [...solidos[i], ...PISOS[i % 6].map(q => [q[0] * (i < 6 ? 1 : -1), ...q.slice(1)]), ...(POCA[i] ? caixasP(POCA[i]) : [])]) { const t = loc(a * sx, b * sz); casaF(t[0], y + h / 2, t[1], ry, ww * sx / 2, h / 2, dd * sz / 2); } const s2 = i < 6 ? 1 : -1; for (const [a, b, ww, dd] of [[-w / 2, 0, .3, d], [w / 2, 0, .3, d], [0, -d / 2, w, .3]]) { const t = loc(a, b); casaF(t[0], y + 1, t[1], ry, ww / 2, 1.3, dd / 2); } { const [a,b,c,direita] = [s2*3.4-.7,s2*3.4+.7,s2*9.4-2.6,s2*9.4+2.6].sort((p,q)=>p-q).map(v=>v*sx);
          for (const [u, v] of [[-w/2,a],[b,c],[direita,w/2]]) { const t = loc((u + v) / 2, d / 2 - .15*sz); casaF(t[0], y + 1, t[1], ry, (v - u) / 2, 1.3, .16); } }
        for (const [a, b] of [[-.42, .40], [.42, .33], [-.43, -.40], [.42, -.42], [-.43, .06], [s2 * .1, .42]]) { const t = loc(a * w, b * d), f = r(); inst(f < .6 ? 'coq_' + (r() * 4 | 0) : 'arv2_' + (r() * 3 | 0), t[0], y - .1, t[1], r() * 6, f < .6 ? .8 + r() * .3 : .7 + r() * .3); } const cs = loc(s2 * 9.4 * sx, d * .28); if (r() < .75) { r(); r(); } /* a vaga fica vazia: a casa está à venda, o carro é de quem comprar (os dois sorteios ficam para a cidade não mudar) */
        if (!some) C.relato.mansoes[b.n] = (C.relato.mansoes[b.n] || 0) + 1; ok = w; break; } s += ok ? ok + 1 : 4; } } }
    // palmeiras-imperiais nas calçadas nobres
    for (const e of C.viasDe(F)) { if (e.camada || e.t == 'ladeira') continue; for (const q of [-1, 1]) for (let s = e.ta + 5; s < e.L - e.tb - 4; s += 15) { const c = C.corte(e, s), b = C.urbano(c.x, c.z); if (!b || b.k != 'nobre' || e.ponte[c.i] || DADOS.comunidades.some(q => q.zona(c.x, c.z))) continue; C.inst('coq_' + (r() * 4 | 0), c.x + c.nx * q * (e.m + .7), c.y, c.z + c.nz * q * (e.m + .7), r() * 6, 1.18 + r() * .16); } } } C.fase(-1); }
  // Palácio Municipal, ala norte da Praça da Matriz. Origem no eixo do salão.
  // O piso fica na cota da praça e o corredor entre as colunas permanece livre.
  function palacio() {
    const marfim='#fff5d9', ouro='#e6b249', verde='#17615c', escuro='#123341';
    const bloco=(x,y,z,w,h,d,k)=>bx(x,y,z,w,h,d,K.liso,k,{c:1,fundo:1});
    const faixa=(x,y,z,w,h,d,k)=>bx(x,y,z,w,h,d,K.liso,k,{fundo:1});
    // O prédio é oco: as salas são de jogo/palacio.js (medidas em jogo/locais.js). As faces da fachada só existem do lado de fora:
    // da rua o vidro continua escuro e, de dentro, a janela mostra a praça.
    const frente=(x,y,z,w,h,d,k)=>{ const a=x-w/2,b=x+w/2,f=y+h,m=z-d/2,n=z+d/2,e=h>1?.8:.92;
      Q([a,y,n],[b,y,n],[b,f,n],[a,f,n],K.liso,k,[0,0,w/3,h/3],0,e);
      Q([b,y,n],[b,y,m],[b,f,m],[b,f,n],K.liso,k,[0,0,d/3,h/3],0,e);
      Q([a,y,m],[a,y,n],[a,f,n],[a,f,m],K.liso,k,[0,0,d/3,h/3],0,e);
      Q([a,f,n],[b,f,n],[b,f,m],[a,f,m],K.liso,k,[0,0,w/3,d/3]);
      Q([a,y,m],[b,y,m],[b,y,n],[a,y,n],K.liso,k,[0,0,w/3,d/3],0,.6); };
    // parede lisa num lado só, com vãos [de, até, base, topo]. eixo 'x': parede em x=p, ao longo de z; 'z': em z=p, ao longo de x. v: para que lado olha
    const pano=(eixo,p,v,i,j,y0,y1,vaos,k)=>{ const B=[...new Set([i,j,...vaos.flatMap(q=>[q[0],q[1]])])].sort((a,b)=>a-b), P=eixo=='x'?(t,y)=>[p,y,t]:(t,y)=>[t,y,p], vira=eixo=='x'?v>0:v<0;
      for(let n=0;n<B.length-1;n++){ let y=y0; const a=B[n],b=B[n+1],l=vaos.filter(q=>q[0]<(a+b)/2&&q[1]>(a+b)/2).sort((c,d)=>c[2]-d[2]);
        const poe=(u,w)=>{ if(w-u<.02)return; const [c,d]=vira?[b,a]:[a,b]; Q(P(c,u),P(d,u),P(d,w),P(c,w),K.liso,k,[0,0,(b-a)/3,(w-u)/3],0,.9); };
        for(const q of l){ poe(y,q[2]); y=q[3]; } poe(y,y1); } };
    const GA=-21.1,GB=-14.95,GC=-14.51,GD=-8.35,GH=3.2; // os dois portões da garagem oficial, na parede de trás da ala oeste
    // As alas laterais têm três pavimentos e janelas com peitoris de pedra.
    for (const s of [-1,1]) {
      const a=s*16.5,x0=a-8.5,x1=a+8.5,pedra=cor('#efdaba'),H=13.8;
      const atras=(c,d,y0,y1,g)=>{ const u=x=>(x1-x)/17*6; Q([c,y0,-27],[d,y0,-27],[d,y1,-27],[c,y1,-27],g,pedra,[u(c),y0/4.6,u(d),y1/4.6],0,.9); };
      Q([x0,0,-10],[x1,0,-10],[x1,H,-10],[x0,H,-10],K.reb,pedra,[0,0,6,3],0,.9);
      if(s>0){ atras(x1,x0,0,H,K.finaJan); Q([x1,0,-10],[x1,0,-27],[x1,H,-27],[x1,H,-10],K.finaJan,pedra,[0,0,6,3],0,.9); PECAS.col(a,0,-26.85,17,H,.3); }
      else { Q([x0,0,-27],[x0,0,-10],[x0,H,-10],[x0,H,-27],K.finaJan,pedra,[0,0,6,3],0,.9); atras(x1,x0,4.6,H,K.finaJan);
        for(const [c,d] of [[x1,GD],[GC,GB],[GA,x0]]){ atras(c,d,0,4.6,K.reb); PECAS.col((c+d)/2,0,-26.85,c-d,4.6,.3); }
        for(const [c,d] of [[GD,GC],[GB,GA]]){ atras(c,d,GH,4.6,K.reb); const m=(c+d)/2,w=c-d; faixa(m,GH,-27.06,w+.5,.26,.14,marfim); for(const q of [c+.13,d-.13]) faixa(q,0,-27.06,.26,GH,.14,marfim); Q([d,GH,-27],[c,GH,-27],[c,GH,-26.7],[d,GH,-26.7],K.liso,marfim,undefined,0,.6); }
        PECAS.col(a,GH,-26.85,17,H-GH,.3);
        // fundo da garagem, para quem olha de longe com o portão aberto
        pano('z',-15.72,-1,-21.45,-8.05,0,4.3,[[-17.1,-15.9,0,2.5]],'#8d8f8c'); pano('x',-21.45,1,-27,-15.72,0,4.3,[[-18.65,-17.45,0,2.5]],'#8d8f8c'); pano('x',-8.05,-1,-27,-15.72,0,4.3,[[-25.3,-23.5,0,2.8]],'#8d8f8c'); Q([-21.45,4.3,-27],[-8.05,4.3,-27],[-8.05,4.3,-15.72],[-21.45,4.3,-15.72],K.liso,'#8d8f8c',undefined,0,.7);
      }
      PECAS.col(a,0,-10.15,17,H,.3); PECAS.col(s*24.85,0,-18.5,.3,H,17);
      for (const y of [0,4.45,9.05,13.55]) {
        faixa(a,y,-9.89,17.36,.30,.22,marfim); faixa(s*25.09,y,-18.5,.18,.30,17,marfim);
        if(y||s>0) faixa(a,y,-27.11,17.36,.30,.22,marfim); else for(const [c,d] of [[-7.82,GD+.26],[GA-.26,-25.18]]) faixa((c+d)/2,0,-27.11,c-d,.30,.22,marfim);
      }
      // telhado. na ala oeste fica o heliponto, com a saída da escada reservada
      // laje de concreto por cima da moldura dourada, que fica só na beirada
      const laje=(c,d,e,f)=>{ const y=14.518; Q([c,y,f],[d,y,f],[d,y,e],[c,y,e],K.liso,'#a9a59b',[0,0,(d-c)/3,(f-e)/3],0,.95); };
      if(s>0){ bloco(a,13.85,-18.5,17.64,.52,17.8,verde); faixa(a,14.37,-18.5,17.8,.13,18,ouro); laje(a-8.55,a+8.55,-27.15,-9.85); }
      else {
        const X0=-25.32,X1=-7.68,Z0=-27.4,Z1=-9.6,hx0=-24.7,hx1=-21.5,hz0=-26.7,hz1=-20.2;
        for(const [c,d,e,f] of [[X0,X1,hz1,Z1],[hx1,X1,Z0,hz1],[X0,hx0,Z0,hz1],[hx0,hx1,Z0,hz0]]){ bloco((c+d)/2,13.85,(e+f)/2,d-c,.52,f-e,verde); }
        for(const [c,d,e,f] of [[X0-.08,X1+.08,hz1,Z1+.1],[hx1,X1+.08,Z0-.1,hz1],[X0-.08,hx0,Z0-.1,hz1],[hx0,hx1,Z0-.1,hz0]]){ faixa((c+d)/2,14.37,(e+f)/2,d-c,.13,f-e,ouro); }
        laje(-25.05,-7.95,hz1,-9.85); laje(hx1,-7.95,-27.15,hz1); laje(-25.05,hx0,-27.15,hz1); laje(hx0,hx1,-27.15,hz0);
      }
      for(let i=0;i<4;i++) {
        const x=s*(10.3+i*4.12);
        for(let j=0;j<3;j++) {
          const h=.85+j*4.6;
          frente(x,h,-9.95,2.38,3.05,.18,marfim);
          frente(x,h+.16,-9.82,2.03,2.73,.1,escuro);
          faixa(x,h+.16,-9.75,.08,2.73,.06,ouro);
          faixa(x,h+2.1,-9.74,2.04,.09,.06,ouro);
          faixa(x,h-.04,-9.84,2.65,.19,.48,marfim);
        }
      }
      for (const x of [8.25,12.37,16.49,20.61,24.73])
        faixa(s*x,.24,-9.86,.48,13.29,.38,marfim);
      // Pavilhões de canto, com cobertura em cobre oxidado.
      bloco(s*21,14.5,-14,6.2,2.4,6.2,marfim);
      faixa(s*21,16.9,-14,6.65,.23,6.65,ouro);
      tubo([[s*21,17.13,-14,3.18],[s*21,18.18,-14,2.72],[s*21,19.26,-14,1.69],[s*21,19.82,-14,.18]],16,K.liso,verde);
      cil(s*21,19.8,-14,.13,1.05,K.liso,ouro);
    }
    bloco(0,0,-26.65,16,14.3,.7,marfim);
    for(const s of [-1,1]){
      // as paredes do salão com as portas das alas
      pano('x',s*7.99,-s,-26.3,-10.9,0,14.3,[[-25.3,-23.5,0,2.8],[-25.3,-23.5,4.6,7.4],[-25.3,-23.5,9.2,12],[-13.15,-11.15,0,2.8]],marfim);
      bloco(s*5.75,0,-10.45,4.5,6.5,.90,marfim);
      faixa(s*3.51,0,-9.92,.21,6.5,.18,ouro);
      faixa(s*5.85,1,-9.93,2.5,4.55,.17,verde);
      for (const x of [2.7,5.8,8.9]) {
        coluna(s*x,0,-6.22,14.3,.55,12);
        PECAS.col(s*x,0,-6.22,1.15,14.30,1.15);
        faixa(s*x,.34,-6.22,1.27,.13,1.27,ouro);
        faixa(s*x,13.68,-6.22,1.32,.14,1.32,ouro);
      }
    }
    Q([-8,6.5,-10],[8,6.5,-10],[8,14.3,-10],[-8,14.3,-10],K.liso,marfim,[0,0,5.3,2.6],0,.8);
    Q([-8,6.5,-10.9],[8,6.5,-10.9],[8,6.5,-10],[-8,6.5,-10],K.liso,marfim,[0,0,5.3,.3],0,.6);
    PECAS.col(0,6.5,-10.45,16,7.8,.9);
    for(const x of [-6,-3,0,3,6]) {
      frente(x,7.65,-9.9,2.25,4.7,.24,verde);
      frente(x,7.8,-9.76,1.98,4.35,.09,escuro);
      faixa(x,7.8,-9.68,.12,4.35,.1,ouro);
      faixa(x,10.7,-9.67,2,.12,.1,ouro);
    }
    bx(0,14.3,-15.94,20,1.82,22.6,K.liso,marfim,{c:1}); // sem fundo sobre o salão: por dentro o teto abre para a cúpula
    Q([-10,14.3,-10],[10,14.3,-10],[10,14.3,-4.64],[-10,14.3,-4.64],K.liso,marfim,[0,0,6.6,1.8],0,.6);
    faixa(0,14.46,-4.62,19.9,1.5,.23,verde);
    faixa(0,16.12,-15.94,20.5,.25,23,ouro);
    // Letras douradas na fachada, sem textura adicional.
    const letras={P:[6,5,6,4,4],R:[6,5,6,5,5],E:[7,4,6,4,7],F:[7,4,6,4,4],
      I:[7,2,2,2,7],T:[7,2,2,2,2],U:[5,5,5,5,7],A:[2,5,7,5,5]};
    [...'PREFEITURA'].forEach((l,i)=>letras[l].forEach((linha,j)=>{
      for(let k=0;k<3;k++) if(linha&(4>>k)){
        const x=(i-4.5)*1.05+(k-1.5)*.24,y=15.58-j*.24,z=-4.495;
        Q([x,y,z],[x+.24,y,z],[x+.24,y+.24,z],[x,y+.24,z],K.liso,'#ffdb73');
      }
    }));
    // Frontão, frisos e brasão circular.
    const A=[-10,16.37,-4.72],B=[10,16.37,-4.72],T=[0,20.85,-4.72];
    Q(A,B,T,T,K.liso,marfim,undefined,0,1,true);
    Q([-8.65,16.67,-4.69],[8.65,16.67,-4.69],[0,20.48,-4.69],[0,20.48,-4.69],K.liso,verde);
    for (const s of [-1,1]) {
      tubo([[10.17*s,16.33,-4.66,.18],[0,20.94,-4.66,.18]],8,K.liso,ouro);
      Q([10*s,16.37,-4.72],T,[0,16.37,-10],[0,16.37,-10],K.liso,verde,undefined,0,1,true);
    }
    tubo([[0,18.28,-4.7,1.24],[0,18.28,-4.45,1.24]],24,K.liso,ouro,{tampa:1});
    tubo([[0,18.28,-4.44,1.03],[0,18.28,-4.40,1.03]],24,K.liso,escuro,{tampa:1});
    for(let i=0;i<5;i++){
      const a=i*2*PI/5, pt=(r,t)=>[Math.sin(t)*r,18.28+Math.cos(t)*r,-4.38];
      Q(pt(0,0),pt(.38,a+PI/5),pt(.90,a),pt(.38,a-PI/5),K.liso,ouro);
    }
    // Tambor, cúpula nervurada e lanterna.
    cil(0,16.37,-17,7,4.8,K.liso,marfim,{n:32});
    PECAS.col(0,16.37,-17,10.2,5.1,10.2);
    for(const y of [16.5,20.89]) cil(0,y,-17,7.3,.32,K.liso,ouro,{n:32});
    const perfil=[[21.21,7.22],[22.6,7.02],[24.52,6.28],[26.18,4.96],[27.51,3.2],[28.2,1.64]];
    tubo(perfil.map(([y,r])=>[0,y,-17,r]),32,K.liso,verde);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      em(0,0,-17,a,()=>{
        faixa(0,17.15,6.99,1.22,3.06,.10,escuro);
        tubo(perfil.map(([y,r])=>[0,y,r,.075]),5,K.liso,ouro);
      });
    }
    for(const [y,r,h] of [[21.47,8.6,3.05],[24.52,6.0,2.25],[26.77,3.36,1.43]])
      PECAS.col(0,y,-17,r,h,r);
    cil(0,28.2,-17,1.71,2.22,K.liso,marfim,{n:16});
    cil(0,30.42,-17,1.94,2,K.liso,ouro,{n:16,r2:.22});
    cil(0,32.42,-17,.09,4.25,K.liso,ouro);
    Q([0,34.48,-17],[3.85,34.33,-17],[3.85,36.32,-17],[0,36.56,-17],K.liso,verde,undefined,0,1,true);
    Q([.37,35.50,-16.97],[1.9,34.54,-16.97],[3.5,35.34,-16.97],[1.9,36.26,-16.97],K.liso,ouro);
    // Tapete da entrada. O balcão fica no eixo do salão; o resto do salão é de jogo/palacio.js. A porta tem sete metros livres.
    bx(0,.012,-8.25,4,.022,5.3,K.liso,'#862535');
    for(const s of [-1,1]) faixa(1.92*s,.036,-8.25,.07,.012,5.3,ouro);
    bloco(0,0,-19.5,6,1.12,1.15,verde);
    // Telhado da ala oeste: casa da escada e heliponto.
    { const y=14.5,h=2.7,[a,b,c,d]=[-24.9,-21.3,-26.9,-20],w=.2;
      bloco((a+b)/2,y,c+w/2,b-a,h,w,marfim); bloco((a+b)/2,y,d-w/2,b-a,h,w,marfim); bloco(a+w/2,y,(c+d)/2,w,h,d-c-2*w,marfim);
      bloco(b-w/2,y,(c+w-21.5)/2,w,h,-21.5-c-w,marfim); bloco(b-w/2,y,(d-w-20.3)/2,w,h,d-w+20.3,marfim); bloco(b-w/2,y+2.3,-20.9,w,h-2.3,1.2,marfim);
      bloco((a+b)/2,y+h,(c+d)/2,b-a+.3,.18,d-c+.3,verde); faixa((a+b)/2,y+h+.18,(c+d)/2,b-a+.42,.07,d-c+.42,ouro);
      const px=-15.2,pz=-22.3,R=4.35,N=40,P=(r,i,e)=>[px+Math.cos(i/N*2*PI)*r,y+e,pz+Math.sin(i/N*2*PI)*r];
      for(let i=0;i<N;i++){ Q(P(R,i+1,.02),P(R,i,.02),[px,y+.02,pz],[px,y+.02,pz],K.liso,'#3c4347'); Q(P(R-.15,i+1,.032),P(R-.15,i,.032),P(R-.45,i,.032),P(R-.45,i+1,.032),K.liso,'#f4efe2'); if(i%5==0){ const q=P(R+.18,i,0); cil(q[0],y,q[2],.07,.1,K.neon,i%10?'#fff0c0':'#9dffb0',{n:8}); } }
      for(const q of [-1,1]) faixa(px+q*.95,y+.032,pz,.42,.008,3.2,'#f4efe2'); faixa(px,y+.032,pz,1.5,.008,.42,'#f4efe2');
      // guarda-corpo do telhado
      for(const [u,v,m,n] of [[-25.25,-27.35,-10.05,-27.35],[-25.25,-27.35,-25.25,-17.4],[-25.25,-17.4,-24.15,-17.4],[-17.85,-17.4,-10.05,-17.4]]){ const L=Math.hypot(m-u,n-v),k=Math.max(1,Math.round(L/1.9)),z=Math.abs(n-v)<.01; for(const q of [.5,1]) faixa((u+m)/2,y+q,(v+n)/2,z?L:.05,.05,z?.05:L,ouro); for(let i=0;i<=k;i++) faixa(u+(m-u)*i/k,y,v+(n-v)*i/k,.07,1.02,.07,ouro); PECAS.col((u+m)/2,y,(v+n)/2,z?L:.08,1.05,z?.08:L); }
    }
  }
  // ---------- praça central ----------
  function praca(C) { const p = DADOS.praca; if (!p) return; const { H, N, P, altura } = TERRENO; let y = 0, n = 0; C.ret(p.x, p.z, p.g, p.w, p.d, (_, X, Z) => { y += altura(X, Z); n++; }); y = y / n + .3; const R = Math.hypot(p.w, p.d) / 2 + 4; for (let j = Math.floor((p.z - R) / P); j <= (p.z + R) / P; j++) for (let i = Math.floor((p.x - R) / P); i <= (p.x + R) / P; i++) { const o = j * N + i; if (MALHA.dVia[o] > .5 && Math.abs(i * P - p.x) < p.w / 2 + 3 && Math.abs(j * P - p.z) < p.d / 2 + 3) H[o] = Math.min(H[o], y - .35); } C.marca(p.x, p.z, p.g, p.w, p.d, 4); p.pos = [p.x, y, p.z, p.g];
    C.cel(p.x, p.z); em(p.x, y, p.z, p.g, () => { const w = p.w, d = p.d; bx(0, -1.4, 0, w, 1.4, d, K.pedra, PEDRA, { topo: K.calcadao, e: 6 }); PECAS.col(0, -1.4, 0, w, 1.4, d); for (const [a, b] of [[-1, 1], [1, 1]]) { const x = a * w * .31, z = b * d * .28; bx(x, 0, z, w * .22, .42, d * .24, K.pedra, PEDRA, { topo: K.sebe ?? K.reb, kt: K.sebe ? BR : GR, e: 1.4 }); }
      cil(0, 0, d * .1, 6, .6, K.pedra, PEDRA, { n: 28 }); cil(0, .55, d * .1, 5.5, .07, K.piscina ?? K.azulejo, K.piscina ? BR : '#38b6c4', { n: 28 }); cil(0, .5, d * .1, .7, 1.7, K.liso, '#e9e2d2', { n: 14 }); cil(0, 2.1, d * .1, 2.1, .22, K.liso, '#e9e2d2', { n: 20, r2: 2.4 }); cil(0, 2.2, d * .1, .35, 1.4, K.liso, '#e9e2d2', { n: 10 }); cil(0, 3.5, d * .1, .9, .16, K.liso, '#e9e2d2', { n: 16, r2: 1.1 });
      em(-14,0,0,0,palacio);
      // igreja matriz ao fundo da praça
      em(w * .27, 0, -d * .22, 0, () => { const k = [250, 244, 230]; vol(0, 0, -2, 13, 20, 1, 9, [K.reb, K.reb, K.rebJan], k, 0); Q([-7.2, 9, 8.6], [7.2, 9, 8.6], [0, 13, 8.6], [0, 13, 8.6], K.reb, k); Q([7.4, 8.9, 8.8], [7.4, 8.9, -12.4], [0, 13.1, -12.4], [0, 13.1, 8.8], K.telha, BR, [0, 0, 7, 3]); Q([-7.4, 8.9, -12.4], [-7.4, 8.9, 8.8], [0, 13.1, 8.8], [0, 13.1, -12.4], K.telha, BR, [0, 0, 7, 3]); for (const s of [-1, 1]) { vol(s * 7, 0, 7, 4.4, 4.4, 4, 3.8, [K.rebJan, K.reb, K.rebJan], k, 0); bx(s * 7, 15.2, 7, 5, .5, 5, K.liso, '#d9a441'); tubo([[s * 7, 15.7, 7, 2.2], [s * 7, 17.6, 7, 1.9], [s * 7, 19.6, 7, .5], [s * 7, 21, 7, .08]], 12, K.telha, '#5a7f8a'); PECAS.col(s * 7, 0, 7, 4.4, 15, 4.4); } bx(0, 0, 8.1, 3, 4.6, .3, K.madeira, [120, 78, 48]); cil(0, 7.4, 8.1, .01, .01, K.liso, '#fff'); for (const [x, z2, a, b] of [[-3.4, 8.12, .3, 9], [3.4, 8.12, .3, 9]]) bx(x, 0, z2, a, b, .3, K.liso, '#d9a441'); bx(0, 13, 8.5, .22, 2, .22, K.liso, '#d9a441'); bx(0, 14, 8.5, 1.1, .22, .22, K.liso, '#d9a441'); PECAS.col(0, 0, -2, 13, 9, 20); for (let i = 0; i < 4; i++) bx(0, -.02 + i * .16, 10.6 - i * .4, 9 - i * .3, .18, .5, K.pedra, PEDRA); });
      // coreto
      em(-w * .36, 0, d * .055, 0, () => { cil(0, 0, 0, 3.4, .8, K.pedra, PEDRA, { n: 8 }); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; bx(Math.cos(a) * 2.9, .8, Math.sin(a) * 2.9, .16, 3, .16, K.liso, '#2f6f5a'); } tubo([[0, 3.8, 0, 3.7], [0, 5.2, 0, 1.6], [0, 6, 0, .1]], 8, K.telha, '#8fb0a0'); }); });
    const loc = (a, b) => [p.x + a * Math.cos(p.g) + b * Math.sin(p.g), p.z - a * Math.sin(p.g) + b * Math.cos(p.g)]; for (const [a, b] of [[-.31, .28], [.31, .28]]) for (const [u, v] of [[-6, -4], [6, -4], [-6, 4], [6, 4], [0, 0]]) { const t = loc(a * p.w + u, b * p.d + v); C.inst('arv2_' + ((u + v + 20) % 3 | 0), t[0], y + .35, t[1], u, 1.05 + (v & 1) * .1); } for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283, t = loc(Math.sin(g) * 9.4, p.d * .1 + Math.cos(g) * 9.4); C.inst('banco', t[0], y, t[1], g + PI + p.g); } for (const [a, b] of [[-.46, .46], [.46, .46], [-.46, -.46], [-.1, .46], [.1, .46], [-.46, .1], [.46, .1], [-.24, .22], [.24, .22], [-.27, -.03], [.13, -.02], [-.20, .36], [.14, -.12]]) { const t = loc(a * p.w, b * p.d); C.inst('luzPier', t[0], y, t[1]); } for (const [a, b] of [[-.16, .42], [.16, .42], [-.31, -.08], [.12, -.04]]) { const t = loc(a * p.w, b * p.d); C.inst('coq_1', t[0], y, t[1], a * 9, 1.2); } C.relato.praca = 1; }
  const copia = () => ({ lista }), volta = o => { lista.length = 0; for (const h of o.lista) lista.push(h); };
  // Faixas de passagem para a calçada e o vão de pedestres.
  // Índice reconstruído também quando a cidade vem do cache.
  const acessos=new Map();
  let indexados=-1;
  function noAcesso(x,y,z,folga=0){
    if(indexados!==lista.length){
      acessos.clear();indexados=lista.length;
      for(const m of lista){
        const s=Math.sin(m.ry),c=Math.cos(m.ry);
        for(const carro of [true,false]){
          const a=m.s*(carro?9.4:3.4)*m.sx,b=m.d/2-.15*m.sz;
          const q={x:m.x+c*a+s*b,z:m.z-s*a+c*b,y:m.y,s,c,w:carro?2.55*m.sx:.72*m.sx,prof:carro?m.d*.2:2};
          for(let i=Math.floor((q.x-13)/16);i<=Math.floor((q.x+13)/16);i++)
            for(let j=Math.floor((q.z-13)/16);j<=Math.floor((q.z+13)/16);j++){
              const k=i*8192+j;if(!acessos.has(k))acessos.set(k,[]);acessos.get(k).push(q);
            }
        }
      }
    }
    const l=acessos.get(Math.floor(x/16)*8192+Math.floor(z/16));
    if(l)for(const q of l){
      const dx=x-q.x,dz=z-q.z,t=dx*q.s+dz*q.c;
      if(t>=-q.prof && t<=6 && Math.abs(y-q.y)<2.1 && Math.abs(dx*q.c-dz*q.s)<q.w+folga)return true;
    }
    return false;
  }
  return { noAcesso, POCA, guarda: copia, volta, NM, W, D, emitir, lotear, praca, lista, PORTAS };
})();
if (typeof module !== 'undefined') module.exports = MANSOES;
