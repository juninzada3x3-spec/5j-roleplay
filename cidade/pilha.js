// Desenho em pilha: tudo que usa o mesmo material mora numa malha só da placa de vídeo e sai num comando só, em vez de centenas.
// Lote: peças repetidas (casas, árvores, postes) em vários níveis de detalhe. Bloco: pedaços fixos da cidade (ruas, muros, prédios).
var PILHA = (() => {
  const T3 = THREE, W = 1024; let rend = null, gl = null, md = null;
  function ligar(r) { rend = r; gl = r.getContext(); md = gl.getExtension('WEBGL_multi_draw'); }
  // depois de ir para a placa de vídeo a cópia na memória não serve mais. A função mora aqui fora de propósito: criada dentro de quem monta a malha, ela segurava as tabelas inteiras na memória
  const esquece = function () { this.array = null; }, solta = a => { a.onUpload(esquece); return a; }, semDados = t => { t.image.data = null; };
  // junta malhas soltas ({P,N,U,C,G,I}) numa só; a camada da textura vai junto com a normal para não gastar mais um dado por ponto
  function junta(l, dono) { let nv = 0, ni = 0; for (const f of l) { nv += f.nv; ni += f.ni; } const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), U = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), I = new Uint32Array(ni), D = dono ? new Uint16Array(nv * 2) : null, faixas = []; let v = 0, i = 0;
    for (const f of l) { const b = f.pega(); const c = (a, m) => a.length > f.nv * m ? a.subarray(0, f.nv * m) : a; P.set(c(b.P, 3), v * 3); N.set(c(b.N, 4), v * 4); for (let k = 0; k < f.nv; k++) N[(v + k) * 4 + 3] = b.G[k]; U.set(c(b.U, 2), v * 2); C.set(c(b.C, 4), v * 4); for (let k = 0; k < f.ni; k++) I[i + k] = b.I[k] + v; if (D) for (let k = 0; k < f.nv; k++) D[(v + k) * 2] = f.dono; faixas.push([i, f.ni]); v += f.nv; i += f.ni; }
    const g = new T3.BufferGeometry(), n = solta(new T3.BufferAttribute(N, 4, true)); g.setAttribute('position', solta(new T3.BufferAttribute(P, 3))); g.setAttribute('normal', n); g.setAttribute('aN', n); g.setAttribute('aU', solta(new T3.BufferAttribute(U, 2))); g.setAttribute('aC', solta(new T3.BufferAttribute(C, 4, true))); if (D) g.setAttribute('aL', solta(new T3.BufferAttribute(D, 2, true))); g.setIndex(solta(new T3.BufferAttribute(I, 1))); g.setDrawRange(0, 0); g.boundingSphere = new T3.Sphere(new T3.Vector3(), 1e6); return { g, faixas, m: { P, N, U, C, I } }; }
  function malha(g, mat, matS) { const m = new T3.Mesh(g, mat); m.frustumCulled = false; m.customDepthMaterial = matS; m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.receiveShadow = true; return m; }
  const conta = (n, t) => { rend.info.render.calls += n ? 1 : 0; rend.info.render.triangles += t; };
  // lista de comandos: de onde começa, quantos pontos, quantas cópias
  class Ordem { constructor(n) { this.o = new Int32Array(n); this.c = new Int32Array(n); this.i = new Int32Array(n); this.n = 0; this.t = 0; } zera() { this.n = this.t = 0; } poe(o, c, i) { const k = this.n++; this.o[k] = o * 4; this.c[k] = c; this.i[k] = i; this.t += c / 3 * i; }
    copias() { const n = this.n; if (!n) return; if (md) md.multiDrawElementsInstancedWEBGL(gl.TRIANGLES, this.c, 0, gl.UNSIGNED_INT, this.o, 0, this.i, 0, n); else for (let k = 0; k < n; k++) gl.drawElementsInstanced(gl.TRIANGLES, this.c[k], gl.UNSIGNED_INT, this.o[k], this.i[k]); conta(n, this.t); }
    unicas() { const n = this.n; if (!n) return; if (md) md.multiDrawElementsWEBGL(gl.TRIANGLES, this.c, 0, gl.UNSIGNED_INT, this.o, 0, n); else for (let k = 0; k < n; k++) gl.drawElements(gl.TRIANGLES, this.c[k], gl.UNSIGNED_INT, this.o[k]); conta(n, this.t); } }

  // ---------- peças repetidas ----------
  // cada ponto sabe a sua peça (aL); a tabela tV diz onde começa a lista dela, e a lista diz qual cópia desenhar; tI guarda a posição e a cor de cada cópia
  const GLSL = `#define USE_INSTANCING
    attribute vec2 aL;uniform highp sampler2D tI;uniform highp usampler2D tV;mat4 instanceMatrix;vec3 iCor;
    void pegaLote(){uint s=uint(aL.x*65535.+.5);uint k=texelFetch(tV,ivec2(int(s&1023u),int(s>>10u)),0).r+uint(gl_InstanceID);uint i=texelFetch(tV,ivec2(int(k&1023u),int(k>>10u)),0).r;ivec2 q=ivec2(int(i&255u)*4,int(i>>8u));vec4 a=texelFetch(tI,q,0),b=texelFetch(tI,q+ivec2(1,0),0),c=texelFetch(tI,q+ivec2(2,0),0);iCor=texelFetch(tI,q+ivec2(3,0),0).rgb;instanceMatrix=mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`;
  const noVs = s => s.replace('#include <common>', '#include <common>\n' + GLSL).replace('void main() {', 'void main() {\npegaLote();');
  class Lote {
    // lotes: [{nome, n, M, C, cC, cA, cB, rg, niveis:[malha ou null]}]
    constructor(lotes) { this.L = lotes; let n = 0; for (const l of lotes) { l.i0 = n; n += l.n; } const H = Math.ceil(n / 256), D = new Float32Array(1024 * H * 4); for (const l of lotes) for (let i = 0; i < l.n; i++) { const o = (l.i0 + i) * 16, q = i * 16, M = l.M; D[o] = M[q]; D[o + 1] = M[q + 4]; D[o + 2] = M[q + 8]; D[o + 3] = M[q + 12]; D[o + 4] = M[q + 1]; D[o + 5] = M[q + 5]; D[o + 6] = M[q + 9]; D[o + 7] = M[q + 13]; D[o + 8] = M[q + 2]; D[o + 9] = M[q + 6]; D[o + 10] = M[q + 10]; D[o + 11] = M[q + 14]; D[o + 12] = l.C[i * 3]; D[o + 13] = l.C[i * 3 + 1]; D[o + 14] = l.C[i * 3 + 2]; }
      const nt = t => { t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }; this.tI = nt(new T3.DataTexture(D, 1024, H, T3.RGBAFormat, T3.FloatType)); this.tI.onUpdate = semDados; const ns = this.ns = lotes.length * 4; this.lista = new Uint32Array(Math.ceil((ns + n) / W) * W); this.tV = nt(new T3.DataTexture(this.lista, W, this.lista.length / W, T3.RedIntegerFormat, T3.UnsignedIntType)); this.tV.internalFormat = 'R32UI';
      const fs = []; lotes.forEach((l, k) => l.niveis.forEach((f, q) => { if (f) { f.dono = k * 4 + q; f.lo = l; f.q = q; fs.push(f); } })); const { g, faixas } = junta(fs, 1); this.g = g; this.fx = new Int32Array(ns * 2); fs.forEach((f, i) => { this.fx[f.dono * 2] = faixas[i][0]; this.fx[f.dono * 2 + 1] = faixas[i][1]; f.lo.niveis[f.q] = true; });
      this.ve = new Ordem(ns); this.so = new Ordem(ns); this.lv = new Uint8Array(Math.max(...lotes.map(l => l.cC.length))); this.fim = ns; }
    liga(mat, matS) { const m = this.m = malha(this.g, mat, matS); m.castShadow = true; m.onAfterRender = () => this.ve.copias(); m.onAfterShadow = () => this.so.copias(); return m; }
    // D: distância de cada célula do mapa (negativa quando está fora da vista)
    enche(D, q, longe, k1, dens) { const { ve, so, lv, lista, fx, ns } = this; ve.zera(); so.zera(); let w = ns; const cont = [0, 0, 0, 0], pos = [0, 0, 0, 0], ord = this.ord || (this.ord = [[], [], [], []]); for (const o of ord) o.length = 0;
      for (let li = 0; li < this.L.length; li++) { const l = this.L[li]; if (l.some) continue; const [, a0, b0, c0, e, m0] = l.rg, a = a0 * k1, b = b0 * k1, m = m0 ? m0 * k1 : 1e9, c2 = e ? c0 : c0 * k1 / q, { cC, cA, cB, niveis } = l, nc = cC.length, max3 = e && niveis[3], den = l.arb ? dens : 1; cont[0] = cont[1] = cont[2] = cont[3] = 0; let tem = 0; for (let k = 0; k < nc; k++) { const d = D[cC[k]]; let n = 9; if (d >= 0) { n = d < a ? 0 : d < b ? 1 : d < c2 ? d < m ? 2 : 3 : max3 ? 3 : 9; if (n < 9) { if (niveis[n]) { cont[n] += Math.ceil((cB[k] - cA[k]) * den); tem = 1; } else n = 9; } } lv[k] = n; } if (!tem) continue;
        for (let n = 0; n < 4; n++) if (cont[n]) { const s = li * 4 + n; lista[s] = pos[n] = w; w += cont[n]; ord[n].push(s, cont[n]); }
        const i0 = l.i0; for (let k = 0; k < nc; k++) { const n = lv[k]; if (n > 3) continue; let p = pos[n]; for (let i = i0 + cA[k], f = i + Math.ceil((cB[k] - cA[k]) * den); i < f; i++) lista[p++] = i; pos[n] = p; } }
      for (let n = 0; n < 4; n++) for (let k = 0; k < ord[n].length; k += 2) { const s = ord[n][k], l = this.L[s >> 2]; ve.poe(fx[s * 2], fx[s * 2 + 1], ord[n][k + 1]); if (n < 2 ? !l.semSombra : longe && !l.arb) so.poe(fx[s * 2], fx[s * 2 + 1], ord[n][k + 1]); } this.fim = w; this.sobe(); }
    sobe() { const p = rend.properties.get(this.tV); if (!p.__webglTexture) { this.tV.needsUpdate = true; return; } rend.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture); poeAl(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, Math.ceil(this.fim / W), gl.RED_INTEGER, gl.UNSIGNED_INT, this.lista, 0); }
    // muda uma cópia só (a casa em que se entra some por fora)
    muda(l, i) { const p = rend.properties.get(this.tI); if (!p.__webglTexture) return; const M = l.M, q = i * 16, k = l.i0 + i, d = new Float32Array([M[q], M[q + 4], M[q + 8], M[q + 12], M[q + 1], M[q + 5], M[q + 9], M[q + 13], M[q + 2], M[q + 6], M[q + 10], M[q + 14], l.C[i * 3], l.C[i * 3 + 1], l.C[i * 3 + 2], 0]); rend.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture); poeAl(); gl.texSubImage2D(gl.TEXTURE_2D, 0, (k & 255) * 4, k >> 8, 4, 1, gl.RGBA, gl.FLOAT, d, 0); }
  }
  const poeAl = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); };

  // ---------- pedaços fixos ----------
  const fru = new T3.Frustum(), mx = new T3.Matrix4();
  class Bloco {
    // pecas: [{nv, ni, pega, x, y, z, r, ate}] ate: distância máxima em que aparece (0 = sempre)
    constructor(pecas) { const { g, faixas, m } = junta(pecas); this.g = g; this.dados = m; this.p = pecas.map((q, i) => ({ x: q.x, y: q.y, z: q.z, r: q.r, det: q.det, ate: q.ate || 0, o: faixas[i][0], c: faixas[i][1], d: 0, on: 1 })); this.ord = this.p.slice(); this.ve = new Ordem(pecas.length); this.sombra = 300; }
    liga(mat, matS, sombra) { const m = this.m = malha(this.g, mat, matS); m.castShadow = sombra; m.onBeforeRender = (r, s, cam) => this.junta(cam, 0); m.onAfterRender = () => this.ve.unicas(); if (sombra) { m.onBeforeShadow = (r, o, c, cs) => this.junta(cs, 1); m.onAfterShadow = () => this.ve.unicas(); } return m; }
    longe(x, y, z, q, sombra, fim = 1e9) { this.sombra = sombra; for (const p of this.p) { p.d = Math.hypot(p.x - x, p.y - y, p.z - z) - p.r; p.on = p.d < (p.ate ? p.ate * q : fim); } this.ord.sort((a, b) => a.d - b.d); }
    junta(cam, so) { const v = this.ve; v.zera(); fru.setFromProjectionMatrix(mx.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const F = fru.planes; for (const p of this.ord) { if (!p.on || so && p.d > this.sombra) continue; let k = 0; for (; k < 6; k++) { const n = F[k].normal; if (n.x * p.x + n.y * p.y + n.z * p.z + F[k].constant < -p.r) break; } if (k == 6) v.poe(p.o, p.c, 1); } }
  }
  // células da cidade viram pedaços com centro e raio: [ruas e construções, pichações]
  function pedacos(celulas) { const cid = [], pix = []; for (const c of CIDADE.celulas.values()) { if (!c.b.ni) continue; const P = c.b.P, n = c.b.nv * 3; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) { const e = i % 3, v = P[i]; if (v < a[e]) a[e] = v; if (v > b[e]) b[e] = v; } (c.nivel == 'pixo' ? pix : cid).push({ nv: c.b.nv, ni: c.b.ni, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, det: c.nivel == 'det', ate: c.nivel == 'pixo' ? 640 : c.nivel == 'det' ? 330 : 0, pega: () => { const q = c.b; c.b = null; return q; } }); } return [cid, pix]; }
  // pedaços que já vieram juntos da cidade guardada: as tabelas já estão na placa de vídeo. o: {p, nv, ni}, b(k): tabela da placa
  class Pronto extends Bloco {
    constructor(o, b) { super([]); const g = this.g = new T3.BufferGeometry(), at = (k, tipo, tam, bytes, n, norm) => { const a = new T3.GLBufferAttribute(b(k), tipo, tam, bytes, n); a.normalized = !!norm; return a; }, F = 5126, n = at('N', 5120, 4, 1, o.nv, 1); g.setAttribute('position', at('P', F, 3, 4, o.nv)); g.setAttribute('normal', n); g.setAttribute('aN', n); g.setAttribute('aU', at('U', F, 2, 4, o.nv)); g.setAttribute('aC', at('C', 5121, 4, 1, o.nv, 1)); g.setIndex(at('I', 5125, 1, 4, o.ni)); g.setDrawRange(0, 0); g.boundingSphere = new T3.Sphere(new T3.Vector3(), 1e6);
      this.p = o.p; this.ord = o.p.slice(); this.ve = new Ordem(o.p.length); }
  }
  // ---------- relevo: cada pedaço escolhe um de quatro níveis de detalhe ----------
  class Relevo extends Bloco {
    constructor(peds, idx) { super([]); const nv = peds[0].P.length / 3, ni = idx.reduce((a, l) => a + l.length, 0), P = new Float32Array(peds.length * nv * 3), N = new Int8Array(peds.length * nv * 4), I = new Uint32Array(peds.length * ni); let i = 0; peds.forEach((q, k) => { P.set(q.P, k * nv * 3); N.set(q.N, k * nv * 4); q.P = q.N = null; q.fx = idx.map(l => { const o = i, b = k * nv; for (let e = 0; e < l.length; e++) I[i++] = l[e] + b; return [o, l.length]; }); });
      const g = this.g = new T3.BufferGeometry(); g.setAttribute('position', solta(new T3.BufferAttribute(P, 3))); g.setAttribute('normal', solta(new T3.BufferAttribute(N, 4, true))); g.setIndex(solta(new T3.BufferAttribute(I, 1))); g.setDrawRange(0, 0); g.boundingSphere = new T3.Sphere(new T3.Vector3(), 1e6); this.p = peds; this.ord = peds.slice(); this.ve = new Ordem(peds.length); this.sombra = 1400; }
    poe(fim = 1e9) { for (const q of this.p) { const f = q.fx[q.n]; q.on = q.d < fim; q.o = f[0]; q.c = f[1]; } this.ord.sort((a, b) => a.d - b.d); }
  }
  // ---------- detalhe miúdo de longe ----------
  // Reordena os triângulos de uma malha parada, dos pedaços maiores para os menores: de longe basta desenhar o começo da lista.
  // Um pedaço (caixa, cano, cadeira) só sai quando ocuparia menos de ~2 pontos da tela; o que está dentro do lote (interior), menos de ~5.
  // A ordem dentro de cada tamanho é a original, então o que foi desenhado por cima continua por cima.
  const FAIXAS = 40, faixa = t => Math.max(0, Math.min(FAIXAS - 1, Math.floor(4 * Math.log2(t / .01))));
  function detalha(g, hw, hd) {
    const P = g.attributes.position.array, I = g.index.array, nv = g.attributes.position.count, pai = new Int32Array(nv), B = new Float32Array(nv * 6), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
    for (let i = 0; i < nv; i++) { pai[i] = i; B[i * 6] = B[i * 6 + 1] = B[i * 6 + 2] = 1e9; B[i * 6 + 3] = B[i * 6 + 4] = B[i * 6 + 5] = -1e9; }
    for (let t = 0; t < I.length; t += 3) { const a = raiz(I[t]); pai[raiz(I[t + 1])] = a; pai[raiz(I[t + 2])] = a; }
    for (let i = 0; i < nv; i++) { const o = raiz(i) * 6; for (let e = 0; e < 3; e++) { const v = P[i * 3 + e]; if (v < B[o + e]) B[o + e] = v; if (v > B[o + 3 + e]) B[o + 3 + e] = v; } }
    const F = new Uint8Array(I.length / 3), n = new Uint32Array(FAIXAS);
    for (let t = 0; t < I.length; t += 3) { const o = raiz(I[t]) * 6, d = Math.hypot(B[o + 3] - B[o], B[o + 4] - B[o + 1], B[o + 5] - B[o + 2]), dentro = B[o] > .6 - hw && B[o + 3] < hw - .6 && B[o + 2] > .6 - hd && B[o + 5] < hd - .6, f = faixa(d / (dentro ? 5 : 2)); F[t / 3] = f; n[f] += 3; }
    const cum = new Uint32Array(FAIXAS), pos = new Uint32Array(FAIXAS); for (let f = FAIXAS - 1, s = 0; f >= 0; f--) { pos[f] = s; s += n[f]; cum[f] = s; }
    const J = I.slice(); for (let t = 0; t < J.length; t += 3) { let k = pos[F[t / 3]]; I[k] = J[t]; I[k + 1] = J[t + 1]; I[k + 2] = J[t + 2]; pos[F[t / 3]] = k + 3; }
    g.userData.longe = cum; return g;
  }
  // t: tamanho em metros de um ponto da tela na distância em que a malha está
  const corta = (g, t) => g.setDrawRange(0, t > .01 ? g.userData.longe[faixa(t)] : Infinity);

  return { detalha, corta, ligar, solta: g => { for (const a of [...Object.values(g.attributes), g.index]) if (a && a.usage != T3.DynamicDrawUsage) solta(a); return g; }, Lote, Bloco, Pronto, pedacos, Relevo, noVs, get md() { return !!md; } };
})();
