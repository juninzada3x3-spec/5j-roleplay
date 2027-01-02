// EFEITOS de bebida e substância: o servidor decide quanto cada um bebeu ou usou (nucleo.js, p.tx) e manda o que está valendo; aqui fica só o que a pessoa sente:
// a imagem (um filtro na tela, ligado só enquanto dura), a câmera que balança, o volante que puxa e a queda depois que passa.
var EFEITOS = (() => {
  const { sin, cos, min, max, PI, round, exp } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, $ = i => document.getElementById(i);
  const NOME = { erva: 'Relaxado', po: 'Ligado', ice: 'Acelerado', doce: 'Viajando', bala: 'Eufórico', crise: 'Cansaço' };
  const S = { a: 0, aT: 0, L: new Map(), t: 0, f: '', k: { alcool: 0, erva: 0, po: 0, ice: 0, doce: 0, bala: 0, crise: 0 }, rola: 0, zoom: 0 }; let el = null, tHud = 0, fum = 0;
  const agora = () => performance.now(), alcool = () => max(0, S.a - (agora() - S.aT) / 6000) / 100;
  // mensagem do servidor: k o efeito, a o álcool de 0 a 100, d segundos, c segundos de cansaço depois
  function poe(m) { if (m.a != null) { S.a = m.a; S.aT = agora(); } if (m.k == 'zera') { S.L.clear(); return; } if (m.k == 'alcool' || !m.d) return; const ant = S.L.get(m.k), ini = agora(), fim = max(ant?.fim || 0, ini) + m.d * 1000; S.L.set(m.k, { ini: ant?.ini ?? ini, fim: min(fim, ini + m.d * 2000), c: m.c || 0 }); }
  const forca = (q, t) => lim((t - q.ini) / 4000, 0, 1) * lim((q.fim - t) / 5000, 0, 1);
  function quadro(dt, EU) {
    const t = agora(), K = S.k, apr = (k, v, r = 1.6) => { K[k] += (v - K[k]) * (1 - exp(-r * dt)); if (K[k] < .004 && !v) K[k] = 0; }; S.t += dt;
    let crise = 0; for (const [k, q] of S.L) { if (t > q.fim + q.c * 1000) { S.L.delete(k); apr(k, 0); continue; } if (t > q.fim) { if (!q.caiu) { q.caiu = 1; if (q.c) EU.fol = min(EU.fol, 15); } crise = max(crise, lim((q.fim + q.c * 1000 - t) / 6000, 0, 1)); } }
    apr('alcool', alcool()); for (const k of ['erva', 'po', 'ice', 'doce', 'bala']) { const q = S.L.get(k); apr(k, q && t < q.fim ? forca(q, t) : 0); } apr('crise', crise);
    const a = K.alcool, s = S.t, vivo = a > .03 || K.erva || K.po || K.ice || K.doce || K.bala || K.crise, calma = globalThis.CAMERA && !(CAMERA.cfg?.tremor ?? 1) ? .25 : 1;
    // câmera: bêbado balança devagar; doce respira; pó e ice tremem
    S.rola = calma * (a * a * .16 * sin(s * .9) + K.doce * .06 * sin(s * .55) + K.bala * .012 * sin(s * 4)); S.zoom = calma * (K.doce * 5 * sin(s * .8) + a * 4 * sin(s * .6) + K.ice * 4 + K.po * 2.5 - K.erva * 2.5 + K.bala * 1.6 * sin(s * 4.2));
    if (vivo && globalThis.CAMERA && !EU.caido) { const anda = lim((EU.vel || 0) / 2, 0, 1); CAMERA.C.yaw += calma * dt * (a * a * (.10 + .55 * anda) * sin(s * .8 + sin(s * .31) * 2) + (K.po + K.ice * 1.5) * .020 * sin(s * 31)); CAMERA.C.pit += calma * dt * a * a * .12 * sin(s * .57 + 1); if (K.crise > .1) EU.fol = min(EU.fol, 45); }
    // filtro da tela: só existe enquanto alguma coisa está valendo
    let f = ''; if (vivo) { const bor = a * 1.5 * (.6 + .4 * sin(s * .7)) + K.erva * .35 + K.crise * .5, sat = 1 + K.erva * .18 + K.doce * .9 + K.bala * .8 - K.po * .12 - K.crise * .45 - a * .10, con = 1 + K.po * .16 + K.ice * .24 + K.doce * .08 - K.erva * .05, bri = 1 + K.bala * .06 * sin(s * 4.2) + K.po * .05 + K.ice * .07 - K.crise * .14, hue = K.doce * 55 * sin(s * .45) - K.ice * 8 + K.erva * 6;
      f = (bor > .12 ? `blur(${bor.toFixed(1)}px) ` : '') + `saturate(${max(.3, sat).toFixed(2)}) contrast(${con.toFixed(2)}) brightness(${bri.toFixed(2)})` + (Math.abs(hue) > 1 ? ` hue-rotate(${round(hue)}deg)` : ''); }
    if (f !== S.f) { S.f = f; const c = $('tela'); if (c) c.style.filter = f; }
    // fumaça de quem fuma
    fum += dt; if (fum > .07) { fum = 0; if (EU.A?.at) solta(EU.A, EU.acao); const p = EU.A?.e; if (p && globalThis.ATORES?.outros) for (const o of ATORES.outros.values()) { const A = o.A; if (A?.e?.acao && A.e.acao.startsWith('fumar') && Math.abs(A.e.x - p.x) + Math.abs(A.e.z - p.z) < 45) solta(A, A.e.acao); } }
    if ((tHud += dt) > .5) { tHud = 0; hud(t, a); }
  }
  // a brasa solta um fio o tempo todo; depois de tragar sai a baforada pela boca, para a frente. O ritmo é o da pose (3,2 s em anima.js)
  const R = (a = 1) => (Math.random() - .5) * a; function solta(A, ac) { if (!ac || !ac.startsWith('fumar') || !globalThis.VEICULOS?.solta) return; const e = A.e, y = e.yaw || 0, sx = sin(y), cz = cos(y), c = (A.S?.tac ?? S.t) % 3.2, h = A.at?.a?.g == 'm' ? 1.47 : 1.58; if (A.vei) return;
    if (c > 1.75 && c < 2.9) for (let i = 0; i < 2; i++) VEICULOS.solta(e.x + sx * .20, e.y + h, e.z + cz * .20, sx * (.55 + R(.2)) + R(.18), .10 + Math.random() * .16, cz * (.55 + R(.2)) + R(.18), .84, .84, .85, .11, .10, 1.9); else if (Math.random() < .35) { const k = c > .5 && c < 1.5; VEICULOS.solta(e.x + sx * (k ? .26 : .30) - cz * (k ? .0 : .16), e.y + (k ? h - .02 : h - .36), e.z + cz * (k ? .26 : .30) + sx * (k ? .0 : .16), R(.05), .20, R(.05), .8, .8, .82, .10, .035, 1.2); } }
  function hud(t, a) { const v = $('vozH'); if (!v) return; const l = []; if (a > .05) l.push(['Álcool ' + (a * 1.6).toFixed(2).replace('.', ','), a > .2 ? '#ffb454' : '#aeb6c0']); for (const [k, q] of S.L) { const g = t < q.fim ? q.fim : q.fim + q.c * 1000, s = max(0, round((g - t) / 1000)); l.push([(t < q.fim ? NOME[k] : NOME.crise) + ' ' + (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'), t < q.fim ? '#9ad0ff' : '#ff8a7a']); }
    if (!l.length) { if (el) el.hidden = true; return; } if (!el || el.parentNode !== v) { el = document.createElement('span'); el.id = 'efH'; v.append(el); } el.hidden = false; const h = l.map(([n, c]) => `<em style="color:${c}">${n}</em>`).join(''); if (el.h !== h) el.innerHTML = el.h = h; }
  // o volante puxa para os lados: quem bebeu erra a mão; não trava nem tira o controle
  const guia = v => { const a = S.k.alcool; return a < .08 && !S.k.doce ? 0 : (a * .42 * sin(S.t * 1.3 + 1.7 * sin(S.t * .47)) + S.k.doce * .14 * sin(S.t * .9)) * lim(Math.abs(v.v) / 8, 0, 1); };
  function limpa() { S.L.clear(); S.a = 0; for (const k in S.k) S.k[k] = 0; S.rola = S.zoom = 0; S.f = ''; const c = $('tela'); if (c) c.style.filter = ''; if (el) el.hidden = true; }
  return { poe, quadro, guia, limpa, rola: () => S.rola, zoom: () => S.zoom, S };
})();
