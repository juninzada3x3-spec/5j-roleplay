// Portões das bases na tela: muro da frente dos QGs, pilares, folha de chapa com as cores do país, colisão que anda junto com a folha, som e luz de aviso.
var PORTAOV = (() => {
  const T3 = THREE, { sin, cos, PI, max, min, abs, hypot } = Math, SEG = PORTOES.SEG; let G = null;
  const eixo = (g, a, b) => [g.x - g.ax * a + g.nx * b, g.z - g.az * a + g.nz * b]; // a = ao longo do muro (+x do lote), b = para fora
  const caixa = (g, a, y, b, w, h, d) => { const [x, z] = eixo(g, a, b), c = cos(g.ry), s = sin(g.ry); return FISICA.caixa(x, g.y + y + h / 2, z, [c, 0, s, 0, 1, 0, -s, 0, c], w / 2, h / 2, d / 2); };
  function malha(fn) { const K = MODELOS.K, a = new K.Malha(); K.novo(); const o = K.alvo(a); fn(K); K.alvo(o); return VISUAL.geo(a); }
  // Duas folhas por mansão. As instâncias compartilham geometria e material.
  const lotes=new Map(), movendo=new Set();
  let folhas;
  const auxiliar=new T3.Object3D();
  function atualizaFolha(f){
    const u=f.p*f.p*(3-2*f.p), x=f.x+f.dx*u,z=f.z+f.dz*u;
    f.k.x=x;f.k.z=z;
    auxiliar.rotation.y=f.ry;
    for(let j=0;j<3;j++){
      auxiliar.position.set(x,f.y+(j ? j===1 ? .18 : f.h-.18 : f.h/2),z);
      auxiliar.scale.set(f.w,j ? .095 : f.h,j ? .15 : .11);
      auxiliar.updateMatrix();
      folhas.setMatrixAt(f.i+j,auxiliar.matrix);
    }
    folhas.instanceMatrix.needsUpdate=true;
  }
  function ligaCasas(cena){
    const lotesMapa=MANSOES.lista;
    if(!lotesMapa.length)return;
    folhas=new T3.InstancedMesh(new T3.BoxGeometry(),new T3.MeshStandardMaterial({roughness:.62,metalness:.24}),lotesMapa.length*6);
    folhas.layers.set(2); folhas.castShadow=folhas.receiveShadow=true;
    let i=0;
    for(const m of lotesMapa){
      const id='m'+Math.round(m.x)+'_'+Math.round(m.z);
      const c=cos(m.ry),s=sin(m.ry),b=m.d/2-.15*m.sz-.27;
      const par=[];
      for(const social of [false,true]){
        const a=m.s*(social?3.4:9.4)*m.sx,w=(social?1.42:5.18)*m.sx;
        const x=m.x+c*a+s*b,z=m.z-s*a+c*b,h=social?2.24:2.38;
        const curso=(w+.14)*m.s*(social?-1:1),dx=c*curso,dz=-s*curso;
        // A grade de colisão cobre todo o trilho. Só a folha bloqueia a passagem.
        const k=FISICA.caixa(x+dx/2,m.y+h/2-.1,z+dz/2,[c,0,s,0,1,0,-s,0,c],(w+abs(curso))/2,h/2+.2,.08);
        k.hx=w/2;
        const f={i,k,x,z,dx,dz,w,h,ry:m.ry,y:m.y,p:0,alvo:0};
        folhas.setColorAt(i,new T3.Color([0,3,5].includes(m.i%6)?0x925c39:0x47505c));
        for(let j=1;j<=2;j++)folhas.setColorAt(i+j,new T3.Color(0x252932));
        atualizaFolha(f);par.push(f);i+=3;
      }
      lotes.set(id,par);
    }
    cena.add(folhas);
  }
  function casa(c,imediata=false){
    const par=lotes.get(c[0]); if(!par)return;
    par.forEach((f,i)=>{
      f.alvo=c[i+3]?1:0;
      if(imediata){f.p=f.alvo;movendo.delete(f);atualizaFolha(f);}
      else if(f.alvo!==f.p)movendo.add(f);
    });
  }
  function casas(estados){
    for(const id of lotes.keys())casa(estados.get(id)||[id],true);
  }
  function animaCasas(dt){
    for(const f of movendo){
      const passo=dt/(f.w>2?1.35:.62);
      f.p=f.alvo?min(1,f.p+passo):max(0,f.p-passo);
      atualizaFolha(f);
      if(f.p===f.alvo)movendo.delete(f);
    }
  }
  function liga(cena) { if (G) return; ligaCasas(cena); const mat = PREDIOS.mats()[0], P = PREDIOS, { bx, CORR } = P.F, LI = PORTOES.todos(DADOS.pontos), PT = DADOS.pontos.filter(p => p.t == 'quartel' && p.pos); G = [];
    for (const g of LI) { if (!g) continue; if (g.of) { oficina(cena, mat, P, g); continue; } const p = g.lj ? DADOS.pontos.find(q => q.n == g.lj) : PT.find(q => q.fac == g.i), F = g.lj ? ['#c8202a', '#e9e6dc'] : DADOS.paises[p.pais].fita, c1 = F[0] == '#f7f6f2' ? F[1] : F[0], nobre = p.nobre || g.lj, W = g.w, H = g.h, FE = P.cr('#22252a', .45, .5), CI = P.CONC(nobre ? '#c9bfae' : '#8f8b83'), par = P.PAR(nobre ? '#efe9dc' : '#d8cfbf', .5), dz = -.34;
      const fixa = malha(K => { const { em, cx, haste } = K, nome = g.lj ? 'LAVA JATO' : CATALOGO.NOMES_FAC[g.i].toUpperCase();
        for (const s of [-1, 1]) { bx(s * (W / 2 + .45), -.6, 0, .9, H + 1.5, .9, CI); bx(s * (W / 2 + .45), H + .9, 0, 1.06, .14, 1.06, FE); bx(s * (W / 2 + .45), H + .50, 0, .94, .16, .94, P.LED(c1)); cx(s * (W / 2 + .45), 1.0, .47, .22, .34, .05, FE, { r: .02, n: 1 }); }
        bx(0, H + .10, 0, W + 1.8, .62, .34, FE); P.letra(nome, 0, H + .22, .18, .36, '#ffffff', { max: W - .4 }); em(0, 0, 0, PI, () => P.letra(nome, 0, H + .22, .18, .36, '#ffffff', { max: W - .4 }));
        cx(-W / 2, -.02, dz, W * 2, .05, .12, FE, { r: 0 }); cx(-W / 2, H - .02, dz, W * 2 + .2, .12, .14, FE, { r: 0 }); // trilho de baixo e guia de cima
        for (const x of [-W - .1]) bx(x, 0, dz - .22, .12, H, .12, FE);
        if (!nobre) { const M = 10.4, zc = 8.2, y1 = 3.5, muro = (x0, x1) => { const w = x1 - x0; if (w < .1) return; bx((x0 + x1) / 2, -.6, 0, w, y1 + .6, .22, par, { e: 3 }); bx((x0 + x1) / 2, y1, 0, w + .04, .10, .34, CI); }, L0 = -M - g.lx, L1 = M - g.lx; muro(L0, -W / 2 - .9); muro(W / 2 + .9, L1); for (const [x, s] of [[L0, 1], [L1, -1]]) { bx(x, -.6, -2.35, .22, y1 + .6, 4.7, par); bx(x, y1, -2.35, .34, .10, 4.8, CI); bx(x + s * .7, -.6, -4.7, 1.4, y1 + .6, .22, par); }
          for (const [a, b, z0, z1] of [[L0, L1, 0, 0]]) for (let k = 0; k < 3; k++) haste([a, y1 + .28 + k * .17, .12 + k * .10], [b, y1 + .28 + k * .17, .12 + k * .10], .012, FE, 4); for (let x = L0 + .1; x < L1; x += 2.05) if (abs(x) > W / 2 + .5) haste([x, y1, 0], [x, y1 + .68, .36], .02, FE, 4); bx((L0 - W / 2 - .9) / 2, 1.5, .115, abs(L0) - W / 2 - .9, .5, .02, P.PAR(c1)); }
        // guichê no muro: quem é de fora compra pela rua
        if (!g.lj) { const x = (nobre ? -17.6 : -6) - g.lx, z = .14; bx(x, .92, z + .16, 2.3, .08, .62, FE); bx(x, 1.0, z - .02, 2.0, 1.25, .10, P.M(36, '#ffd9a0')); for (let i = 0; i <= 9; i++) bx(x - 1 + i * 2 / 9, 1.0, z + .08, .035, 1.25, .035, FE); for (const y of [1.0, 1.6, 2.24]) bx(x, y, z + .08, 2.06, .04, .05, FE); bx(x, 2.42, z + .34, 2.6, .08, .9, CORR(c1, .3)); P.letra('Loja', x, 2.56, z + .10, .42, '#ffe9b0', { max: 2 }); } });
      const folha = malha(K => { const { cx, haste } = K, n = Math.round(W / .24), q = W / n; bx(0, .06, 0, W, .16, .12, FE); bx(0, H - .22, 0, W, .16, .12, FE); for (const s of [-1, 1]) bx(s * (W / 2 - .08), .06, 0, .16, H - .12, .12, FE); bx(0, H * .5, 0, W, .12, .12, FE);
        for (let i = 0; i < n; i++) bx(-W / 2 + (i + .5) * q, .2, i % 2 ? .022 : -.022, q + .01, H - .4, .05, CORR(i % 2 ? '#4a4f56' : '#565c64', .25)); // chapa em calhas
        for (const s of [-1, 1]) { for (let k = 0; k < F.length; k++) bx(0, H * .60 + k * .20, s * .062, W - .34, .19, .02, P.PAR(F[k])); const D = 9; for (let i = 0; i < D; i++) bx(-W / 2 + .4 + i * (W - .8) / (D - 1), .34, s * .064, .26, .34, .02, i % 2 ? P.cr('#e8b81c', .5) : P.cr('#17181b', .6)); }
        for (let x = -W / 2 + .2; x < W / 2; x += .34) haste([x, H - .08, 0], [x, H + .04, 0], .018, FE, 4); for (const s of [-1, 1]) for (const x of [-W * .36, 0, W * .36]) cx(x, .02, s * .0, .20, .12, .16, P.cr('#17181b', .5), { r: .02, n: 1 }); });
      const luz = malha(K => { K.cil(0, 0, 0, .11, .18, P.LED('#ff9a1a'), { n: 12 }); }), o = new T3.Group(); o.position.set(g.x, g.y, g.z); o.rotation.y = g.ry; const mf = new T3.Mesh(fixa, mat), ml = new T3.Mesh(folha, mat), mg = new T3.Mesh(luz, mat); mf.castShadow = mf.receiveShadow = ml.castShadow = ml.receiveShadow = true; ml.position.z = dz; mg.position.set(W / 2 + .45, H + 1.08, 0); mg.visible = false; o.add(mf, ml, mg); o.traverse(q => q.layers.set(2)); cena.add(o); o.updateMatrixWorld(true); mf.matrixAutoUpdate = false;
      // colisão: pilares e viga parados; a folha é uma caixa que anda
      for (const s of [-1, 1]) caixa(g, s * (W / 2 + .45), -.6, 0, .9, H + 1.6, .9); caixa(g, 0, H + .1, 0, W, .7, .4); if (!nobre) { const M = 10.4, L0 = -M - g.lx, L1 = M - g.lx, m = (x0, x1) => x1 - x0 > .1 && caixa(g, (x0 + x1) / 2, -.6, 0, x1 - x0, 4.9, .26); m(L0, -W / 2 - .9); m(W / 2 + .9, L1); for (const [x, s] of [[L0, 1], [L1, -1]]) { caixa(g, x, -.6, -2.35, .26, 4.9, 4.7); caixa(g, x + s * .7, -.6, -4.7, 1.4, 4.9, .26); } }
      const k = caixa(g, -W / 2, -.2, dz, W * 2, H + .2, .16); k.hx = W / 2; const q = { g, o, ml, mg, k, p: 0, a: 0, dz, som: 0 }; G[g.i] = q; poe(q); } }
  // portão da oficina de luxo: folha preta em gomos, com uma faixa de vidro, que sobe inteira. A fachada é do prédio (predios.js, oficinaLux)
  function oficina(cena, mat, P, g) { const W = g.w, H = g.h, FE = P.cr('#0e0f12', .25, .6), AL = P.cr('#6a6f78', .3, .8), VD = P.cr('#1d3142', .05, .6), dz = -.1;
    const folha = malha(K => { const { bx } = P.F, n = 6, h = H / n; for (let i = 0; i < n; i++) { bx(0, i * h + .01, 0, W - .04, h - .02, .09, i == 3 ? VD : FE, { c: 0 }); bx(0, i * h, 0, W - .02, .025, .11, AL, { c: 0 }); }
      for (let k = 0; k <= 8; k++) bx(-W / 2 + .06 + k * (W - .12) / 8, 0, 0, .07, H, .12, AL, { c: 0 }); bx(0, .05, .06, W - .2, .07, .02, P.LED('#ff3b1f'), { c: 0 }); });
    const luz = malha(K => { K.cil(0, 0, 0, .11, .18, P.LED('#ff9a1a'), { n: 12 }); }), o = new T3.Group(); o.position.set(g.x, g.y, g.z); o.rotation.y = g.ry; const ml = new T3.Mesh(folha, mat), mg = new T3.Mesh(luz, mat);
    ml.position.z = dz; mg.position.set(W / 2 + .3, H + .1, .2); mg.visible = false; ml.castShadow = ml.receiveShadow = true; o.add(ml, mg); o.traverse(q => q.layers.set(2)); cena.add(o); o.updateMatrixWorld(true);
    const k = caixa(g, 0, 0, dz, W, H, .16), q = { g, o, ml, mg, k, ky: [k.y, k.y0, k.y1], p: 1, a: 1, dz, som: 0, tr: 0, f: -1 }; G[g.i] = q; poe(q); }
  function poe(q) { const { g } = q; if (g.of) { const u = q.p * q.p * (3 - 2 * q.p); q.ml.scale.y = 1 - .94 * u; q.ml.position.y = g.h * .94 * u; const s = u * (g.h + .1); q.k.y = q.ky[0] + s; q.k.y0 = q.ky[1] + s; q.k.y1 = q.ky[2] + s; q.ml.updateMatrixWorld(true); return; }
    const s = q.p * q.p * (3 - 2 * q.p) * (g.w - .05); q.ml.position.x = -s; const [x, z] = eixo(g, -s, q.dz); q.k.x = x; q.k.z = z; q.ml.updateMatrixWorld(true); }
  const chega = v => { const q = G?.[v[0]]; if (!q) return; const era = q.a; q.a = v[1]; q.tr = v[3]; q.f = v[4]; if (abs(q.p - v[2]) > .12) { q.p = v[2]; poe(q); } if (era != q.a) som(q, 1); };
  // motor e ferro correndo no trilho, mais alto quanto mais perto
  function som(q, liga_) { const X = SOM.ctx; if (!X) return; const j = CENA.estado.j.p, d = hypot(j[0] - q.g.x, j[2] - q.g.z), v = max(0, 1 - d / 60) ** 2 * .5; if (v < .004) return; const t = X.currentTime, dur = SEG * (q.a ? 1 - q.p : q.p) + .15, s = SOM.entra('ambiente'); if (!liga_ || dur < .2) return; const o = X.createOscillator(), o2 = X.createOscillator(), f = X.createBiquadFilter(), k = X.createGain(); o.type = 'sawtooth'; o.frequency.value = 58; o2.type = 'square'; o2.frequency.value = 87; f.type = 'lowpass'; f.frequency.value = 420; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v * .30, t + .15); k.gain.setValueAtTime(v * .30, t + max(.2, dur - .1)); k.gain.linearRampToValueAtTime(0, t + dur + .05); o.connect(f); o2.connect(f); f.connect(k); k.connect(s); o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1); for (let i = 0; i < dur * 7; i++) bate(X, s, t + i / 7 + Math.random() * .03, v * .14, 1500 + Math.random() * 700, .05); bate(X, s, t + dur, v * .9, 240, .35); bate(X, s, t + dur, v * .5, 1100, .22); }
  function bate(X, s, t, v, f, d) { const o = X.createOscillator(), k = X.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d); k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(k); k.connect(s); o.start(t); o.stop(t + d + .02); }
  function quadro(dt, p) { animaCasas(dt); if (!G) return; const t = performance.now() / 1000; for (const q of G) { if (!q) continue; const d = hypot(p[0] - q.g.x, p[2] - q.g.z); q.o.visible = d < 900; const alvo = q.a ? 1 : 0; if (q.p != alvo) { q.p = alvo ? min(1, q.p + dt / SEG) : max(0, q.p - dt / SEG); poe(q); q.mg.visible = (t * 2.4 % 1) < .5; } else if (q.mg.visible) q.mg.visible = false; } }
  async function sincroniza() { const r = await REDE.pede('portoes'); if (!r.ok || !G) return; const ab = new Map(r.l.map(v => [v[0], v])); for (const q of G) if (q) { const v = ab.get(q.g.i) || (q.g.of ? [q.g.i, 1, 1, 0, -1] : [q.g.i, 0, 0, 1, q.g.i]); q.a = v[1]; q.p = v[2]; q.tr = v[3]; q.f = v[4]; poe(q); } }
  REDE.quando('portao', m => chega(m.v));
  // meu = membro da facção responsável (ou administrador). Destrancado, o portão serve para todo mundo
  const meu = p => { const q = G?.[p.pg]; return !!q && ((q.g.of ? JOGO.E?.serv?.emp == 'mecanico' : JOGO.E?.fac?.i === q.f) || (ADM.nivel?.() || 0) >= 80); }, texto = p => { const q = G?.[p.pg]; return !q?.tr || meu(p) ? q?.a ? 'Fechar o portão' : 'Abrir o portão' : 'Tocar o interfone'; }, tranca = p => meu(p) ? G[p.pg].tr ? 'Destrancar o portão' : 'Trancar o portão' : '';
  return { liga, quadro, sincroniza, casa, casas, texto, tranca, chega, get G() { return G; } };
})();
