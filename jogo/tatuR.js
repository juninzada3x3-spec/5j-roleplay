// Pinta as tatuagens na figura da pele de cada pessoa (a mesma da GENTE.pele), então elas seguem a animação e somem debaixo da roupa.
// Cada desenho é projetado no corpo parado em 3D (cilindro nos braços e pernas, plano no tronco), sem costura das ilhas da pele.
var TATUR = (() => {
  const T3 = THREE, { min, max, ceil, sqrt, log2, cos, sin, PI, hypot } = Math, MAXN = 16;
  const ZONAS = ['braD', 'braE', 'antD', 'antE', 'maoD', 'maoE', 'dedD', 'dedE', 'tronco', 'pesc', 'cab', 'coxaD', 'coxaE', 'pernaD', 'pernaE', 'nada'];
  const zonaDo = n => { const l = n.slice(-1), b = n.slice(0, -1); if (b == 'bra') return 'bra' + l; if (b == 'ant') return 'ant' + l; if (b == 'mao') return 'mao' + l; if (/^(ind|med|ane|min|pol)\d$/.test(b)) return (b.startsWith('pol') && b.endsWith('1') ? 'mao' : 'ded') + l; if (b == 'coxa') return 'coxa' + l; if (b == 'perna') return 'perna' + l; if (n == 'pesc') return 'pesc'; if (n == 'cab' || n == 'queixo') return 'cab'; if (/^col|^clav|^quadril/.test(n)) return 'tronco'; return 'nada'; };
  const geos = {};
  function geo(g) {
    if (geos[g]) return geos[g];
    const D = GENTE.D, nb = GENTE.M.nb, nr = D.rb.length, P = D['p' + g], N = D['n' + g], os_ = CORPOS.esqueleto[g].ossos, zi = os_.map(o => ZONAS.indexOf(zonaDo(o[0])));
    const Q = new Float32Array(nr * 3), M = new Float32Array(nr * 3), U = new Float32Array(nr * 2), Z = [0, 1, 2, 3].map(() => new Float32Array(nr * 4));
    for (let i = 0; i < nr; i++) {
      const b = D.rb[i]; for (let e = 0; e < 3; e++) { Q[i * 3 + e] = P[b * 3 + e]; M[i * 3 + e] = N[b * 3 + e]; }
      U[i * 2] = D.ruv[i] / 65535; U[i * 2 + 1] = D.ruv[nr + i] / 65535;
      for (let e = 0; e < 4; e++) { const w = D.W[e * nb + b]; if (!w) continue; const z = zi[D.J[e * nb + b]]; Z[z >> 2][i * 4 + (z & 3)] += w / 255; }
    }
    const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.BufferAttribute(Q, 3)); G.setAttribute('nr', new T3.BufferAttribute(M, 3)); G.setAttribute('uv', new T3.BufferAttribute(U, 2)); Z.forEach((a, k) => G.setAttribute('z' + k, new T3.BufferAttribute(a, 4))); G.setIndex(new T3.BufferAttribute(new Uint16Array(D.I0), 1));
    return geos[g] = G;
  }
  // ---------- onde cada região fica no corpo parado ----------
  const v = a => new T3.Vector3(...a);
  // sob medida por corpo (h: homem, m: mulher), em metros. volta: altura do fechamento, calculada pela volta média do membro
  // para a figura esticar o mínimo e cobrir quase tudo. largura: quanto a mulher reduz. rosto: [x, y, z] a partir do meio da cabeça.
  const VOLTA = { braco: { h: .50, m: .45 }, coxa: { h: .41, m: .39 }, canela: { h: .36, m: .33 } };
  const MULHER = { inteira: .9, mao: .87, frente: .86, barriga: .82, face: .92 };
  const ROSTO = { bochecha: { p: [.044, -.040, .062], n: [.45, 0, 1] }, tempora: { p: [.058, .000, .050], n: [.75, 0, .8] }, testa: { p: [.022, .044, .072], n: [.22, .25, 1] } };
  const ROSTO_M = { tempora: { p: [.060, -.017, .056], n: [.65, 0, 1] } };  // o cabelo comprido cobre a têmpora: desce para a maçã do rosto
  // só as peças novas e as inteiras (que já encolhiam): quem já tem tatuagem não vê nada mudar
  const medida = (d, g) => g != 'm' ? 1 : d.inteira ? MULHER.inteira : d.nova && MULHER[d.mao ? 'mao' : d.frente ? 'frente' : d.barriga ? 'barriga' : d.face ? 'face' : ''] || 1;
  function quadro(g, r, d) {
    const J = Object.fromEntries(CORPOS.esqueleto[g].ossos.map(o => [o[0], v(o[2])])), m = g == 'm', e = m ? .93 : 1, R = TATUAGENS.R;
    const meio = (a, b, t = .5) => a.clone().lerp(b, t), dir = (a, b) => b.clone().sub(a).normalize(), perp = (d, u) => d.clone().addScaledVector(u, -d.dot(u)).normalize();
    const s = [R.braE, R.antE, R.maoE, R.dedE, R.ombE, R.pernaE, R.pantE, R.fechE].includes(r) ? 'E' : 'D', k = s == 'E' ? 1 : -1;
    // cilindro: eixo de uma junta à outra; "cima" aponta para a junta de perto do tronco e "ref" é o meio do desenho
    const cil = (a, b, t, ref, raio, zonas, dx, dy) => { const up = dir(b, a); return { modo: 1, o: meio(a, b, t), up, ref: perp(ref, up), raio, zonas, dx, dy }; };
    const plano = (o, n, up, zonas, dx, dy, minimo = .12, alc = .2) => { n = n.clone().normalize(); const u = perp(up, n); return { modo: 0, o, up: u, ref: new T3.Vector3().crossVectors(u, n).normalize(), n, minimo, alc, zonas, dx, dy }; };
    const fora = new T3.Vector3(k, 0, 0), frente = v([0, 0, 1]), tras = v([0, 0, -1]), cima = v([0, 1, 0]);
    // fechamento por foto: o meio do desenho fica na frente e a emenda atrás do membro
    if (d?.volta && r >= R.pernaD && r <= R.pantE) { const coxa = r <= R.pernaE, a = J[(coxa ? 'coxa' : 'perna') + s], b = J[(coxa ? 'perna' : 'pe') + s], up = dir(b, a); return { modo: 2, o: meio(a, b, coxa ? .55 : .48), up, ref: perp(frente, up), b: v([0, -9, 0]), up2: up, comp: d.nova ? VOLTA[coxa ? 'coxa' : 'canela'][g] : d.w * d.asp, volta: d.w, zonas: [(coxa ? 'coxa' : 'perna') + s], dx: .5, dy: .18 }; }
    if (r == R.braD || r == R.braE) return cil(J['bra' + s], J['ant' + s], .52, fora, .047 * e, ['bra' + s], .14, .10);
    if (r == R.antD || r == R.antE) return cil(J['ant' + s], J['mao' + s], .45, fora, .036 * e, ['ant' + s], .11, .10);
    if (r == R.maoD || r == R.maoE) return plano(meio(J['mao' + s], J['med1' + s], .62), v([k, .35, .1]), dir(J['med1' + s], J['mao' + s]), d?.mao ? ['mao' + s, 'ded' + s] : ['mao' + s], .03, .04, .05, .07);
    if (r == R.dedD || r == R.dedE) return plano(meio(J['med1' + s], J['med2' + s], .5), v([k, .35, .1]), dir(J['med2' + s], J['med1' + s]), ['ded' + s], .035, .02, 0, .045);
    if (r == R.ombD || r == R.ombE) return plano(J['bra' + s].clone().add(v([k * .025 * e, -.015, 0])), v([k, .45, 0]), cima, ['bra' + s, 'tronco'], .05, .05, .05, .11);
    // costas e peito inteiros: vão de ombro a ombro; nas costas o meio sobe um pouco para não sumir na calça
    if (d?.inteira && r == R.peito) return plano(v([0, J.col3.y - .045, 0]), frente, cima, ['tronco'], .13 * e, .08, .08, .27);
    // barriga inteira: fica acima do cós da calça (1,015 no homem, 0,945 na mulher) e abaixo do peito
    if (d?.barriga) return plano(v([0, m ? 1.065 : 1.162, 0]), frente, cima, ['tronco'], .09 * e, .06, .15, .24);
    if (d?.face && r == R.rosto) { const C = GENTE.M.esq[g].C, q = (m && ROSTO_M[d.face]) || ROSTO[d.face]; return plano(v([C[0] + q.p[0] * e, C[1] + q.p[1] * e, C[2] + q.p[2] * e]), v(q.n), cima, ['cab'], .03, .025, .05, .045); }
    if (d?.inteira && r == R.costas) return plano(v([0, J.col3.y - .09 * e, 0]), tras, cima, ['tronco', 'pesc', 'braD', 'braE'], .12 * e, .18, .08, .36);
    if (r == R.peito) return plano(v([0, J.col3.y - .045, 0]), frente, cima, ['tronco'], .13 * e, .08, .2, .26);
    if (r == R.abdome) return plano(v([0, J.col1.y + .03, 0]), frente, cima, ['tronco'], .09 * e, .10, .2, .2);
    if (r == R.costas) return plano(v([0, J.col3.y - .12 * e, 0]), tras, cima, ['tronco', 'pesc', 'braD', 'braE'], .12 * e, .18, .1, .34);
    if (r == R.pescoco) { const o = J.pesc.clone().add(v([0, (d?.nova ? .018 : .052) * e, .012])); /* as novas ficam abaixo do queixo */ return { modo: 1, o, up: cima.clone(), ref: d?.frente ? frente.clone() : v([1, 0, .25]).normalize(), raio: .056 * e, zonas: d?.nova ? ['pesc', 'cab', 'tronco'] : ['pesc'], dx: .17, dy: .045 }; }
    if (r == R.rosto) { const C = GENTE.M.esq[g].C; return plano(v([C[0] + .045 * e, C[1] - .018 * e, C[2] + .06]), v([.35, 0, 1]), cima, ['cab'], .09, .08, .15, .045); }
    if (r == R.pernaD || r == R.pernaE) return cil(J['coxa' + s], J['perna' + s], .68, v([k * .7, 0, .75]), .072 * e, ['coxa' + s], .2, .16);
    if (r == R.pantD || r == R.pantE) return cil(J['perna' + s], J['pe' + s], .36, tras, .052 * e, ['perna' + s], .16, .14);
    if (r == R.fechD || r == R.fechE) { const a = J['bra' + s], b = J['ant' + s], c = J['mao' + s], up = dir(b, a), L = a.distanceTo(b) + b.distanceTo(c); return { modo: 2, o: meio(a, b, (L / 2) / a.distanceTo(b)), up, ref: perp(d?.volta ? frente : fora, up), b, up2: dir(c, b), comp: d?.nova && d.volta ? VOLTA.braco[g] : L * 1.04, zonas: ['bra' + s, 'ant' + s], dx: .5, dy: .18 }; }
    const o = v([0, J.col2.y - .02, -.005]); return { modo: 2, o, up: cima.clone(), ref: frente.clone(), b: v([0, -9, 0]), up2: cima.clone(), comp: .52 * e, zonas: ['tronco'], dx: .5, dy: .12 };
  }
  // ---------- desenhos da pessoa em uma folha só ----------
  function folha(l) {
    const n = ceil(sqrt(l.length)), C = l.some(t => TATUD.ehFoto(t[0])) && n < 4 ? 1024 : 512, c = document.createElement('canvas'); c.width = c.height = n * C; const x = c.getContext('2d'), q = [];
    l.forEach((t, i) => { const d = TATUD.desenho(t[0], C - 8); if (!d) { q.push(null); return; } const px = (i % n) * C + 4, py = ((i / n) | 0) * C + 4; x.drawImage(d, px, py); q.push({ rect: [px / c.width, 1 - (py + d.height) / c.height, d.width / c.width, d.height / c.height], larg: d.width }); });
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.NoColorSpace; t.premultiplyAlpha = false; t.anisotropy = 4; return { t, q };
  }
  let prog = null;
  function prepara() {
    if (prog) return prog;
    const arr = f => Array.from({ length: MAXN }, f), V3 = () => new T3.Vector3(), V4 = () => new T3.Vector4();
    const u = { tD: { value: null }, nT: { value: 0 }, fora: { value: new T3.Vector2() }, uO: { value: arr(V4) }, uU: { value: arr(V4) }, uR: { value: arr(V4) }, uN: { value: arr(V4) }, uB: { value: arr(V4) }, uU2: { value: arr(V3) }, uS: { value: arr(V4) }, uA: { value: arr(V4) }, uT: { value: arr(V4) }, uZ: { value: Array.from({ length: MAXN * 4 }, V4) } };
    const m = new T3.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, side: T3.DoubleSide, blending: T3.NoBlending,
      vertexShader: 'attribute vec3 nr;attribute vec4 z0,z1,z2,z3;uniform vec2 fora;varying vec3 p,n;varying vec4 a,b,c,d;void main(){p=position;n=nr;a=z0;b=z1;c=z2;d=z3;gl_Position=vec4(uv*2.-1.+fora,0.,1.);}',
      fragmentShader: `precision highp float;varying vec3 p,n;varying vec4 a,b,c,d;uniform sampler2D tD;uniform int nT;uniform vec4 uO[${MAXN}],uU[${MAXN}],uR[${MAXN}],uN[${MAXN}],uB[${MAXN}],uS[${MAXN}],uA[${MAXN}],uT[${MAXN}],uZ[${MAXN * 4}];uniform vec3 uU2[${MAXN}];
      void main(){vec4 acc=vec4(0.);vec3 nn=normalize(n);
        for(int i=0;i<${MAXN};i++){if(i>=nT)break;
          if(dot(a,uZ[i*4])+dot(b,uZ[i*4+1])+dot(c,uZ[i*4+2])+dot(d,uZ[i*4+3])<.5)continue;
          float modo=uO[i].w;vec3 q=p-uO[i].xyz,U=uU[i].xyz,R=uR[i].xyz;vec2 w;
          if(modo<.5){if(dot(nn,uN[i].xyz)<uN[i].w||length(q)>uR[i].w)continue;w=vec2(dot(q,R),dot(q,U));}
          else{float base=0.;if(modo>1.5&&dot(p-uB[i].xyz,U)<0.){base=uB[i].w;U=uU2[i];q=p-uB[i].xyz;R=normalize(R-U*dot(R,U));}
            float h=dot(q,U);vec3 r=q-U*h;float an=atan(dot(r,cross(U,R)),dot(r,R));
            w=vec2(modo>1.5?an/6.2831853:an*uU[i].w,h+base);}
          w-=uT[i].xy;if(modo>1.5)w.x=fract(w.x+.5)-.5;
          float cg=cos(uT[i].z),sg=sin(uT[i].z);
          w=vec2(cg*w.x+sg*w.y,-sg*w.x+cg*w.y);
          vec2 st=w/uS[i].xy+.5;if(st.x<0.||st.x>1.||st.y<0.||st.y>1.)continue;
          vec4 t=textureLod(tD,uA[i].xy+st*uA[i].zw,uS[i].w);if(t.a<.004)continue;
          float lu=dot(t.rgb,vec3(.3,.55,.15)),al=t.a;vec3 col=t.rgb*.9+vec3(.01,.03,.04);
          if(uT[i].w<.5){col=mix(vec3(.05,.075,.095),vec3(.20,.25,.28),lu);al*=1.-.86*smoothstep(.08,.92,lu);}
          al*=uS[i].z;acc=acc*(1.-al)+vec4(col*al,al);
        }
        gl_FragColor=acc;}` });
    const mj = new T3.ShaderMaterial({ uniforms: { tA: { value: null } }, depthTest: false, depthWrite: false, transparent: true, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendSrcAlpha: T3.ZeroFactor, blendDstAlpha: T3.OneFactor,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 v;uniform sampler2D tA;void main(){vec4 t=texture2D(tA,v);if(t.a<.004)discard;gl_FragColor=t*.93;}' });
    const cena = new T3.Scene(), cena2 = new T3.Scene(), cam = new T3.Camera(), malha = new T3.Mesh(new T3.BufferGeometry(), m), tela = new T3.Mesh(new T3.PlaneGeometry(2, 2), mj); malha.frustumCulled = tela.frustumCulled = false; cena.add(malha); cena2.add(tela);
    return prog = { u, m, mj, cena, cena2, cam, malha };
  }
  // quem tem tatuagem usa a pele com o dobro do lado (a própria pessoa e quem está bem perto), para o traço não borrar
  // realismo pede mais detalhe: quatro vezes o lado, só na própria pessoa, na textura mais alta e com placa que aguente
  const lado = (a, tam) => { const l = TATUAGENS.lista(a), q = globalThis.CENA?.VID?.tex ?? 0; if (!l.length || q > 1) return tam; const meu = globalThis.TATUV?.est || JSON.stringify(a.tats) == JSON.stringify(globalThis.JOGO?.E?.ap?.tats); return q < 1 && tam >= 1024 && meu && CENA.rend.capabilities.maxTextureSize >= 8192 && l.some(t => TATUD.ehFoto(t[0])) ? tam * 4 : tam * 2; };
  function pinta(R, alvo, a) {
    const l = TATUAGENS.lista(a); if (!l.length) return;
    const P = prepara(), u = P.u, f = folha(l), dens = alvo.width * .36;
    let n = 0;
    l.forEach((t, i) => {
      const dz = f.q[i]; if (!dz) return; const d = TATUAGENS.CAT.get(t[0]), q = quadro(a.g, t[1], d);
      let W, H, du = t[2] / 100 * q.dx, dv = t[3] / 100 * q.dy, ppm;
      if (q.modo == 2) { const s = t[4] / 100; W = d.volta ? min(1, s) : s; H = q.comp * s; ppm = dz.larg / ((q.volta || .28) * s); }
      else { W = TATUAGENS.largura(t) * medida(d, a.g); H = W * d.asp; ppm = dz.larg / W; }
      u.uO.value[n].set(q.o.x, q.o.y, q.o.z, q.modo); u.uU.value[n].set(q.up.x, q.up.y, q.up.z, q.raio || 0); u.uR.value[n].set(q.ref.x, q.ref.y, q.ref.z, q.alc || 9);
      if (q.n) u.uN.value[n].set(q.n.x, q.n.y, q.n.z, q.minimo); if (q.b) { u.uB.value[n].set(q.b.x, q.b.y, q.b.z, q.b.clone().sub(q.o).dot(q.up)); u.uU2.value[n].copy(q.up2); }
      u.uS.value[n].set(W, H, t[6] / 100, max(0, min(5, log2(ppm / dens) - .35))); u.uT.value[n].set(du, dv, t[5] * PI / 180, t[7]); u.uA.value[n].set(...dz.rect);
      for (let k = 0; k < 4; k++) u.uZ.value[n * 4 + k].set(...[0, 1, 2, 3].map(e => q.zonas.includes(ZONAS[k * 4 + e]) ? 1 : 0));
      n++;
    });
    const tmp = new T3.WebGLRenderTarget(alvo.width, alvo.height, { depthBuffer: false });
    u.tD.value = f.t; u.nT.value = n; P.malha.geometry = geo(a.g);
    R.setRenderTarget(tmp); R.setClearColor(0x000000, 0); R.autoClear = true;
    const e = 2 * 2.4 / 1024; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -.5], [0, .5], [.5, 0], [-.5, 0], [0, 0]]) { u.fora.value.set(x * e, y * e); R.render(P.cena, P.cam); R.autoClear = false; }
    P.mj.uniforms.tA.value = tmp.texture; R.setRenderTarget(alvo); R.autoClear = false; R.render(P.cena2, P.cam);
    tmp.dispose(); f.t.dispose();
  }
  return { pinta, lado, quadro, geo };
})();
