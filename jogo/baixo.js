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
      if (k !== 'corpo' && k !== 'tampaMala' && !/^porta/.test(k)) continue; // fechada, a tampa também é lataria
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
    // em vez de cada raio varrer a lataria inteira, cada triângulo só marca os raios que passam dentro dele
    const OS = [0, .02, -.02];
    for (const e of eixos) {
      // frestas entre as chapas (capô, porta) deixam o raio passar para o forro: vale a pele num vizinho a 2 cm (os três deslocamentos em OS)
      // corte: só interessa valor acima dele, então triângulo todo abaixo nem entra na conta
      const grade = (k, i, j, U0, NU, zs, corte) => {
        const G = new Float64Array(NU * zs.length).fill(-Infinity), za = zs[0] - .02, zb = zs[zs.length - 1] + .02;
        for (const t of tri) {
          const a = t[0], b = t[1], c = t[2], z0 = min(a[2], b[2], c[2]), z1 = max(a[2], b[2], c[2]);
          if (z1 < za || z0 > zb || max(a[k], b[k], c[k]) <= corte) continue;
          const d = (b[j] - c[j]) * (a[i] - c[i]) + (c[i] - b[i]) * (a[j] - c[j]);
          if (abs(d) < 1e-12) continue;
          const u0 = min(a[i], b[i], c[i]), u1 = max(a[i], b[i], c[i]);
          for (const o of OS) {
            const n0 = max(0, Math.ceil((u0 - U0 - o) / P - 1e-6)), n1 = min(NU - 1, Math.floor((u1 - U0 - o) / P + 1e-6));
            if (n1 < n0) continue;
            for (let m = 0; m < zs.length; m++) {
              const z = zs[m] + o;
              if (z < z0 - 1e-6 || z > z1 + 1e-6) continue;
              for (let n = n0; n <= n1; n++) {
                const u = U0 + n * P + o;
                const s = ((b[j] - c[j]) * (u - c[i]) + (c[i] - b[i]) * (z - c[j])) / d, q = ((c[j] - a[j]) * (u - c[i]) + (a[i] - c[i]) * (z - c[j])) / d;
                if (s < -1e-6 || q < -1e-6 || s + q > 1 + 1e-6) continue;
                const h = s * a[k] + q * b[k] + (1 - s - q) * c[k];
                if (h > G[n * zs.length + m]) G[n * zs.length + m] = h;
              }
            }
          }
        }
        return G;
      };
      // por cima: ponto mais alto; acima da roda sem lataria (caçamba aberta, para-lama solto) não limita
      const zt = [-.72, -.55, -.43, -.3, -.15, 0, .15, .3, .43, .55, .72].map(q => e.z + q * e.R), T = grade(1, 0, 2, XS, NX, zt, e.R * 1.5);
      for (let n = 0; n < NX; n++) for (let m = 0; m < zt.length; m++) { const y = T[n * zt.length + m], q = (zt[m] - e.z) / e.R; /* a 72% do raio o pneu já está mais baixo: a lata ali pode ser mais baixa nessa medida */ if (y > e.R * 1.5) e.topo[n] = min(e.topo[n], y + (abs(q) > .6 ? e.R * (1 - Math.sqrt(1 - q * q)) : 0)); }
      // de lado: ponto mais de fora, até 80% do raio para a frente e para trás (é ali que fica a parte de cima do pneu);
      // só a pele de fora, porque dentro da caixa de roda o raio acha o banco ou o forro
      const zl = [-.8, -.68, -.55, -.42, -.3, -.15, 0, .15, .3, .42, .55, .68, .8].map(q => e.z + q * e.R), L = grade(0, 1, 2, YS, NY, zl, e.x - .02);
      for (let n = 0; n < NY; n++) for (let m = 0; m < zl.length; m++) { const x = L[n * zl.length + m]; if (x > e.x - .02) e.lado[n] = min(e.lado[n], x); }
    }
    return { fundo, eixos };
  }

  const menorEntre = (l, ini, de, ate) => { let m = Infinity; for (let i = max(0, Math.floor((de - ini) / P + .001)); i <= min(l.length - 1, Math.ceil((ate - ini) / P - .001)); i++) m = min(m, l[i]); return m; };
  // altura da lataria por cima da roda quando a face de fora dela está em xo
  const topoEm = (e, xo, larg) => menorEntre(e.topo, XS, xo - larg, xo - .03);

  /* M: modelo (R, eixos, alturaChao, baixo = medidas); q: peças (roda, pol, tala, sf, st, ar); ar: posição da bolsa, -1 no chão .. 1 no alto
     devolve: k e tala pedidos, ke e tl (os de cada ponta), chao (alguma ponta no chão), piso (altura do carro em que o assoalho toca), e por eixo [trás, frente]: curso (quanto a roda ainda sobe na lombada), off (quanto a carroceria sobe ou desce), min (o mais baixo que a roda deixa), dentro (roda recolhida), cam (graus para dentro) */
  function pose(M, q, ar = 0) {
    const tala = q.tala || 1, pedido = (q.roda || 1) * (1 + ((q.pol || POL) - POL) * .02);
    // carro de fábrica não precisa de conta nenhuma (e nem de medir a lataria, que custa no carregamento)
    const mexido = abs(pedido - 1) > .001 || abs(tala - 1) > .001 || !!(q.sf || q.st || q.ar);
    const B = mexido ? M.baixo : null, fundo = B ? B.fundo : M.alturaChao ?? max(.08, M.R * .52), piso = -fundo;
    let k = pedido;
    if (B && k > .94) for (const e of B.eixos) {
      const cabe = (topoEm(e, e.x + e.w * tala / 2 - .09, e.w * tala) - fundo - FOLGA) / (2 * e.R);
      k = min(k, max(.94, cabe));
    }
    const r = { k, tala, piso, ke: [k, k], tl: [tala, tala], off: [0, 0], min: [piso, piso], dentro: [0, 0], cam: [0, 0], curso: [0, 0] };
    for (let i = 0; i < 2; i++) {
      const e = B && B.eixos[i ? B.eixos.length - 1 : 0], s = (i ? q.sf : q.st) || 0;
      // a roda de uma ponta, com tamanho ki e largura ti: até onde a carroceria desce e quanto a roda recolhe
      const tenta = (ki, ti) => {
        const rd = M.R * (ki - 1);
        // o curso inteiro da oficina e do VIP (até 20 cm) chega ao chão também nos carros altos
        let off = rd + (s < 0 ? s * max(1, (fundo + rd) / .20) : s);
        if (q.ar) off = ar < 0 ? off + min(1, -ar) * (piso - off) : off + min(1, ar) * .065;
        off = max(piso, off);
        if (!e) return { off, min: piso, dentro: 0, cam: 0, curso: max(0, off - piso) + .012 };
        const R = e.R * ki, larg = e.w * ki * ti, fora = e.x + larg / 2;
        // quanto a roda sobe para dentro do para-lama: recolhe até caber por trás da lataria
        const desce = max(0, rd - off), forca = min(1, desce / .05 + max(0, ki - 1) / .04 + max(0, ti - 1) / .08);
        let xo = fora;
        if (forca > 0) {
          const limite = menorEntre(e.lado, YS, max(fundo + .12, R * 1.25 - off), 2 * R - max(piso, off - .05)) - .025;
          if (limite < fora) xo = fora - min(.24, fora - limite) * forca;
        }
        // a roda grande sempre recolhe um pouco (2 cm) para não passar da borda do para-lama
        xo = min(xo, fora - .02 * lim((ki - 1) / .02, 0, 1));
        // o para-lama limita: a carroceria não desce por cima da roda
        const baixo = max(piso, 2 * R + FOLGA - topoEm(e, xo, larg));
        off = max(off, baixo);
        return { off, min: baixo, dentro: fora - xo, cam: 5 * min(1, desce / .10), curso: min(mexido ? .05 : .16, max(0, off - baixo) + .012) };
      };
      let ki = k, ti = tala, t = tenta(ki, ti);
      // as duas pontas encostam: onde a roda segura a carroceria no alto, ela afina e depois diminui um pouco só naquela ponta
      while (e && mexido && t.min > piso + .012) {
        if (ti > 1.001) ti = max(1, ti - .05); else if (ki > .861) ki = max(.86, ki - .02); else break;
        t = tenta(ki, ti);
      }
      r.ke[i] = ki; r.tl[i] = ti;
      for (const n of ['off', 'min', 'dentro', 'cam', 'curso']) r[n][i] = t[n];
    }
    r.chao = mexido && min(r.off[0], r.off[1]) <= piso + .012;
    return r;
  }
  return { mede, pose, topoEm, POL };
})();
if (typeof module !== 'undefined') module.exports = BAIXO;
