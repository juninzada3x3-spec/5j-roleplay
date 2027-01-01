// CARRO BAIXO: roda maior e carro no chão sem a roda atravessar a lataria nem o asfalto. Só contas: o desenho (veiculos.js) e a raspada usam a mesma pose.
// A lataria é medida uma vez por modelo: o ponto mais baixo, a altura do para-lama e capô por cima de cada roda e a largura do lado em volta dela.
var BAIXO = (() => {
  const { min, max, abs } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const XS = .30, YS = .15, P = .05, NX = 16, NY = 28, POL = 17, FOLGA = .018;

  // ---------- medir o modelo ----------
  function mede(partes) {
    const rodas = Object.keys(partes).filter(k => /^roda/.test(k)).map(k => partes[k]).filter(p => p.piv[0] > 0 && p.op.n);
    if (!partes.corpo || !rodas.length) return null;
    const tri = []; let fundo = Infinity;
    for (const k in partes) {
      if (k !== 'corpo' && !/^porta/.test(k)) continue;
      const o = partes[k].piv || [0, 0, 0];
      // lataria e vidros: por cima da roda de trás de um hatch o que há é vidro
      for (const A of [partes[k].op, partes[k].vi]) {
        if (!A) continue;
        for (let i = 0; i < A.n; i++) fundo = min(fundo, A.P[i * 3 + 1] + o[1]);
        for (let i = 0; i < A.I.length; i += 3) tri.push([0, 1, 2].map(j => { const v = A.I[i + j]; return [A.P[v * 3] + o[0], A.P[v * 3 + 1] + o[1], A.P[v * 3 + 2] + o[2]]; }));
      }
    }
    const eixos = rodas.map(p => {
      let R = 0, x0 = Infinity, x1 = -Infinity; const A = p.op;
      for (let i = 0; i < A.n; i++) { R = max(R, Math.hypot(A.P[i * 3 + 1], A.P[i * 3 + 2])); x0 = min(x0, A.P[i * 3]); x1 = max(x1, A.P[i * 3]); }
      return { z: p.piv[2], x: p.piv[0], R, w: x1 - x0, topo: Array(NX).fill(Infinity), lado: Array(NY).fill(Infinity) };
    }).sort((a, b) => a.z - b.z);
    for (const e of eixos) {
      const perto = tri.filter(t => min(t[0][2], t[1][2], t[2][2]) < e.z + e.R * .8 && max(t[0][2], t[1][2], t[2][2]) > e.z - e.R * .8);
      // raio na direção do eixo "k": devolve o ponto mais alto (k = 1) ou mais de fora (k = 0), dos dois lados do carro
      const raio = (k, i, j, u, z) => {
        let m = -Infinity;
        for (const t of perto) {
          const a = t[0], b = t[1], c = t[2], d = (b[j] - c[j]) * (a[i] - c[i]) + (c[i] - b[i]) * (a[j] - c[j]);
          if (abs(d) < 1e-12) continue;
          const s = ((b[j] - c[j]) * (u - c[i]) + (c[i] - b[i]) * (z - c[j])) / d, q = ((c[j] - a[j]) * (u - c[i]) + (a[i] - c[i]) * (z - c[j])) / d;
          if (s < -1e-6 || q < -1e-6 || s + q > 1 + 1e-6) continue;
          m = max(m, s * a[k] + q * b[k] + (1 - s - q) * c[k]);
        }
        return m;
      };
      // frestas entre as chapas (capô, porta) deixam o raio passar para o forro: vale a pele num vizinho a 2 cm
      const pele = (k, i, j, u, z) => max(raio(k, i, j, u, z), raio(k, i, j, u + .02, z + .02), raio(k, i, j, u - .02, z - .02));
      const zs = [-.55, -.43, -.3, -.15, 0, .15, .3, .43, .55].map(q => e.z + q * e.R);
      for (let n = 0; n < NX; n++) for (const z of zs) {
        const y = pele(1, 0, 2, XS + n * P, z);
        // acima da roda sem lataria (caçamba aberta, para-lama solto): não limita
        if (y > e.R * 1.5) e.topo[n] = min(e.topo[n], y);
      }
      // de lado a medida vai até 80% do raio para a frente e para trás: é ali que fica a parte de cima do pneu
      for (let n = 0; n < NY; n++) for (const z of [-.8, -.68, -.55, -.42, -.3, -.15, 0, .15, .3, .42, .55, .68, .8].map(q => e.z + q * e.R)) {
        const x = pele(0, 1, 2, YS + n * P, z);
        // só a pele de fora; dentro da caixa de roda o raio acha o banco ou o forro
        if (x > e.x - .02) e.lado[n] = min(e.lado[n], x);
      }
    }
    return { fundo, eixos };
  }

  const menorEntre = (l, ini, de, ate) => { let m = Infinity; for (let i = max(0, Math.floor((de - ini) / P + .001)); i <= min(l.length - 1, Math.ceil((ate - ini) / P - .001)); i++) m = min(m, l[i]); return m; };
  // altura da lataria por cima da roda quando a face de fora dela está em xo
  const topoEm = (e, xo, larg) => menorEntre(e.topo, XS, xo - larg, xo - .03);

  /* M: modelo (R, eixos, alturaChao, baixo = medidas); q: peças (roda, pol, tala, sf, st, ar); ar: posição da bolsa, -1 no chão .. 1 no alto
     devolve: k (tamanho da roda), tala (largura), piso (altura do carro em que o assoalho toca), e por eixo [trás, frente]: curso (quanto a roda ainda sobe na lombada), off (quanto a carroceria sobe ou desce), min (o mais baixo que a roda deixa), dentro (roda recolhida), cam (graus para dentro) */
  function pose(M, q, ar = 0) {
    const B = M.baixo, fundo = B ? B.fundo : M.alturaChao ?? max(.08, M.R * .52), tala = q.tala || 1;
    let k = (q.roda || 1) * (1 + ((q.pol || POL) - POL) * .02);
    if (B && k > .94) for (const e of B.eixos) {
      const cabe = (topoEm(e, e.x + e.w * tala / 2 - .09, e.w * tala) - fundo - FOLGA) / (2 * e.R);
      k = min(k, max(.94, cabe));
    }
    const rd = M.R * (k - 1), piso = -fundo, r = { k, tala, piso, off: [0, 0], min: [piso, piso], dentro: [0, 0], cam: [0, 0], curso: [0, 0] };
    // carro mexido tem menos curso à vista: na lombada a roda grande não sobe além do que foi medido
    const mexido = abs(k - 1) > .001 || abs(tala - 1) > .001 || q.sf || q.st || q.ar;
    for (let i = 0; i < 2; i++) {
      const e = B && B.eixos[i ? B.eixos.length - 1 : 0], s = (i ? q.sf : q.st) || 0;
      // o curso inteiro da oficina e do VIP (até 20 cm) chega ao chão também nos carros altos
      let off = rd + (s < 0 ? s * max(1, (fundo + rd) / .20) : s);
      if (q.ar) off = ar < 0 ? off + min(1, -ar) * (piso - off) : off + min(1, ar) * .065;
      off = max(piso, off);
      if (!e) { r.off[i] = off; r.curso[i] = max(0, off - piso) + .012; continue; }
      const R = e.R * k, larg = e.w * k * tala, fora = e.x + e.w * k * tala / 2;
      // quanto a roda sobe para dentro do para-lama: recolhe até caber por trás da lataria
      const desce = max(0, rd - off), forca = min(1, desce / .05 + max(0, k - 1) / .04 + max(0, tala - 1) / .08);
      let xo = fora;
      if (forca > 0) {
        const limite = menorEntre(e.lado, YS, max(fundo + .12, R * 1.25 - off), 2 * R - max(piso, off - .05)) - .025;
        if (limite < fora) xo = fora - min(.24, (fora - limite)) * forca;
      }
      // a roda grande sempre recolhe um pouco (2 cm) para não passar da borda do para-lama
      xo = min(xo, fora - .02 * lim((k - 1) / .02, 0, 1));
      r.dentro[i] = fora - xo;
      r.cam[i] = 5 * min(1, desce / .10);
      // o para-lama limita: a carroceria não desce por cima da roda
      r.min[i] = max(piso, 2 * R + FOLGA - topoEm(e, xo, larg));
      r.off[i] = max(off, r.min[i]);
      r.curso[i] = min(mexido ? .05 : .16, max(0, r.off[i] - r.min[i]) + .012);
    }
    r.chao = min(r.off[0], r.off[1]) <= piso + .012;
    return r;
  }
  return { mede, pose, topoEm, POL };
})();
if (typeof module !== 'undefined') module.exports = BAIXO;
