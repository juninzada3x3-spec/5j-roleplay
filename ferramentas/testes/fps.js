// Mesma física em qualquer FPS: anda, corre, pula, para e dirige a 30, 60, … 1000 quadros por segundo e compara os números.
// Rodar dentro do jogo aberto (precisa de TP, tecla, AVANCA e esperar).
(async () => {
  const j = CENA.estado.j, L = window.FPSS || [30, 60, 75, 120, 144, 165, 180, 240, 360, 1000], out = {}, X = window.TX || 3700, Z = window.TZ || 4440, yaw = window.TYAW ?? -2.6, solta = () => { for (const k of ['KeyW', 'ShiftLeft', 'Space', 'KeyD', 'KeyA', 'KeyS']) tecla(k, 0); };
  const roda = (s, dt, f) => { let t = 0; while (t < s - 1e-9) { CENA.passo(dt); t += dt; f && f(t); } }, d = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  if (ATORES.EU.A.vei) { tecla('KeyF', 1); roda(2, 1 / 60); solta(); tecla('KeyF', 0); await esperar(100); roda(2, 1 / 60); }
  for (const fps of L) { const dt = 1 / fps, r = {}; const volta = async () => { solta(); await REDE.pede('admin', { c: 'tp', x: X, y: TERRENO.altura(X, Z) + .3, z: Z }); await esperar(30); CAMERA.C.yaw = yaw; ATORES.EU.fol = 100; roda(1.2, 1 / 60); CAMERA.C.yaw = yaw; };
    await volta(); let a = [...j.p]; tecla('KeyW', 1); roda(2, dt); r.anda = d(j.p, a); tecla('KeyW', 0); a = [...j.p]; roda(1, dt); r.para = d(j.p, a);
    await volta(); a = [...j.p]; tecla('ShiftLeft', 1); tecla('KeyW', 1); roda(3, dt); r.corre = d(j.p, a); r.vel = Math.hypot(ATORES.EU.vx, ATORES.EU.vz); solta();
    await volta(); const y0 = j.p[1]; let m = 0, no = 0; tecla('Space', 1); roda(1.6, dt, t => { m = Math.max(m, j.p[1] - y0); if (!j.chao) no = t; }); r.pulo = m; r.noAr = no; solta();
    out[fps] = r; }
  // carro: acelera 4 s, faz curva 1,5 s e freia
  if (window.CARRO) { await REDE.pede('admin', { c: 'tp', x: 3300, y: TERRENO.altura(3300, 3100) + 2.5, z: 3100 }); await esperar(40); AVANCA(10); if (!ATORES.EU.A.vei) { await CARRO('pinhal'); await F(1); } const v = ATORES.EU.A.vei; if (v) { Object.assign(v, { x: 3300, z: 3100, y: TERRENO.altura(3300, 3100) + .3, yaw: 0 }); const s0 = { x: v.x, y: v.y, z: v.z, yaw: v.yaw }; for (const fps of L) { const dt = 1 / fps; Object.assign(v, s0, { v: 0, vl: 0, vy: 0, wy: 0, pitch: 0, roll: 0, est: 0, gas: 0, inX: 0, inZ: 0, slip: 0 }); if (v.fx) v.fx.tem = 0; roda(.3, 1 / 60); Object.assign(v, s0, { v: 0, vl: 0, wy: 0, est: 0, gas: 0, inX: 0, inZ: 0, slip: 0 }); v.fx.tem = 0; tecla('KeyW', 1); roda(4, dt); const a = v.v; tecla('KeyD', 1); roda(1.5, dt); solta(); const r = out[fps]; r.carroVel = a; r.carroX = Math.hypot(v.x - s0.x, v.z - s0.z); r.carroGiro = v.yaw - s0.yaw; tecla('KeyS', 1); roda(1, dt); solta(); r.freia = v.v; } } else out.semCarro = 1; }
  solta(); const ks = Object.keys(out[L[0]]), dif = {}; for (const k of ks) { const v = L.map(f => out[f][k]), mi = Math.min(...v), ma = Math.max(...v); dif[k] = +((ma - mi) / (Math.abs(ma) || 1) * 100).toFixed(2); }
  return { dif, carro: out.semCarro ? 'não entrou' : 'ok', 30: out[30], 144: out[144], 1000: out[1000] };
})()
