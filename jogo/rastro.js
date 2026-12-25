// LED na ponta da arma: um ponto de luz e um rastro rápido que fica para trás quando a pessoa se mexe.
var RASTRO = (() => {
  const T3 = THREE, { sin, cos, min, max, abs, PI, floor, random } = Math, N = 22, MAX = 14, VIDA = .34;
  const PONTA = { pistola: [.034, .152, .018], fuzil: [.045, .568, .018], submetralhadora: [.045, .378, .018], choque: [.035, .118, .018], faca: [.222, 0, .018], taco: [.81, 0, .02], cassetete: [.485, 0, .02], spray: [.072, 0, .024] };
  const L = new Map(), cor = new T3.Color(), a = new T3.Vector3(), b = new T3.Vector3(), c = new T3.Vector3(), l = new T3.Vector3(); let malha, P, C, U, livres = [], t = 0;
  // por pessoa: N pares de pontos da fita e 4 pontos do brilho
  const VP = N * 2 + 4;
  function montar(cena) {
    const g = new T3.BufferGeometry(); P = new Float32Array(MAX * VP * 3); C = new Float32Array(MAX * VP * 4); U = new Float32Array(MAX * VP * 3); const I = [];
    for (let m = 0; m < MAX; m++) { const o = m * VP; for (let i = 0; i < N; i++) { const q = o + i * 2; U.set([0, i / (N - 1), 0, 1, i / (N - 1), 0], q * 3); if (i < N - 1) I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const q = o + N * 2; U.set([-1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], q * 3); I.push(q, q + 1, q + 2, q, q + 2, q + 3); livres.push(m); }
    g.setAttribute('position', new T3.BufferAttribute(P, 3).setUsage(T3.DynamicDrawUsage)); g.setAttribute('aC', new T3.BufferAttribute(C, 4).setUsage(T3.DynamicDrawUsage)); g.setAttribute('aU', new T3.BufferAttribute(U, 3)); g.setIndex(I);
    malha = new T3.Mesh(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aC;attribute vec3 aU;varying vec4 vC;varying vec3 vU;void main(){vC=aC;vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec4 vC;varying vec3 vU;void main(){float k;float w;if(vU.z>.5){float d=length(vU.xy);k=pow(max(0.,1.-d),2.);w=1.-smoothstep(.10,.34,d);}else{float x=clamp(abs(vU.x*2.-1.),0.,1.);k=smoothstep(0.,.75,1.-x);w=pow(1.-x,4.)*max(0.,1.-vU.y*1.6)*.8;}float f=clamp(k*vC.a,0.,1.);gl_FragColor=vec4(mix(vC.rgb*1.35,vec3(2.2),w*.8),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*f,f*.82);}' }));
    malha.frustumCulled = false; malha.renderOrder = 6; malha.visible = false; cena.add(malha);
  }
  const arco = h => cor.setHSL(((h % 1) + 1) % 1, 1, .56), hex = (q, k) => { const l = q.cor; const x = min(l.length - 1.001, k * (l.length - 1)), i = floor(x); cor.set(l[max(0, i)]); if (l[i + 1]) cor.lerp(c1.set(l[i + 1]), x - i); return cor; }, c1 = new T3.Color();
  const feitos = new Map(), acha = k => { if (Object.hasOwn(CATALOGO.LEDS, k)) return CATALOGO.LEDS[k]; if (typeof k != 'string' || !k.startsWith('vip:')) return null; let q = feitos.get(k); if (!q) { const [tipo, cs, vel, larg] = k.slice(4).split('|'); q = { tipo, cor: (cs || '#ffffff').split(','), vel: +vel || 1, larg: .026 * (+larg || 1), vida: 1.3 }; if (feitos.size > 80) feitos.clear(); feitos.set(k, q); } return q; };
  // cor em cada ponto da fita. troca: as cores andam pela fita; pulso: acende e apaga
  const corDe = (q, k) => { const v = q.vel || 1; if (q.tipo == 'arco') return arco(t * .55 * v + k * .7); if (q.tipo == 'troca') { const n = q.cor.length, f = (((t * v * .5 - k * .5) % 1) + 1) % 1 * n, i = floor(f) % n; cor.set(q.cor[i]); return n > 1 ? cor.lerp(c1.set(q.cor[(i + 1) % n]), f % 1) : cor; } hex(q, k); if (q.tipo == 'pulso') cor.multiplyScalar(.18 + .82 * (.5 + .5 * sin(t * v * 5))); return cor; };
  // lista: [id, led, corpo] de quem está com arma na mão
  function quadro(dt, cam, lista) {
    if (!malha) return; t += dt; const vivos = new Set();
    for (const [id, k, A] of lista) { const q = acha(k), pt = PONTA[A.arma0 || '']; if (!q || !pt || !A.mesh || !A.at.raiz.parent) continue; let r = L.get(id); if (!r) { if (!livres.length) continue; r = { m: livres.pop(), h: [], s: random() }; L.set(id, r); } vivos.add(id); A.mesh.updateWorldMatrix(true, false); a.set(...pt).applyMatrix4(A.mesh.matrixWorld); if (r.h[0] && a.distanceToSquared(r.h[0].p) > 25) r.h.length = 0; r.h.unshift({ p: a.clone(), t }); while (r.h.length > 2 && t - r.h[r.h.length - 1].t > VIDA * (q.vida || 1)) r.h.pop(); fita(r, q, cam); }
    for (const [id, r] of L) if (!vivos.has(id)) { P.fill(0, r.m * VP * 3, (r.m + 1) * VP * 3); C.fill(0, r.m * VP * 4, (r.m + 1) * VP * 4); livres.push(r.m); L.delete(id); }
    malha.visible = L.size > 0; if (malha.visible) { malha.geometry.attributes.position.needsUpdate = true; malha.geometry.attributes.aC.needsUpdate = true; }
  }
  function fita(r, q, cam) {
    const o = r.m * VP, h = r.h, vida = VIDA * (q.vida || 1), larg = q.larg || .026, y = h[0].t; let i = 0;
    const no = (s, v) => { while (i < h.length - 2 && y - h[i + 1].t < s) i++; const A = h[i], B = h[min(h.length - 1, i + 1)], u = B.t == A.t ? 0 : min(1, max(0, (y - s - A.t) / (B.t - A.t))); return v.copy(A.p).lerp(B.p, u); }, fim = min(vida, y - h[h.length - 1].t);
    for (let n = 0; n < N; n++) { const k = n / (N - 1), s = k * fim; no(s, a); const i0 = i; no(min(fim, s + .02), b); i = i0; b.sub(a); if (b.lengthSq() < 1e-8) b.set(0, 1e-4, 0); l.subVectors(cam.position, a); const D = l.length(); c.crossVectors(b, l).normalize(); let w = larg * (1 - k * .85) * max(1, D / 9);
      if (q.tipo == 'raio' && n) { const z = sin(n * 12.9 + floor(t * 30) * 7.7) * .055 * min(1, k * 4); a.addScaledVector(c, z); w *= .7; } if (q.tipo == 'fogo') { a.y += k * .10; w *= 1.5 + .6 * sin(t * 40 + n * 2.1); }
      const v = (o + n * 2) * 3; P[v] = a.x + c.x * w; P[v + 1] = a.y + c.y * w; P[v + 2] = a.z + c.z * w; P[v + 3] = a.x - c.x * w; P[v + 4] = a.y - c.y * w; P[v + 5] = a.z - c.z * w; corDe(q, k); const al = (1 - k) * (1 - k * .35) * (q.forca || 1), g = (o + n * 2) * 4; for (const z of [0, 4]) { C[g + z] = cor.r; C[g + z + 1] = cor.g; C[g + z + 2] = cor.b; C[g + z + 3] = al; } }
    corDe(q, 0); l.subVectors(cam.position, h[0].p); const D = l.length(), R = (.055 + .006 * sin(t * 9)) * max(1, D / 10); l.normalize(); b.set(0, 1, 0).cross(l).normalize(); c.crossVectors(l, b); a.copy(h[0].p).addScaledVector(l, .02); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z], n) => { const v = (o + N * 2 + n) * 3, g = (o + N * 2 + n) * 4; P[v] = a.x + (b.x * x + c.x * z) * R; P[v + 1] = a.y + (b.y * x + c.y * z) * R; P[v + 2] = a.z + (b.z * x + c.z * z) * R; C[g] = cor.r; C[g + 1] = cor.g; C[g + 2] = cor.b; C[g + 3] = .95; });
  }
  // ponta do cano no mundo
  const ponta = (A, v) => { const p = PONTA[A.arma0 || '']; if (!p || !A.mesh) return null; A.mesh.updateWorldMatrix(true, false); return v.set(...p).applyMatrix4(A.mesh.matrixWorld); };
  return { montar, quadro, ponta, PONTA, acha };
})();
