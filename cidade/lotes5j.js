// LOTES MARCADOS: prédios novos com lugar fixo (pontos com lote: 1 em jogo/pontos.js): estúdios de tatuagem e as lojas do alto das favelas.
// Como não passam pelo sorteio de lugar, nenhuma rua, casa ou loja muda de posição. As casas de enfeite que estavam ali saem por
// cidade/clareiras.js (ferramentas/clareiras.js usa pega()); casa à venda nunca sai (testes/lotes5j.js confere).
var LOTES5J = (() => {
  // os quatro cantos de um retângulo {x, z, ry, w, d}, e se dois deles se cruzam
  const cantos = r => { const c = Math.cos(r.ry), s = Math.sin(r.ry); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [r.x + c * a * r.w / 2 + s * b * r.d / 2, r.z - s * a * r.w / 2 + c * b * r.d / 2]); };
  const cruza = (A, B) => { const a = cantos(A), b = cantos(B); for (const p of [a, b]) for (let i = 0; i < 4; i++) { const q = p[i], t = p[(i + 1) % 4], n = [t[1] - q[1], q[0] - t[0]], faixa = l => { let m = 1e9, M = -1e9; for (const v of l) { const d = v[0] * n[0] + v[1] * n[1]; m = Math.min(m, d); M = Math.max(M, d); } return [m, M]; }, [a0, a1] = faixa(a), [b0, b1] = faixa(b); if (a1 <= b0 + 1e-6 || b1 <= a0 + 1e-6) return false; } return true; };
  const ret = (p, f = 0) => ({ x: p.pos[0], z: p.pos[2], ry: p.pos[3], w: p.w + f, d: p.d + f });
  // o lote de p (e o passeio até o mirante, se tiver) toca na casa h = { x, z, ry, w, d }?
  const pega = (p, h) => Math.abs(h.x - p.pos[0]) < 30 && Math.abs(h.z - p.pos[2]) < 30 && [ret(p, .3), ...(p.passeio || []).map(q => ({ x: q[0], z: q[1], ry: q[2], w: q[3], d: q[4] }))].some(r => cruza(r, h));
  // dentro do retângulo r com folga f
  const dentro = (r, x, z, f = 0) => { const X = x - r.x, Z = z - r.z, c = Math.cos(r.ry), s = Math.sin(r.ry); return Math.abs(X * c - Z * s) < r.w / 2 + f && Math.abs(X * s + Z * c) < r.d / 2 + f; };
  function abrir(ctx) {
    const { altura, P: PG, N, H } = TERRENO, { K, em, bx } = PECAS, L = DADOS.pontos.filter(p => p.lote); if (!L.length) return;
    const R = L.flatMap(p => [{ r: ret(p), y: p.pos[1] }, ...(p.passeio || []).map(q => ({ r: { x: q[0], z: q[1], ry: q[2], w: q[3], d: q[4] }, y: p.pos[1] }))]), CIN = [196, 194, 190];
    // grupo de mata tem o pé fora do meio: sem esta folga, um dos troncos nascia dentro do estúdio. Vale também para o pátio de posto, garagem e quartel
    const PATIOS = DADOS.pontos.filter(p => p.pos && p.w && !p.lote && /^(posto|garagem|delegacia|oficina|hospital|bombeiros)$/.test(p.t || p.k || ''));
    // tira o que era enfeite no lugar (árvore, moita, poste solto, banco) e o fio que passaria baixo por cima
    for (const [nome, g] of ctx.grupos) { const d = g.d, fio = nome == 'cabo', mata = /^arv[456]/.test(nome), folga = mata ? 5.5 : /^arv/.test(nome) ? 3.2 : /^coq/.test(nome) ? 1.9 : /^arb/.test(nome) ? 1 : .3; let n = 0; for (let i = 0; i < g.n; i++) { const o = i * 15, x = d[o + 3], y = d[o + 7], z = d[o + 11]; const sai = !/^casa/.test(nome) && R.some(({ r, y: Y }) => { if (Math.abs(x - r.x) > 60 || Math.abs(z - r.z) > 60) return false; if (!fio) return y > Y - 9 && y < Y + 6 && dentro(r, x, z, folga); for (let t = 0; t <= 1; t += .05) { const q = y + d[o + 4] * t; if (q > Y - 1 && q < Y + 5.2 && dentro(r, x + d[o] * t, z + d[o + 8] * t, .3)) return true; } return false; }) || mata && PATIOS.some(p => y > p.pos[1] - 9 && y < p.pos[1] + 6 && dentro(ret(p), x, z, 5)); if (sai) continue; if (n != i) d.copyWithin(n * 15, o, o + 15); n++; } g.n = n; }
    for (const p of L) { const r = ret(p), y = p.pos[1];
      // o barranco desce onde furaria o piso; nunca sobe
      const raio = Math.hypot(p.w, p.d) / 2 + 2.5; for (let j = Math.floor((r.z - raio) / PG); j <= (r.z + raio) / PG; j++) for (let i = Math.floor((r.x - raio) / PG); i <= (r.x + raio) / PG; i++) if (dentro(r, i * PG, j * PG, 1.6)) { const o = j * N + i; H[o] = Math.min(H[o], y - .3); }
      ctx.cel(r.x, r.z); em(r.x, y, r.z, r.ry, () => {
        bx(0, -.45, 0, p.w, .55, p.d, K.calcada, CIN, { topo: K.calcada, fundo: true, e: 2.4 }); PECAS.col(0, -.45, 0, p.w, .55, p.d);
        // no alto, o lote fica em cima de pilares; os que cairiam numa viela não entram
        const c = Math.cos(r.ry), s = Math.sin(r.ry); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) { const u = a * (p.w / 2 - .35), v = b * (p.d / 2 - .35), X = r.x + u * c + v * s, Z = r.z - u * s + v * c, fundo = altura(X, Z) - y - .5; if (fundo > -.9) { if (a && fundo > -3) bx(u, fundo, v, .5, -fundo - .4, .5, K.laje, CIN, { topo: null, e: 2.4 }); continue; } const piso = FISICA.piso(X, y - 1.2, Z); if (piso > altura(X, Z) + .4 && piso < y - 1) continue; bx(u, fundo, v, .55, -fundo - .45, .55, K.laje, CIN, { topo: null, e: 2.4 }); PECAS.col(u, fundo, v, .55, -fundo - .45, .55); }
      });
      // degrau na frente da porta onde o chão de fora fica baixo demais para subir andando
      if (p.topo) { const c = Math.cos(r.ry), s = Math.sin(r.ry); let queda = 0; for (const k of [.3, .8]) { const v = p.d / 2 + k, X = r.x + .9 * c + v * s, Z = r.z - .9 * s + v * c; queda = Math.max(queda, y + .1 - FISICA.piso(X, y + .6, Z)); }
        if (queda > .3 && queda < 1.2) { const n = Math.ceil(queda / .22); ctx.cel(r.x, r.z); em(r.x, y, r.z, r.ry, () => { for (let i = 1; i < n; i++) { const h = .65 - queda * i / n, v = p.d / 2 + (i - .5) * .34; bx(.9, -.55, v, 2.2, h, .34, K.calcada, CIN, { topo: K.calcada, e: 2.4 }); PECAS.col(.9, -.55, v, 2.2, h, .34); } }); } }
      // passeio até o mirante, com guarda-corpo nas pontas
      for (const [x, z, g, w, d] of p.passeio || []) { ctx.cel(x, z); em(x, y, z, g, () => { bx(0, -.4, 0, w, .495, d, K.calcada, CIN, { topo: K.calcada, fundo: true, e: 2.4 }); PECAS.col(0, -.4, 0, w, .495, d);
          const lado = d > w; for (const s of [-1, 1]) { const L = lado ? w : d, px = lado ? 0 : s * (w / 2 - .06), pz = lado ? s * (d / 2 - .06) : 0; for (let i = 0; i <= 2; i++) bx(px + (lado ? (i / 2 - .5) * (L - .1) : 0), .09, pz + (lado ? 0 : (i / 2 - .5) * (L - .1)), .05, 1.05, .05, K.liso, '#59656a', { topo: null }); bx(px, 1.12, pz, lado ? L : .08, .06, lado ? .08 : L, K.liso, '#59656a', { fundo: true }); PECAS.col(px, .09, pz, lado ? L : .1, 1.25, lado ? .1 : L); }
          for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = a * (w / 2 - .3), v = b * (d / 2 - .3), c = Math.cos(g), s = Math.sin(g), X = x + u * c + v * s, Z = z - u * s + v * c, fundo = altura(X, Z) - y - .5; if (fundo < -.9 && !(FISICA.piso(X, y - 1.2, Z) > altura(X, Z) + .4)) { bx(u, fundo, v, .4, -fundo - .4, .4, K.laje, CIN, { topo: null, e: 2.4 }); PECAS.col(u, fundo, v, .4, -fundo - .4, .4); } } });
        const r2 = { x, z, ry: g, w, d }, raio = Math.hypot(w, d) / 2 + 2; for (let j = Math.floor((z - raio) / PG); j <= (z + raio) / PG; j++) for (let i = Math.floor((x - raio) / PG); i <= (x + raio) / PG; i++) if (dentro(r2, i * PG, j * PG, 1.2)) { const o = j * N + i; H[o] = Math.min(H[o], y - .3); } ctx.marca(x, z, g, w + .6, d + .6, 4); }
      ctx.marca(r.x, r.z, r.ry, p.w + .6, p.d + .6, 4); ctx.frentes.push({ x: r.x, z: r.z, ry: r.ry, w: p.w + 1, a: p.d / 2 - 1, b: p.d / 2 + 3 }); ctx.relato.pontos.push(p.n);
    }
  }
  return { abrir, pega, cruza, cantos, dentro, ret };
})();
if (typeof module !== 'undefined') module.exports = LOTES5J;
