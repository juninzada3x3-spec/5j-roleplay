// Tudo que dá para usar parado: cadeira, sofá, cama, rede, espreguiçadeira, banheira e hidromassagem, dentro das casas, nos prédios e nas mansões.
// Os móveis dizem onde a pessoa fica quando são montados (uso, em moveis.js): [tipo, x, y, z, giro, altura do assento] nas medidas do lugar.
var USOS = (() => {
  const { hypot, abs, sin, cos, atan2 } = Math, T3 = THREE, V = new T3.Vector3(), W = new T3.Vector3(), fixos = [];
  const POSE = { banco: 'banco', banqueta: 'banqueta', deitado: 'deitado', banheira: 'imerso', hidro: 'imerso' }, NOME = { banco: 'Sentar', banqueta: 'Sentar', deitado: 'Deitar', banheira: 'Entrar na banheira', hidro: 'Sentar na hidromassagem' };
  const livre = (x, y, z) => { for (const o of ATORES.outros.values()) if (o.A && !o.A.vei && abs(o.A.e.y - y) < 1.2 && hypot(o.A.e.x - x, o.A.e.z - z) < .42) return false; return true; };
  // o mais perto da pessoa. raio curto, para não brigar com balcão e porta
  function perto(P) { let m = 1.25, b = null; const vê = (t, x, y, z, yaw, alt) => { if (abs(y - P[1]) > 1.1) return; const d = hypot(x - P[0], z - P[2]); if (d < m && livre(x, y, z)) { m = d; b = { t, x, y, z, yaw, alt, d }; } };
    const D = MORADA.dentro && MORADA.atual?.(); if (D) { for (const [t, x, y, z, r, alt] of D.o.usos || []) { V.set(x, y, z).applyMatrix4(D.M); W.set(x + sin(r), y, z + cos(r)).applyMatrix4(D.M); vê(t, V.x, V.y, V.z, atan2(W.x - V.x, W.z - V.z), alt); } return b; }
    for (const q of PUBLICOS.lugares) { if (!(q.d < 40) || !q.usos.length) continue; const w = q.w, dx = P[0] - w.x, dz = P[2] - w.z, a = dx * w.c - dz * w.s, c = dx * w.s + dz * w.c; for (const u of q.usos) { if (abs(u[1] - a) > m || abs(u[3] - c) > m) continue; vê(u[0], w.x + u[1] * w.c + u[3] * w.s, w.y + u[2], w.z - u[1] * w.s + u[3] * w.c, w.ry + u[4], u[5]); } }
    for (const u of fixos) if (abs(u[1] - P[0]) < m && abs(u[3] - P[2]) < m) vê(...u); return b; }
  const usa = u => { const def = u.t == 'deitado'; JOGO.sentar({ x: u.x, y: u.y, z: u.z, yaw: u.yaw, pose: POSE[u.t], alt: u.alt, agua: u.t == 'hidro' || u.t == 'banheira' }); if (u.t == 'hidro' || u.t == 'banheira') SOM.toca('respingo', .5); return def; };
  // piscinas das mansões dos bairros nobres: água de verdade e espreguiçadeiras
  function nobres() { const P = [], f = [], I = []; for (const m of MANSOES.lista) { const q = MANSOES.POCA[m.i]; if (!q) continue; const c = cos(m.ry), s = sin(m.ry), L = (a, b) => [m.x + a * m.sx * c + b * m.sz * s, m.z - a * m.sx * s + b * m.sz * c], a0 = (q.x - q.w / 2) * m.sx, a1 = (q.x + q.w / 2) * m.sx, b0 = (q.z - q.d / 2) * m.sz, b1 = (q.z + q.d / 2) * m.sz, y = m.y + q.agua; ILHAS5J.POCAS.push({ x: m.x, z: m.z, c, s, a0, b0, a1, b1, y }); const n = P.length / 3; for (const [a, b] of [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]) { P.push(m.x + a * c + b * s, y, m.z - a * s + b * c); f.push(21.25); } I.push(n, n + 2, n + 1, n, n + 3, n + 2); for (const [a, b] of q.sol) { const [x, z] = L(a, b); fixos.push(['deitado', x, m.y + q.h, z, m.ry, .80]); } } if (P.length) CENA.lagoa(P, f, I); }
  return { perto, usa, NOME, nobres, fixos };
})();
