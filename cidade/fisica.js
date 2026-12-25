// Colisão: caixas (casas, prédios, muros) + relevo + pisos de vias, vielas, pontes e píer.
const novaFisica = (altura, { degrau = .55, raio = .32 } = {}) => {
  const CEL = 8, grade = new Map(), lista = [], faixas = [], pisos = new Map(), CP = 12, VAZIO = [];
  const chave = (i, j) => i * 8192 + j;
  function caixa(x, y, z, r, hx, hy, hz) { // centro, matriz 3x3 por linhas, meias medidas
    const k = { x, y, z, r, hx, hy, hz }, ex = Math.abs(r[0]) * hx + Math.abs(r[1]) * hy + Math.abs(r[2]) * hz + .6, ez = Math.abs(r[6]) * hx + Math.abs(r[7]) * hy + Math.abs(r[8]) * hz + .6, ey = Math.abs(r[3]) * hx + Math.abs(r[4]) * hy + Math.abs(r[5]) * hz; k.y0 = y - ey; k.y1 = y + ey; lista.push(k);
    for (let i = Math.floor((x - ex) / CEL); i <= Math.floor((x + ex) / CEL); i++) for (let j = Math.floor((z - ez) / CEL); j <= Math.floor((z + ez) / CEL); j++) { const q = chave(i, j); let a = grade.get(q); if (!a) grade.set(q, a = []); a.push(k); } return k;
  }
  const casa = (x, y, z, ry, hx, hy, hz) => { const c = Math.cos(ry), s = Math.sin(ry); return caixa(x, y, z, [c, 0, s, 0, 1, 0, -s, 0, c], hx, hy, hz); };
  // faixa de piso entre dois pontos: meia largura m, calçada elevada depois de c
  function faixa(ax, ay, az, bx, by, bz, m, c = 99, alto = .15) { const k = { ax, ay, az, bx, by, bz, m, c, alto }; faixas.push(k); for (let i = Math.floor((Math.min(ax, bx) - m) / CP); i <= Math.floor((Math.max(ax, bx) + m) / CP); i++) for (let j = Math.floor((Math.min(az, bz) - m) / CP); j <= Math.floor((Math.max(az, bz) + m) / CP); j++) { const q = chave(i, j); let a = pisos.get(q); if (!a) pisos.set(q, a = []); a.push(k); } }
  const visto = new Set(), cru = (x, z) => grade.get(chave(Math.floor(x / CEL), Math.floor(z / CEL))) || VAZIO;
  const perto = (x, z) => { const q = chave(Math.floor(x / CEL), Math.floor(z / CEL)); if (eu.abrir && !visto.has(q)) { visto.add(q); eu.abrir(x, z); } return grade.get(q) || VAZIO; };
  // tira as caixas de um bloco que ficou longe
  function fecha(id, x, z, L) { for (let i = Math.floor(x / CEL) - 3; i <= Math.floor((x + L) / CEL) + 3; i++) for (let j = Math.floor(z / CEL) - 3; j <= Math.floor((z + L) / CEL) + 3; j++) { const q = chave(i, j), a = grade.get(q); visto.delete(q); if (a) { const b = a.filter(k => k.auto != id); b.length ? grade.set(q, b) : grade.delete(q); } } }
  // tira de vez as caixas presas a uma coisa que saiu do mapa
  function tira(dono, x, z) { for (let i = Math.floor(x / CEL) - 2; i <= Math.floor(x / CEL) + 2; i++) for (let j = Math.floor(z / CEL) - 2; j <= Math.floor(z / CEL) + 2; j++) { const q = chave(i, j), a = grade.get(q); if (a && a.some(k => k.dono == dono)) grade.set(q, a.filter(k => k.dono != dono)); } for (let i = lista.length - 1; i >= 0; i--) if (lista[i].dono == dono) lista.splice(i, 1); }
  // chão desenhado: triângulos quase deitados, em grade de 4 m. Um conjunto para o desenho em geral, outro só para o asfalto dos cruzamentos
  const CT = 4; function malhaT() { let TR = new Float32Array(9 * 1024), nT = 0; const gt = new Map(); return {
    poe(...v) { if ((nT + 1) * 9 > TR.length) { const b = new Float32Array(TR.length * 2); b.set(TR); TR = b; } TR.set(v, nT * 9); for (let i = Math.floor(Math.min(v[0], v[3], v[6]) / CT); i <= Math.floor(Math.max(v[0], v[3], v[6]) / CT); i++) for (let j = Math.floor(Math.min(v[2], v[5], v[8]) / CT); j <= Math.floor(Math.max(v[2], v[5], v[8]) / CT); j++) { const q = chave(i, j); let a = gt.get(q); if (!a) gt.set(q, a = []); a.push(nT); } nT++; },
    em(x, z, y) { const l = gt.get(chave(Math.floor(x / CT), Math.floor(z / CT))); let m = -1e9; if (l) for (const n of l) { const o = n * 9, ax = TR[o], az = TR[o + 2], ux = TR[o + 3] - ax, uz = TR[o + 5] - az, vx = TR[o + 6] - ax, vz = TR[o + 8] - az, px = x - ax, pz = z - az, D = ux * vz - uz * vx, s = (px * vz - pz * vx) / D, t = (ux * pz - uz * px) / D; if (s < -.002 || t < -.002 || s + t > 1.002) continue; const h = TR[o + 1] + (TR[o + 4] - TR[o + 1]) * s + (TR[o + 7] - TR[o + 1]) * t; if (h <= y && h > m) m = h; } return m; },
    limpa() { gt.clear(); nT = 0; } }; }
  const geral = malhaT(), cruza = malhaT(), tri = geral.poe, chaoT = geral.em;
  function via(x, z, y, topo = false) { let m = -1e9, pt = -1e9, pe = 1e9; const l = pisos.get(chave(Math.floor(x / CP), Math.floor(z / CP))); if (l) for (const k of l) { const dx = k.bx - k.ax, dz = k.bz - k.az, L = dx * dx + dz * dz || 1e-6; let t = ((x - k.ax) * dx + (z - k.az) * dz) / L; if (t < 0 || t > 1) { const q = t < 0 ? 0 : 1, e = Math.hypot(x - k.ax - dx * q, z - k.az - dz * q); if (e > k.m || Math.abs(t - q) * Math.sqrt(L) > k.m * .62) continue; const h = q ? k.by : k.ay; if (h <= y && e < pe) { pe = e; pt = h; } continue; } /* ponta: só tapa o vão da curva, onde nenhuma faixa cobre, com a altura da ponta mais perto */ const d = Math.abs((x - k.ax) * dz - (z - k.az) * dx) / Math.sqrt(L); if (d > k.m) continue; const h = k.ay + (k.by - k.ay) * t + (d > k.c ? k.alto : 0); if (h <= y && h > m) m = h; } return pt > m + 2 ? pt : m; }
  function piso(x, y, z) {
    perto(x, z); let vi = via(x, z, y); const cz = cruza.em(x, z, y); if (cz > vi - 1.3) vi = cz; /* no cruzamento vale a superfície desenhada, que emenda ruas com inclinações diferentes sem degrau */ const tr = chaoT(x, z, y); let m = Math.max(altura(x, z), tr > vi - .4 ? tr : vi);
    for (const k of perto(x, z)) { if (k.y0 > y || k.y1 < m) continue; const r = k.r, dx = x - k.x, dy = y - k.y, dz = z - k.z; let a = -1e9, b = 1e9, n = 0;
      for (let e = 0; e < 3; e++) { const o = r[e] * dx + r[3 + e] * dy + r[6 + e] * dz, d = -r[3 + e], h = e ? e > 1 ? k.hz : k.hy : k.hx; if (Math.abs(d) < 1e-6) { if (Math.abs(o) > h) { a = 1e9; break; } continue; } let t1 = (-h - o) / d, t2 = (h - o) / d; if (t1 > t2) { const q = t1; t1 = t2; t2 = q; } if (t1 > a) { a = t1; n = Math.abs(d); } if (t2 < b) b = t2; }
      if (a > b || a < 0 || n < .6) continue; const h = y - a; if (h > m) m = h; }
    return m;
  }
  function empurra(p, dy, raio) { let teto = false; const y = p[1] + dy;
    for (const k of perto(p[0], p[2])) { if (k.y0 > y + raio || k.y1 < y - raio) continue; const r = k.r, h = [k.hx, k.hy, k.hz], dx = p[0] - k.x, dyy = p[1] + dy - k.y, dz = p[2] - k.z, q = [0, 0, 0], c = [0, 0, 0]; let fora = 0;
      for (let e = 0; e < 3; e++) { q[e] = r[e] * dx + r[3 + e] * dyy + r[6 + e] * dz; c[e] = Math.max(-h[e], Math.min(h[e], q[e])); fora += (q[e] - c[e]) ** 2; }
      if (fora >= raio * raio) continue; let v; if (fora > 1e-9) { const d = Math.sqrt(fora), f = (raio - d) / d; v = [(q[0] - c[0]) * f, (q[1] - c[1]) * f, (q[2] - c[2]) * f]; } else { let b = 1e9, e = 0; for (let i = 0; i < 3; i++) { const d = h[i] - Math.abs(q[i]); if (d < b && i != 1) { b = d; e = i; } } v = [0, 0, 0]; v[e] = (b + raio) * (q[e] < 0 ? -1 : 1); }
      p[0] += r[0] * v[0] + r[1] * v[1] + r[2] * v[2]; p[2] += r[6] * v[0] + r[7] * v[1] + r[8] * v[2]; const wy = r[3] * v[0] + r[4] * v[1] + r[5] * v[2]; if (wy < -.001) { p[1] += wy; teto = true; } }
    return teto; }
  const DEGRAU = degrau, RAIO = raio, lim = TERRENO.lim, pisoM = (x, y, z) => { const a = piso(x, y, z); if (!eu.extra) return a; const b = eu.extra(x, y, z); return b > a ? b : a; }; // extra: piso que anda (capô, teto, convés)
  // terra em pé demais (mais de 62 graus) é parede: não dá para subir andando nem pulando, a pessoa segue de lado, rente ao barranco
  const SOBE = .76, rumoAcima = (x, z) => { const gx = altura(x + .3, z) - altura(x - .3, z), gz = altura(x, z + .3) - altura(x, z - .3), l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l, l / .6]; };
  function barranco(p, ax, az) { const mx = p[0] - ax, mz = p[2] - az, m = Math.hypot(mx, mz); if (m < 1e-6) return; const k = .4 / m; if (altura(p[0] + mx * k, p[2] + mz * k) - p[1] < SOBE) return; const [nx, nz] = rumoAcima(p[0] + mx * k * .5, p[2] + mz * k * .5), d = mx * nx + mz * nz; if (d <= 0) return; const tx = mx - nx * d, tz = mz - nz * d, t = Math.hypot(tx, tz), q = t > 1e-6 ? .4 / t : 0; if (!q || altura(ax + tx + tx * q, az + tz + tz * q) - p[1] >= SOBE) { p[0] = ax; p[2] = az; } else { p[0] = ax + tx; p[2] = az + tz; } }
  function mover(j, dx, dz, dt) {
    const fr = j.chao ? 1 / (1 + Math.max(0, (j.rampa || 0) - .8) * .7) : 1; dx *= fr; dz *= fr; /* escada íngreme freia o passo */ const L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / .1)), y0 = j.p[1]; dx /= n; dz /= n; const alto = j.agach ? 1.15 : 1.75;
    for (let i = 0; i < n; i++) { const p = j.p, ax = p[0], ay = p[1], az = p[2]; p[0] = lim(p[0] + dx, 4, TERRENO.L - 4); p[2] = lim(p[2] + dz, 4, TERRENO.L - 4);
      for (let q = 0; q < 2; q++) { empurra(p, DEGRAU + RAIO, RAIO); if (alto > 1.3) empurra(p, 1.12, RAIO); if (empurra(p, alto - RAIO, RAIO) && j.vy > 0) j.vy = 0; }
      /* parede e degrau nunca jogam a pessoa mais longe do que ela andou: se jogariam, o caminho está fechado e ela fica onde estava */ { const mx = p[0] - ax, mz = p[2] - az, d0 = Math.hypot(dx, dz), m2 = mx * mx + mz * mz; let fica = 0; if (m2 > (d0 + .12) ** 2) { const P = [ax, ay, az]; empurra(P, DEGRAU + RAIO, RAIO); if (alto > 1.3) empurra(P, 1.12, RAIO); empurra(P, alto - RAIO, RAIO); if (Math.hypot(P[0] - ax, P[2] - az) < .03) { p[0] = ax; p[1] = Math.min(p[1], ay); p[2] = az; fica = 1; } } /* se já estava encostada por dentro (caiu raspando numa quina, levantou debaixo de algo), escorrega para fora a 7 m/s em vez de pular de uma vez */ const lm = d0 + 7 * dt / n; if (!fica && m2 > lm * lm) { const t = lm / Math.sqrt(m2); p[0] = ax + mx * t; p[2] = az + mz * t; } barranco(p, ax, az); }
      if (j.chao) { const g = pisoM(p[0], p[1] + DEGRAU + .05, p[2]); const t = altura(p[0], p[2]); if (t > p[1] + DEGRAU + .1 && t > ay + .7) { p[0] = ax; p[2] = az; } else if (g < -1.1) { p[0] = ax; p[2] = az; } else if (g > p[1] - .64 || g > p[1] - 2.2 && Math.abs(via(ax, az, ay + .6) - ay) < .05 && Math.abs(via(p[0], p[2], p[1] + .6) - g) < .05) p[1] = g; /* canto de escada: passa de um lance ao outro sem cair */ else j.chao = false; } }
    /* inclinação média do último passo e meio, medida pela distância andada: um degrau sozinho não prende o pé e o resultado não depende do FPS */ if (L > 1e-7) { const a = 1 - Math.exp(-L / .4); j.rampa = j.chao ? (j.rampa || 0) * (1 - a) + Math.abs(j.p[1] - y0) / L * a : 0; }
    if (!j.chao) { j.vy -= 20 * dt; j.p[1] += j.vy * dt; const g = pisoM(j.p[0], Math.max(j.p[1], j.p[1] - j.vy * dt) + DEGRAU, j.p[2]); if (j.vy <= 0 && j.p[1] <= g) { j.p[1] = g; j.vy = 0; j.chao = true; } }
    const t = altura(j.p[0], j.p[2]); if (j.p[1] < t) { j.p[1] = t; j.vy = 0; j.chao = true; } if (j.p[1] < -1.2) j.p[1] = -1.2;
  }
  const limpa = () => { grade.clear(); pisos.clear(); geral.limpa(); cruza.limpa(); visto.clear(); lista.length = faixas.length = 0; };
  const eu = { caixa, casa, faixa, via, piso, mover, empurra, lista, faixas, perto, limpa, cru, fecha, tira, tri, chaoT, cruza: cruza.poe, abrir: null, extra: null }; return eu;
};
const FISICA = novaFisica((x, z) => TERRENO.altura(x, z));
if (typeof module !== 'undefined') module.exports = Object.assign(FISICA, { nova: novaFisica });
