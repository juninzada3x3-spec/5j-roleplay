// Relevo da ilha: costa, serras, morros, rios. Uma única grade de alturas para visual, colisão e construções.
const TERRENO = (() => {
  const Math = CONTA; // contas iguais em todo lugar (cidade/conta.js)
  const L = DADOS.lado, P = 4, N = L / P + 1, H = new Float32Array(N * N), NG = L / 20 + 1, SD = new Float32Array(NG * NG), SDc = new Float32Array(NG * NG);
  const lim = (v, a, b) => v < a ? a : v > b ? b : v, mis = (a, b, t) => a + (b - a) * t, sua = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tab = new Float32Array(65536); { const r = sorteio(DADOS.semente); for (let i = 0; i < 65536; i++) tab[i] = r() * 2 - 1; }
  const GX = new Float32Array(65536), GY = new Float32Array(65536); for (let i = 0; i < 65536; i++) { GX[i] = Math.cos(tab[i] * Math.PI); GY[i] = Math.sin(tab[i] * Math.PI); }
  const ruido = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10), a = (yi & 255) << 8, b = ((yi + 1) & 255) << 8, c = xi & 255, d = (xi + 1) & 255, p = GX[a | c] * u + GY[a | c] * v, q = GX[a | d] * (u - 1) + GY[a | d] * v, r = GX[b | c] * u + GY[b | c] * (v - 1), w = GX[b | d] * (u - 1) + GY[b | d] * (v - 1), e = p + (q - p) * s; return (e + (r + (w - r) * s - e) * t) * 1.5; };
  const fbm = (x, y, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ruido(x, y); const q = x * 1.62 - y * 1.21 + 17.1; y = x * 1.21 + y * 1.62 + 9.7; x = q; a *= .5; } return s; };
  const crista = (x, y, o) => { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(ruido(x, y)) * 1.5; v = v * v * w; w = lim(v * 1.6, 0, 1); s += a * v; const q = x * 1.66 - y * 1.24 + 7.7; y = x * 1.24 + y * 1.66 + 3.1; x = q; a *= .5; } return s; };
  const curva = (pts, passo, fecha) => { const n = pts.length, g = i => fecha ? pts[(i + n) % n] : pts[lim(i, 0, n - 1)], s = []; for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), D = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.round(D / passo)); for (let j = 0; j < m; j++) { const t = j / m; s.push(b.map((_, k) => k > 1 ? mis(b[k], c[k], t) : .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } } if (!fecha) s.push(pts[n - 1].slice()); return s; };
  // ---------- costa: distância com sinal (positivo = terra) ----------
  const linha = curva(DADOS.costa, 24, true);
  function calcCosta() { const n = linha.length, A = linha.map((a, k) => { const b = linha[k + 1 == n ? 0 : k + 1]; return { a, b, dx: b[0] - a[0], dz: b[1] - a[1], x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]) }; }); for (let j = 0; j < NG; j++) { const z = j * 20, corta = []; for (const { a, b, dx, dz } of A) if (a[1] > z != b[1] > z) corta.push(dx * (z - a[1]) / dz + a[0]); let ant = 1e6; for (let i = 0; i < NG; i++) { const x = i * 20; let m = (ant + 20.001) ** 2, d = false; for (const c of corta) if (x < c) d = !d; for (let k = 0; k < n; k++) { const { a, dx, dz, x0, x1, z0, z1 } = A[k], ex0 = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, ez0 = z < z0 ? z0 - z : z > z1 ? z - z1 : 0; if (ex0 * ex0 + ez0 * ez0 > m) continue; /* nem chega perto da melhor até agora */ let t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, q = ex * ex + ez * ez; if (q < m) m = q; } ant = Math.sqrt(m); let v = d ? ant : -ant; SDc[j * NG + i] = v; for (const l of DADOS.ilhotas) v = Math.max(v, l[2] - Math.hypot(x - l[0], z - l[1])); SD[j * NG + i] = v; } } }
  const bil = (G, n, p, x, z) => { x = lim(x / p, 0, n - 1.001); z = lim(z / p, 0, n - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, o = j * n + i; return (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) + (G[o + n] * (1 - u) + G[o + n + 1] * u) * v; };
  const costa = (x, z) => bil(SD, NG, 20, x, z), costaIlha = (x, z) => bil(SDc, NG, 20, x, z);
  // ---------- rios ----------
  const RIOS = Object.entries(DADOS.rios).map(([nome, p]) => ({ nome, c: curva(p, 6) }));
  const dRio = new Float32Array(N * N).fill(999), yRio = new Float32Array(N * N), mRio = new Float32Array(N * N);
  // máscara de lugares manuseados (praia e porto ficam retos)
  const manso = (x, z) => Math.max(sua(260, 120, Math.hypot(Math.max(0, x - 3700), 0)) * sua(3560, 3480, -x + 7080) * sua(3950, 4060, z) * sua(4960, 4880, z), sua(480, 330, Math.hypot(x - 2480, (z - 3700) * 1.2)));
  // ilha com casa: k = distância até a beirada do lote, u v = lugar no espaço do lote (v para o mar)
  function ilhaPerto(x, z) { const I = DADOS.ILHA; let b = null; for (const i of DADOS.ilhas) { const dx = x - i.lx, dz = z - i.lz; if (Math.abs(dx) > 260 || Math.abs(dz) > 260) continue; const c = Math.cos(i.g), s = Math.sin(i.g), u = dx * c - dz * s, v = dx * s + dz * c, k = Math.hypot(Math.max(0, Math.abs(u) - I.w / 2), Math.max(0, Math.abs(v) - I.d / 2)); if (!b || k < b.k) b = { i, u, v, k }; } return b; }
  // terreno da ilha: platô reto da casa, descida até a praia, rebaixo da escadaria e fundo cavado em volta do píer. Dentro do lote o chão desce, porque quem faz o piso (e a piscina) é o desenho da casa
  function daIlha({ i, u, v, k }, h) { const I = DADOS.ILHA, F = I.d / 2, a = Math.abs(u - I.px), t = 1 - sua(5.7, 15, k); h = mis(h, i.y - .14, t); if (u > .5 - I.w / 2 && u < I.w / 2 - 4.5 && Math.abs(v) < F - 4.5) return i.y - 2.4;
    if (v > F + 1) { const d = sua(13, 7.2, a); if (d > 0) h = mis(h, Math.min(h, v < F + 16 ? mis(i.y - .7, .55, Math.min(1, Math.max(0, v - F - 5) / 10.4)) : .55), d); }
    const m = v - i.mar; if (m > 6) h = Math.min(h, mis(h, -1.9, sua(6, 16, m) * sua(26, 17, a))); if (m > 40) h = Math.min(h, mis(h, -5.4, sua(40, 56, m) * sua(40, 26, a))); return h; }
  function* construir() {
    yield ['Desenhando a costa', .02]; calcCosta();
    // campo grosso de montanhas (16 m), somado ao detalhe fino
    yield ['Levantando as serras', .06];
    const S = DADOS.serras, C = DADOS.comunidades;
    for (let j = 0; j < N; j++) {
      const z = j * P; for (let i = 0; i < N; i++) {
        const x = i * P; let sd = costa(x, z); const o = j * N + i; if (sd < -640) { H[o] = -46; continue; }
        const mn = x > 3300 && x < 3800 && z > 3900 && z < 5000 || x > 2000 && x < 2960 && z > 3300 && z < 4100 ? manso(x, z) : 0;
        const il = ilhaPerto(x, z), calmo = il ? sua(75, 45, il.k) * .85 : 0; // perto da casa da ilha o contorno da praia fica certinho
        if (Math.abs(sd) < 420) sd += (26 * fbm(x / 130, z / 130, 3) + 9 * ruido(x / 24, z / 24)) * (1 - mn) * (1 - calmo) * sua(420, 200, Math.abs(sd));
        let h; if (sd < 0) h = -(.02 + .055 * Math.min(-sd, 70) + .062 * Math.max(0, -sd - 70)); else h = sd < 60 ? 3.3 * Math.pow(sd / 60, 1.15) : 3.3 + 2.6 * sua(60, 420, sd) + 1.3 * fbm(x / 210, z / 210, 3) * sua(60, 260, sd);
        if (sd > 10) {
          const mc = sua(8, 230, sd); let q = 0, sr = 0;
          for (const m of S) { const dx = x - m[0], dz = z - m[1], r = m[2]; if (dx > r || dx < -r || dz > r || dz < -r) continue; const d = (dx * dx + dz * dz) / (r * r); if (d < 1) { const b = 1 - d, v = m[3] * b * b; q = q + v - q * v / 620; sr = Math.max(sr, b); } }
          for (const m of C) { const dx = x - m.x, dz = z - m.z, r = m.r * 1.51; if (dx > r || dx < -r || dz > r || dz < -r) continue; const d = Math.hypot(dx, dz) / m.r; if (d < 1.5) q *= sua(.82, 1.5, d); } // vale entre a serra e cada morro habitado
          if (q > 1) { const c = crista(x / 330 + 3, z / 330, 5); q = q * (.62 + .62 * c) + sua(20, 160, q) * (24 * fbm(x / 90, z / 90, 4)); h += q * mc; }
          for (const m of DADOS.ilhas) { if (Math.abs(x - m.x) > m.r || Math.abs(z - m.z) > m.r) continue; const d = Math.hypot(x - m.x + Math.sin(m.g) * m.r * .40, z - m.z + Math.cos(m.g) * m.r * .40) / (m.r * .56); if (d < 1) h += m.h * Math.pow(1 - d * d, 1.2) * (.8 + .5 * crista(x / 40, z / 40, 3)); }
          for (const m of C) { const dx = x - m.x, dz = z - m.z, r = m.r; if (dx > r || dx < -r || dz > r || dz < -r) continue; const w = 1 + .16 * ruido(x / 170 + m.r, z / 170) + .05 * ruido(x / 60, z / 60), d = (dx * dx + dz * dz) / (r * r) * w; if (d < 1) { const b = 1 - d; h += m.h * Math.pow(b, 1.55) * mc + 5 * fbm(x / 48, z / 48, 3) * sua(0, .4, b); } }
        }
        if (il) h = daIlha(il, h);
        H[o] = h;
      }
      if (j % 240 == 239) yield ['Levantando as serras', .06 + .1 * j / N];
    }
    yield ['Abrindo os rios', .17];
    for (const r of RIOS) for (const p of r.c) { const al = p[3] + 210; for (let j = Math.max(0, Math.ceil((p[1] - al) / P)); j <= Math.min(N - 1, (p[1] + al) / P); j++) for (let i = Math.max(0, Math.ceil((p[0] - al) / P)); i <= Math.min(N - 1, (p[0] + al) / P); i++) { const o = j * N + i, dx = i * P - p[0], dz = j * P - p[1], d = Math.sqrt(dx * dx + dz * dz) - p[3]; if (d < dRio[o]) { dRio[o] = d; yRio[o] = p[2]; mRio[o] = p[3]; } } }
    for (let o = 0; o < N * N; o++) { const d = dRio[o]; if (d > 209) continue; const x = o % N * P, z = (o / N | 0) * P, y = yRio[o], w = mRio[o]; if (costa(x, z) < -20) continue; const m = d + 3.5 * ruido(x / 19, z / 19); let t; if (d < 0) t = y - Math.min(2.6, .5 - d * .24); else t = y + .3 + 2.1 * sua(0, 9, m) + .52 * Math.max(0, m - 12) * sua(7, 26, y) + .05 * Math.max(0, m - 12); if (d >= 0 && d < 60) H[o] = Math.max(H[o], mis(H[o], Math.min(t, y + 2.4) * sua(-30, 10, costa(x, z)), sua(60, 14, d))); H[o] = Math.min(H[o], t); }
  }
  // levanta as colinas dos bairros novos. Só depois de traçados os acessos das favelas, para eles não mudarem de caminho
  function colinas() { for (const [cx, cz, a, b, q] of DADOS.colinas || []) for (let j = Math.ceil((cz - b) / P); j <= (cz + b) / P; j++) for (let i = Math.ceil((cx - a) / P); i <= (cx + a) / P; i++) { const d = Math.hypot((i * P - cx) / a, (j * P - cz) / b); if (d < 1) H[j * N + i] += q * (.5 + .5 * Math.cos(Math.PI * d)); } }
  const altura = (x, z) => { x = lim(x / P, 0, N - 1.001); z = lim(z / P, 0, N - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, o = j * N + i, a = H[o], b = H[o + 1], c = H[o + N], d = H[o + N + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  const incl = (x, z, e = 6) => { const a = (altura(x + e, z) - altura(x - e, z)) / (2 * e), b = (altura(x, z + e) - altura(x, z - e)) / (2 * e); return [a, b, Math.hypot(a, b)]; };
  // a grade dos rios é rascunho da montagem: depois que ela é solta, conta como longe de rio
  const rio = (x, z) => dRio.length ? bil(dRio, N, P, x, z) : 999, nivelRio = (x, z) => bil(yRio, N, P, x, z);
  const morro = (x, z) => { let b = null, m = 1; for (const c of DADOS.comunidades) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < m) { m = d; b = c; } } return [b, m]; };
  const guarda = () => ({ H: H.slice(), SD: SD.slice(), SDc: SDc.slice(), dRio: dRio.slice() }), volta = o => { H.set(o.H); SD.set(o.SD); SDc.set(o.SDc); dRio.set(o.dRio); };
  return { guarda, volta, L, P, N, H, SD, NG, RIOS, dRio, yRio, mRio, linha, construir, colinas, altura, incl, costa, costaIlha, rio, nivelRio, morro, lim, mis, sua, sorteio, ruido, fbm, crista, curva, bil };
})();
if (typeof module !== 'undefined') module.exports = TERRENO;
