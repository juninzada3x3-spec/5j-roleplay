// Colisão tirada do próprio desenho: parede, muro, grade, coluna, degrau e chão que foram desenhados viram sólidos.
// Tudo fica guardado compacto e só vira caixa quando alguém chega perto.
const SOLIDOS = (() => {
  const { abs, hypot, max, min, floor, sqrt } = Math, K = PECAS.K, FORA = new Set(['piscina', 'tecido', 'neon', 'faixaPed', 'interior'].map(n => K[n])), BL = 32;
  // lê uma malha e devolve caixas [centro, meio-x, meio-y, meio-z] (12 números) e triângulos de chão (9 números)
  function ler(B, so) {
    const I = B.I, P = B.P, G = B.G, ni = B.ni ?? I.length, cx = [], ch = [], X = a => P[a * 3], Y = a => P[a * 3 + 1], Z = a => P[a * 3 + 2];
    const quad = i => { const a = I[i]; return i + 5 < ni && I[i + 1] == a + 1 && I[i + 2] == a + 2 && I[i + 3] == a && I[i + 4] == a + 2 && I[i + 5] == a + 3; }, ig = (a, b) => abs(X(a) - X(b)) + abs(Y(a) - Y(b)) + abs(Z(a) - Z(b)) < 3e-3;
    const par = (a, b, c, d) => abs(X(b) - X(a) - X(d) + X(c)) + abs(Y(b) - Y(a) - Y(d) + Y(c)) + abs(Z(b) - Z(a) - Z(d) + Z(c)) < .01;
    const chao = (a, b, c) => { const ux = X(b) - X(a), uy = Y(b) - Y(a), uz = Z(b) - Z(a), vx = X(c) - X(a), vy = Y(c) - Y(a), vz = Z(c) - Z(a), nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, A = hypot(nx, ny, nz); if (A < .02 || abs(ny) < A * .7 || FORA.has(G[a])) return; ch.push(X(a), Y(a), Z(a), X(b), Y(b), Z(b), X(c), Y(c), Z(c)); };
    for (let i = 0; i < ni;) {
      if (!quad(i)) { const p = I[i], q = I[i + 1], r = I[i + 2]; if (r == p + 1 && q > r && i + 5 < ni && I[i + 3] == p && I[i + 5] == q) { const h = Y(q - 1) - Y(p), wx = X(r) - X(p), wz = Z(r) - Z(p), w = hypot(wx, wz), dx = X(q - 1) - X(p), dz = Z(q - 1) - Z(p); if (h > .48 && w > .11 && hypot(dx, dz) < h * .4 && !FORA.has(G[p])) { const lx = -wz / w, lz = wx / w; cx.push((X(p) + X(q)) / 2 + 0 * lx, (Y(p) + Y(q)) / 2, (Z(p) + Z(q)) / 2, wx / 2, 0, wz / 2, 0, h / 2, 0, lx * .05, 0, lz * .05); i += 6; continue; } } chao(p, q, r); i += 3; continue; } const a = I[i];
      // caixa inteira: quatro lados seguidos que se encontram nos cantos
      if (i + 23 < ni && quad(i + 6) && quad(i + 12) && quad(i + 18)) { const b = I[i + 6], c = I[i + 12], d = I[i + 18]; if (b == a + 4 && c == a + 8 && d == a + 12 && ig(b, c + 1) && ig(a + 1, c) && ig(d, b + 1) && ig(d + 1, a) && ig(a + 2, c + 3) && par(a, a + 3, b, b + 3) && par(a, a + 3, a + 1, a + 2)) {
        const ux = (X(a + 1) - X(a)) / 2, uy = (Y(a + 1) - Y(a)) / 2, uz = (Z(a + 1) - Z(a)) / 2, vx = (X(a + 3) - X(a)) / 2, vy = (Y(a + 3) - Y(a)) / 2, vz = (Z(a + 3) - Z(a)) / 2, wx = (X(a + 1) - X(b)) / 2, wy = (Y(a + 1) - Y(b)) / 2, wz = (Z(a + 1) - Z(b)) / 2, U = hypot(ux, uy, uz), V = hypot(vx, vy, vz), W = hypot(wx, wy, wz);
        i += 24; const bs = (ux * wx + uz * wz) / (U * W || 1); while (quad(i) && (ig(I[i], a + 3) || ig(I[i], d))) i += 6; // tampa e fundo são da mesma caixa
        if (U && V && W && !FORA.has(G[a]) && abs(bs) < .2 && (V >= .24 && max(U, W) >= .05 || U * W > .035)) cx.push(X(a) + ux + vx - wx, Y(a) + uy + vy - wy, Z(a) + uz + vz - wz, ux, uy, uz, vx, vy, vz, wx, wy, wz); continue; } }
      const ux = X(a + 1) - X(a), uy = Y(a + 1) - Y(a), uz = Z(a + 1) - Z(a), vx = X(a + 3) - X(a), vy = Y(a + 3) - Y(a), vz = Z(a + 3) - Z(a), nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, A = hypot(nx, ny, nz); i += 6; if (A < .02) { chao(a, a + 1, a + 2); chao(a, a + 2, a + 3); continue; }
      if (abs(ny) > A * .7) { chao(a, a + 1, a + 2); chao(a, a + 2, a + 3); continue; } if (abs(ny) > A * .35 || FORA.has(G[a])) continue;
      const y0 = min(Y(a), Y(a + 1), Y(a + 2), Y(a + 3)), t = [Y(a), Y(a + 1), Y(a + 2), Y(a + 3)].sort((p, q) => p - q), y1 = (t[2] + t[3]) / 2, h = y1 - y0, lx = nx / (hypot(nx, nz) || 1), lz = nz / (hypot(nx, nz) || 1), s = [0, 1, 2, 3].map(k => (X(a + k) - X(a)) * -lz + (Z(a + k) - Z(a)) * lx), s0 = min(...s), s1 = max(...s), w = s1 - s0; if (h < .48 || w < .28 || h > 40) continue;
      const m = (s0 + s1) / 2, mx = (X(a) + X(a + 1) + X(a + 2) + X(a + 3)) / 4 - X(a), mz = (Z(a) + Z(a + 1) + Z(a + 2) + Z(a + 3)) / 4 - Z(a), pf = mx * lx + mz * lz; cx.push(X(a) - lz * m + lx * (pf - .05), (y0 + y1) / 2, Z(a) + lx * m + lz * (pf - .05), -lz * w / 2, 0, lx * w / 2, 0, h / 2, 0, lx * .05, 0, lz * .05);
    }
    return { cx: Float32Array.from(cx), ch: Float32Array.from(ch) };
  }
  // ---------- blocos de 32 m ----------
  const blocos = new Map(), ck = (i, j) => i * 512 + j, bloco = (x, z) => { const k = ck(floor(x / BL), floor(z / BL)); return blocos.get(k) || (blocos.set(k, { e: [], p: [], v: 0 }), blocos.get(k)); }, tipos = new Map(); let nPecas = 0, nCx = 0, nCh = 0, ordem = [];
  const USA = /^(casa|bairro|mansao|lote|ponto$|quiosque|barraca|entrada|barricada|antenaCel)/, TRONCO = { arv: .24, coq: .17, poste: .13, led: .12, luz: .10, semaforo: .10 };
  function peca(nome) { let t = tipos.get(nome); if (t) return t; const antes = PECAS.atual(), b = PECAS.usar(new PECAS.Balde(64)); PECAS.zerar(); let q; if (q = nome.match(/^casa([GMPX]\d+)/)) PECAS.casaMorro(CIDADE.plantas[q[1]], 0); else if (q = nome.match(/^bairro(\d+)/)) PECAS.casaBairro(+q[1], 0); else if (q = nome.match(/^mansao(\d+)/)) MANSOES.emitir(+q[1], 0, 1); else if (q = nome.match(/^lote(\d+)/)) MANSOES.emitir(+q[1], 0, 2); else { q = nome.match(/^([a-zA-Z]+)(\d?)$/); (PECAS.PECA[nome] || PECAS.PECA[q[1]])(0, +q[2] || 0); } PECAS.usar(antes); t = ler(b); t.cx = [...Array(t.cx.length / 12)].map((_, i) => t.cx.subarray(i * 12, i * 12 + 12)); tipos.set(nome, t); return t; }
  function montar() {
    for (const c of CIDADE.celulas.values()) { if (c.nivel == 'pixo' || !c.b?.ni) continue; const o = ler(c.b); for (let i = 0; i < o.cx.length; i += 12) { bloco(o.cx[i], o.cx[i + 2]).e.push(o.cx.subarray(i, i + 12)); nCx++; } for (let i = 0; i < o.ch.length; i += 9) FISICA.tri(...o.ch.subarray(i, i + 9)); nCh += o.ch.length / 9; }
    for (const [nome, g] of CIDADE.grupos) { const f = nome.match(/^[a-z]+/i)[0].replace(/\d+$/, ''), tr = TRONCO[f]; if (!tr && !USA.test(nome)) continue; for (let i = 0; i < g.n; i++) { const o = i * 15, d = g.d; bloco(d[o + 3], d[o + 11]).p.push([tr ? tr : nome, Float32Array.from({ length: 12 }, (_, k) => d[o + k])]); nPecas++; } }
  }
  function ligar() { FISICA.abrir = abrir;
  }
  // já existe sólido antigo aqui?
  const coberto = (x, y, z, f) => { for (const k of FISICA.cru(x, z)) { if (k.auto) continue; const r = k.r, dx = x - k.x, dy = y - k.y, dz = z - k.z; if (abs(r[0] * dx + r[3] * dy + r[6] * dz) < k.hx + f && abs(r[1] * dx + r[4] * dy + r[7] * dz) < k.hy + f && abs(r[2] * dx + r[5] * dy + r[8] * dz) < k.hz + f) return true; } return false; };
  function poe(c, m, id) { let [x, y, z, ux, uy, uz, vx, vy, vz, wx, wy, wz] = c; if (m) { const T = (a, b, d) => [m[0] * a + m[1] * b + m[2] * d, m[4] * a + m[5] * b + m[6] * d, m[8] * a + m[9] * b + m[10] * d]; const p = T(x, y, z);[ux, uy, uz] = T(ux, uy, uz);[vx, vy, vz] = T(vx, vy, vz);[wx, wy, wz] = T(wx, wy, wz); x = p[0] + m[3]; y = p[1] + m[7]; z = p[2] + m[11]; }
    const U = hypot(ux, uy, uz), V = hypot(vx, vy, vz), W = hypot(wx, wy, wz); if (!(U > 0 && V > 0 && W > 0)) return; const nx = wx / W, nz = wz / W, fino = W < .09; if (fino ? coberto(x - nx * .12, y, z - nz * .12, .1) || coberto(x + nx * .02, y, z + nz * .02, .02) : [-.94, 0, .94].every(a => [-.94, 0, .94].every(b => coberto(x + ux * a + vx * .97 + wx * b, y + uy * a + vy * .97 + wy * b, z + uz * a + vz * .97 + wz * b, .03)))) return;
    const k = FISICA.caixa(x, y, z, [ux / U, vx / V, wx / W, uy / U, vy / V, wy / W, uz / U, vz / V, wz / W], U, V, W); k.auto = id; FISICA.lista.pop(); }
  function abrir(x, z) { for (let i = floor((x - 14) / BL); i <= floor((x + 14) / BL); i++) for (let j = floor((z - 14) / BL); j <= floor((z + 14) / BL); j++) { const k = ck(i, j), b = blocos.get(k); if (!b || b.v) continue; b.v = 1; ordem.push(k); for (const c of b.e) poe(c, null, k + 1);
    for (const [n, m] of b.p) { if (typeof n == 'number') { if (!coberto(m[3], m[7] + 1.1, m[11], .15)) { const q = FISICA.casa(m[3], m[7] + 1.5, m[11], 0, n * m[0] || n, 1.5, n * m[0] || n); q.auto = k + 1; FISICA.lista.pop(); } continue; } const t = peca(n); for (const c of t.cx) poe(c, m, k + 1); if (!b.t) for (let q = 0; q < t.ch.length; q += 9) { const p = []; for (let e = 0; e < 9; e += 3) { const X = t.ch[q + e], Y = t.ch[q + e + 1], Z = t.ch[q + e + 2]; p.push(m[0] * X + m[1] * Y + m[2] * Z + m[3], m[4] * X + m[5] * Y + m[6] * Z + m[7], m[8] * X + m[9] * Y + m[10] * Z + m[11]); } FISICA.tri(...p); } } b.t = 1;
    if (ordem.length > 110) { const q = ordem.shift(); FISICA.fecha(q + 1, (q / 512 | 0) * BL, (q % 512) * BL, BL); blocos.get(q).v = 0; } } }
  return { montar, ligar, ler, abrir, coberto, conta: () => ({ caixas: nCx, chao: nCh, pecas: nPecas, abertos: ordem.length }) };
})();
if (typeof module !== 'undefined') module.exports = SOLIDOS;
