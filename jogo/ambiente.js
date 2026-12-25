// Som do lugar: mar, vento, chuva, trovão, cidade, carro que passa, passarinho de dia, grilo de noite, gaivota na praia e cachorro no morro.
// Tudo é feito na hora, sem arquivo de som. Cada camada sobe e desce devagar conforme onde a pessoa está, a hora e o tempo.
var AMBIENTE = (() => {
  const { min, max, sin, cos, exp, hypot, random, PI, abs } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, al = (a, b) => a + random() * (b - a);
  let X = null, geral = null, abafa = null, vol = .8, T = 0, esp = 0, tZ = 0, bB = null, bM = null, bG = null, K = null, V2 = [], pas = 3, cao = 14, gai = 6, tro = 9, urb = 0, mato = 0, morro = 0, carros = 0, ch = 0, fora = 0;
  try { vol = +(localStorage.getItem('5j.ambiente') ?? .8); } catch { }
  // ---------- matéria-prima: chiado branco, chiado grave e o canto do grilo, em pedaços que emendam sem estalo ----------
  function ruidos() {
    const sr = X.sampleRate, n = sr * 6 | 0, f = sr * .4 | 0, faz = g => { const q = new Float32Array(n + f); g(q); const b = X.createBuffer(1, n, sr), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = i < f ? q[i] * Math.sqrt(i / f) + q[n + i] * Math.sqrt(1 - i / f) : q[i]; return b; };
    bB = faz(q => { for (let i = 0; i < q.length; i++) q[i] = random() * 2 - 1; }); bM = faz(q => { let v = 0; for (let i = 0; i < q.length; i++) { v = (v + .02 * (random() * 2 - 1)) / 1.02; q[i] = v * 3.2; } });
    bG = X.createBuffer(1, sr * 3.1 | 0, sr); const d = bG.getChannelData(0); for (let c = 0; c < 5; c++) for (let p = 0; p < 4; p++) { const i0 = (c * .62 + p * .027) * sr | 0, m = .017 * sr | 0; for (let i = 0; i < m; i++) d[i0 + i] = sin(i / m * PI) * sin(i / sr * 2 * PI * 4350) * (.6 + .4 * p / 3); }
  }
  const lado = v => { if (!X.createStereoPanner) return null; const p = X.createStereoPanner(); p.pan.value = v; return p; };
  function camada(buf, filtros, pan) { const s = X.createBufferSource(); s.buffer = buf; s.loop = true; let u = s; const F = filtros.map(([t, f, q]) => { const b = X.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; u.connect(b); return u = b; }), g = X.createGain(); g.gain.value = 0; u.connect(g); const p = pan === undefined ? null : lado(pan); if (p) { g.connect(p); p.connect(geral); } else g.connect(geral); s.start(0, random() * buf.duration); return { s, g: g.gain, F, p }; }
  function liga() {
    X = SOM.ctx; geral = X.createGain(); geral.gain.value = 0; abafa = X.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 20000; geral.connect(abafa); abafa.connect(SOM.saida); ruidos();
    K = { mar: camada(bM, [['lowpass', 620, .3]]), espuma: camada(bB, [['bandpass', 2400, .5]]), vento: camada(bM, [['bandpass', 420, .9]]), chuva: camada(bB, [['highpass', 1100, .5], ['lowpass', 7200, .5]]), telhado: camada(bM, [['lowpass', 900, .4]]), cidade: camada(bM, [['bandpass', 170, .5]]), grilo: camada(bG, [], -.5), grilo2: camada(bG, [], .55) }; K.grilo2.s.playbackRate.value = .93;
    V2 = [0, 1].map(() => camada(bB, [['bandpass', 400, .6]], 0));
  }
  // ---------- sons soltos ----------
  function saida(pan, f) { const g = X.createGain(), p = lado(pan), b = X.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; g.connect(b); if (p) { b.connect(p); p.connect(geral); } else b.connect(geral); setTimeout(() => { g.disconnect(); b.disconnect(); p?.disconnect(); }, 9000); return g; }
  function nota(d, t, dur, f, v, tipo = 'sine') { const o = X.createOscillator(), k = X.createGain(); o.type = tipo; f.forEach((q, i) => i ? o.frequency.linearRampToValueAtTime(q, t + dur * i / (f.length - 1)) : o.frequency.setValueAtTime(q, t)); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + min(.02, dur * .25)); k.gain.setValueAtTime(v, t + dur * .6); k.gain.linearRampToValueAtTime(0, t + dur); o.connect(k); k.connect(d); o.start(t); o.stop(t + dur + .02); }
  function passaro() { const d = saida(al(-.9, .9), al(3800, 9000)), t = X.currentTime + .03, v = al(.010, .030), k = al(.9, 1.15), q = random(); if (q < .3) { nota(d, t, .11, [2350 * k, 2900 * k], v); nota(d, t + .15, .09, [2900 * k, 3300 * k], v); nota(d, t + .28, .26, [3300 * k, 2450 * k], v); } else if (q < .75) { const n = al(3, 8) | 0, f = al(3900, 5400), s = al(.075, .13); for (let i = 0; i < n; i++) nota(d, t + i * s, .05, [f * al(.97, 1.03), f * al(.80, .92)], v); } else { const f = al(4300, 5600), F = []; for (let i = 0; i < 26; i++) F.push(f + (i % 2 ? 420 : -420)); nota(d, t, .55, F, v * .8); } }
  function gaivota() { const d = saida(al(-.9, .9), 5200), t = X.currentTime + .03, n = al(2, 5) | 0, f = al(1050, 1350); for (let i = 0; i < n; i++) { const q = t + i * al(.34, .42), e = al(.24, .32); nota(d, q, e, [f, f * 1.42, f * 1.30, f * .86], .020, 'triangle'); nota(d, q, e, [f * 2, f * 2.84, f * 2.6, f * 1.72], .007); } }
  function cachorro() { const d = saida(al(-.95, .95), al(900, 1900)), t = X.currentTime + .03, n = al(2, 6) | 0, f = al(300, 520), s = al(.24, .5), v = al(.03, .07); for (let i = 0; i < n; i++) { const q = t + i * s * al(.9, 1.15); nota(d, q, .12, [f * .8, f * 1.15, f * .55], v, 'sawtooth'); nota(d, q, .10, [f * 2.1, f * 2.6, f * 1.4], v * .5, 'square'); } }
  function trovao() { const t = X.currentTime + .05, s = X.createBufferSource(), b = X.createBiquadFilter(), k = X.createGain(), longe = random(), D = al(3, 6), v = .75 * (1 - longe * .65); s.buffer = bM; b.type = 'lowpass'; b.frequency.setValueAtTime(longe < .3 ? 900 : 260, t); b.frequency.exponentialRampToValueAtTime(70, t + D); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + (longe < .3 ? .04 : .5)); for (let i = 1; i < 7; i++) k.gain.linearRampToValueAtTime(v * (1 - i / 7) * al(.45, 1.15), t + .4 + (D - .5) * i / 7); k.gain.linearRampToValueAtTime(0, t + D); s.connect(b); b.connect(k); k.connect(geral); s.start(t, random() * .5); s.stop(t + min(D, 5.4)); }
  // ---------- quadro ----------
  // q: { x, y, z, yaw, noite 0 a 1, chuva 0 a 1, coberto, dentro (casa ou salão), veic, vel, ar }
  function quadro(dt, q) {
    if (!SOM.ctx || SOM.ctx.state != 'running') return; T += dt; esp -= dt; if (esp > 0) return; esp = .12; if (!X) liga(); const n = X.currentTime, p = (o, v, t = .3) => o.setTargetAtTime(v, n, t), { x, y, z, noite } = q, sd = TERRENO.costa(lim(x, 0, TERRENO.L), lim(z, 0, TERRENO.L)), dentro = q.dentro ? 1 : 0, tampa = dentro || q.coberto || q.veic; ch = q.chuva;
    if ((tZ -= .12) < 0) { tZ = .8; urb = exp(-hypot(x - 3263, z - 3230) / 480); mato = lim((y - 8) / 70, 0, 1) * .6 + .4 * (1 - urb); morro = DADOS.comunidades.some(c => hypot(x - c.x, z - c.z) < c.r * 1.25) ? 1 : 0; carros = 0; for (const t of CENA.trafego) for (const c of t.l) if (c.P && c.va > 1.5 && abs(c.P[0] - x) < 110 && abs(c.P[2] - z) < 110) carros++; }
    p(geral.gain, vol * (dentro ? .42 : q.veic ? .62 : 1), .25); p(abafa.frequency, dentro ? 620 : q.veic ? 2600 : 20000, .15);
    const ond = max(0, sin(T * .66)) ** 1.6 * .7 + max(0, sin(T * .47 + 1.9)) ** 2 * .5, esc = max(0, sin(T * .66 - .5)) ** 2 * .8 + max(0, sin(T * .47 + 1.4)) ** 2 * .5, perto = (sd < 0 ? max(.45, 1 + sd / 500) : exp(-sd / 75)) * exp(-max(0, y - 6) / 45), alto = lim((y - 35) / 170, 0, 1);
    p(K.mar.g, perto * (.16 + .26 * ond), .5); p(K.espuma.g, perto * perto * .075 * esc, .35);
    p(K.vento.g, (.020 + .15 * alto + .05 * ch + (q.ar ? .22 * lim(q.vel / 30, 0, 1) : 0)) * (.7 + .3 * sin(T * .33 + 1)), .5); p(K.vento.F[0].frequency, 360 + 150 * sin(T * .21) + 80 * sin(T * .57) + 200 * alto, .5);
    p(K.chuva.g, ch * (tampa ? .020 : .070), .4); p(K.telhado.g, ch * (tampa ? .26 : .06), .4); p(K.cidade.g, (.15 * urb + .018 * min(9, carros)) * (1 - .35 * noite) * exp(-max(0, y - 20) / 90), .8);
    const gr = lim((noite - .5) / .3, 0, 1) * (1 - ch) * (1 - .85 * urb) * lim((sd - 8) / 40, 0, 1); p(K.grilo.g, gr * .032, 1); p(K.grilo2.g, gr * .022, 1);
    // os dois carros do trânsito mais perto: chiado de pneu e motor passando de um lado para o outro
    const M = [[1e9], [1e9]]; for (const t of CENA.trafego) for (const c of t.l) { if (!c.P || !(c.va > 1.2)) continue; const dx = c.P[0] - x, dz = c.P[2] - z; if (abs(dx) > 44 || abs(dz) > 44 || abs(c.P[1] - y) > 12) continue; const d = hypot(dx, dz); if (d < M[0][0]) { M[1] = M[0]; M[0] = [d, c, dx, dz]; } else if (d < M[1][0]) M[1] = [d, c, dx, dz]; }
    if (M[0][1] && M[0][1] == V2[1].c || M[1][1] && M[1][1] == V2[0].c) M.reverse(); M.forEach(([d, c, dx, dz], i) => { const v = V2[i], novo = v.c != c; v.c = c; p(v.g, c && d < 44 ? .075 * lim(c.va / 10, 0, 1) * (1 - d / 44) ** 2 : 0, novo ? .2 : .1); if (c) { p(v.F[0].frequency, 240 + c.va * 44, .12); if (v.p) p(v.p.pan, lim((dx * cos(q.yaw) - dz * sin(q.yaw)) / max(d, 3), -1, 1) * .85, .1); } });
    if (dentro) return; const dia = lim((.45 - noite) / .3, 0, 1);
    if ((pas -= .12) < 0) { pas = al(1.4, 7) / (.35 + mato); if (dia > .2 && ch < .15 && sd > 18 && random() < dia) passaro(); }
    if ((gai -= .12) < 0) { gai = al(8, 26); if (dia > .3 && ch < .3 && abs(sd) < 170 && y < 60) gaivota(); }
    if ((cao -= .12) < 0) { cao = al(20, 75); if (sd > 40 && (morro || urb < .35)) cachorro(); }
    if ((tro -= .12) < 0) { tro = al(15, 50); if (ch > .6) trovao(); }
  }
  return { quadro, get vol() { return vol; }, set vol(v) { vol = v; try { localStorage.setItem('5j.ambiente', v); } catch { } }, get geral() { return geral; }, get camadas() { return K; }, solta: { passaro, gaivota, cachorro, trovao } };
})();
