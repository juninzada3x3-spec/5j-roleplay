// Veículos no mundo: física por classe, batidas, suspensão, luzes, painel, portas e cópia dos que outros dirigem.
// Danos visuais por instância. As malhas do catálogo são compartilhadas.
var IMPACTOS = (() => {
  const T = THREE, cache = new WeakMap();
  // Cada ilha de triângulos unida por arestas pertence a uma janela.
  function paineis(g) {
    if (cache.has(g)) return cache.get(g);
    const p = g.attributes.position, I = g.index.array, ids = [], pontos = new Map();
    const pai = Array.from({length:p.count},(_,i)=>i);
    function raiz(i) {
      while (pai[i]!==i) { pai[i]=pai[pai[i]]; i=pai[i]; }
      return i;
    }
    for (let i=0;i<p.count;i++) {
      const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*10000)).join(',');
      if (!pontos.has(k)) pontos.set(k,i);
      ids.push(pontos.get(k));
    }
    const arestas = new Map();
    for (let i=0;i<I.length;i+=3) {
      for (let j=0;j<3;j++) {
        const a=ids[I[i+j]], b=ids[I[i+(j+1)%3]], k=a<b?a+':'+b:b+':'+a;
        if (arestas.has(k)) pai[raiz(I[i])]=raiz(arestas.get(k));
        else arestas.set(k,I[i]);
      }
    }
    const r=pai.map((_,i)=>raiz(i));
    cache.set(g,r);
    return r;
  }
  function raio(v,O,D,ate) {
    const V=v.V, r=new T.Raycaster(O,D,0,ate), hits=[];
    V.g.updateWorldMatrix(true,true);
    for (const o of Object.values(V.pt)) {
      if (o.userData.roda) continue;
      for (const x of o.children) if (x.isMesh && x.geometry.attributes.aG) x.raycast(r,hits);
    }
    return hits.sort((a,b)=>a.distance-b.distance)[0];
  }
  function acerto(r) {
    const V=r.veic.V;
    if (!V?.pt || !r.dir || !r.fim) return;
    const distancia=Number.isFinite(r.s) ? r.s : 4;
    const O=r.fim.clone().addScaledVector(r.dir,-distancia);
    const h=raio(r.veic,O,r.dir,distancia+(r.sid!=null ? .02:1.5));
    if (!h) return;
    const x=h.object, k=Object.keys(V.pt).find(k=>V.pt[k]===x.parent);
    if (!k) return;
    const id=x.renderOrder===7?paineis(x.originalVidro || x.geometry)[h.face.a]:-1;
    const p=x.worldToLocal(h.point.clone()), n=h.face.normal.clone();
    if (n.clone().transformDirection(x.matrixWorld).dot(r.dir)>0) n.negate();
    return [k,id,...[...p.toArray(),...n.toArray()].map(a=>+a.toFixed(4))];
  }
  function pneu(o,queda,R,rot) {
    if (!queda && !o.borracha) return;
    if (!o.borracha) {
      const x=o.children.find(x=>x.isMesh && x.geometry.attributes.aG);
      if (!x) return;
      const g=x.geometry, p=g.attributes.position.array, mat=g.attributes.aG.array, indices=[];
      for (let i=0;i<p.length;i+=3) {
        const tipo=mat[i/3*4], raio=Math.hypot(p[i+1],p[i+2]);
        if (tipo===4 || (tipo===18 && raio>R*.97)) indices.push(i);
      }
      o.borracha={x,g,indices};
      x.geometry=g.clone();
    }
    const {x,g,indices}=o.borracha;
    if (!queda) { x.geometry.dispose(); x.geometry=g; o.borracha=null; return; }
    const A=g.attributes.position.array, P=x.geometry.attributes.position, B=P.array;
    const c=Math.cos(rot), s=Math.sin(rot), h=queda/o.scale.y;
    for (const i of indices) {
      const y=A[i+1], z=A[i+2], altura=y*c-z*s;
      const f=Math.max(0,Math.min(1,(Math.hypot(y,z)/R-.77)/.23));
      const achatado=Math.max(0,h-R-altura)*f;
      B[i]=A[i]+Math.sign(A[i])*achatado*.36;
      B[i+1]=y+c*achatado;
      B[i+2]=z-s*achatado;
    }
    P.needsUpdate=true;
  }
  let disco, material;
  function limpa(V) {
    let ultimo;
    for (const x of V.danos || []) {
      if (x.originalVidro) {
        if (ultimo!==x.geometry) x.geometry.dispose(); ultimo=x.geometry; x.geometry=x.originalVidro; delete x.originalVidro;
      } else { x.removeFromParent(); x.dispose(); }
    }
    V.danos=[];
  }
  // VISUAL.junto concatena as peças na ordem do catálogo. Reutiliza os
  // índices já filtrados das janelas sem desenhar cada porta à distância.
  function vidroDistante(V) {
    const unico=V.inteira?.children.find(x=>x.renderOrder===7);
    if (!unico || !V.M?.partes) return;
    let base=0;
    const indices=[];
    for (const [k,q] of Object.entries(V.M.partes)) {
      if (!q.vi || q.gira) continue;
      const vidro=V.pt[k]?.children.find(x=>x.renderOrder===7);
      if (!vidro) return;
      for (const i of vidro.geometry.index.array) indices.push(base+i);
      base+=q.vi.attributes.position.count;
    }
    if (base!==unico.geometry.attributes.position.count) return;
    const filtrado=unico.geometry.clone();
    filtrado.setIndex(indices);
    for (const grupo of [V.inteira,V.longe]) {
      const x=grupo.children.find(q=>q.renderOrder===7);
      if (!x) continue;
      x.originalVidro=x.geometry; x.geometry=filtrado; V.danos.push(x);
    }
  }
  function aplica(v) {
    const V=v.V, d=v.d, chave=JSON.stringify([d.janelas,d.furos,d.am,d.vidrosBaixos || 0]);
    if (V.chDanos===chave) return;
    if (!V.danos) {
      const solta=V.solta;
      V.solta=()=>{ limpa(V); for(const o of V.rodas) pneu(o,0); solta(); };
    }
    limpa(V);
    AMASSA.aplica(v);
    V.chDanos=chave;
    if (!d.vidrosBaixos && !d.janelas?.length && !d.furos?.length) return;
    for (const [k,o] of Object.entries(V.pt)) {
      const quebra=new Set((d.janelas||[]).filter(m=>m[0]===k).map(m=>m[1]));
      const baixo=CATALOGO.vidroBaixo(d,k);
      if (baixo || quebra.size) for (const x of o.children) if (x.isMesh && x.renderOrder===7) {
        const g=x.geometry, I=g.index.array, ids=paineis(g), novo=[];
        if (!baixo) for(let i=0;i<I.length;i+=3) if (!quebra.has(ids[I[i]])) novo.push(I[i],I[i+1],I[i+2]);
        x.originalVidro=g; x.geometry=g.clone(); x.geometry.setIndex(novo); V.danos.push(x);
      }
      const furos=(d.furos||[]).filter(m=>m[0]===k);
      if (!furos.length) continue;
      disco ||= new T.CircleGeometry(.034,12);
      material ||= new T.MeshBasicMaterial({color:0x151214,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const manchas=new T.InstancedMesh(disco,material,furos.length), obj=new T.Object3D();
      furos.forEach((m,i)=>{
        const n=new T.Vector3(...m.slice(5)).normalize();
        obj.position.fromArray(m,2).addScaledVector(n,.003);
        obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
        obj.updateMatrix(); manchas.setMatrixAt(i,obj.matrix);
      });
      manchas.frustumCulled=false; o.add(manchas); V.danos.push(manchas);
    }
    if (d.vidrosBaixos || d.janelas?.length) vidroDistante(V);
  }
  return {aplica,pneu,acerto,raio};
})();
var VEICULOS = (() => {
  const T3 = THREE, { sin, cos, tan, min, max, abs, hypot, exp, PI, atan2, sign, floor } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, apr = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), ang = a => atan2(sin(a), cos(a)), mis = (a, b, t) => a + (b - a) * t;
  const L = new Map(); let cena, eu = null, onBatida = () => { }, onda = 0; const PERTO = 48, VE = 230;
  const altAgua = (x, z, t) => .10 * sin(x * .22 + t * 1.1) + .08 * sin(z * .31 - t * 1.4) + .05 * sin((x + z) * .55 + t * 2.1);
  const longe = v => !v.V || !v.g.visible; // sem desenho nesta tela: não anda sozinho, fica no último lugar que o servidor disse
  // outra pessoa entrou ou desceu: a porta daquele banco abre e fecha para quem está olhando. a própria pessoa já abre a dela em jogador.js; trocar de banco por dentro não abre nada
  function portaDe(v, a = {}, b = {}) { const eu5 = globalThis.JOGO?.sid; for (const i of new Set([...Object.keys(a), ...Object.keys(b)])) { const s = v.M.assentos[i], x = a[i], y = b[i]; if (!s || s.porta == null || x == y || x == eu5 && x || y == eu5 && y) continue; if (!(x && !Object.values(b).includes(x) || y && !Object.values(a).includes(y))) continue; const k = 'porta' + s.porta + (s.lado > 0 ? 'E' : 'D'); if (v.V.portas[k]) { (v.portaF ||= {})[k] = tempo + .6; v.ptAb = 1; } } }
  function poe(d) { let v = L.get(d.placa); const cat = CATALOGO.veiculos[d.m]; if (!cat) return; if (!v) { v = { placa: d.placa, m: d.m, cat, M: null, V: null, g: null, x: d.x, y: d.y, z: d.z, yaw: d.yaw, pitch: 0, roll: 0, v: 0, vl: 0, vy: 0, wy: 0, est: 0, gas: 0, fr: 0, mao: 0, rpm: 0, giraR: 0, inX: 0, inZ: 0, sus: 0, vsus: 0, porta: {}, chao: true, rot: 0, alvo: null, pinga: 0, lean: 0, marcha: 1, slip: 0 }; L.set(d.placa, v); } if (!longe(v)) portaDe(v, v.d.oc, d.oc); if (v.d && (v.d.vidrosBaixos||0)!==(d.vidrosBaixos||0) && v.V) {
      SOM.onde(v.x,v.y+1,v.z,12,'vidroEletrico',1,!!(v.d.vidrosBaixos & ~d.vidrosBaixos));
    } if (v.d && !v.d.pn) v.pnV = 0; v.d = d; if (!v.dirigindo) v.no = d.no || null; if (v.alvo && !d.dir) v.alvo = { ...v.alvo, t: 0, dt: 0, x: d.x, y: d.y, z: d.z, yaw: d.yaw, vx: 0, vz: 0, vy: 0, w: 0, ac: 0, v: 0, g: 0, f: 0 }; /* o motorista saiu: vai para onde ele deixou */ if (!v.dirigindo && (!v.alvo || longe(v)) && !(v.no && L.has(v.no[0])) && !(v.tEmp > performance.now()) && (hypot(d.x - v.x, d.z - v.z) > (cat.classe == 'barco' ? 2.6 : .5) || !v.V)) { v.x = d.x; v.y = d.y; v.z = d.z; v.yaw = d.yaw; v.assenta = 1; } if (v.V) enfeita(v); return v; }
  function tira(p) { const v = L.get(p); if (!v) return; if (v.V) v.V.solta(); L.delete(p); if (eu == v) eu = null; }
  // ---------- VIP: cores que mudam, aerofólio, altura, placa com nome ----------
  const cA = new T3.Color(), cB = new T3.Color(), corVip = (ef, w, t, c) => { const v = (w.vel ?? 1) * t; if (ef == 1) return c.setHSL(((v * .10) % 1 + 1) % 1, 1, .44); cA.set(w.cor1 || '#ff1f5a'); cB.set(w.cor2 || '#19c8ff'); if (ef == 2) return c.copy(cA).lerp(cB, .5 + .5 * sin(v * 1.6)); if (ef == 3) return c.copy(cA).multiplyScalar(.10 + .90 * (.5 + .5 * sin(v * 2.6))); if (ef == 4) return c.copy(Math.floor(v * 2.4) % 2 ? cB : cA); return c.copy(cA); };
  const AERO = new Map(); function aero(v, n) { const T = v.M.tampa, k = (v.chave || v.m) + ':' + n; if (!T || !n) return null; if (!AERO.has(k)) { const G = MODELOS, { PINT, PRETOB } = G.mats, { cx, haste, pano } = G.K, [y, z, w, teto] = T; G.novo(); G.dentro('corpo', () => { if (n == 4) { pano(18, 4, (u, q) => { const x = (u * 2 - 1) * w * .94; return [x, y + .005 + q * q * (teto ? .045 : .085) - x * x * .012 * q, z + (teto ? -.02 : .10) - q * (teto ? .24 : .17)]; }, PINT, { dois: 1 }); for (const s of [1, -1]) haste([s * w * .9, y, z + (teto ? -.12 : .02)], [s * w * .9, y + (teto ? .035 : .06), z - (teto ? .24 : .06)], .012, PINT, 6); } else if (n == 5) { const zc = z - .13; for (const [h, c, esp] of [[.43, .27, .030], [.27, .17, .022]]) FROTA3.asa(y + h, zc + (h < .3 ? .07 : 0), w * 1.14, c, PRETOB, .13, esp); for (const s of [1, -1]) { haste([s * w * .55, y - .03, z + .05], [s * w * .55, y + .43, zc], .022, PRETOB, 8); cx(s * w * 1.16, y + .30, zc, .020, .30, .36, PINT, { r: .007 }); } } else if (n == 1) pano(18, 5, (u, q) => { const x = (u * 2 - 1) * w; return [x, y - .01 + sin(q * PI * .5) * (teto ? .05 : .075) - x * x * .015, z + (teto ? -.02 : .04) - q * (teto ? .26 : .22)]; }, PINT, { dois: 1 }); else { const g = n == 3, h = g ? .34 : .17, c = g ? .34 : .24, l = w * (g ? 1.12 : 1.02), zc = z - (g ? .12 : .05); FROTA3.asa(y + h, zc, l, c, g ? PRETOB : PINT, g ? .16 : .10, g ? .040 : .032); for (const s of [1, -1]) { haste([s * w * .62, y - .03, z + .04], [s * w * .62, y + h - .015, zc], g ? .020 : .017, PRETOB, 8); cx(s * l, y + h - (g ? .10 : .05), zc, .018, g ? .20 : .11, c * 1.16, g ? PINT : PRETOB, { r: .007 }); } } }); AERO.set(k, VISUAL.geo(G.P.corpo.op)); } return AERO.get(k); }
  // cor do farol comprada na oficina: quente (original), branco, azulado, amarelo
  const d_farol = v => [null, [1, 1, 1], [.62, .80, 1.25], [1.15, .80, .16]][v.d.mods?.farol || 0];
  function vipVeste(v) { const original = v.d.vip, u = v.V.u;
    u.uBlack.value = original?.black ? 1 : 0;
    const w = original?.black ? {aero:original.aero,placa:original.placa} : original;
    if (w?.neon && w.neon !== 6) {
      const {neon1,neon2,neonVel}=CATALOGO.neonDe(w);
      v.coresNeon={cor1:neon1,cor2:neon2,vel:neonVel};
    } else v.coresNeon=null;
    v.vip = w && (w.rgb || w.liga || v.coresNeon || w.far > 1 || w.lant == 3 || w.luzi > 1) ? w : null; const om = v.d.mods || {}; u.uVip.value.set(w?.acab || [0, 5, 1, 2, 4][om.acab || 0], w?.far || 0, w?.lant || (om.lant ? 1 : 0), w?.seta || 0); { const c = original?.black ? [1,1,1] : d_farol(v); if (w?.far) u.uFar.value.set(w.farC || '#7fd4ff'); else if (c) { u.uVip.value.y = .7; u.uFar.value.setRGB(...c); } } u.uLan.value.set(w?.lantC || '#ff2f8f'); { const F = [[0, 0, 0, 0], [.02, .10, .42, 0], [.42, .02, .03, 0], [.02, .30, .08, 0], [.22, .03, .42, 0], [.50, .30, .03, 0], [.02, .02, .03, 1]][w?.filme || 0]; u.uFil.value.set(...F); } if (w?.luzi) corVip(0, w, 0, u.uInt.value); else u.uInt.value.setRGB(0, 0, 0); const na = w?.aero || om.aero || 0, g = na ? aero(v, na) : null; if (v.aeroM && v.aeroM.geometry != g) { v.aeroM.parent?.remove(v.aeroM); v.aeroM = null; } if (g && !v.aeroM) { const m = Object.values(v.V.pt).flatMap(o => o.children).find(o => o.isMesh && o.castShadow)?.material; if (m) { v.aeroM = new T3.Mesh(g, m); v.aeroM.castShadow = v.aeroM.receiveShadow = true; v.V.corpo.add(v.aeroM); } } const pl = w?.placa || v.placa; if (v.plaT !== pl) { if (v.plaT !== undefined || w?.placa) { u.uPlaca.value?.dispose(); u.uPlaca.value = VISUAL.placa(pl); } v.plaT = pl; } }
  function vipCores(v, t) { const w = v.vip, u = v.V.u; if (w.rgb) corVip(w.rgb, w, t, u.uPint.value); if (w.liga) corVip(w.liga, w, t + .8, u.uLiga.value); if (w.far > 1) { const q = u.uFar.value; if (w.far == 2) q.setHSL(((w.vel ?? 1) * t * .10) % 1, 1, .5); else { q.set(w.farC || '#7fd4ff'); q.multiplyScalar(w.far == 3 ? .25 + .75 * (.5 + .5 * sin((w.vel ?? 1) * t * 3)) : Math.floor(t * 9) % 2 && t % 1.2 < .8 ? 1.3 : .08); } } if (w.lant == 3) u.uLan.value.setHSL(((w.vel ?? 1) * t * .10 + .3) % 1, 1, .5); if (w.luzi > 1) corVip(w.luzi == 3 ? 1 : 2, w, t, u.uInt.value); if (v.coresNeon && v.neon) { corVip(w.neon, v.coresNeon, t + .4, v.neon.material.uniforms.c.value); } }
  const matNeon = () => new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.AdditiveBlending, uniforms: { c: { value: new T3.Color() }, difusor: { value: VISUAL.mapaLuz() } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform sampler2D difusor;void main(){float d=length(max(abs(u)-vec2(.45,.6),0.)/vec2(.55,.4));float faixa=texture2D(difusor,u*.5+.5).b;gl_FragColor=vec4(c*(1.08+.72*faixa),pow(max(0.,1.-d),1.8)*.8);}' });
  // rotor em giro: as pás viram um disco borrado com o risco amarelo da ponta; com o motor parado voltam as pás. Um desenho para o rotor de cima e o da cauda
  const DISCOS = new Map(); let matD = null; function disco(v) { const P = v.M.partes; if (!P.pas) return; if (!DISCOS.has(v.m)) { const p = [], q = [], I = []; for (const [k, eixo] of [['pas', 'y'], ['rotorT', 'x']]) { const { piv, n, r } = P[k], N = 48, R = k == 'pas' ? [.10, .3, .55, .8, .93, 1] : [.12, .6, 1], b = p.length / 3; for (const u of R) for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, c = cos(a) * r * u, s = sin(a) * r * u; p.push(...(eixo == 'y' ? [piv[0] + c, piv[1] + .03 - u * u * .16, piv[2] - s] : [piv[0] + .05, piv[1] + c, piv[2] + s])); q.push(u, a, n); } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { const o = b + j * (N + 1) + i; I.push(o, o + 1, o + N + 2, o, o + N + 2, o + N + 1); } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('k', new T3.Float32BufferAttribute(q, 3)); g.setIndex(I); DISCOS.set(v.m, g); }
    matD ||= new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, forceSinglePass: true, uniforms: { noite: CENA.uni.noite, giro: { value: new T3.Vector2() } }, vertexShader: 'attribute vec3 k;varying vec3 q;varying vec3 vp;void main(){q=k;vec4 p=modelViewMatrix*vec4(position,1.);vp=p.xyz;gl_Position=projectionMatrix*p;}', /* visto quase de lado o disco fecha mais, como uma hélice de verdade; as pás viram sombras largas que passeiam devagar */ fragmentShader: 'varying vec3 q;varying vec3 vp;uniform vec2 giro;uniform float noite;void main(){float s=.5+.5*cos((q.y+giro.x)*q.z),c=max(.14,abs(dot(normalize(cross(dFdx(vp),dFdy(vp))),normalize(vp)))),a=1.-exp(-(.060+.30*pow(s,7.)+.10*pow(s,60.))*(1.15-.55*q.x)*smoothstep(.06,.16,q.x)/c),p=smoothstep(.962,.970,q.x)*(1.-smoothstep(.985,.995,q.x));gl_FragColor=vec4(mix(vec3(.060,.062,.070),vec3(.62,.46,.06),p*.8)*mix(1.,.07,noite),(a*(1.-smoothstep(.985,1.,q.x))+p*.07)*giro.y*(1.-smoothstep(500.,900.,-vp.z)));}' });
    const m = v.V.disco = new T3.Mesh(DISCOS.get(v.m), matD); m.renderOrder = 8; m.onBeforeRender = () => { matD.uniforms.giro.value.set(v.rot * .055, lim((v.giraR - .30) / .35, 0, 1)); matD.uniformsNeedUpdate = true; }; v.V.corpo.add(m); }
  function enfeita(v) { if(v.d.caixa || v.V.caixa) globalThis.CAIXAS?.veste(v); const d = v.d, q = d.vip ? { ...d.mods, ...(d.vip.aro ? { roda: d.vip.aro } : 0), ...(d.vip.alt ? { sf: d.vip.alt, st: d.vip.alt } : 0), ...(d.vip.black ? { neon:null } : d.vip.neon ? { neon: d.vip.neon === 6 ? null : CATALOGO.neonDe(d.vip).neon1 } : 0) } : d.mods || {}, u = v.V.u; v.modsV = q; if (v.chave && globalThis.TUNING && TUNING.chave(v.m, q) !== v.chave) { desveste(v); veste(v); return; } vipVeste(v); v.V.pinta({ ...d.cor, texto: v.cat.texto || d.cor?.texto }); u.uEst.value.set(q.vidro ?? .35, d.dano > 85 ? 1 : d.dm > .75 ? .8 : 0, q.fosco ? 1 : 0, d.sujo || 0); u.uEst.value.y = v.cat.classe == 'carro' ? Math.min(.34, (d.dm || 0) * .3 + (d.dano > 85 ? .08 : 0)) : Math.max(u.uEst.value.y > .5 ? 1 : 0, (d.dm || 0) * .9); /* no carro a marca é da lataria (amassa.js): o risco geral fica leve */ IMPACTOS.aplica(v); ESTAB.pecas(v); if (q.neon) { if (!v.neon) { v.neon = new T3.Mesh(new T3.PlaneGeometry(v.M.W + 1.3, v.M.L + 1.1), matNeon()); v.neon.rotation.x = -PI / 2; v.neon.position.y = .05; v.V.g.add(v.neon);
        // O plano e o material do neon pertencem só a esta instância.
        const neon=v.neon, solta=v.V.solta;
        v.V.solta=()=>{ neon.geometry.dispose(); neon.material.dispose(); solta(); }; } v.neon.material.uniforms.c.value.set(q.neon); v.neon.visible = true; } else if (v.neon) v.neon.visible = false; }
  // modelos com peças ficam guardados; os que ninguém usa mais são jogados fora
  const FEITOS = [];
  function guarda(k) { const i = FEITOS.indexOf(k); if (i >= 0) FEITOS.splice(i, 1); FEITOS.push(k); for (let j = 0; j < FEITOS.length - 6; j++) if (![...L.values()].some(o => o.V && o.chave === FEITOS[j])) { VISUAL.esquece?.(FEITOS[j]); for (const a of AERO.keys()) if (a.startsWith(FEITOS[j] + ':')) { AERO.get(a)?.dispose(); AERO.delete(a); } FEITOS.splice(j--, 1); } }
  function desveste(v) { v.V.solta(); v.V = null; v.neon = null; v.aeroM = null; v.plaT = undefined; v.M = null; v.chave = null; }
  function veste(v) { const q = v.d.mods; v.chave = globalThis.TUNING ? TUNING.chave(v.m, q) : v.m; if (v.chave !== v.m) guarda(v.chave); v.V = VISUAL.criar(v.chave, v.d.cor, v.placa); v.M = v.V.M; v.g = v.V.g; v.corpoG = v.V.corpo; v.g.position.set(v.x, v.y, v.z); cena.add(v.g); v.raioC = v.M.W * .5; const h = v.M.L / 2 - v.raioC, n = max(2, min(5, Math.ceil(v.M.L / v.M.W))); v.circ = Array.from({ length: n }, (_, i) => v.M.zc + mis(-h, h, i / (n - 1))); enfeita(v); v.V.detalhe(false); v.det = false; v.niv = 2; /* o nível guardado era do desenho antigo: ele voltava com a peça de longe mesmo do lado da pessoa */ if (v.cat.classe == 'heli') { disco(v); if (v.d.lig && !v.giraR) v.giraR = 1; /* já estava com o motor ligado quando apareceu: a hélice não começa parada, senão ele despencava só nesta tela */ } ESTEIRA.veste(v); }
  // empurra um círculo para fora das caixas. devolve [dx, dz, nx, nz] ou null
  function bate(x, y, z, r, alto = 1.2, deg = .42, solta, pula) { let X = x, Z = z, nx = 0, nz = 0, ok = 0; for (const k of FISICA.perto(x, z)) { if (k.y1 < y + deg || k.y0 > y + alto) continue; const R = k.r; if (abs(R[4]) < .8) continue; const dx = X - k.x, dz = Z - k.z, a = R[0] * dx + R[6] * dz, b = R[2] * dx + R[8] * dz, ca = lim(a, -k.hx, k.hx), cb = lim(b, -k.hz, k.hz); let da = a - ca, db = b - cb, d = hypot(da, db); if (d >= r || solta && d < r * .5 && min(k.hx, k.hz) < .14 || pula?.has(k)) continue; /* solta: o carro caiu em cima de uma grade e ela ficou no meio dele: não segura mais, ele sai andando; pula: ver atola */ if (d < 1e-5) { const ea = k.hx - abs(a), eb = k.hz - abs(b); if (ea < eb) { da = sign(a) || 1; db = 0; d = -ea; } else { da = 0; db = sign(b) || 1; d = -eb; } const p = r - d; X += (R[0] * da + R[2] * db) * p; Z += (R[6] * da + R[8] * db) * p; nx += R[0] * da + R[2] * db; nz += R[6] * da + R[8] * db; ok = 1; continue; } da /= d; db /= d; const wx = R[0] * da + R[2] * db, wz = R[6] * da + R[8] * db, p = r - d; X += wx * p; Z += wz * p; nx += wx; nz += wz; ok = 1; } if (!ok) return null; const l = hypot(nx, nz) || 1; return [X - x, Z - z, nx / l, nz / l]; }
  // ---------- iate: convés que segura e parede que barra ----------
  const chN = { h: -1e9, o: null }, emNave = (o, x, z) => { const s = sin(o.yaw), c = cos(o.yaw), X = x - o.x, Z = z - o.z; return [X * c - Z * s, X * s + Z * c]; };
  // piso de barco grande logo abaixo do ponto (altura; em chN.o fica o barco)
  function pisoNave(x, y, z) { chN.h = -1e9; chN.o = null; for (const o of L.values()) { if (!o.M?.pisos || abs(o.x - x) + abs(o.z - z) > o.M.L) continue; const [a, b] = emNave(o, x, z); for (const p of o.M.pisos) if (a > p[0] && a < p[1] && b >= p[2] && b < p[3]) { const h = o.y + p[4] + (p[5] - p[4]) * (b - p[2]) / (p[3] - p[2]); if (h <= y && h > chN.h) { chN.h = h; chN.o = o; } } } return chN.h; }
  // o mesmo empurrão de `bate`, contra as paredes do iate
  function bateNave(o, x, y, z, r, alto, deg, he) { let [a, b] = emNave(o, x, z); const a0 = a, b0 = b, h = y - o.y; let na = 0, nb = 0, ok = 0; if (abs(a) > o.M.W / 2 + r + 1 || abs(b - o.M.zc) > o.M.L / 2 + r + 1) return null; for (const l of he && o.M.blocos ? [o.M.muros, o.M.blocos] : [o.M.muros]) for (const k of l) { if (k[3] < h + deg || k[2] > h + alto) continue; const ca = lim(a, k[0], k[1]), cb = lim(b, k[4], k[5]); let da = a - ca, db = b - cb, d = hypot(da, db); if (d >= r) continue; if (d < 1e-5) { const ea = min(a - k[0], k[1] - a), eb = min(b - k[4], k[5] - b); if (ea < eb) { da = a - (k[0] + k[1]) / 2 < 0 ? -1 : 1; db = 0; d = -ea; } else { da = 0; db = b - (k[4] + k[5]) / 2 < 0 ? -1 : 1; d = -eb; } } else { da /= d; db /= d; } const p = r - d; a += da * p; b += db * p; na += da; nb += db; ok = 1; } if (!ok) return null; const s = sin(o.yaw), c = cos(o.yaw), l = hypot(na, nb) || 1, A = a - a0, B = b - b0; na /= l; nb /= l; return [A * c + B * s, -A * s + B * c, na * c + nb * s, -na * s + nb * c]; }
  // helicóptero pousado no iate: `no` = [placa do iate, lado, altura, frente, giro], tudo na medida do iate. ele anda e gira junto
  function levaNave(v) { const n = v.no, o = n && L.get(n[0]); if (!o) return; const s = sin(o.yaw), c = cos(o.yaw), dx = o.x + n[1] * c + n[3] * s - v.x, dy = o.y + n[2] - v.y, dz = o.z - n[1] * s + n[3] * c - v.z, dg = ang(o.yaw + n[4] - v.yaw); if (abs(dx) + abs(dy) + abs(dz) + abs(dg) < 1e-6) return; const f = v.dirigindo && v.fx; for (const q of f?.tem ? [v, f.p, f.q, f.m] : [v]) { q.x += dx; q.y += dy; q.z += dz; q.yaw = ang(q.yaw + dg); } }
  // encostando ou saindo do convés a velocidade passa a contar em relação ao iate, ou volta a contar em relação ao mar
  const somaNave = (v, o, k) => { const s = sin(o.yaw), c = cos(o.yaw), a = o.alvo, vx = (a ? a.vx : s * o.v + c * o.vl) + o.wy * (v.z - o.z), vz = (a ? a.vz : c * o.v - s * o.vl) - o.wy * (v.x - o.x), S = sin(v.yaw), C = cos(v.yaw); v.v += k * (vx * S + vz * C); v.vl += k * (vx * C - vz * S); };
  function trocaNave(v) { const o = v.nave, n = v.no; if (n && (!o || o.placa != n[0])) { const a = L.get(n[0]); if (a) somaNave(v, a, 1); v.no = null; } if (o) { if (!v.no) somaNave(v, o, -1); const [a, b] = emNave(o, v.x, v.z); v.no = [o.placa, a, v.y - o.y, b, ang(v.yaw - o.yaw)]; } }
  // ---------- física ----------
  function comando(v, c) { if (c && globalThis.EFEITOS && v.dirigindo) c.est = lim((c.est || 0) + EFEITOS.guia(v), -1, 1); v.cmd = c; }
  // preso de verdade: quase um segundo de acelerador para a frente e outro para trás e o carro parado (caiu entre grades, em cima de canteiro ou banco). Por 2,5 s ele afina e só o que está encostado nele AGORA, curto e fino ou baixo, para de segurar; muro, alambrado e casa continuam segurando e grade de quem só está cutucando não abre
  function atola(v, c, dt) { const s = sin(v.yaw), k5 = cos(v.yaw); if (v.mole5 > 0 && (v.mole5 -= dt) <= 0 && v.circ.some(o => bate(v.x + s * o, v.y, v.z + k5 * o, v.raioC, 1.6, v.cat.pesado ? .5 : .40, 1))) v.mole5 = .25; /* só volta ao tamanho certo quando couber: não leva tranco */ if (!v.dirigindo || abs(c.gas) < .5) return; const q = c.gas > 0 ? 1 : 2; if (!v.at || hypot(v.x - v.at[0], v.z - v.at[1]) > 1.3) v.at = [v.x, v.z, 0, 0, 0]; const a = v.at; if (a[4] != q || abs(v.v) > .6) { a[4] = q; a[2] = 0; } a[2] += dt; if (a[2] < .9) return; a[3] |= q; if (a[3] < 3) return; v.at = null; v.mole5 = 2.5; v.solto = new Set(); for (const o of v.circ) { const x = v.x + s * o, z = v.z + k5 * o; for (const k of FISICA.perto(x, z)) { const R = k.r, dx = x - k.x, dz = z - k.z; const m = min(k.hx, k.hz); if (max(k.hx, k.hz) < (m < .08 ? 3.6 : 1.9) && (m < .14 || k.y1 < v.y + 1.2) && k.y1 > v.y && k.y0 < v.y + 1.6 && hypot(max(abs(R[0] * dx + R[6] * dz) - k.hx, 0), max(abs(R[2] * dx + R[8] * dz) - k.hz, 0)) < v.raioC + .2) v.solto.add(k); } } }
  function anda(v, dt, t) { const c = v.cmd || { gas: 0, est: 0, mao: 0, sobe: 0, lado: 0 }, K = v.cat, cl = K.classe, lig = v.d.lig && v.d.comb > 0 && v.d.dano < 100, q = v.d.mods || {}, bom = 1 - max(0, v.d.dano - 40) / 100; const fx = sin(v.yaw), fz = cos(v.yaw);
    if (cl == 'heli') return voa(v, c, dt, lig, bom); if (cl == 'barco' || cl == 'jet') return navega(v, c, dt, t, lig, bom);
    const moto = cl == 'moto', pot = K.acel * 1.2 * bom * (1 + (q.motor || 0) * .09 + (q.turbo ? .14 : 0)), ef = globalThis.TUNING && !moto ? TUNING.efeito(q, abs(v.v), FISICA.via(v.x, v.z, v.y + .8) > v.y - .6) : null, vm = (ef ? ef.vm : 1) * K.vmax * (1 + (q.motor || 0) * .035 + (q.turbo ? .05 : 0)), fre = K.freio * 1.3 * (1 + (q.freio || 0) * .13), ent = (v.M.eixos[v.M.eixos.length - 1] - v.M.eixos[0]);
    // chão embaixo de cada eixo
    const y0 = v.y + .8, z1 = v.M.eixos[0], z2 = v.M.eixos[v.M.eixos.length - 1], meia = moto ? 0 : v.M.W * .42, ag = v.ag = ILHAS5J.poca(v.x, v.y, v.z), raso = ag ? ag.y - (ag.rx ? .45 : .28) : -1e9 /* lago de praça e piscina: para carro a água é rasa (meia roda; na piscina menos, para a borda não prender), senão ele some no fundo e não sai */, pega = (a, b) => max(raso, FISICA.piso(v.x + cos(v.yaw) * a + fx * b, y0, v.z - sin(v.yaw) * a + fz * b)); atola(v, c, dt); const roda = z => DIRECAO.rodaNoChao(d => pega(0, z + d), v.M.R); const hE = moto ? roda(z2) : pega(meia, z2), hD = moto ? hE : pega(-meia, z2), tE = moto ? roda(z1) : pega(meia, z1), tD = moto ? tE : pega(-meia, z1), hF = (hE + hD) / 2, hT = (tE + tD) / 2, hm = (hF * -z1 + hT * z2) / (z2 - z1), naRua = FISICA.via(v.x, v.z, v.y + .8) > v.y - .6, terra = naRua ? 1 : K.terra || .74;
    const alvoP = -atan2(hF - hT, z2 - z1), alvoR = moto ? 0 : atan2((hE + tE) / 2 - (hD + tD) / 2, meia * 2);
    { const sobe = lim((hF - hT) / (z2 - z1) * v.v, -8, 8), ant = v.y, ar = v.chao ? v.y > hm + .16 || v.vy > 1.2 && v.y > hm + .02 && sobe < v.vy - 1 : v.y > hm + .001; if (ar) { /* no ar de verdade: só a gravidade manda */ v.chao = false; v.vy -= 9.8 * dt; v.y += v.vy * dt; if (v.y <= hm) { const im = max(0, sobe - v.vy); v.y = hm; v.vy = lim(sobe, -6, 6); v.chao = true; v.vsus -= min(2.4, im * .5); if (im > 2 && v == eu) { SOM.toca('pouso', min(1, im / 9)); CAMERA.treme(min(.5, im / 16)); } if (im > 11) { SOM.toca('batida', min(1, im / 16)); onBatida(v, (im - 7) * 1.6); } } } else if (moto) { DIRECAO.assentaMoto(v, hm, lim(alvoP, -.6, .6), sobe, dt); v.chao = true; } else { /* na ladeira o carro acompanha o chão sem ficar para trás; o chão puxa no máximo 3 g, então topo rápido ainda solta */ const alvo = abs(hm - v.y) > .9 ? hm : apr(v.y + sobe * dt, hm, 26, dt); v.y = max(alvo, v.y + (v.vy - 30 * dt) * dt); v.sb = apr(v.sb || 0, sobe, 14, dt); v.vy = lim((v.y - ant) / dt, -9, max(v.sb, 0) + .7); /* sai do chão com a velocidade da subida (rampa), não com o tranco do degrau: guia e canteiro não jogam o carro para o alto */ v.chao = true; } } v.pitch = v.chao ? moto ? v.pitch : apr(v.pitch, lim(alvoP, -.6, .6), 13, dt) : apr(v.pitch, lim(-atan2(v.vy, max(7, abs(v.v))) * .7, -.45, .45), 2.2, dt); v.roll = v.chao ? apr(v.roll, lim(alvoR, -.78, .78), 13, dt) : v.roll * exp(-.4 * dt); const hr = v.hr ||= [0,0,0,0];
    hr[0]=hE; hr[1]=hD; hr[2]=tE; hr[3]=tD;
    v.foraVia = !naRua;
    // tudo que segura ou empurra sem ser motor nem freio: vento, atrito, mato, ladeira
    const s = v.v, ab = abs(s), ade = K.ader * terra * (1 - .20 * lim(+v.chuva || 0,0,1)) * (ag ? .76 : 1); v.gas = apr(v.gas, c.gas, 9, dt); v.freando = v.gas < -.05 && s > .6 || v.gas > .05 && s < -.6 || c.mao ? 1 : 0; let resto = -(s * .018 + sign(s) * (ab > .1 ? .32 : 0) * (v.chao ? 1 : 0) + s * ab * .0006); if (!naRua && v.chao) resto -= s * (K.terra ? .05 : .16); if (v.chao) resto += 9.8 * sin(v.pitch) * (abs(v.gas) < .05 && ab < .6 ? 0 : v.mole5 > 0 ? .1 : K.pesado && v.gas > .2 && v.pitch < 0 ? .35 : .8); if (ag) resto -= s * 1.1 * lim((ag.y - v.y) * 2.6, 0, 1); if (!v.d.dir && !v.dirigindo) resto -= sign(s) * 3;
    const A = { K, ent, ade: ade * (ef ? ef.ade : 1), troca: ef ? ef.troca : 1, pot: lig ? pot : 0, vm, fre, resto, chao: v.chao, fu: v.fu, kit: q.kd }; (moto ? DIRECAO.moto : DIRECAO.carro)(v, c, dt, A);
    // assoalho no chão: anda devagar, raspando; acima do limite perde velocidade sem tranco
    if (!moto && v.noChao && v.chao) { const vt = Math.hypot(v.v, v.vl || 0), passa = vt - 7; if (passa > 0) { const f = 1 - min(passa, 14 * dt) / vt; v.v *= f; v.vl = (v.vl || 0) * f; } }
    if (abs(v.v) < .12 && abs(v.gas) < .03) v.v = 0; if (sign(v.v) != sign(s) && abs(v.gas) < .03) v.v = 0; if (abs(v.v) < .02 && abs(v.vl) < .05) { v.vl = 0; v.wy = 0; } v.yaw = ang(v.yaw + v.wy * dt);
    const F2x = sin(v.yaw), F2z = cos(v.yaw); v.x += (F2x * v.v + F2z * v.vl) * dt; v.z += (F2z * v.v - F2x * v.vl) * dt; if (v.ex || v.ez) { const q = hypot(v.ex, v.ez), k = max(0, 1 - 9 * dt / q); v.x += v.ex * dt; v.z += v.ez * dt; v.yaw = ang(v.yaw + (v.ew || 0) * dt); v.ex *= k; v.ez *= k; v.ew = (v.ew || 0) * exp(-3.5 * dt); }
    choque(v, dt); const g = TERRENO.altura(v.x, v.z); if (g < -.55 && v.y < .1) { v.v *= 1 - 2.5 * dt; if (g < -1.0) { v.afunda = (v.afunda || 0) + dt; if (v.afunda > 1.2 && v.d.lig) onBatida(v, 60); } }
    // corpo: mergulho na freada, rolagem na curva, mola
    if (moto) { v.inX = apr(v.inX, lim(-(v.ax || 0) * .010, -.08, .10), 7, dt); v.inZ = 0; v.lean = apr(v.lean, lim(-(v.tomb || 0) * .97, -.92, .92) /* com piloto parado: quase em pé, caída 3° para o lado do pé que apoia */ + (v.dirigindo ? -.052 * (1 - DIRECAO.sua(.5, 1.6, ab)) : ab < 1 ? .20 : 0), ab < 1 ? 8 : 24, dt); } else { DIRECAO.solavanco(v, (hE + tE - hD - tD) / 2); DIRECAO.corpo(v, K, dt); v.lean = 0; } DIRECAO.suspensao(v,K,dt,hm,lim((hF-hT)*v.v/ent,-8,8),naRua); if(!moto) raspaSolo(v,dt,true); const raioRoda = v.M.R * (q.roda || 1);
    v.rot += v.v * dt / raioRoda;
    if (v.drift && v.patina && v.gas>0) v.giroExtra = ((v.giroExtra||0)+v.patina*v.gas*8*dt/raioRoda)%(2*PI); DIRECAO.giros(v, vm, v.d.lig, dt); }
  let quem = null, quemF = 0; function choque(v, dt) { quem = null; const F = [sin(v.yaw), cos(v.yaw)], ml = v.mole5 > 0, r = v.raioC * (ml ? .62 : 1), ba = v.M.H; let im = 0, on = null, ras = 0; const vx = () => F[0] * v.v + F[1] * v.vl, vz = () => F[1] * v.v - F[0] * v.vl, antes = [vx(), vz()]; const reage = (nx, nz, off, dvx = 0, dvz = 0, e = .18, peso = 1) => { const rx = vx() - dvx, rz = vz() - dvz, vn = rx * nx + rz * nz; if (vn >= 0) return 0; if (vn < -8) e = min(e, .06); { const f = -vn * (.4 + .6 * peso); if (f > im) { im = f; on = [nx, nz, off, quem, quemF]; } ras = max(ras, abs(rx * nz - rz * nx)); } const ix = -vn * (1 + e) * nx * peso, iz = -vn * (1 + e) * nz * peso, tx = rx - vn * nx, tz = rz - vn * nz; // Um toque quase paralelo não deve cortar 5% da velocidade por esfera e por quadro.
      const atrito = min(.24, -vn * peso * (v.cat.classe == 'moto' ? .42 : .30) / max(.01, hypot(tx,tz)));
      const X = vx() + ix - tx * atrito, Z = vz() + iz - tz * atrito; v.v = X * F[0] + Z * F[1]; v.vl = X * F[1] - Z * F[0]; const tq = off * (nx * F[1] - nz * F[0]); v.wy += lim(tq * -vn * peso * (v.cat.pesado ? .048 : .10), -1.6, 1.6); if (peso == 1 && v.v > .5) { const de = abs(nx * F[0] + nz * F[1]); if (de < .80) v.yaw += lim(tq, -1, 1) * (v.cat.classe == 'moto' ? .022 : .010) * (1 - de); } /* raspando no muro, a frente acompanha a parede em vez de fincar nela */ return -vn * (1 + e) * (1 - peso); };
    for (const off of v.circ) { const x = v.x + F[0] * off, z = v.z + F[1] * off, h = bate(x, v.y, z, r, min(1.6, ba), v.cat.pesado ? .5 : .40, abs(v.v) < 6, ml ? v.solto : null); if (h) { v.x += h[0]; v.z += h[1]; reage(h[2], h[3], off); } const g = TERRENO.altura(x, z); if (g > v.y + 1.5 && v.cat.classe != 'heli' && FISICA.via(x, z, v.y + 1) < v.y - 1) { const e = 1.2, gx = TERRENO.altura(x + e, z) - TERRENO.altura(x - e, z), gz = TERRENO.altura(x, z + e) - TERRENO.altura(x, z - e), l = hypot(gx, gz) || 1; v.x -= gx / l * .06; v.z -= gz / l * .06; reage(-gx / l, -gz / l, off, 0, 0, .05); }
      for (const o of L.values()) { if (o == v || !o.M || abs(o.x - x) + abs(o.z - z) > max(16, o.M.L * .75 + r) || v.cat.grande && !o.cat.grande) continue; if (o.M.muros && !v.cat.grande) { const h = bateNave(o, x, v.y, z, r, min(1.6, ba), .40, v.cat.classe == 'heli'); if (h) { const s = v.no?.[0] == o.placa ? 0 : 1; v.x += h[0]; v.z += h[1]; reage(h[2], h[3], off, s * sin(o.yaw) * o.v, s * cos(o.yaw) * o.v, .10); } continue; } if (abs(o.y - v.y) > 2.2) continue; const G = [sin(o.yaw), cos(o.yaw)]; for (const f of o.circ) { const ox = o.x + G[0] * f, oz = o.z + G[1] * f, dx = x - ox, dz = z - oz, d = hypot(dx, dz), R = r + o.raioC; if (d < R && d > .01) { const p = R - d, nx = dx / d, nz = dz / d, livre = !o.d.dir && !o.alvo && !o.dirigindo && !o.cat.grande && o.cat.classe != 'heli', pM = K => K.pesado ? 7 : K.classe == 'moto' ? .25 : K.massa || 1.3, cede = livre ? pM(o.cat) / (pM(o.cat) + pM(v.cat)) : 1; v.x += nx * p * cede; v.z += nz * p * cede; if (livre) { o.x -= nx * p * (1 - cede); o.z -= nz * p * (1 - cede); } quem = o; quemF = f; const g = min(8, reage(nx, nz, off, G[0] * o.v, G[1] * o.v, .10, cede)); quem = null; if (livre && g > .3) { /* leva o tranco e escorrega até parar: no máximo uns 3,5 m */ o.ex = (o.ex || 0) - nx * g; o.ez = (o.ez || 0) - nz * g; { const q = hypot(o.ex, o.ez); if (q > 8) { o.ex *= 8 / q; o.ez *= 8 / q; } } o.ew = lim((o.ew || 0) + f * (nz * G[0] - nx * G[1]) * g * .10, -1.6, 1.6); o.assenta = 1; o.dormir = 0; if (v == eu) { o.emp5 = 1; o.tEmp = performance.now() + 4000; } } } } }
      for (const t of CENA.trafego) for (const c of t.l) { const P = c.P; if (!P || abs(P[0] - x) + abs(P[2] - z) > 11 || abs(P[1] - v.y) > 2) continue; const s0 = sin(P[3]), c0 = cos(P[3]), m = c.tipo == 'carro_onibus' ? 4.4 : c.tipo == 'carro_van' || c.tipo == 'carro_caminhao' ? 1.7 : 1.2, pC = m > 3 ? 9 : m > 1.5 ? 2.2 : 1.3, pV = v.cat.classe == 'moto' ? .25 : v.cat.pesado ? 7 : 1.3, cede = pC / (pC + pV); for (const f of m > 3 ? [-m, -m / 2, 0, m / 2, m] : [-m, 0, m]) { const dx = x - P[0] - s0 * f, dz = z - P[2] - c0 * f, d = hypot(dx, dz), R = r + .92; if (d < R && d > .01) { /* os dois cedem conforme o peso: ninguém fica preso entre dois carros */ const nx = dx / d, nz = dz / d, p = R - d; v.x += nx * p * cede; v.z += nz * p * cede; CIDADE.empurraCarro(c, -nx * p * (1 - cede), -nz * p * (1 - cede)); const g = reage(nx, nz, off, s0 * c.va, c0 * c.va, .12, cede); c.va = lim(c.va - g * (nx * s0 + nz * c0), -7, 16); } } } }
    // raspando de lado: faísca e chiado enquanto encosta. Batida: tranco no corpo do carro, marca na lataria e vidro voando
    if (im > 2.2) { SOM.toca('batida', min(1, im / 14), v.cat.pesado ? .68 : v.cat.classe=='moto' ? 1.48 : 1); if (im > 5) SOM.toca('lataria', min(1, im / 18)); const P = AMASSA.ponto(v, on[0], on[1], on[2]); if (v == eu) { CAMERA.treme(min(2.2, im / 6)); const q = min(1.3, im * .07); CAMERA.empurra(-on[0] * q, -on[1] * q); } faisca(v, im, P); if (v.cat.classe == 'carro') { const s = min(2.6, im * .13); v.vX = (v.vX || 0) + (P[3] < -.4 ? s : P[3] > .4 ? -s : 0); v.vZ = (v.vZ || 0) + lim(P[2] * im * .10, -2, 2); v.vsus -= min(2.2, im * .11); } if (im > 9 && v.cat.classe == 'carro') { vidros(v, P, im); SOM.toca('vidraca', min(1, im / 18)); } if (im > 12) { const [X, Z] = doCarro(v, P[0], P[1]); for (let k = 0; k < 12; k++) solta(X + (Math.random() - .5), v.y + .5 + Math.random() * .5, Z + (Math.random() - .5), (Math.random() - .5) * 1.6, .8 + Math.random(), (Math.random() - .5) * 1.6, .55, .55, .57, .45, .7, 1.3); } if (im > 3.6) { /* moto em pancada forte (uns 45 km/h contra o obstáculo): leva junto a velocidade de antes, para o piloto voar para a frente */ v.lanca = v.cat.classe == 'moto' && im >= 12.5 ? antes : null; onBatida(v, im * 2.1, P, on[3], on[3] && AMASSA.ponto(on[3], -on[0], -on[1], on[4])); v.lanca = null; } }
    else if (on && ras > 3.5 && v.cat.classe != 'heli') { v.tRas = (v.tRas || 0) - dt; if (v.tRas <= 0) { v.tRas = .09 + Math.random() * .05; faisca(v, min(5, ras * .25), AMASSA.ponto(v, on[0], on[1], on[2])); SOM.toca('raspa', min(1, ras / 22)); } } }
  // rio e lagoa têm o seu nível, o mar é 0. O barco não passa onde o fundo pega no casco nem sobe corredeira
  const nivelA = (x, z) => globalThis.AGUA5J?.nivel(x, z) ?? 0, raso = (x, z, nivel, cala) => { const n = nivelA(x, z); return TERRENO.altura(x, z) > n - cala || abs(n - nivel) > .5; };
  function navega(v, c, dt, t, lig, bom) { if (!v.dirigindo) { const k = exp(-3.5 * dt); v.v *= k; v.vl *= k; v.wy *= k; } const K = v.cat, jet = K.classe == 'jet', fu = TERRENO.altura(v.x, v.z), nivel = nivelA(v.x, v.z), gr = v.M.L > 30, cala = v.M.cala || .18; v.gas = apr(v.gas, c.gas, 4, dt); const seco = fu > nivel - .32; let a = lig && !seco ? K.acel * bom * v.gas * (v.gas > 0 ? max(0, 1 - Math.pow(max(0, v.v) / K.vmax, 1.7)) : max(0, 1 - max(0, -v.v) / 4) * .5) : 0; a -= gr ? v.v * .03 + v.v * abs(v.v) * .001 : (v.v * .16 + v.v * abs(v.v) * .004) * (v.gas > .1 && v.v > 0 ? .16 : 1); /* acelerando, a água segura pouco: chega na velocidade da ficha */ if (seco) a -= v.v * 5; v.v += a * dt; const ab = abs(v.v), cu = gr ? .17 : K.massa && v.M.L > 9 ? .42 : jet ? 1.5 : .85; if (gr && c.mao) v.v *= exp(-.25 * dt); v.est = apr(v.est, c.est, 3.5, dt); const w = v.est * cu * lim((ab + abs(v.gas) * 2) / 7, 0, 1) / (1 + ab * .018) * (v.v < -.2 ? -1 : 1); v.wy = apr(v.wy, w, gr ? .5 : 2.6, dt); const dy = v.wy * dt; v.yaw = ang(v.yaw + dy); const vf = v.v * cos(dy) + v.vl * sin(dy), vl = -v.v * sin(dy) + v.vl * cos(dy); { const l2 = vl * exp(-1.4 * dt); v.v = vf + (hypot(vf, vl) - hypot(vf, l2)) * .7 * sign(v.v || 1); v.vl = l2; } const fx = sin(v.yaw), fz = cos(v.yaw), ox = v.x, oz = v.z; v.x += (fx * v.v + fz * v.vl) * dt; v.z += (fz * v.v - fx * v.vl) * dt; for (const off of v.circ) if (raso(v.x + fx * off, v.z + fz * off, nivel, cala)) { v.x = ox; v.z = oz; if (abs(v.v) > 4) { SOM.toca('batida', .5); onBatida(v, abs(v.v) * 1.6); CAMERA.treme(.6); } v.v *= -.2; break; } choque(v, dt); const pl = lim(ab / K.vmax, 0, 1), o1 = altAgua(v.x + fx * 2, v.z + fz * 2, t), o2 = altAgua(v.x - fx * 2, v.z - fz * 2, t), gg = v.M.L > 9, k = (gr ? .06 : gg ? .35 : .5) * (nivel ? .35 : 1), ag = gr ? null : v.M.partes.corpo.agua; /* o mar desenhado é liso: o casco afunda até a quina e balança pouco, senão voa. Ganhando velocidade a proa levanta, a popa senta e depois ele plana */ const x = lim(ab / (K.vmax * .45), 0, 1), mor = 4 * x * (1 - x), bat = gr ? 0 : lim(ab / 14, 0, 1) * (gg ? .5 : jet ? 1.3 : 1) * (nivel ? .35 : 1); v.y = apr(v.y, max(nivel + (o1 + o2) / 2 * k + (ag ? sin(abs(v.pitch)) * v.M.L * .31 + x * (gg ? .06 : .09) - ag.q - .08 + sin(t * 6.1) * .030 * bat : gr || gg ? pl * .10 : -.10), seco ? fu + .2 : -9), 5, dt); v.pitch = apr(v.pitch, -(o1 - o2) * .22 * k - (mor * .085 + x * .050) * (gr ? 1 : gg ? .5 : 1) - v.gas * .02 * (1 - x) + (sin(t * 5.2) + sin(t * 7.9 + 1.3) * .6) * .012 * bat, 4, dt); if (gr) { v.pitch *= .3; v.roll *= .3; } v.roll = apr(v.roll, -v.est * lim(ab / 9, 0, 1) * (jet ? .36 : .17) + altAgua(v.x + fz, v.z - fx, t) * .40 * k, 4, dt); v.rot += (v.gas * 40 + v.v) * dt; v.chao = true; v.lean = 0; v.rpm = apr(v.rpm, v.d.lig ? .15 + abs(v.gas) * .5 + pl * .35 : 0, 4, dt); v.freando = 0; }
  function voa(v, c, dt, lig, bom) { const K = v.cat; v.giraR = apr(v.giraR, lig ? 1 : 0, lig ? .7 : .35, dt); const p = v.giraR > .92 ? 1 : 0, hN = pisoNave(v.x, v.y + 1.2, v.z), oN = chN.o, hS = max(FISICA.piso(v.x, v.y + 1.2, v.z), 0), chao = max(hS, hN), baixo = v.y - chao; v.nave = oN && hN > hS && baixo < 3.2 ? oN : null; /* perto do convés ele já vai no embalo do iate: dá para pousar com o iate andando */ v.est = apr(v.est, c.est, 5, dt); v.gas = apr(v.gas, c.gas, 3.2, dt); v.ld = apr(v.ld || 0, c.lado, 3.2, dt); const ar = baixo > .25; let sobe = c.sobe * p; const vyA = p ? max(sobe * (sobe > 0 ? 9.5 : 8.5) * bom, sobe < 0 ? -(1.2 + max(0, baixo) * .95) : -9) : -7 * (1 - v.giraR * .6); /* perto do chão a descida amansa sozinha: segurar o C até encostar não quebra o helicóptero */ v.vy = apr(v.vy, ar || vyA > 0 ? vyA : 0, ar ? 1.7 : 1.1, dt); if (baixo > 420) v.vy = min(v.vy, 0); const vm = K.vmax; if (ar) { { const am = v.gas > .05 ? 11 : v.gas < -.05 ? 12 : 5, dv = lim((v.gas * (v.gas > 0 ? vm : 14) * p - v.v) * .42, -am, am); v.v += dv * dt; v.acH = apr(v.acH || 0, dv, 3, dt); } v.vl = apr(v.vl, -v.ld * 15 * p, .8, dt); v.wy = apr(v.wy, v.est * 1.15 / (1 + abs(v.v) * .012), 3, dt); } else { v.v *= exp(-4 * dt); v.vl *= exp(-4 * dt); v.wy = apr(v.wy, 0, 6, dt); } v.yaw = ang(v.yaw + v.wy * dt); const fx = sin(v.yaw), fz = cos(v.yaw); v.x += (fx * v.v + fz * v.vl) * dt; v.z += (fz * v.v - fx * v.vl) * dt; v.y += v.vy * dt; if (v.y <= chao) { const im = -v.vy; v.y = chao; if (im > 4.2 || abs(v.v) > 9) { SOM.toca('batida', 1); onBatida(v, im * 5 + abs(v.v) * .8); CAMERA.treme(1.2); } v.vy = max(0, v.vy); v.v *= .8; } if (baixo < 60) choque(v, dt); const par = ar ? 1 - min(1, abs(v.v) / 20) : 0; /* parado no ar ele respira um pouco */ v.pitch = apr(v.pitch, ar ? lim((v.acH || 0) * .022 + v.v / vm * .10, -.30, .36) + sin(tempo * 1.3) * .010 * par : 0, 2.6, dt); v.roll = apr(v.roll, ar ? v.ld * .24 - v.est * min(1, abs(v.v) / 30) * .34 + sin(tempo * .9 + 1) * .012 * par : 0, 2.6, dt); v.rot += v.giraR * 34 * dt; v.rpm = apr(v.rpm, v.giraR * (.7 + abs(c.sobe) * .3), 3, dt); v.chao = !ar; v.lean = 0; v.freando = 0; }
  // ---------- desenho ----------
  function mostra(v, dt, perto, noite) { const g = v.g, q = v.modsV || v.d.mods || {}, V = v.V, cl = v.cat.classe; g.position.set(v.x, v.y, v.z); const emp = cl == 'moto' ? v.emp || 0 : 0; g.rotation.set(v.pitch - emp, v.yaw, v.roll + v.lean); if (emp) g.position.y += sin(emp) * abs(emp > 0 ? v.M.eixos[0] : v.M.eixos[1]) * (emp > 0 ? 1 : -1); /* empina em cima da roda de trás */ const Bx = baixo(), e0 = v.M.eixos[0], ent = v.M.eixos[v.M.eixos.length - 1] - e0; let P5 = null;
    if (cl == 'carro' && !v.cat.pesado) { v.arN5 = apr(v.arN5 ?? (q.arN || 0), q.ar ? q.arN || 0 : 0, 2.6, dt); P5 = Bx.pose(v.M, q, v.arN5); v.noChao = P5.chao; }
    const rd = v.M.R * ((P5 ? (P5.ke[0] + P5.ke[1]) / 2 : q.roda || 1) - 1);
    // altura da carroceria em cada eixo: a suspensão trabalha sem passar do chão nem do para-lama
    let oT = 0, oF = 0, firme = 1;
    if (P5) { [oT, oF] = P5.off.map((o, i) => max(P5.min[i], o + v.sus)); firme = lim((min(oT, oF) - P5.piso) / .08, .12, 1); V.corpo.position.y = oT + (oF - oT) * lim(-e0 / ent, 0, 1); V.corpo.rotation.set(v.inX * firme - atan2(oF - oT, ent), 0, v.inZ * firme); }
    else { V.corpo.position.y = v.sus + (cl == 'carro' ? rd + ((q.sf || 0) + (q.st || 0)) / 2 : 0); V.corpo.rotation.set(v.inX - (cl == 'carro' ? atan2((q.sf || 0) - (q.st || 0), ent) : 0), 0, v.inZ); }
    { const q = PNEUS.inclina(v); if (q) { V.corpo.position.y -= q[0]; V.corpo.rotation.x += q[1]; V.corpo.rotation.z += q[2]; } }
    if (perto) for (const o of V.rodas) { const u = o.userData, cb = (u.frente ? q.cambf : q.cambt) || 0; if (cl == 'carro' || cl == 'moto') { const h = v.hr && (v.dirigindo || !v.alvo) ? v.hr[(u.frente ? 0 : 2) + (u.lado > 0 ? 0 : 1)] : null, pl = v.y - sin(v.pitch) * u.piv[2] + sin(v.roll) * u.piv[0]; const moto=cl=='moto', curso=moto ? (v.cat.terra>=.85 ? .076 : .047) : .10;
        // A roda levantada não persegue o chão quando a moto empina.
        const livre=moto && (u.frente ? emp>.03 : emp<-.03);
        const alvo=livre ? 0 : h==null ? 0 : !v.chao ? -curso*.9 : lim(h-pl,-curso,curso*1.2);
        o.su=apr(o.su||0,alvo,moto?28:22,dt); } o.position.y = u.piv[1] + (o.su || 0) + rd * (cl == 'moto' ? 0 : 1) - PNEUS.cai(v, u);
      let cam5 = 0;
      if (P5 && !V.dz) { const i = u.frente ? 1 : 0, k = P5.ke[i], tl = P5.tl[i]; cam5 = P5.cam[i];
        // a roda não passa do para-lama; recolhida e inclinada, a borda de baixo continua em cima do asfalto
        o.su = min(o.su || 0, P5.curso[i]);
        o.position.y = u.piv[1] * k + o.su + Math.sin(cam5 * PI / 180) * v.M.W * .06 * tl - PNEUS.cai(v, u);
        o.position.x = u.piv[0] - u.lado * P5.dentro[i]; o.scale.set(k * tl, k, k); }
      else if (!V.dz) o.scale.setScalar(q.roda || 1);
      
      const giroRoda = v.rot + (u.frente ? 0 : v.giroExtra || 0);
      IMPACTOS.pneu(o,PNEUS.cai(v,u),v.M.R,giroRoda);
      // A roda dianteira da moto acompanha o mesmo arco do garfo em torno
      // da mesa do guidão (não apenas gira no próprio centro).
      const esterço = u.frente ? v.est * (cl === 'moto' ? .9 : 1) : 0;
      if (cl === 'moto') {
        const gp = V.pt.guidao?.userData.piv;
        if (u.frente && gp) {
          const dx = u.piv[0] - gp[0], dz = u.piv[2] - gp[2];
          o.position.x = gp[0] + cos(esterço) * dx + sin(esterço) * dz;
          o.position.z = gp[2] - sin(esterço) * dx + cos(esterço) * dz;
        } else { o.position.x = u.piv[0]; o.position.z = u.piv[2]; }
      }
      // A rotação de rolamento é local à roda: não leva o volante/cambagem
      // junto em cada volta. Evita o pneu bambolear ao acelerar e fazer curva.
      o.rotation.set(giroRoda, esterço, (cam5 - cb) * PI / 180 * u.lado, 'YZX'); }
    if (V.disco) { const g = v.giraR; V.disco.visible = g > .31; V.pt.pas.visible = V.pt.rotorT.visible = g < .62; } v.ptAb = 0; for (const k in V.pt) { const o = V.pt[k], u = o.userData; if (u.gira) { o.rotation[u.gira] = v.rot * (u.gira == 'x' ? 1.9 : u.gira == 'z' ? .6 : 1); } if (u.guidao) o.rotation.y = v.est * (cl == 'moto' ? .9 : .45); if (k == 'volante') o.rotation.z = -v.est * (cl == 'carro' ? 5.2 : 2.2); if (u.porta) { const a = v.porta[k] || 0, al = v.portaA?.[k] || v.portaF?.[k] > tempo ? 1 : 0; const n = v.porta[k] = al || a > .004 ? apr(a, al, 7, dt) : 0; if (n) v.ptAb = 1; if (u.corre) { o.position.z = u.piv[2] - n * (cl == 'carro' ? .9 : 1.15); o.position.x = u.piv[0] + u.lado * min(1, n * 5) * .07; } else o.rotation.y = -u.lado * n * 1.08; } }
    const mala=V.pt.tampaMala;
    if(mala) { v.malaV=apr(v.malaV||0,v.d.malaAberta?1:0,5.8,dt); mala.rotation.x=mala.userData.angulo*v.malaV; if(v.malaV>.005) v.ptAb=1; }
    const d = v.d, Z = V.u.uLz.value, P = V.u.uPn.value; if (v.cat.grande) v.luzN = apr(v.luzN || 0, noite > .35 ? d.festa ? .40 : 1 : 0, 2.2, dt); /* luz do iate: acende sozinha à noite e baixa quando a festa começa */ Z.set(v.cat.grande ? v.luzN : d.lig && (d.luz || 0) || d.luz ? 1 : 0, v.freando && d.lig ? 1 : 0, d.alarme ? 3 : v.pisca || 0, v.v < -.3 ? 1 : 0); P.set(lim(abs(v.v) * 3.6 / 220, 0, 1.05), v.rpm, d.comb / v.cat.tanque, d.giro || (d.alarme && v.cat.serv) ? 1 : 0); }
  const fc = { n: 160, i: 0 }; function particulas() { const n = fc.n, g = new T3.BufferGeometry(); fc.P = new Float32Array(n * 3); fc.V = new Float32Array(n * 3); fc.C = new Float32Array(n * 4); fc.T = new Float32Array(n * 2); fc.A = new Uint8Array(n); g.setAttribute('position', new T3.BufferAttribute(fc.P, 3).setUsage(T3.DynamicDrawUsage)); g.setAttribute('cor', new T3.BufferAttribute(fc.C, 4).setUsage(T3.DynamicDrawUsage)); g.setAttribute('tam', new T3.BufferAttribute(fc.T, 2).setUsage(T3.DynamicDrawUsage)); fc.m = new T3.Points(g, new T3.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 cor;attribute vec2 tam;varying vec4 c;void main(){vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;c=cor;gl_PointSize=tam.y>0.?tam.x*900./max(.5,-p.z):0.;}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c.rgb,c.a*(1.-d*d));}' })); fc.m.frustumCulled = false; fc.m.renderOrder = 8; cena.add(fc.m); }
  function solta(x, y, z, vx, vy, vz, r, g, b, a, tam, vida, gota) { if (CENA.VID.kPar < 1 && Math.random() > CENA.VID.kPar) return; const i = fc.i = (fc.i + 1) % fc.n; fc.P.set([x, y, z], i * 3); fc.V.set([vx, vy, vz], i * 3); fc.C.set([r, g, b, a], i * 4); fc.T.set([tam, vida], i * 2); fc.A[i] = gota ? 1 : 0; }
  const doCarro = (v, x, z) => [v.x + cos(v.yaw) * x + sin(v.yaw) * z, v.z - sin(v.yaw) * x + cos(v.yaw) * z];
  function faisca(v, im, P) { const [X, Z] = P ? doCarro(v, P[0], P[1]) : [v.x + sin(v.yaw) * v.M.L * .45 * sign(v.v || 1), v.z + cos(v.yaw) * v.M.L * .45 * sign(v.v || 1)], bx = sin(v.yaw) * v.v * .35, bz = cos(v.yaw) * v.v * .35; for (let k = 0; k < min(18, im * 1.6); k++) solta(X, v.y + .35 + Math.random() * .5, Z, bx + (Math.random() - .5) * 7, Math.random() * 4, bz + (Math.random() - .5) * 7, 2.4, 1.3, .35, 1, .035, .4 + Math.random() * .4); }
  // Contato do assoalho com o terreno. A altura segue o mesmo deslocamento
  // e inclinação usados na carroceria; as rodas continuam apoiadas no chão.
  // Dois tipos de apoio: o assoalho (metal, entre os eixos) e as pontas, lábio e para-choques (plástico, no balanço).
  // Parado no plano ele nunca encosta: o rebaixamento fixo deixa pelo menos 3 cm. Quem faz raspar é o piso de verdade
  // (lombada, guia, rampa) e o movimento da suspensão (queda, freada, fundo de curso).
  const baixo = () => globalThis.BAIXO || (globalThis.BAIXO = require('./baixo.js'));
  function contatoAssoalho(v) {
    if(v.cat.classe!=='carro'||v.cat.pesado||!v.M||v.chao===false||v.chao===0) return null;
    const q=v.modsV||v.d.mods||{}, M=v.M, P5=baixo().pose(M,q,v.arN5??(q.arN||0)),
      e0=M.eixos[0], e1=M.eixos.at(-1), ent=e1-e0, fundo=-P5.piso,
      [oT,oF]=P5.off.map((o,i)=>max(P5.min[i],o+(v.sus||0))), firme=lim((min(oT,oF)-P5.piso)/.08,.12,1),
      p=v.pitch+lim(v.inX||0,-.07,.07)*firme-atan2(oF-oT,ent), rol=v.roll+lim(v.inZ||0,-.1,.1)*firme;
    const h=v.y+fundo+oT+(oF-oT)*lim(-e0/ent,0,1),
      // quanto a suspensão queria descer além do chão: é a pancada da queda num carro baixo
      bate=max(0,P5.piso-min(P5.off[0],P5.off[1])-(v.sus||0));
    const s=sin(v.yaw),c=cos(v.yaw),z0=e0*.70,z1=e1*.70, L=M.L||ent*1.6, zc=M.zc||0,
      zt=Math.min(e0-.2,zc-L/2+.14), zf=Math.max(e1+.2,zc+L/2-.14),
      // lábio, para-choque esportivo e difusor descem a ponta
      hf=.035-(q.pchF?.025:0)-(q.saia?.005:0), ht=.085-(q.pchT?.02:0)-(q.difusor?.025:0);
    let hit=null;
    for(const [x,z,mais,ponta] of [[0,(z0+z1)/2,0,0],[-M.W*.30,z0,0,0],[M.W*.30,z0,0,0],[-M.W*.30,z1,0,0],[M.W*.30,z1,0,0],
      [0,zf,hf,1],[-M.W*.34,zf,hf,1],[M.W*.34,zf,hf,1],[0,zt,ht,1],[-M.W*.34,zt,ht,1],[M.W*.34,zt,ht,1]]) {
      const X=v.x+c*x+s*z,Z=v.z-s*x+c*z,
        y=h+mais+sin(rol)*x-sin(p)*z, piso=FISICA.piso(X,v.y+.65,Z);
      // degrau alto não é piso raspando: é parede, e a batida cuida dele
      if(!Number.isFinite(piso)||piso-v.y>.35) continue;
      const prof=piso-y;
      if(prof>=-.004&&(!hit||prof>hit.prof)) hit={x:X,y:piso,z:Z,prof,ponta,bate};
    }
    return hit;
  }
  function raspaSolo(v,dt,fisica) {
    // Carro de outro jogador: a suspensão dele não vem pela rede. A queda aparece aqui pela velocidade vertical.
    if(!fisica && v.alvo) { const vy=v.alvo.vy||0;
      if((v.vyAntes||0)<-2 && vy>-.8) v.baque=min(.09,-v.vyAntes*.022);
      v.vyAntes=vy; v.baque=(v.baque||0)*exp(-6*dt); v.sus=v.baque>.002?-v.baque:0; }
    const h=contatoAssoalho(v);
    if(!h) { v.tocando=false; return; }
    const vel=hypot(v.v||0,v.vl||0), pancada=max(h.prof,h.bate||0), baque=!v.tocando&&(h.prof>.06||h.bate>.02),
      // arrastando o fundo no liso: um toque de vez em quando, baixo; pancada e desnível soam na hora
      arrasta=pancada<.012;
    v.tocando=true;
    if(baque) v.tAssoalho=0;
    if(fisica && h.prof>0) {
      // Batente de fim de curso: protege a lataria de atravessar o pavimento
      // e aplica resistência progressiva, sem travar instantaneamente.
      // A ponta de plástico cede: quase não levanta o carro nem segura.
      const k0=h.ponta?.25:1;
      v.sus=(v.sus||0)+min(.16,h.prof)*k0;
      v.vsus=max(0,v.vsus||0);
      const freio=min(vel, min(8,1.1+h.prof*28)*dt*k0);
      if(vel>.001) { const k=(vel-freio)/vel;v.v*=k;v.vl*=k; }
    }
    v.tAssoalho=(v.tAssoalho||0)-dt;
    if((vel<1.4&&!baque)||v.tAssoalho>0||!fc.m||v.ag||ILHAS5J.poca(h.x,h.y,h.z)) return;
    // Em terra/grama o atrito continua, mas só o piso duro solta faíscas.
    if(!(FISICA.via(h.x,h.z,h.y+.25)>h.y-.16)) return;
    v.tAssoalho=arrasta?.42+Math.random()*.45:.085+Math.random()*.04;
    const k=arrasta?lim(vel/28,.12,.34):lim(vel/15+pancada*3,baque?.6:.18,1), s=sin(v.yaw),c=cos(v.yaw), n=h.ponta?1+Math.floor(k*3):3+Math.floor(k*7);
    for(let i=0;i<n;i++) solta(h.x+(Math.random()-.5)*.08,h.y+.035,h.z+(Math.random()-.5)*.10,
      -s*v.v*.32+(Math.random()-.5)*2,.45+Math.random()*2,-c*v.v*.32+(Math.random()-.5)*2,
      2.7,1.45,.26,1,.024+Math.random()*.025,.25+Math.random()*.25);
    SOM.onde(h.x,h.y,h.z,18+14*k,h.ponta?'raspaPlastico':'raspa',k,arrasta?.22+.3*k:.10+.24*k);
  }
  // cacos de vidro e pedaços de lanterna saindo do lugar da pancada
  function vidros(v, P, im) { const [X, Z] = doCarro(v, P[0], P[1]), bx = sin(v.yaw) * v.v * .5, bz = cos(v.yaw) * v.v * .5; for (let k = 0; k < min(26, im * 1.7); k++) { const c = Math.random(); solta(X + (Math.random() - .5) * .7, v.y + .6 + Math.random() * .6, Z + (Math.random() - .5) * .7, bx + (Math.random() - .5) * 5, 1 + Math.random() * 3.2, bz + (Math.random() - .5) * 5, ...(c < .12 ? [.8, .08, .05] : c < .2 ? [1, .55, .1] : [.72, .86, .90]), 1, .022 + Math.random() * .025, .7 + Math.random() * .5); } }
  const cF = new T3.Color(); function fumaca(v) { const w = v.d.vip; if (!w?.fum || w.black) return [.62, .62, .64, .32]; corVip(w.fum == 3 ? 1 : w.fum == 2 ? 2 : 0, w, (Date.now() % 1e8) / 1000 * (w.fum == 3 ? 3 : 1), cF); return [cF.r * 1.15 + .05, cF.g * 1.15 + .05, cF.b * 1.15 + .05, .42]; }
  function poeira(v, dt, t) { const cl = v.cat.classe, ab = abs(v.v), fx = sin(v.yaw), fz = cos(v.yaw); if (ab > 1 && cl != 'barco' && cl != 'jet' && !((v.tAg = (v.tAg || 0) - dt) > 0)) { v.tAg = .2; v.agP = ILHAS5J.poca(v.x, v.y, v.z); } const ag = ab > 1 ? v.agP : null; v.pinga += dt * (cl == 'barco' || cl == 'jet' ? ab * 8 : ag ? ab * 12 : v.slip > .25 ? 40 : v.chao && ab > 6 && !(FISICA.via(v.x, v.z, v.y + .8) > v.y - .6) ? 16 : v.d.dano > 70 && v.d.lig ? 9 : 0); while (v.pinga > 1) { v.pinga--; if (cl == 'barco' || cl == 'jet') { /* gotas pequenas: da popa e da quina do casco */ const s = Math.random() < .5 ? 1 : -1, R = Math.random(), popa = R < .5, zl = popa ? -.47 : mis(.24, -.10, Math.random()), xl = s * (popa ? Math.random() * .28 : .44), luz = 1 - .88 * CENA.uni.noite.value, lad = popa ? .5 + Math.random() : 1.4 + ab * .09, vai = popa ? .12 : .45; solta(v.x + fx * v.M.L * zl + fz * xl * v.M.W, .06, v.z + fz * v.M.L * zl - fx * xl * v.M.W, fz * s * lad + fx * v.v * vai + (Math.random() - .5), .7 + Math.random() * ab * (popa ? .13 : .07), -fx * s * lad + fz * v.v * vai + (Math.random() - .5), .90 * luz, .95 * luz, .98 * luz, .62, .013 + Math.random() ** 2 * .022, .35 + Math.random() * .35, 1); } else if (ag) { /* água espirrada pelas rodas */ const s = Math.random() < .5 ? 1 : -1, e = v.M.eixos[Math.random() < .6 ? v.M.eixos.length - 1 : 0], luz = 1 - .88 * CENA.uni.noite.value; solta(v.x + fx * e + fz * s * v.M.W * .46, ag.y + .03, v.z + fz * e - fx * s * v.M.W * .46, fz * s * (.8 + Math.random() * ab * .3) + fx * v.v * .35, .9 + Math.random() * ab * .28, -fx * s * (.8 + Math.random() * ab * .3) + fz * v.v * .35, .86 * luz, .92 * luz, .95 * luz, .55, .014 + Math.random() ** 2 * .024, .4 + Math.random() * .35, 1); } else if (v.d.dano > 70 && v.slip < .25) solta(v.x + fx * v.M.L * .36, v.y + .9, v.z + fz * v.M.L * .36, .3, 1.4, .2, .16, .16, .17, .5, .6, 1.4); else { const s = Math.random() < .5 ? 1 : -1, tr = v.slip > .25; solta(v.x + fx * v.M.eixos[0] + fz * s * v.M.W * .4, v.y + .12, v.z + fz * v.M.eixos[0] - fx * s * v.M.W * .4, (Math.random() - .5) * 1.2, .5 + Math.random() * .6, (Math.random() - .5) * 1.2, ...(tr ? fumaca(v) : [.50, .38, .26, .36]), .5 + ab * .02, 1.1); } } }
  // direção em passo fixo de 1/120 s: o carro anda igual a 30 ou a 300 FPS, e o que se vê é suavizado entre dois passos
  const PV = 1 / 120, CAMPOS = ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'lean', 'rot'];
  function fixo(v, dt) { const f = v.fx || (v.fx = { a: 0, p: {}, q: {}, m: {}, tem: 0 }); let ig = f.tem; if (ig) for (const k of CAMPOS) if (v[k] !== f.m[k]) { ig = 0; break; } if (ig) for (const k of CAMPOS) v[k] = f.q[k]; else { f.a = 0; for (const k of CAMPOS) f.p[k] = f.q[k] = v[k]; } f.a = min(f.a + dt, .12); while (f.a >= PV) { for (const k of CAMPOS) f.p[k] = v[k]; anda(v, PV, tempo - f.a); f.a -= PV; for (const k of CAMPOS) f.q[k] = v[k]; } const u = hypot(f.q.x - f.p.x, f.q.z - f.p.z) < 3 ? f.a / PV : 1; for (const k of CAMPOS) f.m[k] = v[k] = k == 'yaw' ? f.p.yaw + ang(f.q.yaw - f.p.yaw) * u : f.p[k] + (f.q[k] - f.p[k]) * u; f.tem = 1; }
  const mandaE = v => globalThis.REDE?.pede('empurra', { placa: v.placa, x: v.x, y: v.y, z: v.z, yaw: v.yaw }); let tempo = 0; function quadro(dt, px, py, pz, noite) { tempo += dt; let fei = 0; const F = CENA.uni; for (const vez of [1, 0]) for (const v of L.values()) { if ((v.cat.grande ? 1 : 0) != vez) continue; /* o iate anda primeiro: quem está pousado nele vai junto no mesmo quadro */ if (v.no && !v.dirigindo && longe(v)) levaNave(v); const d = hypot(v.x - px, v.z - pz), VE = v.cat.grande ? 900 : 230; if (!v.V && d < VE - 20 && !fei && !CARROHD.falta(v.m) && !globalThis.FORJA?.falta(globalThis.TUNING ? TUNING.chave(v.m, v.d.mods) : v.m)) { veste(v); fei = 1; } if (!v.V) continue; if (d > VE + 40 && v != eu) { desveste(v); continue; } const vis = d < VE; v.g.visible = vis; if (!vis) continue; const kV = CENA.VID.kVei, g2 = v.cat.grande ? 2 : 1, mexe = v.alvo || abs(v.v) > .1 || v.giraR > .01 || v.ptAb, folga = v.niv === 0 ? 2 : 0, nv = v == eu || v.d.dz > 0 || (v.d.malaAberta || v.malaV>.005) && d < 48 || ((v.d.furos?.length || v.d.janelas?.length || v.pr) && d < 28 + folga) || d < (mexe ? PERTO * kV * g2 : v.d.am?.length || v.d.pn || v.modsV && Object.keys(v.modsV).length ? 22 : 0) + folga ? 0 : d < 40 * max(.5, min(1, kV)) * g2 + (v.niv === 1 ? 2 : 0) ? 1 : 2, p = nv == 0; if (nv != v.niv) { v.niv = nv; v.det = p; v.V.nivel(nv); } if (v.vip) vipCores(v, (Date.now() % 1e8) / 1000); if (v.d.pn || v.pr) PNEUS.anda(v, dt, d < 45 ? v == eu ? 1 : Math.pow(1 - d / 45, 1.5) : 0);
      if (v.dirigindo && ATORES.EU.voa) v.chao = 0; else if (v.dirigindo) { const he = v.cat.classe == 'heli'; if (he && v.no) levaNave(v); fixo(v, dt); if (he) trocaNave(v); PNEUS.passa(v); if (d < 160) poeira(v, dt, tempo); } else if (v.alvo) segue(v, dt); else if (v.assenta || abs(v.v) > .05 || v.cat.classe == 'barco' || v.cat.classe == 'jet' || v.giraR > .01 || v.vy) { v.cmd = null; v.dormir = (v.dormir || 0) + dt; if (v.cat.classe == 'heli' || v.cat.classe == 'barco' || v.cat.classe == 'jet' || v.dormir < 1.4 || abs(v.v) > .05) { anda(v, min(dt, .033), tempo); if (v.emp5 && (v.tMnd = (v.tMnd || 0) + dt) > .5) { v.tMnd = 0; mandaE(v); } } else { v.assenta = 0; v.dormir = 0; v.vy = 0; v.ex = v.ez = v.ew = 0; if (v.emp5) { v.emp5 = 0; mandaE(v); } } } else if (v.cat.classe == 'moto') v.lean = apr(v.lean, .20, 6, dt); if (v.no && !v.dirigindo) levaNave(v); mostra(v, dt, p, noite); if(v.V.caixa) CAIXAS.quadro(v,d); if(v.alvo&&!v.dirigindo&&d<45) raspaSolo(v,dt,false); }
    if (fc.m) { let viv = 0; for (let i = 0; i < fc.n; i++) { if (fc.T[i * 2 + 1] <= 0) continue; viv = 1; fc.T[i * 2 + 1] -= dt; for (let e = 0; e < 3; e++) fc.P[i * 3 + e] += fc.V[i * 3 + e] * dt; const cl = fc.C[i * 4] > 1.5; fc.V[i * 3 + 1] -= (cl ? 9 : fc.A[i] || fc.C[i * 4 + 2] > .9 ? 6 : -.2) * dt; if (!cl) fc.T[i * 2] += dt * (fc.A[i] ? .02 : .9); fc.C[i * 4 + 3] *= exp(-2.2 * dt); } fc.m.visible = !!viv; if (viv) for (const k of ['position', 'cor', 'tam']) fc.m.geometry.attributes[k].needsUpdate = true; }
    // farol do veículo ligado mais perto de você
    let f = eu && eu.d.luz ? eu : null; if (!f) { let b = 45; for (const v of L.values()) if (v.V && v.d.luz && v.d.lig) { const d = hypot(v.x - px, v.z - pz); if (d < b) { b = d; f = v; } } } if (f && f.M) { const q = f.M.farois[0], cf = f.V?.u.uVip.value.y > .5 ? f.V.u.uFar.value : null; if (cf) F.farC.value.set(cf.r, cf.g, cf.b); else F.farC.value.set(1, .92, .78); F.farP.value.set(f.x + sin(f.yaw) * q[2], f.y + q[1] + .15, f.z + cos(f.yaw) * q[2], (f.cat.classe == 'heli' ? 2.6 : 2.0) * max(.15, noite)); const pi = f.pitch + (f.cat.classe == 'heli' ? .5 : .07); F.farD.value.set(sin(f.yaw) * cos(pi), -sin(pi), cos(f.yaw) * cos(pi), 0); } else F.farP.value.w = 0;
    FAROIS.quadro(L, eu, F.farP.value.w > 0 ? f : null, dt, px, py, pz, noite); ESTEIRA.quadro(L, dt, px, pz);
    // som: o seu e os dos outros, em ronco.js
    RONCO.quadro(dt, L, eu); }
  // veículo dirigido por outra pessoa: persegue a última posição recebida
  function segue(v, dt) { const a = v.alvo, kM = max(.75, (a.dt || 0) * 1.2); a.t += dt; const k = 1 - exp(-9 * dt), m = min(a.t, kM), mc = min(a.t, .4); if (!v.no || !L.has(v.no[0])) { /* continua a curva e a ladeira, não só a reta */ const V = hypot(a.vx, a.vz), w = V > 1 ? a.w : 0, r0 = atan2(a.vx, a.vz), r1 = r0 + w * mc, arco = abs(w) > .05, ex = arco ? a.x + V / w * (cos(r0) - cos(r1)) + sin(r1) * V * (m - mc) : a.x + a.vx * m, ez = arco ? a.z + V / w * (sin(r1) - sin(r0)) + cos(r1) * V * (m - mc) : a.z + a.vz * m, ey = a.y + a.vy * mc, vai = a.t < .4 ? 1 : 0; if (hypot(ex - v.x, ez - v.z) > 14) { v.x = ex; v.z = ez; v.y = ey; } if (a.t < kM) { v.x += sin(r1) * V * dt; v.z += cos(r1) * V * dt; } v.x += (ex - v.x) * k; v.z += (ez - v.z) * k; v.y += a.vy * dt * vai; v.y += (ey - v.y) * k; v.yaw += a.w * dt * vai; v.yaw += ang(a.yaw + a.w * mc - v.yaw) * k; } if (v.cat.classe == 'carro') { v.ay = apr(v.ay || 0, a.w * a.v, 10, dt); v.ax = apr(v.ax || 0, a.ac, 6, dt); DIRECAO.corpo(v, v.cat, min(dt, .04)); } v.pitch += (a.p - v.pitch) * k; v.roll += (a.r - v.roll) * k; v.lean += (a.l - v.lean) * k; v.v = a.v; v.est = apr(v.est, a.e, 9, dt); v.gas = a.g; v.rpm = apr(v.rpm, a.n, 6, dt); v.freando = a.f & 1; v.buz = a.f & 2; v.pisca = a.f >> 2 & 3; v.slip = (a.f >> 4 & 1) * .7; v.giraR = a.h; v.vy = 0; v.rot += v.cat.classe == 'heli' ? v.giraR * 34 * dt : v.v * dt / v.M.R; if (abs(v.v) > 6) poeira(v, dt, 0); if (a.t > 3) { v.alvo = null; v.v = 0; } }
  function recebe(p, e) { const v = L.get(p); if (!v || v == eu) return; if (longe(v)) { v.x = e.x; v.y = e.y; v.z = e.z; v.yaw = e.yaw; } /* sem isto ele parava a 230 m de quem olha e nunca mais aparecia, nem voltando para o lado da pessoa */ v.alvo = { t: 0, dt: min(1.2, v.alvo?.t || 0), x: e.x, y: e.y, z: e.z, yaw: e.yaw, p: e.p || 0, r: e.r || 0, l: e.l || 0, v: e.v || 0, e: e.e || 0, g: e.g || 0, n: e.n || 0, f: e.f || 0, h: e.h || 0, vx: e.vx || 0, vz: e.vz || 0, vy: e.vy || 0, w: e.w || 0, ac: v.alvo && v.alvo.t > .03 ? lim(((e.v || 0) - v.alvo.v) / v.alvo.t, -20, 12) : 0 }; }
  const estado = v => { const r = (x, n = 2) => +x.toFixed(n), fx = sin(v.yaw), fz = cos(v.yaw); return { x: r(v.x), y: r(v.y), z: r(v.z), yaw: r(v.yaw, 3), p: r(v.pitch - (v.emp || 0), 3), r: r(v.roll, 3), l: r(v.lean, 3), v: r(v.v), e: r(v.est, 3), g: r(v.gas), n: r(v.rpm), h: r(v.giraR), vx: r(fx * v.v + fz * v.vl), vz: r(fz * v.v - fx * v.vl), vy: r(v.vy), w: r(v.wy, 3), f: (v.freando ? 1 : 0) | (v.buz ? 2 : 0) | (v.pisca || 0) << 2 | (v.slip > .25 ? 16 : 0), no: v.no && v.chao ? [v.no[0], r(v.no[1]), r(v.no[2]), r(v.no[3]), r(v.no[4], 3)] : undefined }; };
  function estilhacos(m) {
    const v = L.get(m.placa);
    if (!v?.V) return;
    const p=m.ponto, o=v.V.pt[p[0]];
    if (!o?.isObject3D) return;
    const a=o.localToWorld(new T3.Vector3().fromArray(p,2));
    for(let i=0;i<20;i++) solta(a.x,a.y,a.z,Math.random()*4-2,Math.random()*3,Math.random()*4-2,.72,.86,.9,1,.036,.7);
    SOM.toca('vidraca',.7);
  }
  return { L, contatoAssoalho, raspaSolo, estilhacos, ligar(c, cb) { cena = c; onBatida = cb; particulas(); }, poe, tira, quadro, comando, recebe, estado, solta, bate, bateNave, pisoNave, emNave, matNeon, altAgua, dirige(v) { if (eu) eu.dirigindo = false; eu = v; if (v) { v.dirigindo = true; v.alvo = null; v.assenta = 0; } }, get eu() { return eu; }, enfeita, mostra, limpa() { for (const k of [...L.keys()]) tira(k); }, tempo: () => tempo };
})();

