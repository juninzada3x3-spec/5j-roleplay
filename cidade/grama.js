// Grama de verdade perto da câmera: lâminas em 3D que nascem só onde o desenho do chão é relva, nunca em caminho, calçada, banco, água ou casa.
// O chão em volta é dividido em quadrados de 75 cm. O processador só descobre onde pode nascer (altura, inclinação e o que tem por cima); a placa de vídeo decide lâmina por lâmina com as mesmas máscaras do terreno (cidade/app.js), para a cor e o contorno baterem com o chão.
var GRAMA = (() => {
  const { altura, RIOS, L } = TERRENO, { floor, hypot, max, min, sqrt, abs, tan } = Math, CEL = .75, H = CEL * .5;
  // raio em metros: [lâminas por quadrado perto, longe, distância em que troca]
  const PLANO = { 0: [0, 0, 0], 8: [110, 44, 3.6], 13: [200, 72, 5], 16: [300, 104, 6], 22: [380, 130, 7.4] }, NP = 380, NL = 130;
  let O = null, raio = 0, plano = PLANO[0], NG = 0, perto = null, longe = null, ligada = 0;
  // um quadrado do anel: que quadrado do mapa é, altura, inclinação, quando nasceu, sorte e onde nasce (16 pedacinhos; 65536 = gramado de praça, sem as manchas do terreno)
  let KI, KJ, Y, SX, SZ, NA, SE, MA, PE, fila = [], AN = Array.from({ length: 40 }, () => []), ui = 1e9, uj = 1e9, t0 = performance.now(), mexeu = 1, uC = new Float64Array(14);
  const agora = () => (performance.now() - t0) / 1000, U = { gra: { value: null }, gr2: { value: null }, pisa: { value: null } };
  // ---------- onde pode ----------
  // de 8 em 8 m: tem alguma relva aqui? (fora de cidade e de barro). Sai das máscaras do terreno, que existem tanto na montagem quanto na volta do cofre
  let MP = null, NM = 0; function mapa(D, n) { NM = n >> 1; MP = new Uint8Array(NM * NM); for (let j = 0; j < NM; j++) for (let i = 0; i < NM; i++) { const o = (j * 2 * n + i * 2) * 4, p = o + n * 4; if (D[o] < 150 && D[o + 1] < 165 || D[o + 4] < 150 && D[o + 5] < 165 || D[p] < 150 && D[p + 1] < 165 || D[p + 4] < 150 && D[p + 5] < 165) MP[j * NM + i] = 1; } }
  const relva = (x, z) => MP[max(0, min(NM - 1, z / 8 | 0)) * NM + max(0, min(NM - 1, x / 8 | 0))], temRelva = (x, z) => !MP || relva(x, z) || relva(x - 6, z) || relva(x + 6, z) || relva(x, z - 6) || relva(x, z + 6);
  // trechos de rio por quadrado de 32 m
  let RI = null; const rios = () => { RI = new Map(); for (const { c } of RIOS) for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], w = max(a[3], b[3]) + 3; for (let u = floor((min(a[0], b[0]) - w) / 32); u <= floor((max(a[0], b[0]) + w) / 32); u++) for (let v = floor((min(a[1], b[1]) - w) / 32); v <= floor((max(a[1], b[1]) + w) / 32); v++) { const k = u * 512 + v; let l = RI.get(k); if (!l) RI.set(k, l = []); l.push(a, b); } } };
  const noRio = (x, y, z) => { const l = RI.get(floor(x / 32) * 512 + floor(z / 32)); if (l) for (let i = 0; i < l.length; i += 2) { const a = l[i], b = l[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if (y < a[2] + (b[2] - a[2]) * t + .15 && hypot(x - a[0] - dx * t, z - a[1] - dz * t) < a[3] + (b[3] - a[3]) * t + 3) return true; } return false; };
  // piscina e lago: a pergunta completa (ILHAS5J.poca) só nos quadrados de 32 m que têm água por perto
  let AG = null, nAg = -1; const naAgua = (x, y, z) => { const I = window.ILHAS5J; if (!I) return false; const l = I.POCAS, n = l.length + CIDADE.aguas.length; if (n != nAg) { nAg = n; AG = new Set(); for (const [q, r] of [...l.map(q => [q, 1 + max(hypot(q.a0, q.b0), hypot(q.a1, q.b1), hypot(q.a0, q.b1), hypot(q.a1, q.b0))]), ...CIDADE.aguas.map(q => [q, max(q.rx, q.rz)])]) for (let u = floor((q.x - r) / 32); u <= floor((q.x + r) / 32); u++) for (let v = floor((q.z - r) / 32); v <= floor((q.z + r) / 32); v++) AG.add(u * 512 + v); } return AG.has(floor(x / 32) * 512 + floor(z / 32)) && !!I.poca(x, y, z); };
  let PY = 0; function ponto(x, z) { const g = SOLIDOS.gramado(x, z), y = altura(x, z), t = g > y - .02 ? 2 : 1; PY = t > 1 ? g : y; return PY < .9 || FISICA.piso(x, PY + .9, z) > PY + .012 || noRio(x, PY, z) || naAgua(x, PY, z) ? 0 : t; }
  function calcula(k) { PE[k] = 0; const i = KI[k], j = KJ[k], x = (i + .5) * CEL, z = (j + .5) * CEL, a0 = MA[k], y0 = Y[k]; MA[k] = 0; if (x < 8 || z < 8 || x > L - 8 || z > L - 8) return; const lawn = SOLIDOS.gramado(x, z) > 0; if (!lawn && !temRelva(x, z) && !(SOLIDOS.gramado(x - H, z - H) > 0 || SOLIDOS.gramado(x + H, z + H) > 0 || SOLIDOS.gramado(x + H, z - H) > 0 || SOLIDOS.gramado(x - H, z + H) > 0)) return;
    // os quatro cantos e o meio: se todos servem, o quadrado inteiro serve
    const t = ponto(x, z), y = PY, a = ponto(x - H, z - H), ya = PY, b = ponto(x + H, z - H), yb = PY, c = ponto(x - H, z + H), yc = PY, d = ponto(x + H, z + H), yd = PY, q = t || a || b || c || d; if (!q) return;
    let m = 65535, h = y; if (t != q || a != q || b != q || c != q || d != q) { m = 0; h = 0; let n = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) if (ponto(x + (u - 1.5) * CEL / 4, z + (v - 1.5) * CEL / 4) == q) { m |= 1 << v * 4 + u; h += PY; n++; } if (!m) return; h /= n; }
    // na beirada de um degrau a inclinação medida nos cantos não vale: usa a do terreno, e o gramado de praça é plano
    let sx, sz; if (m == 65535) { sx = (yb + yd - ya - yc) / (4 * H); sz = (yc + yd - ya - yb) / (4 * H); } else if (q > 1) sx = sz = 0; else { sx = (altura(x + H, z) - altura(x - H, z)) / CEL; sz = (altura(x, z + H) - altura(x, z - H)) / CEL; h = y; if (t != 1) h = altura(x, z); } if (hypot(sx, sz) > .85) return;
    Y[k] = h; SX[k] = sx; SZ[k] = sz; MA[k] = m + (q > 1 ? 65536 : 0); let s = i * 374761393 + j * 668265263 | 0; s = Math.imul(s ^ s >>> 13, 1274126177); SE[k] = ((s ^ s >>> 16) >>> 0) / 4294967296; if (a0 != MA[k] || abs(y0 - h) > .02) NA[k] = agora(); mexeu = 1; }
  // ---------- anel em volta da câmera ----------
  function refila(ci, cj, p) { const i0 = ci - (NG >> 1), j0 = cj - (NG >> 1), abertos = SOLIDOS.novos, R2 = (raio + 1.2) ** 2; ui = ci; uj = cj; fila.length = 0;
    // bloco de casas que acabou de abrir perto daqui: os quadrados dele são conferidos de novo (casa, piscina e gramado de quintal só existem depois que o bloco abre)
    const re = abertos.splice(0).map(([a, b]) => [a * 32 - 14, b * 32 - 14, a * 32 + 46, b * 32 + 46]).filter(q => q[2] > i0 * CEL && q[0] < (i0 + NG) * CEL && q[3] > j0 * CEL && q[1] < (j0 + NG) * CEL);
    for (let j = j0; j < j0 + NG; j++) for (let i = i0; i < i0 + NG; i++) { const k = (j % NG + NG) % NG * NG + (i % NG + NG) % NG, x = (i + .5) * CEL, z = (j + .5) * CEL; if (KI[k] != i || KJ[k] != j) { KI[k] = i; KJ[k] = j; MA[k] = 0; PE[k] = 1; } else if (!PE[k]) for (const q of re) if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) { PE[k] = 1; break; } if (PE[k]) { const d2 = (x - p.x) ** 2 + (z - p.z) ** 2; if (d2 < R2) AN[min(39, sqrt(d2) / CEL | 0)].push(k); } }
    for (let a = 39; a >= 0; a--) { for (const k of AN[a]) fila.push(k); AN[a].length = 0; } mexeu = 1; } // os mais perto ficam no fim da fila, que é de onde ela anda
  // ---------- desenho ----------
  function geometria(n, fino) { const T = O.T3, g = new T.InstancedBufferGeometry(), B = [], R = [], I = [], r = TERRENO.sorteio(77); for (let i = 0; i < n; i++) { const x = r() - .5, z = r() - .5, a = r(), b = r(), o = B.length / 4; for (const [l, t] of fino ? [[-1, 0], [1, 0], [0, 1]] : [[-1, 0], [1, 0], [-.78, .5], [.78, .5], [0, 1]]) { B.push(x, z, l, t); R.push(a, b, i); } I.push(o, o + 1, fino ? o + 2 : o + 3); if (!fino) I.push(o, o + 3, o + 2, o + 2, o + 3, o + 4); }
    // Três camadas após a lâmina 200. A máscara 4x4 exclui os obstáculos.
    // O desenho dos perfis leves termina antes das camadas.
    if (!fino) {
      const indices = [];
      for (let nivel=1; nivel<=3; nivel++) for (let z=0; z<4; z++) for (let x=0; x<4; x++) {
        const o=B.length/4;
        for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
          B.push((x+.5)/4-.5,(z+.5)/4-.5,u/8,v/8);
          R.push(.33,.71,-nivel);
        }
        indices.push(o,o+1,o+2,o,o+2,o+3);
      }
      I.splice(200*9,0,...indices);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(B.length / 4 * 3), 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 4)); g.setAttribute('aR', new T.Float32BufferAttribute(R, 3)); g.setIndex(I); return g; }
  function liga(o) { O = o; rios(); const T = O.T3; U.gra.value = new T.Vector4(0, 1, 0, 0); U.gr2.value = new T.Vector4(0, 0, 0, 0); U.pisa.value = new T.Vector4(0, -99, 0, 0); const m = O.material('lamina', { side: T.DoubleSide }), faz = (n, f) => { const q = new T.Mesh(geometria(n, f), m); q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; q.visible = false; q.renderOrder = .5; for (const k of ['iP', 'iS']) { const a = new T.InstancedBufferAttribute(new Float32Array(4096 * 4), 4); a.setUsage(T.DynamicDrawUsage); q.geometry.setAttribute(k, a); } O.cena.add(q); return q; }; perto = faz(NP, 0); longe = faz(NL, 1); ligada = 1; const r = raio; raio = -1; perfil(r); }
  function perfil(r, px = .62) { if (U.gra.value) U.gra.value.y = px; if (r == raio) return; raio = r; if (!ligada) return; plano = PLANO[r] || PLANO[16]; perto.visible = longe.visible = false; NG = r ? 2 * Math.ceil(r / CEL) + 4 : 0; const n = NG * NG; [KI, KJ, MA] = [0, 0, 0].map(() => new Int32Array(n).fill(-1e9)); MA.fill(0);[Y, SX, SZ, NA, SE] = [0, 0, 0, 0, 0].map(() => new Float32Array(n)); PE = new Uint8Array(n); ui = 1e9; fila.length = 0; if (!r) return;
    U.gra.value.x = r; U.gr2.value.set(plano[2] - 1.9, plano[2] - .7, plano[1], 0); for (const [q, v] of [[perto, plano[0] * 9 + (plano[0]>200 ? 288 : 0)], [longe, plano[1] * 3]]) { q.geometry.setDrawRange(0, v); q.geometry.instanceCount = 0; } }
  function esconde() { if (perto) perto.visible = longe.visible = false; }
  function quadro(dentro) { if (!ligada || !raio) return; const cam = O.cam, p = cam.position; if (dentro || p.x < 0 || p.z < 0 || p.x > L || p.z > L || p.y - altura(p.x, p.z) > raio + 8) { esconde(); mexeu = 1; return; }
    const ci = floor(p.x / CEL), cj = floor(p.z / CEL); if (ci != ui || cj != uj || SOLIDOS.novos.length) refila(ci, cj, p);
    // no máximo uns 0,3 ms por quadro, do mais perto para o mais longe. Não abre bloco de colisão: quem abre é a física, quando alguém chega perto
    if (fila.length) { const a = FISICA.abrir, c0 = performance.now(); FISICA.abrir = null; try { do { calcula(fila.pop()); if (fila.length) calcula(fila.pop()); } while (fila.length && performance.now() - c0 < .25); } finally { FISICA.abrir = a; } }
    const t = agora(), W = cam.matrixWorld.elements, e = O.pe(), P = U.pisa.value; U.gra.value.z = t; P.set(e[0], e[1], e[2], e[3]);
    let igual = !mexeu; for (let i = 0; i < 13; i++) { const v = i < 12 ? W[i < 3 ? i : i < 6 ? i + 1 : i < 9 ? i + 2 : i + 3] : cam.fov * cam.aspect; if (uC[i] != v) { uC[i] = v; igual = false; } } if (igual) return; mexeu = 0;
    // só os quadrados que a câmera vê entram na lista
    const tv = tan(cam.fov * Math.PI / 360), th = tv * cam.aspect, cv = 1 / sqrt(1 + tv * tv), sv = tv * cv, ch = 1 / sqrt(1 + th * th), sh = th * ch, R2 = (raio + .5) ** 2, T2 = plano[2] ** 2, A = perto.geometry.attributes, B = longe.geometry.attributes, a = A.iP.array, a2 = A.iS.array, b = B.iP.array, b2 = B.iS.array; let na = 0, nb = 0;
    for (let k = 0; k < MA.length; k++) { const m = MA[k]; if (!m) continue; const x = (KI[k] + .5) * CEL, z = (KJ[k] + .5) * CEL, y = Y[k], dx = x - p.x, dy = y + .08 - p.y, dz = z - p.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > R2) continue; const f = -(dx * W[8] + dy * W[9] + dz * W[10]); if (f < -.7 || abs(dx * W[0] + dy * W[1] + dz * W[2]) * ch - f * sh > .7 || abs(dx * W[4] + dy * W[5] + dz * W[6]) * cv - f * sv > .7) continue; const v = d2 < T2, o = (v ? na++ : nb++) * 4, q = v ? a : b, r = v ? a2 : b2; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = NA[k]; r[o] = SX[k]; r[o + 1] = SZ[k]; r[o + 2] = SE[k]; r[o + 3] = m; }
    for (const [q, n, G] of [[perto, na, A], [longe, nb, B]]) { q.visible = n > 0; q.geometry.instanceCount = n; if (n) for (const k of [G.iP, G.iS]) { k.clearUpdateRanges(); k.addUpdateRange(0, n * 4); k.needsUpdate = true; } } }
  // ---------- sombreador ----------
  // gra: raio, largura mínima em pontos da tela, hora, sobra. gr2: entre x e y somem as lâminas que só existem de perto (da z em diante). pisa: pé de quem joga e a folga em volta
  const VARS = `attribute vec4 aB;attribute vec3 aR;attribute vec4 iP;attribute vec4 iS;uniform vec4 gra;uniform vec4 gr2;uniform vec4 pisa;uniform float pxA;uniform sampler2D tR;uniform sampler2D tM;uniform sampler2D tO;`;
  const NASCE = `vec3 objectNormal=vec3(0.,1.,0.),pf=iP.xyz;vC=vec4(0.);{float v=floor(iS.z*4.)*1.5708,c=cos(v),s=sin(v);vec2 q=vec2(aB.x*c-aB.y*s,aB.x*s+aB.y*c);int m=int(iS.w+.5);ivec2 u=clamp(ivec2(floor((q+.5)*4.)),0,3);q*=${CEL};vec3 ra=vec3(iP.x+q.x,iP.y+dot(q,iS.xy),iP.z+q.y);pf=ra;float d=distance(ra,cameraPosition);
    if(((m>>(u.x+u.y*4))&1)==1&&d<gra.x){vec4 A=textureLod(tR,ra.xz/13.,0.),B=textureLod(tR,ra.xz/71.+.3,0.),F=textureLod(tR,ra.xz/310.,0.);vec2 op=textureLod(tO,ra.xz/${L}.,0.).rg;vec3 h=fract(vec3(aR.x*7.31+iS.z*3.7,aR.y*5.13+iS.z*2.9,aR.x*3.7+aR.y*2.3+iS.z*5.1));float tufo=smoothstep(.42,.70,A.g*.5+B.r*.5),den=1.,al=.050+.045*h.x+.020*tufo;
      if(m<65536){float eg=textureLod(tR,ra.zx/2.9,0.).g;vec4 mk=textureLod(tM,(ra.xz+(A.gb-.5)*6.+(B.gb-.5)*9.)/${L}.,0.);float w=smoothstep(.12,.62,mk.b+(A.r-.5)*.3);den=(1.-smoothstep(.04,.36,mk.r+(A.r-.5)*.12*step(.02,mk.r)))*(1.-smoothstep(.10,.38,mk.g+(A.r-.5)*.30+(eg-.5)*.12))*(1.-smoothstep(.10,.34,op.g))*smoothstep(1.,1.9,ra.y)*mix(1.,.26,w)*(1.-smoothstep(.5,.85,length(iS.xy)));al=mix(.060,.140,h.x*h.x)+.085*tufo*h.x+.05*w*h.z;}
      if(aR.z<0.){
        float cam=-aR.z/3., fade=1.-smoothstep(2.2,4.2,d);
        vec2 canto=vec2(aB.z*c-aB.w*s,aB.z*s+aB.w*c)*${CEL};
        vec2 xy=ra.xz+canto;
        float toque=(1.-smoothstep(.04,max(.05,pisa.w),distance(xy,pisa.xz)))*step(abs(ra.y-pisa.y),.6);
        float idade=clamp((gra.z-iP.w)*2.2,0.,1.);
        float alt=cam*min(.048,al*.43)*fade*idade*(1.-toque*.93);
        if(den>.32 && fade*idade>.01){
          pf=ra+vec3(canto.x,dot(canto,iS.xy)+alt,canto.y);
          objectNormal=normalize(vec3(-iS.x,1.,-iS.y));
          vC=vec4(relva(A,B,F)*mix(.75,1.12,cam)*mix(1.,op.r,.72),-cam);
        }
      }else if(h.y<den){float mato=step(aR.z,gr2.z-.5),som=smoothstep(gra.x,gra.x*.68,d)*smoothstep(.20,.60,d)*mix(1.-smoothstep(gr2.x,gr2.y,d),1.,mato),k=clamp((gra.z-iP.w)*2.2,0.,1.);al*=som*k*(2.-k);
        if(al>.003){float t=aB.w,a=fract(aR.x*7.31+aR.y+iS.z)*6.28318;vec2 di=vec2(cos(a),sin(a)),ol=normalize(ra.xz-cameraPosition.xz),pp=vec2(-ol.y,ol.x),la=vec2(-di.y,di.x);la=normalize(la+pp*sign(dot(la,pp))*.45);
          float cu=(.18+.62*h.z)*al,lg=max((.0042+.0022*h.y)*mix(1.,1.45,smoothstep(gr2.x,gr2.y,d)),d*pxA*gra.y*.5)*aB.z;
          vec2 ve=((textureLod(tR,ra.xz/21.+tempo*vec2(.041,.027),0.).rg-.5)*.75+(textureLod(tR,ra.xz/3.1+tempo*vec2(.13,.09),0.).gr-.5)*.30)*al;
          vec2 fo=ra.xz-pisa.xz;float l=length(fo),am=(1.-smoothstep(pisa.w*.35,pisa.w,l))*step(abs(ra.y-pisa.y),.6);ve+=fo/max(l,.05)*al*am*.95;
          pf=ra+vec3((di.x*cu+ve.x)*t*t+la.x*lg,al*t*(1.-.20*t)*(1.-.62*am)-.010,(di.y*cu+ve.y)*t*t+la.y*lg);objectNormal=normalize(vec3(-iS.x,1.,-iS.y)+vec3(di.x,0.,di.y)*.34*t+vec3(la.x,0.,la.y)*aB.z*.20);
          vC=vec4(relva(A,B,F)*mix(vec3(.84,.88,.86),vec3(1.20,1.16,1.02),h.z)*mix(vec3(1.),vec3(1.42,1.16,.74),step(.90,h.x))*mix(1.,op.r,.72)*1.1,t);}}}}`;
  const tece = v => v.replace('#include <beginnormal_vertex>', NASCE);
  return { mapa, liga, perfil, quadro, esconde, tece, U, VARS, info: () => ({ raio, NG, fila: fila.length, cheios: MA ? MA.reduce((s, v) => s + (v > 0), 0) : 0, perto: perto?.geometry.instanceCount, longe: longe?.geometry.instanceCount, vista: !!perto?.visible }) };
})();
