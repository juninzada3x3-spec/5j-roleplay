// RALEIA: menos árvore e mais montanha à vista. Roda no fim de tudo, com a cidade inteira já sorteada: não chama o sorteio de ninguém, só tira peça da lista.
// Assim rua, casa, ponto e praça não mudam de lugar, e a colisão da árvore sai junto, porque nasce da mesma lista (jogo/mundo.js e cidade/solidos.js).
// Quem pode sair é o mato: o que mata() plantou, os bosques e beiras de cidade/pracas.js e o arvoredo solto do Parque da Baixada. Coqueiro, árvore de calçada, de praça, de mansão, de mirante e a Ilha do Sol ficam.
// Em cada região sai a parte pedida em ALVO, contada em árvores de verdade (um grupo de mata tem 4 ou 5). Primeiro o que está em cima de outra árvore; depois abre clareira onde um ruído largo manda:
// ela tem beirada torta, sobe pelas cristas e pela rocha e deixa a mata nas grotas. Na beira da clareira o grupo vira uma árvore só, para a mata ralear em vez de acabar de repente.
var RALEIA = (() => {
  const Math = CONTA; // contas iguais em todo lugar (cidade/conta.js)
  const { sua, altura, incl, ruido, costa, costaIlha, morro } = TERRENO, { floor, ceil, round, hypot, abs, sin, cos, min, max } = Math;
  const ALVO = { montanhas: .63, periferia: .46, rodovias: .41, urbanas: .31, nobres: .26, orla: .26, parques: .44, ilhas: .42 };
  const VALE = { arv4: 5, arv5: 4 }, vale = nome => VALE[nome.slice(0, 4)] || 1, tipo = r => r.replace(/\d+$/, ''), chave = (x, z) => round(x * 64) * 524288 + round(z * 64), MATO = /^(arv|coq|arb)/;
  let origem = new Map();
  // de que parte da montagem veio cada planta. Chamada entre uma parte e outra; quem não tem dono no fim é das praças e matas novas
  function anota(grupos, quem) { for (const [nome, g] of grupos) if (MATO.test(nome)) for (let i = 0; i < g.n; i++) { const k = chave(g.d[i * 15 + 3], g.d[i * 15 + 11]); if (!origem.has(k)) origem.set(k, quem); } }

  // ---------- em que região fica cada ponto ----------
  function regioes(ctx) {
    const CE = 40, G = new Map(), k = (i, j) => i * 1024 + j; for (const e of MALHA.arestas) if (e.t == 'estrada' || e.t == 'av' || e.t == 'viaduto') for (const [x, z] of e.c) { const q = k(floor(x / CE), floor(z / CE)); let l = G.get(q); if (!l) G.set(q, l = []); l.push([x, z, e.m]); }
    const via = (x, z) => { let m = 1e9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of G.get(k(floor(x / CE) + a, floor(z / CE) + b)) || []) m = min(m, hypot(p[0] - x, p[1] - z) - p[2]); return m; };
    const LT = new Map(), poe = (q, i, f) => { const o = { x: q.x, z: q.z, c: cos(q.g || 0), s: sin(q.g || 0), w: q.w / 2 + f, d: q.d / 2 + f, i }, R = hypot(o.w, o.d); for (let a = floor((q.x - R) / 64); a <= (q.x + R) / 64; a++) for (let b = floor((q.z - R) / 64); b <= (q.z + R) / 64; b++) { const e = k(a, b); if (LT.has(e)) LT.get(e).push(o); else LT.set(e, [o]); } }; // praças e parques por quadra, com o giro já calculado
    const L = typeof CLAREIRAS == 'undefined' ? [] : CLAREIRAS.lugares, PR = L.filter(q => q.t == 'praca').concat([DADOS.praca]), BO = L.filter(q => q.t == 'bosque').concat(DADOS.pontos.filter(p => p.k == 'parque')), S = DADOS.ilhas[0]; for (const q of PR) poe(q, -1, 3); BO.forEach((q, i) => poe(q, i, q.k ? 25 : 1)); // no bosque a calçada em volta não conta
    return (x, z) => {
      if (hypot(x - S.x, z - S.z) < S.r + 40) return ''; if (costaIlha(x, z) < -30) return 'ilhas';
      const Q = LT.get(k(floor(x / 64), floor(z / 64))); if (Q) for (const q of Q) { const X = x - q.x, Z = z - q.z; if (abs(X * q.c - Z * q.s) < q.w && abs(X * q.s + Z * q.c) < q.d) return q.i < 0 ? '' : 'parques' + q.i; } // cada parque tem a sua conta: nenhum fica pelado para outro ficar cheio
      const h = altura(x, z), b = ctx.urbano(x, z); if (costa(x, z) < 95 && h < 7) return 'orla'; if (b && b.k == 'nobre') return 'nobres';
      const [m, d] = morro(x, z); if (m && d < 1.02) return ''; if (b && h < 40) return 'urbanas'; if (via(x, z) < 16) return 'rodovias';
      let sr = 0; for (const s of DADOS.serras) sr = max(sr, 1 - ((x - s[0]) * (x - s[0]) + (z - s[1]) * (z - s[1])) / (s[2] * s[2])); return h > 24 || sr > .12 && incl(x, z, 12)[2] > .28 ? 'montanhas' : 'periferia'; };
  }

  // ---------- quanto cada planta merece ficar ----------
  // manchas de uns 60 a 90 m, tortas, com um pouco de acaso; grota fica com mata, crista e encosta em pé mostram a pedra
  const acaso = (x, z) => { const v = Math.imul(round(x * 32) ^ Math.imul(round(z * 32), 1597334677), 2654435761) >>> 0; return ((v ^ v >>> 15) >>> 0) % 65536 / 65536; };
  function nota(x, z, r) { if (r[2] == 'r') { x *= 2.4; z *= 2.4; } const tx = x + 26 * ruido(x / 47 + 3, z / 47), tz = z + 26 * ruido(x / 47, z / 47 + 7); let n = ruido(tx / 78 + 11, tz / 78 + 5) + .55 * ruido(tx / 33 + 2, tz / 33 + 17) + .34 * (acaso(x, z) - .5);
    if (r == 'montanhas' || r == 'nobres' || r == 'periferia') { const h = altura(x, z), c = (altura(x + 24, z) + altura(x - 24, z) + altura(x, z + 24) + altura(x, z - 24)) / 4 - h, g = incl(x, z, 9)[2]; n += .30 * max(-1.5, min(1, c / 5)) - .55 * sua(.55, 1.2, g); }
    return n; }

  function abrir(ctx) {
    const { grupos, relato } = ctx, onde = regioes(ctx), T = [], tot = {}, pode = {}, sai = new Map(), nasce = [];
    // todas as árvores (as que ficam de qualquer jeito também contam no total da região)
    for (const [nome, g] of grupos) { if (!/^(arv|coq)/.test(nome)) continue; const v = vale(nome), d = g.d; for (let i = 0; i < g.n; i++) { const o = i * 15, x = d[o + 3], z = d[o + 11], r = onde(x, z), q = origem.get(chave(x, z)) || 'p';
      const t = { nome, i, x, z, y: d[o + 7], r, v, n: 0 }; T.push(t); if (!r) continue; tot[r] = (tot[r] || 0) + v;
      if (nome[0] == 'c' || q == 'c' && !(tipo(r) == 'parques' && abs(d[o + 5] - .85) > 1e-4 && DADOS.pontos.some(p => p.k == 'parque' && abs(x - p.x) < p.w / 2 && abs(z - p.z) < p.d / 2)) || q == 'p' && tipo(r) != 'parques') continue; // no Parque da Baixada o renque do portão (tamanho .85) fica e o arvoredo solto pode sair
      (pode[r] = pode[r] || []).push(t); } }
    // quem está em cima de outra árvore sai primeiro: tronco solto dentro de um grupo ou encostado noutro, e grupo por cima de grupo
    const CE = 12, NG = 520, G = new Int32Array(NG * NG).fill(-1), seg = new Int32Array(T.length), cel = v => max(1, min(NG - 2, floor(v / CE))); for (let e = T.length - 1; e >= 0; e--) { const q = cel(T[e].x) * NG + cel(T[e].z); seg[e] = G[q]; G[q] = e; }
    for (const r in pode) for (const t of pode[r]) { t.n = nota(t.x, t.z, r) + (t.nome[3] == '3' ? .12 : 0); const g = cel(t.x) * NG + cel(t.z); let m = 0; for (let a = -NG; a <= NG; a += NG) for (let b = -1; b < 2; b++) for (let e = G[g + a + b]; e >= 0; e = seg[e]) { const o = T[e], L = t.v > 1 ? o.v > 1 ? 7.5 : 0 : o.v > 1 ? 5.5 : 2.6, dx = o.x - t.x, dz = o.z - t.z, d = dx * dx + dz * dz; if (d < L * L && o != t && !o.fora && abs(o.y - t.y) < 9) m = max(m, 1 - Math.sqrt(d) / L); } if (m) { t.fora = 1; t.n -= 4 + m; } }
    for (const r in pode) {
      const l = pode[r].sort((a, b) => a.n - b.n || a.x - b.x || a.z - b.z), quer = ALVO[tipo(r)] * tot[r], pq = tipo(r) == 'parques'; if (pq) { const nG = l.filter(t => t.v > 1).length, cabe = [ceil((l.length - nG) * .6), floor(nG * .5)]; let f = 0; const vai = l.filter(t => { const e = t.v > 1 ? 1 : 0; if (!cabe[e] || f + t.v > quer * 1.05) return false; cabe[e]--; f += t.v; return true; }), S = new Set(vai); l.splice(0, l.length, ...vai, ...l.filter(t => !S.has(t))); l.vai = vai.length; } // parque pequeno: ficam pelo menos metade das touceiras e 4 em cada 10 árvores soltas, para o miolo não pelar
      const n = l.length, beira = pq ? 0 : floor(n * (r == 'montanhas' ? .16 : .12)); // grupos da beirada que viram árvore solta
      const some = t => !pq && t.v > 1 && t.n > -3 && acaso(t.z, t.x) < .07 ? t.v - 1 : t.v, vira = t => t.v - 1; let feito = 0; for (let e = 0; e < min(n, beira); e++) feito += vira(l[e]); let c = 0; while (c < (pq ? l.vai : n) && feito < (pq ? 1e9 : quer)) { feito += some(l[c]) - vira(l[c]); if (c + beira < n) feito += vira(l[c + beira]); c++; }
      let tirou = 0, soltas = 0; for (let e = 0; e < min(n, c + beira); e++) { const t = l[e], fica = e < c ? t.v - some(t) : 1; if (e >= c && t.v == 1) continue; let S = sai.get(t.nome); if (!S) sai.set(t.nome, S = new Set()); S.add(t.i); tirou += t.v - fica; if (fica) { nasce.push(t); soltas++; } }
      (relato.raleia = relato.raleia || {})[r] = [tot[r], tot[r] - tirou, soltas]; relato.arvores -= tirou;
    }
    // a árvore que sobra de um grupo: das mesmas espécies da mata, em pé, no lugar e com a cor dele
    const solta = nasce.map(t => { const g = grupos.get(t.nome), o = t.i * 15, a = acaso(t.x + 7, t.z), b = acaso(t.x, t.z + 9); return [(a < .58 ? 'arv0_' : a < .72 ? 'arv6_' : a < .86 ? 'arv1_' : 'arv2_') + floor(b * 2.999), t.x, t.z, b * 6.28, (a < .58 ? .74 : a < .72 ? .9 : a < .86 ? .62 : 1.05) + acaso(t.z, t.x + 5) * .3, [g.d[o + 12], g.d[o + 13], g.d[o + 14]]]; });
    for (const [nome, S] of sai) { const g = grupos.get(nome); let n = 0; for (let i = 0; i < g.n; i++) if (!S.has(i)) { if (n != i) g.d.copyWithin(n * 15, i * 15, i * 15 + 15); n++; } g.n = n; }
    for (const [nome, x, z, ry, s, c] of solta) { const g = grupos.get(nome), a = cos(ry), w = sin(ry); if (g) g.add([a * s, 0, w * s, x, 0, s, 0, altura(x, z) - .12, -w * s, 0, a * s, z], c); }
    origem = new Map();
  }
  return { ALVO, anota, abrir, regioes, vale, tipo };
})();
if (typeof module !== 'undefined') module.exports = RALEIA;
