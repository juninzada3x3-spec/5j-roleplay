// Cobertura: acha muro, parede, caixa ou veículo na frente e diz a altura, a direção e onde ele acaba.
var COBRE = (() => {
  const { abs, min, max, hypot, sin, cos, sign } = Math;
  const R = (F, x, y, z, dx, dz, D) => CAMERA.raio(F, x, y, z, dx, 0, dz, D, .01, 0);
  // lateral de veículo parado: conta em duas dimensões, no espaço do veículo
  function carro(x, y, z, dx, dz, D) { let r = null; if (MORADA.dentro) return r; for (const v of VEICULOS.L.values()) { if (!v.M || abs(v.v || 0) > .6 || abs(v.x - x) + abs(v.z - z) > 14 || /moto|jet|barco/.test(v.cat.classe) || abs(v.y - y) > 1.4) continue; const s = sin(v.yaw), c = cos(v.yaw), X = x - v.x, Z = z - v.z, ox = X * c - Z * s, oz = X * s + Z * c - v.M.zc, ux = dx * c - dz * s, uz = dx * s + dz * c, W = v.M.W / 2, L = v.M.L / 2; let a = 0, b = D, e = 0; for (const [o, u, h, k] of [[ox, ux, W, 1], [oz, uz, L, 2]]) { if (abs(u) < 1e-6) { if (abs(o) > h) a = 1e9; continue; } let p = (-h - o) / u, q = (h - o) / u; if (p > q) { const t = p; p = q; q = t; } if (p > a) { a = p; e = k; } if (q < b) b = q; } if (a > b || !e || r && r.d <= a) continue; const nx = e == 1 ? -sign(ux) : 0, nz = e == 2 ? -sign(uz) : 0; r = { d: a * abs(ux * nx + uz * nz), nx: nx * c + nz * s, nz: -nx * s + nz * c, h: v.M.H, alta: v.M.H > 1.62, v, hx: x + dx * a, hz: z + dz * a }; } return r; }
  // parede na direção (dx, dz): distância em linha reta até ela, normal para fora, altura e se cobre em pé
  function acha(F, x, y, z, dx, dz, D = 1.3) {
    const V = carro(x, y, z, dx, dz, D), d0 = min(R(F, x, y + .50, z, dx, dz, D), R(F, x, y + .72, z, dx, dz, D)); if (V && V.d <= d0) return V; if (d0 >= D) return null; if (R(F, x, y + .88, z, dx, dz, D) > d0 + .40) return null; // menos de 90 cm não cobre ninguém
    const px = -dz, pz = dx, a = .17, E = D + .5, A = R(F, x + px * a, y + .70, z + pz * a, dx, dz, E), B = R(F, x - px * a, y + .70, z - pz * a, dx, dz, E); let nx = -dx, nz = -dz; if (A < E && B < E && abs(A - B) < .55) { const wx = px * 2 * a + dx * (A - B), wz = pz * 2 * a + dz * (A - B), l = hypot(wx, wz) || 1; nx = -wz / l; nz = wx / l; if (nx * dx + nz * dz > 0) { nx = -nx; nz = -nz; } }
    let h = .9; for (const q of [1.05, 1.2, 1.35, 1.5, 1.75]) { if (R(F, x, y + q, z, dx, dz, D) > d0 + .4) break; h = q + .08; } return { d: d0 * abs(dx * nx + dz * nz), nx, nz, h, alta: h > 1.52, hx: x + dx * d0, hz: z + dz * d0 }; }
  // a parede continua para este lado? (tx, tz) é a direção ao longo dela
  const segue = (F, x, y, z, w, tx, tz, a = .46) => { const X = x + tx * a, Z = z + tz * a, r = acha(F, X, y, Z, -w.nx, -w.nz, 1.05); return r && r.d < .95 ? r : null; };
  return { acha, segue };
})();
