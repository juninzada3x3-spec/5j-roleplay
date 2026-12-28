// Sentar e levantar com o corpo inteiro: o passinho até a frente do lugar, a descida do quadril, o jeito de cada um ficar sentado e a subida.
// Tudo é conta de tempo (0 a 1), igual em qualquer FPS. O próprio jogador e quem está vendo usam as mesmas contas: pela rede vai só a pose e o lugar, como sempre foi.
var SENTAR = (() => {
  const T3 = THREE, { sin, cos, min, max, abs, hypot, PI, atan2, round, ceil } = Math, V = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z), EX = V(1, 0, 0), lim = (v, a, b) => v < a ? a : v > b ? b : v, mis = (a, b, t) => a + (b - a) * t, sua = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, ang = a => atan2(sin(a), cos(a));
  // FR: quanto a pessoa fica na frente do meio do assento quando está em pé. ALT: altura do quadril nas posturas de anima.js. DURO: banco de concreto ou madeira não afunda como sofá
  const FR = .41, ALT = { banco: .47, banqueta: .70 }, TEMPO = { banco: [.88, .72], banqueta: [.80, .64] }, DURO = .085, LADOS = [['E', 1], ['D', -1]];
  const F = () => MORADA.dentro ? MORADA.fis : FISICA, frente = (x, z, g, a, b) => [x + a * cos(g) + b * sin(g), z - a * sin(g) + b * cos(g)];
  // cada lugar tem o seu jeito (0, 1 ou 2): vizinhos de banco saem diferentes, e todo mundo vê o mesmo
  const jeitoDe = (x, z) => ((round(+x.toFixed(2) / .3) + 2 * round(+z.toFixed(2) / .3)) % 3 + 3) % 3;
  // de tempo em tempo, um movimento que vem e volta: p = de quantos em quantos segundos, d = quanto dura
  const vez = (t, p, d) => { const x = t % p; return x < d ? sua(0, .32, x / d) * (1 - sua(.66, 1, x / d)) : 0; };

  // ==================== JEITO DE FICAR SENTADO ====================
  // pés: lugar em relação ao assento (metros do corpo), inclinação e abertura; mãos: c = na coxa, j = juntas na frente dos joelhos, l = no colo
  function jeito(S, nome, v, T) { const m = S.at.a.g == 'm' ? 1 : 0, zk = S.l1 * .97 - .02, a = vez(T, 13.7, 2.6), b = vez(T + 5.1, 17.3, 3.4), o = sin(T * .43 + v * 2);
    if (nome == 'banqueta') return [
      { inc: -.02 + .05 * b, bac: -.03, vira: .015 * o, pe: { E: { x: .13, y: .34, z: .26 + .02 * a, pit: .06 + .25 * a, g: .12 }, D: { x: -.13, y: .34, z: .26, pit: .06, g: -.12 } }, jo: .16, mao: 'c', f: [.46 + .05 * b, .50] },
      { inc: .03 + .04 * b, bac: -.02, vira: -.03 + .012 * o, pe: { E: { x: .13, y: .34, z: .26, pit: .06, g: .14 }, D: { x: -.17, z: .33 + .03 * a, pit: .12 * a, g: -.20 } }, jo: .16, mao: 'c', f: [.52, .44 + .06 * b] },
      { inc: .15 - .06 * b, bac: .02, vira: .012 * o, pe: { E: { x: .12, y: .34, z: .25, pit: .10, g: .10 }, D: { x: -.12, y: .34, z: .27, pit: .10 + .22 * a, g: -.10 } }, jo: .18, mao: 'l', a }][v];
    return [
      // pés no chão, mãos nas coxas
      { inc: -.04 + .06 * b, bac: -.07, vira: .018 * o, pe: { E: { x: .125 - .02 * m, z: zk - .01 - .09 * a, pit: .40 * a, g: .14 }, D: { x: -.135 + .025 * m, z: zk + .045, pit: 0, g: -.20 } }, jo: .16 - .08 * m, mao: 'c', f: [.50 + .07 * b, .55] },
      // para a frente, antebraços nas coxas e mãos juntas
      { inc: .50 - .08 * b, bac: .12, vira: .014 * o, pe: { E: { x: .175 - .06 * m, z: zk - .05, pit: 0, g: .24 - .1 * m }, D: { x: -.165 + .05 * m, z: zk - .015 - .06 * a, pit: .34 * a, g: -.26 + .1 * m } }, jo: .30 - .18 * m, mao: 'j', a },
      // pernas para a frente com os tornozelos cruzados, mãos no colo
      { inc: -.06 + .05 * b, bac: -.12, vira: -.012 * o, pe: { E: { x: .015, z: zk + .13, pit: -.24, g: .10 }, D: { x: .040, z: zk + .185, sobe: .072, pit: -.20 + .10 * a, g: -.06 } }, jo: .06, mao: 'l', a }][v]; }
  // o tornozelo sobe e anda quando a sola levanta o calcanhar (p > 0) ou a ponta (p < 0)
  const torno = (S, p) => p > 0 ? [S.torn + S.bola.y * (1 - cos(p)) + S.bola.z * sin(p), S.bola.z * (1 - cos(p)) - S.bola.y * sin(p)] : [S.torn * cos(p) - .05 * sin(p), S.torn * sin(p) + .05 * cos(p) - .05];

  // ==================== O CAMINHO DO CORPO ====================
  // retrato do corpo agora, para começar dali sem dar salto: quadril, tronco, pés no mundo e quanto a mão já está na perna
  function retrato(S, e) { const q = e.sn && e.sn.at; if (q) return { ...q, hy: e.y + q.qy }; const k = S.at.a.alt || 1, p = S.P.quadril, pe = {}; for (const [l] of LADOS) { const f = S.pes[l]; pe[l] = [f.p.x, f.p.y, f.p.z, f.y, max(0, f.pit || 0)]; } if (!e.pose && S.pronto) S.emPe = [p.x, p.y, p.z]; return { hy: e.y + p.y * k, x: p.x, z: p.z, inc: 0, bac: 0, vira: 0, wh: 0, jo: .10, pe }; }
  // sobe: 0 = sentar, 1 = levantar. b: onde o corpo termina [x, y, z, rumo]
  function comecaMov(S, e, pose, sobe, b, chao) { const de = retrato(S, e), k = S.at.a.alt || 1, tot = max(.1, (S.emPe ? S.emPe[1] : S.alt * .968) * k - ALT[pose]), falta = sobe ? ((S.emPe ? S.emPe[1] : S.alt * .968) * k + b[1] - de.hy) / tot : (de.hy - b[1] - ALT[pose]) / tot; return { pose, sobe, t: 0, d: TEMPO[pose][sobe] * lim(falta, .55, 1), a: [e.x, e.y, e.z, e.yaw], b, chao, de }; }
  // lugar do corpo (a raiz) em cada momento. o quadril vai para trás enquanto o tronco vem para a frente; subindo é ao contrário
  function raiz(M, k, e) { const w = M.sobe ? sua(.14, .86, k) : sua(.03, .80, k), g = sua(0, M.sobe ? .9 : .72, k); e.x = mis(M.a[0], M.b[0], w); e.y = mis(M.a[1], M.b[1], w); e.z = mis(M.a[2], M.b[2], w); e.yaw = ang(M.a[3] + ang(M.b[3] - M.a[3]) * g); if (k >= 1) { e.x = M.b[0]; e.y = M.b[1]; e.z = M.b[2]; e.yaw = M.b[3]; } }
  // chão embaixo do pé: o de verdade, se for perto do piso do lugar (pedra ou degrau na frente do banco vira apoio do pé)
  const solo = (piso, x, z, y, ref) => { const h = piso(x, z, y); return h > ref - .24 && h < ref + .37 ? h : ref; };

  // postura do quadro, para anima.js: quadril, tronco, pés e mãos
  function postura(S, e, piso) {
    const sn = e.sn, nome = e.pose, M = sn.M, k = M ? sn.k : 1, ka = S.at.a.alt || 1, km = S.k, s0 = sin(e.yaw), c0 = cos(e.yaw), J = jeito(S, nome, sn.v, S.t), sobe = M && M.sobe, B = M ? M.b : null, A = M ? M.de : null;
    // onde os pés ficam no fim: sentado (em volta do assento) ou em pé (embaixo do corpo)
    const R = M ? B : [e.x, e.y, e.z, e.yaw], fim = {}, ref = M && M.chao != null ? M.chao : sn.chao ?? (nome == 'banqueta' ? R[1] : R[1] - .02);
    if (sobe) { const y = B[1]; for (const [l, s] of LADOS) { const [x, z] = frente(B[0], B[2], B[3], s * .105 * ka, (s > 0 ? .030 : -.020) * ka); fim[l] = [x, solo(piso, x, z, y, y), z, B[3] + (s > 0 ? .16 : -.18), 0]; } }
    else for (const [l] of LADOS) { const p = J.pe[l], [x, z] = frente(R[0], R[2], R[3], p.x * ka, p.z * ka); let y; if (p.y) y = R[1] + p.y * ka - S.torn * ka; else { const c = sn.ch || (sn.ch = {}), q = c[l]; /* o chão não muda: mede uma vez por lugar */ if (q && abs(q[0] - x) + abs(q[1] - z) < .03) y = q[2]; else { y = solo(piso, x, z, R[1], ref); c[l] = [x, z, y]; } y += (p.sobe || 0) * ka; } fim[l] = [x, y, z, R[3] + p.g, p.pit]; }
    // tronco: vem para a frente no meio do caminho e volta
    const am = nome == 'banqueta' ? .34 : 1, I = !M ? 0 : sobe ? .74 * am * sua(0, .34, k) * (1 - sua(.46, 1, k)) : .62 * am * sua(0, .46, k) * (1 - sua(.56, 1, k)), t = !M ? 1 : sobe ? sua(.04, .60, k) : sua(.40, 1, k);
    const at = { x: J.vira * -.4, z: -.02, inc: J.inc, bac: J.bac, vira: J.vira, wh: 1, jo: J.jo, pe: fim }, q = [0, 0, 0]; let hy = R[1] + ALT[nome];
    if (M) { const E = S.emPe || [0, S.alt * .968, -.03], w = sobe ? sua(.14, .86, k) : sua(.03, .80, k); if (sobe) { at.x = E[0]; at.z = E[2]; at.inc = at.bac = at.vira = 0; at.jo = .10; hy = B[1] + E[1] * ka; } hy = mis(A.hy, hy, sobe ? sua(.20, .95, k) : sua(.05, .90, k)); at.x = mis(A.x, at.x, w); at.z = mis(A.z, at.z, w); at.vira = mis(A.vira, at.vira, t); at.inc = mis(A.inc, at.inc, t) + I * .56; at.bac = mis(A.bac, at.bac, t) + I * .50; at.jo = mis(A.jo, at.jo, w); at.wh = sobe ? A.wh * (1 - sua(.38, .90, k)) : mis(A.wh, 1, sua(.20, .76, k)); at.pe = {};
      // um pé de cada vez; perna que estica só estica depois de sentar
      const estica = !sobe && nome == 'banco' && sn.v == 2, troca = !sobe && nome == 'banco' && !estica && A.pe.D[1] - fim.D[1] > A.pe.E[1] - fim.E[1] + .04; /* parou com o pé direito no ar: é ele que pousa primeiro */ for (const [l, s0] of LADOS) { const s = troca ? -s0 : s0, [a, b] = sobe ? (s > 0 ? [0, .30] : [.07, .38]) : estica ? (s > 0 ? [.52, .90] : [.62, 1]) : nome == 'banqueta' ? (s > 0 ? [.06, .58] : [.34, .90]) : s > 0 ? [0, .34] : [.13, .48], P = A.pe[l], Q = fim[l], x = lim((k - a) / (b - a), 0, 1), u = x * x * (3 - 2 * x), d = hypot(Q[0] - P[0], Q[2] - P[2]), al = sin(PI * x) * min(1, d * 6); at.pe[l] = [mis(P[0], Q[0], u), mis(P[1], Q[1], u) + .045 * al, mis(P[2], Q[2], u), P[3] + ang(Q[3] - P[3]) * u, mis(P[4], Q[4], u) + .22 * al * (Q[4] < 0 ? 0 : 1)]; } }
    q[0] = at.x; q[1] = (hy - e.y) / ka; q[2] = at.z; at.qy = hy - e.y; sn.at = at;
    const pes = [], rot = [], gp = []; for (const [l] of LADOS) { const P = at.pe[l], X = P[0] - e.x, Z = P[2] - e.z, [ty, tz] = torno(S, P[4]), g = ang(P[3] - e.yaw); pes.push([(X * c0 - Z * s0) / ka + sin(g) * tz, (P[1] - e.y) / ka + ty, ((X * s0 + Z * c0) / ka + cos(g) * tz) / km]); rot.push(P[4]); gp.push(g); }
    return { q, inc: at.inc, bac: at.bac, vira: at.vira, gira: nome == 'banco' && sn.v == 1 ? 0 : S.olY * .16, pes, rot, gp, joelho: at.jo, cab: 0, maos: maos(S, J, at, q, pes) }; }

  // mãos: soltas do lado do corpo (0) até a perna (1). pano: bermuda e calça larga têm folga em volta da coxa, e a mão fica por cima dela
  const pano = a => /tactel|bermuda|jort|cargo|moletom|jogger|baggy/.test(a.base || '') ? .026 : /short|saia|legging|biquini|sunga|cueca|calcinha/.test(a.base || '') ? 0 : .012;
  function maos(S, J, at, q, pes) { const R = {}, km = S.k, r = S.at.rest, peso = max(0, (S.at.a.peso || 0) / 100), H = {}, K = {}, inc = at.bac + at.inc * .92; let i = 0; for (const [l, s] of LADOS) { H[l] = V().copy(S.off['coxa' + l]).applyAxisAngle(EX, at.bac).add(V(...q)); const p = pes[i++]; K[l] = ANIMA.dois(H[l], V(p[0], p[1], p[2] * km), S.l1, S.l2, V(s * at.jo, .55, 1))[0]; }
    i = 0; for (const [l, s] of LADOS) { const h = H[l], n = K[l], d = V().subVectors(n, h).normalize(), up = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), rc = .076 + .02 * peso + pano(S.at.a), a = J.a || 0; let p, dir, pal, polo, g = .16;
      if (J.mao == 'c') { const f = J.f[i]; p = V().lerpVectors(h, n, f).addScaledVector(up, rc + .030); p.x += s * .012; dir = d.clone().addScaledVector(up, -.10); dir.x -= s * .26; pal = up.clone().negate(); pal.x -= s * .12; polo = V(s * .85, -.55, -.55); }
      else if (J.mao == 'j') { p = V(s * (.052 + .010 * sin(S.t * 7.5 + s) * a), n.y + rc + .012 + (s < 0 ? .012 : 0), n.z - .015); dir = V(-s * .42, -.42, .80); pal = V(-s * .72, -.42, -.30); polo = V(s * .9, -.7, -.25); g = .40; }
      else { p = V(s * .062, h.y + rc + (s < 0 ? .046 : .022), h.z + .20 + (s < 0 ? .015 : 0)); dir = V(-s * .80, -.10, .50); pal = V(0, -1, -.12); polo = V(s * .95, -.55, -.45); g = .30; }
      if (at.wh < 1) { /* braço solto: do ombro para baixo */ const o = V(r['bra' + l][0] - r.quadril[0], r['bra' + l][1] - r.quadril[1], r['bra' + l][2] - r.quadril[2]).applyAxisAngle(EX, inc).add(V(...q)), w = at.wh, L = S.b1 + S.b2, z = V(o.x + s * .075, o.y - L * .94, o.z + .055); p.lerpVectors(z, p, w); dir.lerp(V(-s * .05, -1, .22), 1 - w); pal.lerp(V(-s, 0, -.12), 1 - w); polo.lerp(V(s * .55, -.2, -1), 1 - w); g = mis(.24, g, w); }
      R[l] = { p, dir: dir.toArray(), palma: pal.toArray(), polo: polo.toArray(), grip: g }; i++; }
    return R; }

  // terminou de levantar: os pés já estão no lugar de quem está parado, sem passinho extra
  function planta(S, e) { const q = e.sn && e.sn.at; if (!q) return; for (const [l] of LADOS) { const f = S.pes[l], P = q.pe[l]; f.p.set(P[0], P[1], P[2]); f.y = ang(P[3]); f.pit = 0; f.idle = 0; f.solo = true; } }

  // ==================== LUGAR LIVRE E CAMINHO ====================
  // cabe um corpo de pé aqui? r: folga em volta
  const livre = (f, x, y, z, r = .27) => { const P = [x, y, z]; for (const h of [.87, 1.12, 1.43]) { f.empurra(P, h, r); if (hypot(P[0] - x, P[2] - z) > .02) return false; } return abs(P[1] - y) < .03; };
  const chaoEm = (f, x, z, y) => f.piso(x, y + .55, z), gente = (x, y, z, r) => { for (const o of ATORES.outros.values()) if (o.A && !o.A.vei && abs(o.A.e.y - y) < 1.2 && hypot(o.A.e.x - x, o.A.e.z - z) < r) return o; return null; };
  // dá para ficar em pé neste ponto, vindo do assento sem atravessar parede nem mureta e sem mudar de andar?
  function serve(f, q, x, z, r) { const y = chaoEm(f, x, z, q.y); if (abs(y - q.y) > .36 || !livre(f, x, y, z, r) || !ATORES.cabe(f, [x, y, z])) return null; const dx = x - q.x, dz = z - q.z, d = hypot(dx, dz); if (d > .05) for (const h of [.72, 1.15]) if (CAMERA.raio(f, q.x, q.y + h, q.z, dx / d, 0, dz / d, d + .10, .05, 0) < d + .09) return null; return [x, y, z]; }
  // vai de a até b em linha reta sem esbarrar nem subir em nada? perto do fim (o banco está ali) só olha o meio do corpo. ap: passagem apertada, vai de ladinho
  function reta(f, a, b, fim, ap) { const dx = b[0] - a[0], dz = b[2] - a[2], L = hypot(dx, dz), n = max(1, ceil(L / .09)), ux = dx / (L || 1), uz = dz / (L || 1); let y = a[1]; for (let i = 0; i <= n; i++) { const x = a[0] + dx * i / n, z = a[2] + dz * i / n, h = chaoEm(f, x, z, y); if (abs(h - y) > .27) return 0; const perto = L * i / n < .30 || fim && L * (1 - i / n) < .32; if (!livre(f, x, h, z, perto || ap ? .20 : .27)) return 0; if (!perto) for (const s of ap ? [-.10, .10] : [-.22, .22]) if (abs(chaoEm(f, x - uz * s, z + ux * s, h) - h) > .27) return 0; y = h; } return abs(y - b[1]) < .27; }
  // caminho até a frente do lugar: reto ou dando a volta no banco (malha de 28 cm em volta)
  function rota(f, a, b, ap) { const LG = P => { let l = 0; for (let i = 1; i < P.length; i++) l += hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]); return l; }; if (reta(f, a, b, 1, ap)) return [a, b]; const D = .28, N = 10, no = new Map(), id = (i, k) => (i + 20) * 64 + k + 20, cel = (i, k) => { const c = id(i, k); if (!no.has(c)) { const x = b[0] + i * D, z = b[2] + k * D, y = chaoEm(f, x, z, b[1]); const m = ap ? .11 : .20; let ok = abs(y - b[1]) < .40 && livre(f, x, y, z, ap ? .20 : .27); if (ok) for (const [p, q] of [[m, 0], [-m, 0], [0, m], [0, -m]]) if (abs(chaoEm(f, x + p, z + q, y) - y) > .27) { ok = false; break; } no.set(c, { i, k, p: [x, y, z], ok, g: 1e9, de: null, v: 0 }); } return no.get(c); }, ab = [];
    const i0 = round((a[0] - b[0]) / D), k0 = round((a[2] - b[2]) / D); for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) { const c = cel(i, k); if (c.ok && abs(c.p[1] - a[1]) < .3 && reta(f, a, c.p, 0, ap)) { c.g = hypot(c.p[0] - a[0], c.p[2] - a[2]); ab.push(c); } }
    for (let t = 0; ab.length && t < 420; t++) { let m = 0; const F0 = c => c.g + hypot(c.p[0] - b[0], c.p[2] - b[2]); for (let i = 1; i < ab.length; i++) if (F0(ab[i]) < F0(ab[m])) m = i; const c = ab.splice(m, 1)[0]; if (c.v) continue; c.v = 1; const d = hypot(c.p[0] - b[0], c.p[2] - b[2]); if (d < .62 && reta(f, c.p, b, 1, ap)) { const P = [b]; for (let n = c; n; n = n.de) P.push(n.p); P.push(a); P.reverse(); /* tira as curvas que não precisa */ const Q = [P[0]]; let i = 0; while (i < P.length - 1) { let n = P.length - 1; while (n > i + 1 && !reta(f, P[i], P[n], n == P.length - 1 ? 1 : 0, ap)) n--; Q.push(P[n]); i = n; } return LG(Q) < 5.6 ? Q : null; }
      for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { if (!i && !k || abs(c.i + i) > N || abs(c.k + k) > N) continue; const v = cel(c.i + i, c.k + k); if (!v.ok || v.v || abs(v.p[1] - c.p[1]) > .27) continue; const g = c.g + D * (i && k ? 1.414 : 1); if (g < v.g - 1e-6) { v.g = g; v.de = c; ab.push(v); } } }
    return null; }

  // ==================== VOCÊ ====================
  // q: { x, y, z, yaw, pose, alt } de JOGO.sentar. devolve 1 = vai andando e senta, 0 = não coube, senta como antes, -1 = não dá para chegar daqui
  function comeca(q, j) { const A = ATORES.EU.A, e = A.e, f = F(), k = A.at.a.alt || 1, y1 = q.y + (q.pose == 'banqueta' ? q.alt - .70 : (q.alt || .47) - .47); q.yaw = ang(q.yaw); q.v = jeitoDe(q.x, q.z); q.ass = [q.x, y1, q.z, q.yaw]; q.f = 'fica'; q.tt = 0; q.sol = 0; q.dor = ATORES.EU.ultDor?.t || 0; e.sn = null; const de = [e.x, chaoEm(f, e.x, e.z, e.y), e.z]; let m = null;
    // a banqueta também aceita quem chega de lado: na frente costuma ter o balcão
    for (const r of [.30, .24]) for (const [a, b] of m ? [] : q.pose == 'banqueta' ? [[0, FR], [.46, .02], [-.46, .02]] : [[0, FR], [0, FR + .06], [.10, FR], [-.10, FR]]) { const [x, z] = frente(q.x, q.z, q.yaw, a * k, b * k), p = serve(f, q, x, z, r); if (!p) continue; const P = rota(f, de, p) || rota(f, de, p, 1); if (!P) continue; let l = 0; for (let i = 1; i < P.length; i++) l += hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]); if (!m || l < m.l - .25) m = { P, l, p }; if (q.pose == 'banco') break; }
    if (!m) { if (!q.rua) return 0; /* banco de rua: do outro lado do muro não vale */ const dx = q.x - e.x, dz = q.z - e.z, d = hypot(dx, dz) || 1; return CAMERA.raio(f, e.x, e.y + .75, e.z, dx / d, 0, dz / d, d, .04, 0) < d - .30 ? -1 : 0; }
    q.P = m.P; q.L = m.l; q.pe = m.p; q.gi = e.yaw; traca(q); q.f = 'vai'; q.t = 0; q.ult = [e.x, e.y, e.z]; return 1; }
  // o caminho inteiro sai pronto daqui, em 120 pontos por segundo: arranca e para macio, curva redonda e rumo sem giro brusco. Por isso é igual em qualquer FPS
  function traca(q) { const P = q.P, L = q.L, gt = abs(ang(q.yaw - q.gi)), perto = L < .95, VM = 1.75, A1 = .25, A2 = .32; const em = d => { let l = lim(d, 0, L); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], h = hypot(b[0] - a[0], b[2] - a[2]) || 1e-6; if (l <= h || i == P.length - 1) { const w = min(1, l / h); return [mis(a[0], b[0], w), mis(a[2], b[2], w), (b[0] - a[0]) / h, (b[2] - a[2]) / h]; } l -= h; } return [P[0][0], P[0][2], 0, 0]; };
    const cu = em(L), gf = atan2(cu[2], cu[3]), vira = perto ? 0 : .34 + abs(ang(q.yaw - gf)) / 4.6; let T = perto ? max(L > .06 ? L / 1.7 + .24 : 0, gt > .12 ? gt / 4.9 + .16 : 0) : max(L / VM + (A1 + A2) / 2, vira + .1); const vm = L / (T - (A1 + A2) / 2), n = max(1, ceil(T * 120)), C = [], anda = t => perto ? L * sua(0, T || 1, t) : t < A1 ? vm * t * t / (2 * A1) : t > T - A2 ? L - vm * (T - t) ** 2 / (2 * A2) : vm * (t - A1 / 2); let r = q.gi, vr = 0;
    for (let i = 0; i <= n; i++) { const t = T * i / n, s = anda(t), w = min(.16, s, L - s), p = [0, 0]; for (const d of [-1, -.5, 0, .5, 1]) { const c = em(s + d * w); p[0] += c[0] / 5; p[1] += c[1] / 5; } let g; if (perto) g = q.gi + ang(q.yaw - q.gi) * sua(0, T || 1, t); else { const a = em(s - .08), b = em(min(L, s + .22)), dx = b[0] - a[0], dz = b[1] - a[1], alvo = hypot(dx, dz) > .03 ? atan2(dx, dz) : gf, dt = T / n; vr += (ang(alvo - r) * 90 - vr * 19) * dt; vr = lim(vr, -5.2, 5.2); r += vr * dt; g = r + ang(q.yaw - r) * sua(T - vira, T - .03, t); } C.push([p[0], p[1], ang(g)]); }
    q.T = T; q.C = C; q.n = n; }
  // em que ponto do caminho a pessoa está, e para onde ela olha
  function noCaminho(q, t) { const u = q.T > 0 ? min(1, t / q.T) : 1, C = q.C, k = u * q.n, i = min(q.n - 1, k | 0), a = C[i], b = C[i + 1] || a, w = k - i, h = q.T / q.n || 1, vx = (b[0] - a[0]) / h, vz = (b[1] - a[1]) / h; return { x: mis(a[0], b[0], w), z: mis(a[1], b[1], w), vx, vz, v: hypot(vx, vz), yaw: ang(a[2] + ang(b[2] - a[2]) * w), fim: u >= 1 }; }
  // outra pessoa já está neste assento?
  const dono = q => { for (const o of ATORES.outros.values()) { const a = o.alvo, p = a?.an?.[1]; if ((p == 4 || p == 8) && !o.d.vei && abs(a.y - q.ass[1]) < .8 && hypot(a.x - q.x, a.z - q.z) < .40) return o; } return null; };
  const avisa = t => globalThis.TELA?.aviso?.(t, 'mau');
  // ==================== O LUGAR É DO SERVIDOR ====================
  // pede o lugar. q.srv: 0 = esperando, 1 = é seu, -1 = negado. vai(): põe a pessoa no lugar; quem tem o passinho (q.anda) já está andando, e os outros só vão depois da resposta
  let esp = null, ult = null; const rede_ = () => typeof REDE != 'undefined' && REDE.pede ? REDE : null, solta = q => { if (q.id && q.srv >= 0) rede_()?.pede('levantar', { id: q.id }); };
  function pede(q, vai) { const R = rede_(), EU = ATORES.EU, P = CENA.estado.j; if (!R || q.pose == 'cano') { q.srv = 1; q.id = ''; return q.anda ? true : vai(); } q.id ||= ASSENTOS.idSolto(q.x, q.y, q.z); if (!q.anda && esp && esp.id == q.id && performance.now() - esp.t < 4000) return esp.p; /* apertou duas vezes */
    q.srv = 0; const de = [...P.p], p = R.pede('sentar', { id: q.id, x: q.x, y: q.y, z: q.z }).then(r => { if (esp?.p == p) esp = null; if (!r.ok && !/desconhecida/.test(r.msg || '')) { q.srv = -1; q.msg = r.msg; if (r.ocup) USOS.lembra(q); if (!q.anda && !q.quieto) avisa(r.msg); return false; } q.srv = 1; if (r.id) q.id = r.id; if (q.anda) return EU.senta == q;
      if (EU.senta && EU.senta.id == q.id) return true; if (EU.senta || EU.A?.vei || EU.caido || EU.alg || hypot(P.p[0] - de[0], P.p[2] - de[2]) > 1.5) { solta(q); return false; } return vai(); }); if (!q.anda) esp = { id: q.id, t: performance.now(), p }; return p; }
  // uma vez por quadro, só compara: saiu do lugar por qualquer motivo, avisa o servidor
  function vigia() { const s = ATORES.EU.senta || null; if (s === ult) return; const a = ult; ult = s; if (a && a.id && a.srv >= 0 && (!s || s.id != a.id)) solta(a); }
  // a conexão voltou com a pessoa sentada: pede o mesmo lugar outra vez, e se alguém sentou nele nesse meio tempo, levanta
  function volta() { const q = ATORES.EU.senta; if (!q || !q.id || !rede_()) return; q.srv = 0; REDE.pede('sentar', { id: q.id, x: q.x, y: q.y, z: q.z }).then(r => { q.srv = r.ok ? 1 : -1; if (!r.ok && ATORES.EU.senta == q && q.f != 'vai') { avisa(r.msg); if (globalThis.CASSINO?.on) CASSINO.fecha(); JOGO.levanta(); } }); }
  // não deu para ficar com este lugar: vai para o do lado, se tiver um livre
  function outroLugar(q, j, msg, fica) { const u = fica || (q.tenta || 0) > 1 ? null : USOS.perto([q.x, q.y, q.z], null, 1); larga(q, j); ATORES.EU.senta = null; if (u && u.d > .3 && (u.t == 'banco' || u.t == 'banqueta')) { avisa('Esse lugar foi ocupado. Indo para o do lado.'); USOS.usa(u, (q.tenta || 0) + 1); } else avisa(msg); }
  // um quadro de quem está indo sentar, sentado ou levantando
  function quadro(j, dt, q) {
    const EU = ATORES.EU, A = EU.A, e = A.e, S = A.S; if (q.ult && hypot(j.p[0] - q.ult[0], j.p[2] - q.ult[2]) > 1.5) { /* foi levada para outro lugar */ EU.senta = null; e.sn = null; e.pose = null; e.raso = 0; EU.semQueda = 0; return; }
    q.tt += dt; EU.vx = EU.vz = EU.vel = 0; EU.sobe = null; EU.nado = 0; EU.agach = 0; EU.semQueda = 1; j.vy = 0; j.chao = true; e.vx = e.vz = e.vy = 0; e.chao = true; e.agach = false; e.maos = null; /* de costas para o banco, o pé não pisa em cima dele */ e.raso = q.f == 'vai' ? .27 : 0; let d = dt;
    if (q.f == 'vai') { if (q.srv < 0) return outroLugar(q, j, q.msg); q.t += d; const c = noCaminho(q, q.t); e.pose = null; e.x = c.x; e.z = c.z; e.yaw = c.yaw; e.vx = c.vx; e.vz = c.vz; EU.vel = c.v; const h = chaoEm(F(), e.x, e.z, e.y); if (abs(h - e.y) < .30) e.y = c.fim ? h : e.y + (h - e.y) * (1 - Math.exp(-18 * d)); if (c.fim) { d = q.t - q.T; e.vx = e.vz = 0; if (q.srv === 0) { /* o servidor ainda não respondeu: espera em pé na frente do lugar */ q.t = q.T; q.esp = (q.esp || 0) + dt; if (q.esp > 4) outroLugar(q, j, 'O servidor demorou para responder.', 1); else { j.p = [e.x, e.y, e.z]; q.ult = [e.x, e.y, e.z]; EU.topo = EU.yv = e.y; EU.vel = 0; } return; } const o = dono(q);
        if (o) return outroLugar(q, j, 'Alguém sentou aqui primeiro.');
        e.sn = { v: q.v, M: null, k: 0, chao: q.y }; e.sn.M = comecaMov(S, e, q.pose, 0, q.ass, q.y); q.f = 'desce'; SOM.toca('roupa', 2); } }
    if (q.f == 'desce' || q.f == 'sobe') { const M = e.sn.M; M.t += d; const k = e.sn.k = min(1, M.t / M.d); raiz(M, k, e); e.pose = M.pose; if (k >= 1) { if (M.sobe) q.f = 'fim'; else { e.sn.M = null; q.f = 'fica'; q.v0 = 0; } } }
    else if (q.f == 'fica') { if (!e.sn) e.sn = { v: q.v, M: null, k: 1, chao: q.y }; e.x = q.ass[0]; e.y = q.ass[1]; e.z = q.ass[2]; e.yaw = q.ass[3]; e.pose = q.pose; /* dois apertaram juntos: fica quem tem o número menor, o outro levanta */ q.v0 = (q.v0 || 0) - dt; if (q.v0 <= 0) { q.v0 = .3; const o = dono(q); if (o && String(JOGO.sid) > String(o.sid)) { avisa('Alguém sentou aqui primeiro.'); sobe(q); } } }
    j.p = [e.x, e.y, e.z]; q.ult = [e.x, e.y, e.z]; EU.topo = EU.yv = e.y; if (q.f == 'fim') { q.f = 'livre'; planta(S, e); e.sn = null; e.pose = null; EU.senta = null; EU.pose = ''; EU.semQueda = 0; /* já está no chão: a próxima queda machuca como sempre */ } }
  // por onde levantar: a frente do banco; se estiver tapada, um pouco para o lado
  function saida(q) { const f = F(), k = ATORES.EU.A.at.a.alt || 1, O = q.pose == 'banqueta' && q.pe ? [] : [[0, FR], [0, FR + .10], [.22, FR], [-.22, FR], [.42, FR - .04], [-.42, FR - .04]]; if (q.pe && !gente(...q.pe, .36) && serve(f, q, q.pe[0], q.pe[2], .24)) return q.pe; for (const r of [.30, .25]) for (const [a, b] of q.pose == 'banqueta' ? [[0, FR], [.46, .02], [-.46, .02], [0, -.48]] : O) { const [x, z] = frente(q.x, q.z, q.yaw, a * k, b * k), p = serve(f, q, x, z, r); if (p && !gente(...p, .36)) return p; } return null; }
  // começa a levantar. 0 = não dá para levantar com animação (sai como antes)
  function sobe(q) { const A = ATORES.EU.A, e = A.e; if (q.f == 'sobe' || q.f == 'fim') return 1; if (q.f == 'vai' || !e.sn) return 0; const p = saida(q); if (!p) return 0; e.sn.M = comecaMov(A.S, e, q.pose, 1, [p[0], p[1], p[2], q.yaw], q.y); e.sn.k = 0; q.f = 'sobe'; q.sai = p; SOM.toca('roupa', 1.6); return 1; }
  // sai na hora (tiro, soco, algema, queda ou lugar apertado): devolve um ponto livre, ou nada se for para usar o jeito de antes
  function larga(q, j) { const A = ATORES.EU.A, e = A.e, f = F(); e.raso = 0; if (q.f == 'vai') { e.sn = null; return [e.x, chaoEm(f, e.x, e.z, e.y), e.z]; } const p = q.f == 'sobe' || q.f == 'fim' ? q.sai : saida(q); e.sn = null; return p; }
  // a pessoa quer sair? quem chegou andando pode soltar a tecla antes de contar como pedido
  function quer(q, inp) { const m = hypot(inp.x, inp.z); if (m < .1) q.sol = 1; if (q.f == 'sobe' || q.f == 'fim') return 0; if (inp.pula && q.tt > .12) return 1; return m > .3 && (q.sol || q.tt > 1.1) ? 1 : 0; }
  // apanhou enquanto sentava ou levantava?
  const bateu = q => !!q.anda && q.f != 'fica' && (ATORES.EU.ultDor?.t || 0) != q.dor;
  // o que vai pela rede: descendo já vai o assento, subindo já vai o ponto de saída. quem recebe faz a mesma animação entre um e outro
  const rede = (q, e) => q && q.anda ? q.f == 'desce' || q.f == 'fica' ? { x: q.ass[0], y: q.ass[1], z: q.ass[2], yaw: q.ass[3], vx: 0, vz: 0 } : q.f == 'sobe' ? { x: q.sai[0], y: q.sai[1], z: q.sai[2], yaw: q.yaw, vx: 0, vz: 0 } : e : e;

  // ==================== OS OUTROS ====================
  // a pose chegou pela rede: se a pessoa estava em pé do lado do lugar, senta com animação; quem já estava sentada quando apareceu fica sentada. devolve 1 enquanto manda no corpo
  function outro(o, A, a, pose, dt) { const e = A.e, S = A.S, st = pose == 'banco' || pose == 'banqueta', bom = !o.d.caido && !a.B, d = hypot(a.x - e.x, a.z - e.z); let sn = e.sn;
    if (st && bom) { if (!sn || sn.M && sn.M.sobe) { const n = { v: jeitoDe(a.x, a.z), M: null, k: 1, at: sn && sn.at }, de = S.pronto && (!e.pose || sn) && d > .12 && d < 1.7 && abs(a.y - e.y) < .8; if (sn) { e.sn = sn; } const M = de ? comecaMov(S, e, pose, 0, [a.x, a.y, a.z, a.yaw]) : null; e.sn = sn = n; n.M = M; if (M) n.k = 0; } else if (!sn.M && d > .3) { /* trocou de lugar */ sn.v = jeitoDe(a.x, a.z); sn.ch = null; } }
    else if (sn) { if (bom && !pose && !(sn.M && sn.M.sobe)) { if (sn.at && d > .12 && d < 1.4) { sn.M = comecaMov(S, e, e.pose, 1, [a.x, a.y, a.z, a.yaw]); sn.k = 0; } else sn = e.sn = null; } else if (pose || !bom) sn = e.sn = null; }
    if (!sn || !sn.M) return 0; const M = sn.M; M.t += dt; sn.k = min(1, M.t / M.d); raiz(M, sn.k, e); e.pose = M.pose; e.vx = e.vz = 0; e.chao = true; e.agach = false; e.maos = null; if (sn.k >= 1) { if (M.sobe) { planta(S, e); e.sn = null; e.pose = null; return 0; } sn.M = null; } return 1; }
  return { pede, vigia, volta, postura, comeca, quadro, sobe, larga, quer, bateu, rede, outro, saida, serve, rota, reta, livre, jeitoDe, dono, FR, TEMPO, DURO, ALT };
})();
