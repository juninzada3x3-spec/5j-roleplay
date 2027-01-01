// Câmera da oficina: parada, olhando a peça que está sendo mexida. Escolhe o lado livre de parede e vai até lá devagar. Arrastar com o mouse gira.
var OLHAR = (() => {
  const { sin, cos, abs, min, max, hypot, PI, exp, atan2 } = Math; let s = null, arr = null;
  // vista de cada peça, nas medidas do carro: ângulo a partir da frente, ponto olhado [lado, altura, comprimento], distância e altura da câmera
  function vista(v, k) { const M = v.M, L = M.L, W = M.W, H = M.H || 1.4, R = M.R || .33, moto = v.cat.classe == 'moto', [zr, zf] = M.eixos || [-L * .3, L * .3], g = { a: .72, p: [0, min(.62, H * .42), 0], d: L * .55 + 2.7, h: 1.05, so: 0 }, roda = (z, a) => ({ a, p: [moto ? 0 : W * .46, R + .05, z], d: moto ? 2.0 : W * .5 + 1.9, h: .42, so: 1 });
    return { roda: roda(zf, 1.12), pol: roda(zf, 1.12), tala: roda(zf, .62), liga: roda(zf, 1.12), freio: roda(zf, 1.12), sf: roda(zf, 1.12), cambf: roda(zf, .62), st: roda(zr, PI - 1.12), cambt: roda(zr, PI - .62), pneuT: roda(zr, PI - 1.12), tras: { a: PI - .34, p: [0, .72, -L * .42], d: 3.1, h: .60 }, farol: { a: .30, p: [0, .62, L * .42], d: 3.0, h: .55 }, motor: { a: .42, p: [0, .80, L * .30], d: 3.1, h: 1.15 }, turbo: { a: PI - .42, p: [0, .45, -L * .42], d: 2.9, h: .55 }, vidro: { a: .92, p: [0, H * .70, L * .06], d: L * .46 + 2.2, h: .62 }, neon: { a: .95, p: [0, .30, 0], d: L * .55 + 2.2, h: .45 }, blind: { a: 1.05, p: [0, .75, 0], d: L * .55 + 2.0, h: .85 } }[k] || g; }
  // distância livre até a parede naquele ângulo
  const folga = (P, a, h, d) => CAMERA.raio(MORADA.dentro ? MORADA.fis : FISICA, P[0], P[1] + .25, P[2], sin(a), h / d, cos(a), d, .18);
  // até onde vai a lataria naquele ângulo, para a câmera nunca entrar no carro
  const casca = (v, a) => { const r = a - v.yaw, x = abs(sin(r)), z = abs(cos(r)); return min(v.M.W / 2 / max(x, .01), v.M.L / 2 / max(z, .01)) + .75; };
  const mundo = (v, p, lado) => { const c = cos(v.yaw), n = sin(v.yaw), x = p[0] * lado; return [v.x + x * c + p[2] * n, v.y + p[1], v.z - x * n + p[2] * c]; };
  function melhor(v, k) { const q = vista(v, k); let b = null; for (const [lado, g, custo] of [[1, 0, 0], [-1, 0, .02], [1, -.3, .1], [-1, -.3, .1], [1, .3, .1], [-1, .3, .1], [1, .6, .22], [-1, .6, .22], ...(q.so ? [] : [[1, PI * .55, .4], [-1, PI * .55, .4], [1, PI - q.a * 2, .45], [-1, PI - q.a * 2, .45]])]) { const a = v.yaw + (q.a + g) * lado, P = mundo(v, q.p, lado), f = folga(P, a, q.h, q.d), nota = min(1, f / q.d) - custo * .5; if (!b || nota > b.nota) b = { nota, lado, a, P, d: q.d, h: q.h, f }; } return b; }
  function abre(v, k = '') { s = { v, k: null, giro: 0, c: null }; foca(k); }
  function foca(k) { if (!s || s.k === k) return; s.k = k; s.giro = 0; s.t = melhor(s.v, k); if (!s.c) s.c = { a: s.t.a, P: s.t.P.slice(), d: s.t.d, h: s.t.h }; }
  function fecha() { s = null; arr = null; }
  // girar e aproximar pela tela ou pela rodinha; não atravessa parede
  function gira(g) { if (!s) return; const a = s.t.a + s.giro + g; if (folga(s.t.P, a, s.t.h, s.t.d) > min(s.t.d, casca(s.v, a)) - .3) s.giro += g; }
  function aproxima(k) { if (s) s.zoom = max(.55, min(1.4, (s.zoom || 1) * k)); }
  // o que a câmera olha agora: ponto, distância, altura e ângulo
  function quadro(dt) { const t = s.t, c = s.c, k = 1 - exp(-5.2 * dt); let a = t.a + s.giro; c.a += atan2(sin(a - c.a), cos(a - c.a)) * k; for (let i = 0; i < 3; i++) c.P[i] += (t.P[i] - c.P[i]) * k; c.d += (t.d - c.d) * k; c.h += (t.h - c.h) * k; const ca = casca(s.v, c.a), cx = hypot(c.P[0] - s.v.x, c.P[2] - s.v.z); let d = max(min(c.d, folga(c.P, c.a, c.h, c.d) - .12), min(c.d, max(.9, ca - cx * .6))); const z = c.z = (c.z || 1) + ((s.zoom || 1) - (c.z || 1)) * k; return { P: c.P, d: d * min(z, max(1, folga(c.P, c.a, c.h, d * z) / d)), h: c.h * z, a: c.a }; }
  if (typeof addEventListener == 'function') { addEventListener('pointerdown', e => { if (s && !e.target.closest?.('#menu')) arr = e.clientX; }, true); addEventListener('pointermove', e => { if (!s || arr == null) return; const dx = e.clientX - arr; arr = e.clientX; const g = s.giro - dx * .007, a = s.t.a + g; /* não gira para dentro da parede */ if (folga(s.t.P, a, s.t.h, s.t.d) > min(s.t.d, casca(s.v, a)) || abs(g) < abs(s.giro)) s.giro = g; }, true); addEventListener('pointerup', () => arr = null, true); addEventListener('wheel', e => { if (s && !e.target.closest?.('#menu')) aproxima(e.deltaY > 0 ? 1.12 : .89); }, { capture: true, passive: true }); }
  return { gira, aproxima, abre, foca, fecha, quadro, vista, melhor, get on() { return !!s; }, get S() { return s; } };
})();
