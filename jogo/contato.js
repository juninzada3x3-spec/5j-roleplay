// Sombra de contato: mancha macia no chão embaixo de cada pé e do corpo de quem está perto, para ninguém parecer que flutua.
// Um desenho só para todo mundo. Some na água, no ar e dentro de veículo; a distância (0 desliga) vem do menu de vídeo.
var CONTATO = (() => {
  const T3 = THREE, { sin, cos, min, max, abs, hypot, atan2 } = Math, MAX = 384;
  const sua = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  let malha, forca, M, n = 0;
  function montar(cena) {
    const g = new T3.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); forca = new T3.InstancedBufferAttribute(new Float32Array(MAX), 1).setUsage(T3.DynamicDrawUsage); g.setAttribute('aF', forca);
    malha = new T3.InstancedMesh(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute float aF;varying vec2 v;varying float f;void main(){v=uv*2.-1.;f=aF;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;varying float f;void main(){float r=length(v),k=smoothstep(1.,0.,r);gl_FragColor=vec4(0.,0.,0.,f*.5*(k*k*(3.-2.*k)+smoothstep(1.,.15,r)));}' }), MAX);
    M = malha.instanceMatrix.setUsage(T3.DynamicDrawUsage).array; malha.frustumCulled = false; malha.castShadow = malha.receiveShadow = false; malha.renderOrder = 1; malha.count = 0; malha.visible = false; cena.add(malha);
  }
  let gx = 0, gz = 0; // inclinação do chão embaixo da pessoa, em metros por metro
  function mancha(x, y, z, yaw, lx, lz, f) {
    if (n >= MAX || f < .015) return; const s = sin(yaw), c = cos(yaw), o = n * 16;
    M[o] = c * lx; M[o + 1] = (gx * c - gz * s) * lx; M[o + 2] = -s * lx; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = 1; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = s * lz; M[o + 9] = (gx * s + gz * c) * lz; M[o + 10] = c * lz; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y + .006; M[o + 14] = z; M[o + 15] = 1; forca.array[n++] = f;
  }
  function pessoa(A, F, sobre) {
    const e = A.e, P = A.S.P, es = A.at.raiz.scale, s = sin(e.yaw) * es.x, c = cos(e.yaw) * es.x, q = P.quadril, qx = e.x + q.x * c + q.z * s, qz = e.z - q.x * s + q.z * c, y = sobre ? e.y : F.piso(qx, e.y + .25, qz); /* em cima de barco o chão é o convés, que não está no mapa */ gx = gz = 0;
    if (!sobre) { if (F === FISICA) { if (y < .02) return; const w = ILHAS5J.poca(qx, y, qz); if (w && y < w.y - .02) return; }
      // na ladeira a mancha inclina junto; em degrau fica reta, para não atravessar a quina
      const T = y + .5, a = F.piso(qx + .2, T, qz) - y, b = F.piso(qx - .2, T, qz) - y, d = F.piso(qx, T, qz + .2) - y, g = F.piso(qx, T, qz - .2) - y; if (abs(a + b) < .08 && abs(a - b) < .5) gx = (a - b) / .4; if (abs(d + g) < .08 && abs(d - g) < .5) gz = (d - g) / .4; }
    for (let l = 0; l < 2; l++) { const p = l ? P.peD : P.peE, d = l ? P.dedoD : P.dedoE, px = p.x * .42 + d.x * .58, pz = p.z * .42 + d.z * .58, x = e.x + px * c + pz * s, z = e.z - px * s + pz * c, yp = e.y + min(p.y - .088, d.y - .022) * es.y, h = sobre ? y : F.piso(x, yp + .25, z), a = max(0, yp - h); if (a < .3 && h > yp - .3) mancha(x, h, z, e.yaw + atan2(d.x - p.x, d.z - p.z), (.30 + a * .4) * es.x, (.52 + a * .4) * es.x, .95 * (1 - sua(0, .30, a))); }
    const baixo = e.pose == 'banco' || e.pose == 'banqueta' ? 0 : 1 - sua(.15, .55, e.y + q.y * es.y - y), alto = max(0, e.y - y); if (alto < 1.3) mancha(qx, y, qz, e.yaw, 1 - baixo * .15 + alto * .3, 1 - baixo * .15 + alto * .3, (.44 + baixo * .24) * (1 - sua(0, 1.3, alto)));
    if (baixo > .05) { const t = P.col3, x = e.x + t.x * c + t.z * s, z = e.z - t.x * s + t.z * c, h = sobre ? y : F.piso(x, e.y + .25, z); mancha(x, h, z, e.yaw, .8, .8, .55 * (1 - sua(.12, .60, e.y + t.y * es.y - h))); }
  }
  // l: corpos que são deste computador (o próprio jogador ou o da tela de criar personagem)
  function quadro(cam, l) {
    if (!malha) return; const D = CENA.VID.contato || 0; n = 0; if (D) { const F = MORADA.dentro ? MORADA.fis : FISICA, p = cam.position, perto = A => A && A.S.ult && !A.vei && A.at.raiz.visible && hypot(A.e.x - p.x, A.e.y - p.y, A.e.z - p.z) < D; for (const A of l) if (perto(A)) pessoa(A, F, !!ATORES.EU.sobreV); for (const o of ATORES.outros.values()) if (perto(o.A)) pessoa(o.A, F, !!o.d.sob); }
    malha.count = n; malha.visible = n > 0; if (n) { malha.instanceMatrix.clearUpdateRanges(); malha.instanceMatrix.addUpdateRange(0, n * 16); malha.instanceMatrix.needsUpdate = true; forca.clearUpdateRanges(); forca.addUpdateRange(0, n); forca.needsUpdate = true; }
  }
  return { montar, quadro };
})();
