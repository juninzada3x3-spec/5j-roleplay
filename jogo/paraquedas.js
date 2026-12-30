// Paraquedas: queda livre, velame que abre, direção, freio no pouso e o velame dos outros jogadores.
// O item fica na mochila; caindo de um lugar alto, a pessoa entra em queda livre e aperta Espaço para abrir. Cada paraquedas serve para um salto.
var PARA = (() => {
  const T3 = THREE, { sin, cos, min, max, abs, hypot, exp, PI, atan2 } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, apr = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), ang = a => atan2(sin(a), cos(a)), C = CATALOGO;
  let P = null, tDica = 0, vento = null, tPe = 0; const velas = new Map(), geos = new Map();
  const tem = () => ITENS.tem(JOGO.E?.inv || [], 'paraquedas') > 0, solo = (x, y, z) => { const g = FISICA.piso(x, y + .4, z); return max(g, TERRENO.altura(x, z), -.05); };
  // ---------- velame: nove gomos em arco, linhas e tirantes. Origem no peito de quem está pendurado ----------
  const CORES = [['#e0261c', '#f5f5f2'], ['#1f6fe0', '#ffd21c'], ['#17181b', '#ff7a1a'], ['#18a05a', '#f5f5f2'], ['#8a34d8', '#ff5fae'], ['#ffb800', '#17181b'], ['#12b6c4', '#f5f5f2'], ['#e8e8e4', '#1f3f78']];
  const R = 5.4, N = 9, AB = 1.12, prof = 2.7, pt = (u, v, e = 0) => { const a = (u - .5) * AB * 1.38, r = R + e; return [sin(a) * r, 1.35 + cos(a) * r - .9 * (v - .3) * (v - .3), (.36 - v) * prof * (1 - .16 * abs(u * 2 - 1) ** 2)]; };
  function geo(i) { if (geos.has(i)) return geos.get(i); const K = MODELOS.K, a = new K.Malha(), m = MODELOS.m, c = CORES[i].map(k => m('tecido', k, .8)), lin = m('plast', '#e9e6dc', .8), fita = m('plast', '#1c1e21', .8), esc = m('tecido', '#141518', .9); K.novo(); const o = K.alvo(a);
    for (let g = 0; g < N; g++) { const u0 = g / N, u1 = (g + 1) / N, k = c[g % 2], gordo = (u, v) => .10 + .22 * sin(PI * min(1, v * 1.5 + .12)) + .07 * sin(PI * u);
      K.pano(3, 6, (u, v) => pt(u0 + (u1 - u0) * u, v, gordo(u, v)), k, { dois: 1 }); K.pano(2, 4, (u, v) => pt(u0 + (u1 - u0) * u, v, -.06 + .04 * sin(PI * u)), k, { dois: 1 }); K.pano(1, 1, (u, v) => { const q = u0 + (u1 - u0) * u, A = pt(q, 0, -.06), B = pt(q, 0, .16); return [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, A[2] - .02]; }, esc, { dois: 1 }); }
    for (const s of [-1, 1]) K.pano(1, 5, (u, v) => pt(s < 0 ? 0 : 1, v, -.06 + u * (.16 + .22 * sin(PI * min(1, v * 1.5 + .12)))), c[0], { dois: 1 });
    for (const s of [-1, 1]) for (let g = 0; g < 5; g++) for (const v of [.08, .62]) { const q = pt(.5 + s * (.05 + g * .108), v, -.06); K.haste([s * .21, 1.02, v < .3 ? .05 : -.05], q, .006, lin, 3); }
    for (const s of [-1, 1]) for (const z of [.05, -.05]) K.haste([s * .17, .42, z * .6], [s * .21, 1.02, z], .014, fita, 4);
    K.alvo(o); const q = VISUAL.geo(a); geos.set(i, q); return q; }
  let mat = null; const cena = () => CENA.cena, corDe = (sid, fac) => fac != null && fac >= 0 ? fac % CORES.length : (Number(sid) || 0) % CORES.length;
  function vela(id, cor) { let v = velas.get(id); if (v) return v; if (!mat) mat = VISUAL.mat(VISUAL.uniforme()); const m = new T3.Mesh(geo(cor), mat); m.castShadow = true; m.frustumCulled = false; m.rotation.order = 'YXZ'; cena().add(m); v = { m, a: 0, roll: 0, yaw: 0, y0: 0, cai: 0, visto: 0 }; velas.set(id, v); return v; }
  // e = corpo (posição e rumo); a = quanto abriu; roll e pit em radianos
  function poe(v, x, y, z, yaw, roll, pit, a, t) { const m = v.m, f = 1 + .012 * sin(t * 7) + .008 * sin(t * 11.3); m.position.set(x, y + 1.02, z); m.rotation.set(pit, yaw, roll); m.scale.set(max(.04, a) * f, .35 + .65 * a, max(.10, a) * (2 - f)); m.visible = true; v.cai = 0; v.x = x; v.y = y; v.z = z; v.yaw = yaw; }
  function murcha(id) { const v = velas.get(id); if (v && !v.cai) v.cai = .001; }
  // ---------- começo, abertura e fim ----------
  function comandos() {
    const tecla = TECLAS.nome;
    return tecla('KeyA') + '/' + tecla('KeyD') + ' viram · ' + tecla('KeyW') + ' avança · ' +
      tecla('ShiftLeft') + ' acelera · ' + tecla('KeyS') + ' freia';
  }
  const toque = () => matchMedia('(pointer:coarse)').matches;
  function comeca(j) { const e = ATORES.EU; P = { modo: 'queda', t: 0, yaw: e.A.e.yaw, vx: e.vx || 0, vz: e.vz || 0, vy: j.vy, roll: 0, pit: 0, a: 0, giro: 0 }; e.rola = e.sobe = e.cobre = null; e.agach = 0; e.mira = 0; if (tem()) TELA.aviso('Aperte ' + (toque() ? 'Abrir' : TECLAS.nome('Space')) + ' para abrir o paraquedas.', 'info'); }
  async function abre() { if (!P || P.modo != 'queda' || P.pede) return; P.pede = 1; const p = P, r = await REDE.pede('paraAbre'); p.pede = 0; if (P != p) { if (r.ok) REDE.pede('paraFim'); return; } if (!r.ok) return TELA.resp(r); P.modo = 'aberto'; P.t = 0; P.yaw = hypot(P.vx, P.vz) > 2 ? atan2(P.vx, P.vz) : ang(CAMERA.C.yaw + PI); /* parado, abre virado para onde a pessoa olha */ sopro(.5, .9);
    TELA.aviso(toque() ? 'Use o direcional para virar. Segure Acelerar ou Frear.' : comandos(), 'info');
  }
  function fim(j, x = {}) { const e = ATORES.EU, era = P; P = null; e.semQueda = 0; e.topo = j.p[1]; e.yv = j.p[1]; e.A.e.pose = null; e.A.e.balanco = null; if (era?.modo == 'aberto') { murcha('eu'); REDE.pede('paraFim'); } CAMERA.C.longe = 0; ventos(0); }
  // vento no ouvido: mais forte quanto mais rápido
  function ventos(v) { const X = SOM.ctx; if (!X) return; if (!vento) { if (!v) return; const b = X.createBuffer(1, X.sampleRate * 2, X.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = X.createBufferSource(), f = X.createBiquadFilter(), g = X.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.Q.value = .6; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(SOM.entra('ambiente')); s.start(); vento = { s, f, g }; } vento.g.gain.setTargetAtTime(v ? lim(v / 48, .05, 1) * .32 : 0, X.currentTime, .18); vento.f.frequency.setTargetAtTime(260 + v * 15, X.currentTime, .2); if (!v) { const k = vento; vento = null; setTimeout(() => { try { k.s.stop(); k.g.disconnect(); } catch { } }, 900); } }
  function sopro(d, v) { const X = SOM.ctx; if (!X) return; const b = X.createBuffer(1, X.sampleRate * d | 0, X.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) { const t = i / q.length; q[i] = (Math.random() * 2 - 1) * sin(PI * min(1, t * 3)) * (1 - t) * (1 + .6 * sin(t * 90)); } const s = X.createBufferSource(), f = X.createBiquadFilter(), g = X.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = v; s.connect(f); f.connect(g); g.connect(SOM.entra('ambiente')); s.start(); }
  // ---------- a cada quadro, no lugar do andar. Devolve 1 quando quem manda é o paraquedas ----------
  function voa(j, inp, dt, camYaw, tc) { const E = ATORES.EU, A = E.A, e = A.e;
    if (!P) { if (j.chao || j.vy > -8.5 || E.nado || E.mole || E.sobe || E.caido || E.alg || E.seq || MORADA.dentro || globalThis.SALAS?.ativo || !tem()) return 0; if (j.p[1] - solo(...j.p) < 12) return 0; comeca(j); }
    if (E.caido || E.alg || E.mole) { fim(j, { corta: 1 }); return 0; }
    P.t += dt; const alt = j.p[1] - solo(...j.p), esp = inp.pula || (P.t > .1 && tc.Space && !P.esp); P.esp = tc.Space; const ix = lim(inp.x || 0,-1,1), fr = lim(-(inp.z || 0),-1,1);
    if (P.modo == 'queda') { if (esp) P.abrir = true;
      if (P.abrir && P.t > .1) { P.abrir = false; abre(); } const s = sin(camYaw), c = cos(camYaw), al = 12.5, X = (-s * fr + c * ix) * al, Z = (-c * fr - s * ix) * al; P.vx = apr(P.vx, X, .9, dt); P.vz = apr(P.vz, Z, .9, dt); P.vy = max(-46, P.vy - 13 * dt * (1 - (P.vy / 47) ** 2)); if (hypot(P.vx, P.vz) > 1.5) P.yaw = ang(P.yaw + ang(atan2(P.vx, P.vz) - P.yaw) * min(1, dt * 2.6)); P.roll = apr(P.roll, 0, 4, dt); }
    else {
      P.a = apr(P.a, 1, 3.4, dt);
      if (P.a > .995) P.a = 1;
      // Um único eixo para teclado e analógico. O freio prevalece até sobre W + correr.
      const freio = tc.KeyS || tc.ArrowDown ? 1 : lim((-fr - .08) / .92, 0, 1);
      const frente = freio ? 0 : lim((fr - .08) / .92, 0, 1);
      const acelera = inp.corre && !freio ? 1 : 0;
      const giro = -ix * (1.05 + .25 * frente);
      P.giro = apr(P.giro, giro, 3.2, dt);
      P.yaw = ang(P.yaw + P.giro * dt * P.a);
      P.roll = apr(P.roll, P.giro * -.42, 3, dt);
      // Velocidades em m/s. O ganho de avanço supera o aumento da descida.
      let fv = 14.5 + 3 * frente + 4.5 * acelera - 9.5 * freio;
      const arredonda = lim((7 - alt) / 4, 0, 1);
      let vv = 2.95 + .40 * frente + .50 * acelera - (.65 + 1.2 * arredonda) * freio;
      vv += abs(P.giro) * 1.1;
      if (P.a < .9) {
        fv *= P.a;
        vv = 46 + (vv - 46) * min(1, P.a * 1.12);
      }
      const k = P.a < .9 ? 3.6 : 1.7 + 1.6 * freio;
      P.vx = apr(P.vx, sin(P.yaw) * fv, k, dt);
      P.vz = apr(P.vz, cos(P.yaw) * fv, k, dt);
      P.vy = apr(P.vy, -vv, P.a < .9 ? 4.2 : 1.8 + freio, dt);
      P.pit = apr(P.pit, .12 * frente + .09 * acelera - .22 * freio, 2.4, dt);
      if (tc.KeyX && P.t > 1) { fim(j, { corta: 1 }); j.vy = -2; TELA.aviso('Paraquedas solto.'); return 0; }
    }
    // anda em passos curtos, com a mesma colisão de quem está a pé
    const n = max(1, Math.ceil(dt * 120)), h = dt / n, x0 = j.p[0], z0 = j.p[2]; j.agach = false; for (let i = 0; i < n; i++) { j.chao = false; j.vy = P.vy + 20 * h; FISICA.mover(j, P.vx * h, P.vz * h, h); if (j.chao) break; }
    const rx = (j.p[0] - x0) / max(dt, .001), rz = (j.p[2] - z0) / max(dt, .001); if (hypot(P.vx, P.vz) > 3 && hypot(rx, rz) < hypot(P.vx, P.vz) * .45) { // bateu na parede: aberto, o velame vira para longe dela; em queda livre só perde a velocidade
      const f = P.yaw; if (P.modo == 'aberto' && P.t - (P.tb || -9) > .8) { P.tb = P.t; let m = -1, bom = f + PI; for (let i = 0; i < 12; i++) { const a = f + PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, d = CAMERA.raio(FISICA, j.p[0], j.p[1] + 1.2, j.p[2], sin(a), 0, cos(a), 30, .3, 1); if (d > m + 1) { m = d; bom = a; } } P.yaw = ang(bom); P.giro = 0; P.vx = sin(bom) * 5; P.vz = cos(bom) * 5; SOM.toca('soco'); CAMERA.treme(.6); } else { P.vx = rx; P.vz = rz; } }
    if (TERRENO.altura(j.p[0], j.p[2]) < -.9 && j.p[1] < .25 && !(FISICA.piso(j.p[0], j.p[1] + .4, j.p[2]) > -.5)) { const duro = P.modo == 'queda' && P.vy < -30; fim(j); E.nado = 1; SOM.toca('pouso', 1, 'agua'); if (duro) REDE.pede('queda', { h: 9 }); return 0; }
    if (j.chao) { const q = P, forte = -q.vy; fim(j); if (q.modo == 'queda' || q.a < .55) { E.queda?.(min(40, forte * forte / 40)); CAMERA.treme(1.1); ATORES.derruba([q.vx * .5, -6, q.vz * .5], { giro: -1.2, min: 1.6 }); } else { E.vx = q.vx * .28; E.vz = q.vz * .28; E.trop = forte > 5.5 ? .6 : .35; SOM.toca('pouso', forte > 5.5 ? .8 : .4, PASSOS.tipo(...j.p)); } return 0; }
    // corpo e velame
    E.topo = j.p[1]; E.yv = j.p[1]; E.vel = 0; E.nado = 0; E.vx = P.vx; E.vz = P.vz; e.x = j.p[0]; e.y = j.p[1]; e.z = j.p[2]; e.vx = P.vx; e.vz = P.vz; e.vy = P.vy; e.yaw = P.yaw; e.chao = true; e.agach = false; e.maos = null; e.acao = null; e.pose = P.modo == 'queda' ? 'queda' : 'para'; e.balanco = [-P.roll * .8 + .03 * sin(P.t * 2.1), P.modo == 'queda' ? 0 : P.pit * -.6 + .03 * sin(P.t * 1.7)];
    if (P.modo == 'aberto') poe(vela('eu', corDe(JOGO.sid || 0, JOGO.E.fac?.i)), e.x + sin(e.yaw) * -.05, e.y, e.z + cos(e.yaw) * -.05, e.yaw, P.roll, P.pit, P.a, P.t);
    CAMERA.C.longe = apr(CAMERA.C.longe || 0, P.modo == 'queda' ? .55 : 1.9, 2.2, dt); ventos(hypot(P.vx, P.vy, P.vz)); return 1; }
  // ---------- velames na cena: os dos outros seguem o corpo de cada um; os soltos murcham e somem ----------
  function quadro(dt) { const t = performance.now() / 1000; for (const [sid, o] of ATORES.outros) { const A = o.A; if (!A || A.vei || !A.at.raiz.visible || A.e.pose != 'para') { if (velas.has(sid)) murcha(sid); continue; } const v = vela(sid, corDe(sid, o.d.fac?.i ?? o.d.fac)); const g = ang(A.e.yaw - (v.ya ?? A.e.yaw)) / max(dt, .004); v.ya = A.e.yaw; v.roll = apr(v.roll, lim(g * -.42, -.6, .6), 3, dt); v.a = apr(v.a, 1, 3.4, dt); poe(v, A.e.x, A.e.y, A.e.z, A.e.yaw, v.roll, 0, v.a, t + (Number(sid) || 0)); }
    for (const [id, v] of velas) if (v.cai) { v.cai += dt; const k = min(1, v.cai / 1.5); v.m.scale.set(1 - k * .25, max(.05, 1 - k * 1.1), 1 - k * .3); v.m.position.y = v.y + 1.02 - k * .9; v.m.position.x = v.x - sin(v.yaw) * k * 2.6; v.m.position.z = v.z - cos(v.yaw) * k * 2.6; v.m.rotation.x = -k * 1.1; if (v.cai > 3.2) { v.m.removeFromParent(); velas.delete(id); } } }
  // elevador dos arranha-céus
  async function elevador(p) { const r = await JOGO.pede('torre', { pt: p.id }, 1); if (r.ok) { SOM.toca('batePorta'); if (!p.desce && !tem()) TELA.aviso('Você está sem paraquedas. Compre um na bancada do terraço.'); } }
  return { voa, quadro, comandos, elevador, tem, abre, solo, get on() { return P; }, velas, geo, vela, poe, CORES };
})();
