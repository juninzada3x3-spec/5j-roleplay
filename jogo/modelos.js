// Veículos modelados por código: carroceria contínua, portas que abrem, vidros, interior, volante, rodas, faróis. +z é a frente.
var MODELOS = (() => {
  if (typeof MOVEIS === 'undefined') globalThis.MOVEIS = require('../cidade/moveis.js');
  const K = MOVEIS, { mt, em, cx, bl, Q, pano, torno, cil, disco, esfera, tubo, haste, curva, Malha } = K, { PI, sin, cos, min, max, abs, hypot, sqrt, pow, atan2 } = Math, TAU = PI * 2, lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mis = (a, b, t) => a + (b - a) * t, sua = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ID = { pint: 1, seg: 2, vidro: 3, pneu: 4, cromo: 5, plast: 6, farol: 7, lant: 8, seta: 9, int: 10, painel: 11, placa: 12, liga: 13, giroA: 14, giroB: 15, texto: 16, madeira: 17, preto: 18, re: 19, luz: 20, tela: 21 };
  const m = (id, k = '#ffffff', r = .5, mm = 0, e = 0) => mt(ID[id], k, r, mm, e), PINT = m('pint', '#ffffff', .28, .1), SEG = m('seg', '#ffffff', .30, .1), VID = m('vidro', '#ffffff', .04), PNEU = m('pneu', '#17181a', .85), CROMO = m('cromo', '#d6d8da', .12, 1), PRETO = m('plast', '#141517', .55), PRETOB = m('plast', '#0c0d0f', .12), FAROL = m('farol', '#ffffff', .05), LANT = m('lant', '#c2151c', .10), SETA = m('seta', '#f08a1a', .10), RE = m('re', '#6f747a', .12) /* apagada é lente cinza; acesa quem clareia é o shader */, FRESTA = m('preto', '#050506', .9), ACO = m('cromo', '#8c9196', .35, 1), LIGA = m('liga', '#ffffff', .25, .8), INT = (k, r = .8) => m('int', k, r), BORR = m('plast', '#0e0f10', .9);
  let P; // partes da vez
  const parte = (n, piv = [0, 0, 0], o = {}) => P[n] || (P[n] = { op: new Malha(), vi: new Malha(), piv, ...o }), dentro = (n, fn, vi) => { const p = parte(n), a = K.alvo(vi ? p.vi : p.op); fn(); K.alvo(a); };
  let API = null; const pecas = () => API.tune && globalThis.TUNING; // modificações da oficina (tuning.js)
  const novo = () => { K.novo(); P = {}; parte('corpo'); };
  // vidro: uma folha por janela (eram duas iguais, uma para cada lado) com a frente virada para a rua, que é o lado que reflete. O para-brisa virado para dentro sumia de fora e escurecia para quem dirige
  function vidros(d) { const o = d.olho || [0, 1, 0]; for (const k in P) { const q = P[k].vi, v = P[k].piv, { N, D, G, I } = q, T = [], ja = new Set(); if (!q.n) continue; for (let i = 0; i < q.n; i++) { if (!D[i]) continue; const a = i * 3, x = q.P[a] + v[0], y = q.P[a + 1] + v[1] - o[1], z = q.P[a + 2] + v[2] - o[2]; if (d.classe != 'moto' && (abs(N[a]) > .55 ? N[a] * x : N[a + 1] * y + N[a + 2] * z) < 0) for (let e = 0; e < 3; e++) N[a + e] *= -1; G[i * 4 + 2] = 255; /* marca de folha única: o sombreador põe a força das duas */ } for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (D[a]) { const l = min(a, b, c), h = max(a, b, c), n = (l * q.n + a + b + c - l - h) * q.n + h; if (ja.has(n)) continue; ja.add(n); } T.push(a, b, c); } q.I = T; } return d; }
  const fecho = d => ({ partes: P, ...vidros(d) });
  const baixoDe = () => globalThis.BAIXO || (typeof require === 'function' ? (globalThis.BAIXO = require('./baixo.js')) : null);
  // medida da lataria para o carro no chão: só é feita quando um carro mexido precisa dela, para não pesar no carregamento
  const comBaixo = M => { let med; return Object.defineProperty(M, 'baixo', { enumerable: true, configurable: true, get() { if (med === undefined) med = baixoDe()?.mede(M.partes) ?? null; return med; } }); };
  // Mantém a pele e os materiais originais. Recorta a tampa da malha traseira
  // e coloca os vértices no eixo da dobradiça, sem alterar os vidros laterais.
  const luzFixa = new Set([ID.lant,ID.seta,ID.re,ID.farol,ID.luz,ID.placa,ID.giroA,ID.giroB]);
  const TAMPA_ALTA=new Set(['pinhal','faisca','jacaranda','combate','caicara','nimbo','serrano','estancia','fortaleza','gaivota','sangria']);
  // Recorte exato por planos: a aresta da tampa fica continua, sem triangulos
  // serrilhados. Os conjuntos opticos e a placa nunca sao divididos entre partes.
  function* recortaMala(origem,destino,piv,planos,lanternas) {
    const fora=[],mapa=new Map(), P=origem.P, I=origem.I;
    const dist=(i,p)=>p[0]*P[i*3]+p[1]*P[i*3+1]+p[2]*P[i*3+2]+p[3];
    function inter(a,b,t) {
      if(t<1e-8)return a; if(t>1-1e-8)return b;
      const j=origem.n++;
      for(const [k,n] of [['P',3],['N',3],['U',2],['C',3],['G',4]]) for(let e=0;e<n;e++)
        origem[k].push(k==='G'&&e===0?origem[k][a*n]:mis(origem[k][a*n+e],origem[k][b*n+e],t));
      origem.D.push(origem.D[a]||0); return j;
    }
    function corte(pol,p) {
      if(!pol.length)return [[],[]];
      const ds=pol.map(i=>dist(i,p));
      if(ds.every(d=>d>=0))return [pol,[]]; if(ds.every(d=>d<=0))return [[],pol];
      const sim=[],nao=[];
      for(let i=0;i<pol.length;i++) {
        const j=(i+1)%pol.length,a=pol[i],b=pol[j],d=ds[i],e=ds[j];
        if(d>=0)sim.push(a); if(d<=0)nao.push(a);
        if(d*e<0){const k=inter(a,b,d/(d-e));sim.push(k);nao.push(k);}
      }
      return [sim,nao];
    }
    function triangula(pol,saida,indice=i=>i) {
      for(let i=1;i+1<pol.length;i++) {
        const a=pol[0],b=pol[i],c=pol[i+1];
        if(a!==b&&b!==c&&a!==c)saida.push(indice(a),indice(b),indice(c));
      }
    }
    function move(pol) {
      triangula(pol,destino.I,i=>{
        let j=mapa.get(i);
        if(j===undefined) {
          j=destino.n++; mapa.set(i,j);
          for(const [k,n] of [['P',3],['N',3],['U',2],['C',3],['G',4]]) for(let e=0;e<n;e++)
            destino[k].push(origem[k][i*n+e]-(k==='P'?piv[e]:0));
          destino.D.push(origem.D[i]||0);
        }
        return j;
      });
    }
    function aplica(pol,lista) { for(const p of lista) {const [sim,nao]=corte(pol,p);triangula(nao,fora);pol=sim;if(pol.length<3)break;}return pol; }
    for(let i=0;i<I.length;i+=3) {
      if(i&&i%1800===0) yield* passo();
      const tri=[I[i],I[i+1],I[i+2]];
      if(tri.some(j=>luzFixa.has(origem.G[j*4]))) {
        if(lanternas?.move?.has(i))move(tri);else fora.push(...tri);continue;
      }
      if(planos.some(p=>tri.every(j=>dist(j,p)<0))) {fora.push(...tri);continue;}
      let pol=aplica(tri,planos); if(pol.length<3)continue;
      if(!lanternas||!Number.isFinite(lanternas.topo)){move(pol);continue;}
      // A lataria que sustenta as lentes fica fixa junto com elas. A tampa
      // ganha largura progressivamente acima das lanternas, sem rasgar as quinas.
      const {topo,centro}=lanternas;
      const [cima,baixo]=corte(pol,[0,1,0,-topo]);
      if(baixo.length>=3) {
        if(centro>0.025)move(aplica(baixo,[[-1,0,0,centro],[1,0,0,centro]]));
        else triangula(baixo,fora);
      }
      if(cima.length>=3)move(aplica(cima,[[-1,3,0,centro-3*topo],[1,3,0,centro-3*topo]]));
    }
    origem.I=fora;
  }
  function limiteLanternas(A,z0,limX,yMin,zMax) {
    let centro=limX,topo=-Infinity;
    // Componentes inteiros, inclusive o terceiro freio e faixas centrais.
    // O arquivo HD agrupa as lentes por material; a conectividade espacial
    // recupera cada conjunto sem depender da triangulacao de cada modelo.
    const tris=[],pais=[],pontos=new Map(),move=new Set();
    function raiz(i){while(pais[i]!==i){pais[i]=pais[pais[i]];i=pais[i];}return i;}
    for(let i=0;i<A.I.length;i+=3) {
      const v=[A.I[i],A.I[i+1],A.I[i+2]],mat=A.G[v[0]*4];
      if(![ID.lant,ID.seta,ID.re,ID.placa].includes(mat))continue;
      const j=tris.length;tris.push({i,v,mat});pais.push(j);
      for(const k of v){const p=k*3,key=mat+':'+[A.P[p],A.P[p+1],A.P[p+2]].map(x=>Math.round(x*1000)).join(',');
        if(pontos.has(key))pais[raiz(j)]=raiz(pontos.get(key));else pontos.set(key,j);}
    }
    const grupos=new Map();
    for(let j=0;j<tris.length;j++) {const k=raiz(j),t=tris[j];let g=grupos.get(k);if(!g)grupos.set(k,g={l:[],lo:Infinity,hi:0,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity,mat:t.mat});g.l.push(t.i);
      for(const i of t.v){const x=abs(A.P[i*3]),y=A.P[i*3+1],z=A.P[i*3+2];g.lo=min(g.lo,x);g.hi=max(g.hi,x);g.y0=min(g.y0,y);g.y1=max(g.y1,y);g.z0=min(g.z0,z);g.z1=max(g.z1,z);}}
    for(const g of grupos.values()) {
      if(g.z0>z0+.75)continue;
      if(g.lo<limX*.48&&g.hi<=limX+.025&&g.y0>=yMin-.025&&g.z1<=zMax+.10){for(const i of g.l)move.add(i);continue;}
      if(g.mat===ID.placa||g.lo>limX+.035)continue;
      centro=min(centro,g.lo-.035);topo=max(topo,g.y1+.035);
    }
    return {centro:max(0,centro),topo,move};
  }
  // faixa fina sobre a superfície (fresta de porta, vinco de capô)
  function risco(ps, n, w, mat) { for (let i = 0; i < ps.length - 1; i++) { const a = ps[i], b = ps[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], N = typeof n == 'function' ? n(a) : n, s = [d[1] * N[2] - d[2] * N[1], d[2] * N[0] - d[0] * N[2], d[0] * N[1] - d[1] * N[0]], l = hypot(...s) || 1, k = w / 2 / l, q = (p, e) => [p[0] + s[0] * k * e + N[0] * .002, p[1] + s[1] * k * e + N[1] * .002, p[2] + s[2] * k * e + N[2] * .002]; Q(q(a, -1), q(b, -1), q(b, 1), q(a, 1), mat, null, { dois: 1 }); } }
  // ---------- rodas (eixo em x, centro na origem, lado de fora em +x) ----------
  function roda(R, L, aro, est = 'liga') { const r0 = R * aro, y = L / 2; em(0, 0, 0, 0, () => { torno(0, 0, 0, [[r0 * .98, -y * .86], [r0 * 1.03, -y], [R * .90, -y], [R * .97, -y * .86], [R, -y * .62], [R, 0], [R, y * .62], [R * .97, y * .86], [R * .90, y], [r0 * 1.03, y], [r0 * .98, y * .86]], PNEU, 32); for (const s of [-.38, 0, .38]) torno(0, y * 2 * s * .5 - .003, 0, [[R + .0012, 0], [R + .0012, .006]], FRESTA, 32); torno(0, 0, 0, [[r0 * 1.0, y * .90], [r0 * .94, y * .80], [r0 * .90, y * .1], [r0 * .88, -y * .8]], LIGA, 32, { dentro: true }); disco(0, -y * .35, 0, r0 * .62, ACO, 24, 1);
      // Canal usinado e ventilação na face do disco, no mesmo lote da roda.
      if (est != 'aco') {
        torno(0,-y*.35+.001,0,[[r0*.585,0],[r0*.610,0]],CROMO,24);
        const furos = est == 'esporte' ? 16 : 10;
        for(let i=0;i<furos;i++) {
          const a=i*TAU/furos;
          disco(cos(a)*r0*.51,-y*.35+.0015,sin(a)*r0*.51,r0*.038,FRESTA,5,1);
        }
      } disco(0, -y * .5, 0, r0 * .9, BORR, 24, 1);
      if (est == 'aco') { torno(0, 0, 0, [[r0 * .93, y * .52], [r0 * .70, y * .66], [r0 * .40, y * .56], [r0 * .30, y * .78], [0, y * .80]], m('liga', '#ffffff', .5, .3), 24); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; em(cos(a) * r0 * .58, y * .612, sin(a) * r0 * .58, 0, () => disco(0, 0, 0, r0 * .075, FRESTA, 8, 1)); } } else { const n = { liga: 5, esporte: 10, luxo: 14, bruta: 6 }[est] || 5, lg = { liga: .13, esporte: .055, luxo: .035, bruta: .15 }[est]; for (let i = 0; i < n; i++) em(0, 0, 0, i / n * TAU, () => { const g = est == 'esporte' ? .22 : 0; for (const s of g ? [-g, g] : [0]) { const a = [r0 * .14, y * .52, 0], b = [r0 * .90 * cos(s), y * .80, r0 * .90 * sin(s)], w0 = r0 * lg * 1.25, w1 = r0 * lg; const f = (p, w, h) => [p[0], p[1] + h, p[2] + w]; Q(f(a, w0, 0), f(b, w1, 0), f(b, -w1, 0), f(a, -w0, 0), LIGA); Q(f(a, w0, -.035), f(b, w1, -.03), f(b, w1, 0), f(a, w0, 0), LIGA); Q(f(b, -w1, -.03), f(a, -w0, -.035), f(a, -w0, 0), f(b, -w1, 0), LIGA); } }); cil(0, y * .30, 0, r0 * .17, y * .28, LIGA, { n: 16 }); disco(0, y * .582, 0, r0 * .10, CROMO, 12, 1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; em(cos(a) * r0 * .115, y * .585, sin(a) * r0 * .115, 0, () => disco(0, 0, 0, .008, ACO, 6, 1)); } } }, 0, -PI / 2); }
  const volante = (x, y, z, r, inc, k = '#1a1b1d') => { parte('volante', [x, y, z], { inc }); dentro('volante', () => { const M1 = INT(k, .5), ps = Array.from({ length: 25 }, (_, i) => [cos(i / 24 * TAU) * r, sin(i / 24 * TAU) * r, 0]); tubo(ps, .0155, M1, 8, { aberto: 1 }); cx(0, -.045, -.012, .13, .09, .03, M1, { r: .02, n: 2 }); for (const a of [0, PI, -PI / 2]) haste([cos(a) * .05, sin(a) * .04 - .005, -.006], [cos(a) * r, sin(a) * r, 0], .010, M1, 6); disco(0, 0, 0, .001, M1, 6); em(0, 0, .006, 0, () => disco(0, 0, 0, .020, CROMO, 14, 1), PI / 2); }); };
  const banco = (x, y, z, w, M1, o = {}) => em(x, y, z, o.ry || 0, () => { const inc = o.inc ?? -.20, M2 = o.m2 || M1; cx(0, 0, .02, w, .13, .50, M1, { r: .045, n: 3, fofo: .015 }); for (const s of o.lisa ? [] : [-1, 1]) cx(s * (w / 2 - .035), .06, .02, .07, .10, .46, M2, { r: .03, n: 2 }); em(0, .10, -.22, 0, () => { cx(0, 0, 0, w, o.h || .58, .12, M1, { r: .045, n: 3, fofo: .012 }); for (const s of o.lisa ? [] : [-1, 1]) cx(s * (w / 2 - .035), .06, .05, .07, (o.h || .58) - .16, .08, M2, { r: .03, n: 2 }); if (!o.semCab) cx(0, (o.h || .58) + .04, .0, w * .5, .17, .10, M1, { r: .04, n: 3 }); }, inc); });
  const giroflex = (y, z, w, x = 0) => dentro('corpo', () => { cx(x, y, z, w, .035, .20, PRETO, { r: .012 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cx(x + s * (w * (.10 + i * .155)), y + .035, z, w * .145, .075, .17, m(i % 2 ? 'giroA' : s < 0 ? 'giroA' : 'giroB', i % 2 ? '#dfe6f5' : s < 0 ? '#d3161e' : '#1a3fd6', .08), { r: .015 }); });
  const placa = (x, y, z, s, w = .40, h = .13) => em(x, y, z, s > 0 ? 0 : PI, () => { cx(0, 0, .004, w + .02, h + .02, .008, PRETO, { r: .003 }); Q([-w / 2, .01, .0095], [w / 2, .01, .0095], [w / 2, .01 + h, .0095], [-w / 2, .01 + h, .0095], m('placa'), [[0, 1], [1, 1], [1, 0], [0, 0]]); });
  const texto = (a, b, c, d, i) => Q(a, b, c, d, m('texto', '#ffffff', .4), [[0, i + 1], [1, i + 1], [1, i], [0, i]]);
  // ================= CARROS =================
  // A montagem de um carro é longa. Ela é um gerador com pontos de respiro: quem chama carro() recebe tudo de uma vez, como sempre;
  // com API.aosPoucos ligado, recebe o gerador e toca um pedaço por quadro (VISUAL.prepara). Entre um pedaço e outro, guarda o que é global.
  function* passo() { const g = P, t = API.tune; yield; P = g; API.tune = t; }
  // para um gerador de fora (a casca esculpida) que respira sem saber das peças: no fim, devolve as da vez
  function* guardando(g) { const p = P, t = API.tune; yield* g; P = p; API.tune = t; }
  function carro(s) { return roda_(carroG(s)); }
  const roda_ = g => { if (API.aosPoucos) return g; let q; while (!(q = g.next()).done); return q.value; };
  function* carroG(s) {
    if (s.hd && !(globalThis.CARROHD = globalThis.CARROHD || require('./carroHD.js')).tem(s.hd)) s = { ...s, hd: null };
    const MH = s.hd ? CARROHD.mede(s.hd) : null; if (MH) s = { ...s, farolY: MH.T.fa[1], placaT: null }; novo(); const { z0, z1, zr, zf, R, b } = s, W = s.w / 2, [v0, v1, v2, v3] = s.v, Ra = R + (s.folga || .075), nz = s.nariz || .52, pz = s.popa || .42, caçamba = s.cacamba;
    const kx = (z) => { let k = 1; if (z > z1 - nz) k -= (s.nk || .22) * pow((z - z1 + nz) / nz, 2.3); if (z < z0 + pz) k -= (s.pk || .15) * pow((z0 + pz - z) / pz, 2.3); if (s.coca && z > zr && z < zf) k -= s.coca * pow(sin((z - zr) / (zf - zr) * PI), 2); return k; };
    const cinta = z => s.c + (s.cunha || 0) * lim((v0 - z) / (v0 - v3)), alto = z => { let y; if (z > v0) y = mis(s.cw || s.c - .02, s.h, pow(lim((z - v0) / (z1 - v0)), s.pc || 1.9)); else if (z < v3) y = mis(cinta(v3), s.tr, sua(0, 1, (v3 - z) / max(.05, min(.35, v3 - z0)))); else y = cinta(z); if (z > z1 - .22) y -= (s.bico || .075) * pow((z - z1 + .22) / .22, 2); if (z < z0 + .14) y -= (s.rabo || .06) * pow((z0 + .14 - z) / .14, 2); return y; };
    const piso = z => b + .05 * sua(z1 - .35, z1, z) + .09 * sua(z0 + .45, z0, z), arco = z => { for (const q of [zr, zf]) { const d = abs(z - q); if (d < Ra) return R + sqrt(Ra * Ra - d * d); } return 0; }, alarga = z => { let f = 0; for (const q of [zr, zf]) f += (q == zr && s.paraT || s.para || .018) * Math.exp(-pow((abs(z - q)) / (Ra * 1.15), 4)); return f; };
    const crista = z => !s.crista || z < v0 ? 0 : s.crista * sua(v0, v0 + (s.cristaE || .22), z) * Math.exp(-pow((z - zf - (s.cristaZ || .04)) / (s.cristaL || .58), 4)), cava = z => !s.cava ? 0 : s.cava * sua(zr + Ra, zr + Ra + .40, z) * (1 - sua(zf - Ra - .40, zf - Ra, z)); // paralama da frente acima do capô; lado da porta cavado
    // seção: da soleira até o meio do capô
    const sec = z => { const k = W * kx(z), cr_ = crista(z), t = alto(z) + cr_, y0 = max(piso(z), arco(z)), f = alarga(z), H = t - b, cab = z < v0 && z > v3, yo = max(y0 + .03, b + H * .52), om = s.ombro ?? .10; const p = [[k * .93 + f, y0], [k * .985 + f, min(y0 + .05, yo - .01)], [k * 1.0 + f - cava(z), mis(max(y0 + .05, b + .12), yo, .55)], [k * 1.004 + f, yo], [k * (1 - .002) + f * .7, mis(yo, t, .45)], [k * .990 + f * .3, t - om], [k * .962, t - .030], [k * .925, t - .004]]; if (cab) { for (let i = 0; i < 4; i++) p.push([k * .905, t]); } else { const cr = z > v0 ? (s.capo || .045) : .02; p.push([k * .84, t + cr * .32 - cr_ * .10], [k * .60, t + cr * .72 - cr_ * .72], [k * .30, t + cr * .95 - cr_], [0, t + cr - cr_]); } return p.map(q => [q[0], q[1], z]); };
    const portas = s.portas, Z = new Set(); const add = (a, c, n) => { for (let i = 0; i <= n; i++) Z.add(+(mis(a, c, i / n)).toFixed(4)); }; add(z0, z1, 40); for (let i = 0; i <= 8; i++) { const c = 1 - cos(i / 8 * PI / 2); Z.add(+(z1 - .30 * c * 1).toFixed(4)); Z.add(+(z0 + .22 * c).toFixed(4)); } for (const q of [zr, zf]) for (let i = 0; i <= 14; i++) Z.add(+(q - cos(i / 14 * PI) * Ra * .9999).toFixed(4)); for (const p of portas) Z.add(p[0]).add(p[1]); Z.add(v0).add(v3); if (s.cama) Z.add(s.cama[0]).add(s.cama[1]); let zs = [...Z].filter(z => z >= z0 && z <= z1).sort((a, c) => a - c); zs = zs.filter((z, i) => !i || z - zs[i - 1] > .0008); const S = zs.map(sec), n = zs.length, J = S[0].length;
    const hw = MH ? MH.hw : (y, z) => { const q = sec(z); if (y < q[0][1]) return q[0][0]; for (let i = 1; i < 8; i++) if (y <= q[i][1]) return mis(q[i - 1][0], q[i][0], (y - q[i - 1][1]) / (q[i][1] - q[i - 1][1] || 1)); return -1; }, topoY = MH ? MH.topoY : (x, z) => { const q = sec(z), a = abs(x); for (let i = 8; i < J; i++) if (a >= q[i][0]) return mis(q[i][1], q[i - 1][1], (a - q[i][0]) / (q[i - 1][0] - q[i][0] || 1)); return q[J - 1][1]; };
    yield* passo();
    const naFrente = (x, y, l) => { const a = l > 0 ? z1 : z0, d = l > 0 ? -1 : 1, ok = z => y >= sec(z)[0][1] - .001 && abs(x) <= hw(y, z); if (ok(a)) return a; let u = 0, v = .02; while (v < .9 && !ok(a + d * v)) { u = v; v += .02; } for (let i = 0; i < 12; i++) { const c = (u + v) / 2; ok(a + d * c) ? v = c : u = c; } return a + d * v; };
    // ponto da lataria: a = metros a partir da quina de cima (menos desce pelo lado, mais entra pelo capô); com a normal, para colar farol, vinco e entrada de ar
    const pele = (z, a, off = 0) => { const at = (z_, a_) => { const q = sec(z_), d = a_ < 0 ? -1 : 1; let i = 7, r = abs(a_); while (i + d >= 1 && i + d < J) { const l = hypot(q[i + d][0] - q[i][0], q[i + d][1] - q[i][1]); if (l >= r && l > 1e-6) return [mis(q[i][0], q[i + d][0], r / l), mis(q[i][1], q[i + d][1], r / l), z_]; r -= l; i += d; } return [q[i][0], q[i][1], z_]; }; const p = at(z, a); if (!off) return p; const e = .02, A = at(lim(z + e, z0, z1), a), B_ = at(lim(z - e, z0, z1), a), c = at(z, a + e), d = at(z, a - e), u = [A[0] - B_[0], A[1] - B_[1], A[2] - B_[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], w = hypot(...n) || 1, sg = n[0] * p[0] + n[1] * 1 < 0 ? -1 : 1; return p.map((k, i) => k + n[i] / w * off * sg); };
    yield* passo();
    // normais suaves da casca
    const NN = S.map((l, i) => l.map((p, j) => { const a = S[max(0, i - 1)][j], c = S[min(n - 1, i + 1)][j], d = l[max(0, j - 1)], e = l[min(J - 1, j + 1)], u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], w = hypot(...q); return w < 1e-9 ? [1, 0, 0] : q.map(k => -k / w); }));
    yield* passo();
    const grade = (nome, i0, i1, j0, j1, mat, sx, off = 0) => dentro(nome, () => { const A = P[nome].op, base = A.n, w = j1 - j0 + 1; const piv = P[nome].piv; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const p = S[i][j], q = NN[i][j]; A.P.push((p[0] + q[0] * off) * sx - piv[0], p[1] + q[1] * off - piv[1], p[2] + q[2] * off - piv[2]); A.N.push(q[0] * sx, q[1], q[2]); A.U.push(p[2], p[1]); A.C.push(...mat.k); A.G.push(mat.g, mat.r * 255, mat.m * 255, 0); A.D.push(1); A.n++; } for (let i = 0; i < i1 - i0; i++) for (let j = 0; j < j1 - j0; j++) { const a = base + i * w + j, t = [a, a + 1, a + w + 1, a, a + w + 1, a + w]; sx > 0 ? A.I.push(...t) : A.I.push(t[0], t[2], t[1], t[3], t[5], t[4]); } });
    const Zi = z => { let k = 0; zs.forEach((v, i) => { if (abs(v - z) < abs(zs[k] - z)) k = i; }); return k; }, dup = s.pintura2 ? SEG : PINT;
    yield* passo();
    for (const sx of [1, -1]) { let i = 0; const l = sx > 0 ? 'E' : 'D', ord = portas.map((p, q) => [Zi(p[0]), Zi(p[1]), q]).sort((a, c) => a[0] - c[0]); const iC = [Zi(v3), Zi(v0)]; const faixa = (a, c, nome, j0) => { if (c <= a) return; grade(nome, a, c, j0, 7, PINT, sx); };
      for (const [a, c, q] of ord) { yield* passo(); faixa(i, a, 'corpo', 0); const nm = 'porta' + q + l; parte(nm, [sx * W * .96, 0, portas[q][1]], { porta: 1, lado: sx }); faixa(a, c, nm, 1); grade('corpo', a, c, 0, 1, PINT, sx); i = c; } faixa(i, n - 1, 'corpo', 0); if (s.cama) { /* caçamba aberta: só a borda dos lados, o fundo e as paredes ficam no desenho do modelo */ const a = Zi(s.cama[0]), c = Zi(s.cama[1]); grade('corpo', 0, a, 7, J - 1, PINT, sx); grade('corpo', a, c, 7, 8, PINT, sx); grade('corpo', c, iC[0], 7, J - 1, PINT, sx); } else grade('corpo', 0, iC[0], 7, J - 1, PINT, sx); grade('corpo', iC[1], n - 1, 7, J - 1, PINT, sx); }
    yield* passo();
    // Com lataria esculpida (s.hd), tudo o que o desenho antigo põe no casco é apagado por CARROHD.casca: nem desenha.
    const casco = fn => { if (!s.hd) dentro('corpo', fn); };
    casco(() => { // tampas de frente e de trás
      for (const [i, sg] of [[n - 1, 1], [0, -1]]) { const l = S[i], z = l[0][2]; for (let j = 0; j < J - 1; j++) { const a = l[j], c = l[j + 1], f = p => [p[0], p[1], z]; const q = [[-a[0], a[1], z], [a[0], a[1], z], [c[0], c[1], z], [-c[0], c[1], z]]; if (abs(a[1] - c[1]) < 1e-5) continue; sg > 0 ? Q(...q, PINT) : Q(q[1], q[0], q[3], q[2], PINT); } }
    }); yield* passo(); casco(() => {
      // assoalho, caixas de roda
      cx(0, b + .004, (z0 + z1) / 2, W * 1.7, .066, z1 - z0 - .5, BORR, { r: 0 }); for (const q of [zr, zf]) for (const sx of [-1, 1]) { const w0 = W * .62, w1 = W * .95; pano(12, 1, (u, v) => [sx * mis(w0, w1, v), R + sin(u * PI) * Ra * .995, q - cos(u * PI) * Ra * .995], BORR, { dois: 1 }); pano(12, 4, (u, v) => { const a = u * PI, r = Ra * v; return [sx * w0, R + sin(a) * r, q - cos(a) * r]; }, BORR, { dois: 1 }); }
      if (s.caixas) for (const q of [zr, zf]) for (const sx of [-1, 1]) pano(16, 2, (u, v) => { const a = u * PI, r = Ra - (s.caixaIn || 0) + v * (.075 + (s.caixaIn || 0)), z = q - cos(a) * r, y = R + sin(a) * r, x = hw(min(max(y, piso(z) + .02), cinta(z) - .05), z) + .012 - v * v * .010; return [sx * x, max(y, b), z]; }, PRETO, { dois: 1 });
    });
    // recortes conformados: 4 cantos no plano xy, projetados na frente ou na traseira
    yield* passo();
    const conf = (l, q, mat, off = .004, nu = 8, nv = 4, o = {}) => { for (const sx of o.unico ? [1] : [1, -1]) pano(nu, nv, (u, v) => { const x = mis(mis(q[0][0], q[1][0], u), mis(q[3][0], q[2][0], u), v), y = mis(mis(q[0][1], q[1][1], u), mis(q[3][1], q[2][1], u), v); return [sx * x, y, naFrente(x, y, l) + l * off]; }, mat, { vira: (sx * l > 0), dois: 1 }); };
    const hF = alto(z1), yF = s.farolY ?? hF - .10, kF = W * kx(z1 - .02), fa = s.farol || [[.52, -.055], [.98, -.035], [.99, .060], [.56, .030]], nF = s.n || 'x';
    yield* passo();
    casco(() => { const cv = (p, y) => p.map(q => [q[0] * kF * 1.0, y + q[1]]); const fq = cv(fa, yF); conf(1, fq, PRETOB, .003, 10, 4); const inn = (q, e) => { const cx0 = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4; return q.map(p => [mis(p[0], cx0, e), mis(p[1], cy, e)]); }; conf(1, inn(fq, .22), FAROL, .007, 10, 4); const dr = [fq[0], fq[1], [fq[1][0], fq[1][1] + .013], [fq[0][0], fq[0][1] + .013]]; conf(1, dr, m('luz', '#eef4ff', .1), .009, 10, 1); const sq = [[mis(fq[0][0], fq[1][0], .80), mis(fq[0][1], fq[1][1], .8) + .016], [fq[1][0] - .004, fq[1][1] + .016], [fq[2][0] - .004, fq[2][1] - .008], [mis(fq[3][0], fq[2][0], .84), mis(fq[3][1], fq[2][1], .84) - .008]]; conf(1, sq, SETA, .0095, 4, 3);
      const gr = s.grade || { x: .46, y0: -.09, y1: .02, t: 'barra' }, gy = yF; conf(1, [[0, gy + gr.y0], [gr.x * kF, gy + gr.y0 + .008], [gr.x * kF * 1.04, gy + gr.y1], [0, gy + gr.y1]], PRETO, .004, 8, 4); if (gr.t == 'barra') for (let i = 0; i < 3; i++) { const y = mis(gy + gr.y0, gy + gr.y1, (i + .5) / 3); conf(1, [[0, y - .005], [gr.x * kF * .98, y - .005], [gr.x * kF * .98, y + .005], [0, y + .005]], CROMO, .010, 6, 1); } if (gr.t == 'colmeia') for (let i = 0; i < 9; i++) { const x = (i + .5) / 9 * gr.x * kF; conf(1, [[x - .004, gy + gr.y0 + .01], [x + .004, gy + gr.y0 + .01], [x + .004, gy + gr.y1 - .008], [x - .004, gy + gr.y1 - .008]], ACO, .010, 1, 3); } if (gr.t != 'nada') { conf(1, [[0, gy + gr.y1 - .002], [gr.x * kF * 1.05, gy + gr.y1 - .002], [gr.x * kF * 1.06, gy + gr.y1 + .009], [0, gy + gr.y1 + .009]], CROMO, .008, 8, 1); em(0, (gy * 2 + gr.y0 + gr.y1) / 2, naFrente(0, gy + (gr.y0 + gr.y1) / 2, 1) + .010, 0, () => cil(0, 0, 0, .042, .010, CROMO, { n: 20 }), PI / 2); }
    }); yield* passo(); casco(() => {
      // para-choque: boca, milha, lábio
      const y0 = b + .075; conf(1, [[0, y0], [.62 * kF, y0 + .01], [.66 * kF, y0 + .11], [0, y0 + .12]], PRETO, .004, 8, 3); conf(1, [[.70 * kF, y0 + .015], [.90 * kF, y0 + .02], [.90 * kF, y0 + .09], [.72 * kF, y0 + .10]], PRETOB, .004, 4, 3); conf(1, [[.76 * kF, y0 + .035], [.85 * kF, y0 + .037], [.85 * kF, y0 + .075], [.77 * kF, y0 + .078]], m('luz', '#fff3d8', .1), .008, 3, 2); pano(12, 2, (u, v) => { const x = (u * 2 - 1) * W * .84, z = naFrente(abs(x), b + .055 + .05, 1); return [x, b + .045 - v * .025, z + .012 - .05 * v]; }, PRETO, { dois: 1 }); placa(0, y0 + .115, naFrente(0, y0 + .18, 1) + .004, 1);
    }); yield* passo(); casco(() => {
      // traseira
      const kT = W * kx(z0 + .02), la = s.lant || [[.60, -.06], [.99, -.065], [.99, .065], [.66, .060]], tY = min(s.lantY ?? alto(z0) - .16, alto(z0 + .03) - max(...la.map(q => q[1])) - .03), lq = la.map(q => [q[0] * kT, tY + q[1]]); conf(-1, lq, LANT, .005, 8, 4); const l2 = [[mis(lq[0][0], lq[1][0], .06), lq[0][1] + .012], [mis(lq[0][0], lq[1][0], .42), lq[0][1] + .012], [mis(lq[3][0], lq[2][0], .40), mis(lq[0][1], lq[3][1], .40)], [mis(lq[3][0], lq[2][0], .02), mis(lq[0][1], lq[3][1], .40)]]; conf(-1, l2, RE, .009, 4, 2); const l3 = [[mis(lq[0][0], lq[1][0], .50), lq[0][1] + .012], [lq[1][0] - .006, lq[1][1] + .012], [lq[2][0] - .006, mis(lq[1][1], lq[2][1], .36)], [mis(lq[3][0], lq[2][0], .48), mis(lq[0][1], lq[3][1], .36)]]; conf(-1, l3, SETA, .009, 4, 2); if (s.faixaLant) conf(-1, [[0, tY + .018], [lq[0][0] + .02, tY + .018], [lq[0][0] + .02, tY + .046], [0, tY + .046]], LANT, .005, 10, 1);
      const ya = piso(z0) + .03; conf(-1, [[0, ya], [.80 * kT, ya + .01], [.84 * kT, ya + .13], [0, ya + .13]], PRETO, .004, 8, 3); if (!caçamba) placa(0, s.placaT ?? tY - .20, naFrente(0, (s.placaT ?? tY - .20) + .07, -1) - .004, -1); for (const x of s.esc || [-.42]) { em(x * W, ya + .025, z0 + .02, 0, () => torno(0, 0, 0, [[.030, 0], [.034, .10], [.028, .10], [.026, .02]], CROMO, 14), -PI / 2); }
    }); yield* passo(); casco(() => {
      // para-lama: repetidor, frestas de capô e porta-malas
      for (const sx of [-1, 1]) { const cp = [], pm = []; for (let i = 0; i <= 14; i++) { const z = mis(v0 + .02, z1 - .16, i / 14), x = W * kx(z) * .86; cp.push([sx * x, topoY(x, z), z]); } risco(cp, [0, 1, 0], .006, FRESTA); if (v3 - z0 > .3) { for (let i = 0; i <= 8; i++) { const z = mis(z0 + .08, v3 - .02, i / 8), x = W * kx(z) * .84; pm.push([sx * x, topoY(x, z), z]); } risco(pm, [0, 1, 0], .006, FRESTA); } } { const z = z1 - .16, f = []; for (let i = 0; i <= 10; i++) { const x = (i / 5 - 1) * W * kx(z) * .86; f.push([x, topoY(x, z), z]); } risco(f, [0, 1, 0], .006, FRESTA); }
      cx(0, s.cw || s.c - .02, v0 - .02, W * 1.55, .02, .10, PRETO, { r: .006 }); });
    yield* passo();
    // ---------- cabine ----------
    const xb = z => W * kx(z) * .905, xt = W * (s.xt || .72), t = s.t, yr = t - .055, zF = v => mis(v0, v1, v), zT = v => mis(v3, v2, v), lat = (z, v) => [mis(xb(z), xt, v) + .022 * sin(v * PI), mis(cinta(z), yr - .018 * pow(abs((z - (v1 + v2) / 2) / ((v1 - v2) / 2 + .01)), 3), v), z];
    const tira = (nome, sx, a, c, v0_, v1_, mat, off = 0, nu = 2, nv = 6, vi) => { const pv = parte(nome).piv; dentro(nome, () => pano(nu, nv, (u, w) => { const v = mis(v0_, v1_, w), p = lat(mis(a(v), c(v), u), v); return [sx * (p[0] + off) - pv[0], p[1] - pv[1], p[2] - pv[2]]; }, mat, { vira: sx > 0, dois: 1 }), vi); };
    const colB = portas.length > 1 ? portas[0][0] : null, larC = s.colC || .10, pU = portas[portas.length - 1][0], vaoC = pU + .02 - (v2 + v3) / 2 - larC, vigia = s.vigia || vaoC > .34; /* vão entre a última porta e a coluna de trás: grande leva vidro fixo, pequeno vira coluna pintada (era um buraco aberto) */
    for (const sx of [1, -1]) { const l = sx > 0 ? 'E' : 'D'; tira('corpo', sx, v => zF(v) - .075, zF, 0, 1, PINT); tira('corpo', sx, zT, v => zT(v) + larC, 0, 1, PINT); const jan = portas.map((p, q) => [q, v => q == portas.length - 1 && !vigia ? max(p[0] + .02, zT(v) + larC) : p[0] + (q ? .045 : .035), v => q == 0 ? min(p[1] + .3, zF(v) - .075) : p[1] - .035]); if (vigia) jan.push([-1, v => zT(v) + larC, v => pU - .035]); else if (vaoC > .02) tira('corpo', sx, v => zT(v) + larC - .01, v => max(zT(v) + larC, pU + .02), 0, 1, PINT);
      yield* passo();
      for (const [q, a, c] of jan) { const nm = q < 0 ? 'corpo' : 'porta' + q + l; if (c(0) - a(0) < .06) continue; tira(nm, sx, a, c, .02, .97, VID, -.002, 6, 6, 1); tira(nm, sx, v => a(v) - .012, v => a(v) + .012, 0, 1, PRETOB, .007); tira(nm, sx, v => c(v) - .012, v => c(v) + .012, 0, 1, PRETOB, .007); tira(nm, sx, a, c, .955, 1.0, PRETO, .002, 6, 1); tira(nm, sx, a, c, -.012, .035, s.cromada ? CROMO : PRETO, .004, 6, 1); }
      for (const p of vigia ? portas.map(p => p[0]) : portas.slice(0, -1).map(p => p[0])) tira('corpo', sx, () => p - (p == pU ? .035 : .06), () => p + .035, 0, 1, PRETO, -.004); }
    yield* passo();
    const frente = (a, c, y0, y1, plan, vira, nm) => { const g = (u, v) => { const x0 = mis(xb(a), xt, v) * (u * 2 - 1) * .985, z = mis(a, c, v) + (vira ? 1 : -1) * plan * pow(u * 2 - 1, 2) * (1 - v * .4) * 1.0 + (vira ? -1 : 1) * 0; return [x0, mis(y0, y1, v) + .010 * sin(v * PI), z]; }; dentro('corpo', () => pano(12, 8, g, VID, { vira: !vira, dois: 1 }), 1); dentro('corpo', () => { for (const [a0, a1] of [[0, .045], [.94, 1]]) pano(12, 1, (u, w) => { const p = g(u, mis(a0, a1, w)); return [p[0], p[1] + .002, p[2] + (vira ? -1 : 1) * .003]; }, PRETOB, { vira: !vira, dois: 1 }); }); return g; };
    const pb = frente(v0, v1, s.cw || s.c - .02, t - .035, s.curvaPB ?? .10, false); if (!caçamba || 1) frente(v3, v2, cinta(v3), t - .035, .07, true);
    yield* passo();
    casco(() => { const teto = (u, v) => { const x = (u * 2 - 1), z = mis(v2, v1, v), e = pow(abs(v * 2 - 1), 4), c = pow(abs(x), 5); return [x * (xt + .008), mis(t + (s.domo || .02), t - .052, c) - e * .032 * (1 - c), z - (v > .5 ? 1 : -1) * 0 + (v > .92 ? -.10 * x * x * (v - .92) / .08 * .4 : 0)]; }; pano(16, 14, teto, s.tetoPreto ? PRETOB : PINT, { vira: true }); pano(10, 6, (u, v) => { const p = teto(mis(.04, .96, u), mis(.03, .97, v)); return [p[0], p[1] - .035, p[2]]; }, INT(s.forro || '#8b8780', .9), {}); if (s.rack) for (const sx of [-1, 1]) { tubo(curva([[sx * xt * .92, t + .015, v2 + .10], [sx * xt * .93, t + .055, v2 + .25], [sx * xt * .93, t + .055, v1 - .25], [sx * xt * .92, t + .015, v1 - .10]], 5), .014, s.cromada ? CROMO : PRETO, 6); } if (s.antena !== 0) em(0, t + (s.domo || .02) - .004, v2 + .16, 0, () => cx(0, 0, 0, .035, .045, .14, PRETOB, { r: .015, n: 2 })); });
    yield* passo();
    // portas: maçaneta, retrovisor, fresta, forração
    const cInt = s.int || '#2a2b2e', cInt2 = s.int2 || cInt; portas.forEach((p, q) => { for (const sx of [1, -1]) { const nm = 'porta' + q + (sx > 0 ? 'E' : 'D'), pv = P[nm].piv; dentro(nm, () => em(-pv[0], -pv[1], -pv[2], 0, () => { const ym = cinta(p[0]) - .125, zm = p[0] + .13, x = hw(ym, zm); cx(sx * (x + .010), ym, zm, .022, .026, .17, s.macPreta ? PRETOB : s.cromada ? CROMO : PINT, { r: .008, n: 2 }); cx(sx * (x - .002), ym - .008, zm, .012, .042, .12, PRETO, { r: .005 }); const xf = W * (s.hd ? .81 : .86), yA = b + .10, yB = cinta(p[0]) - .02; const f0 = max(p[0] + .03, zr + Ra), f1 = min(p[1] - .03, zf - Ra); /* a forração para onde começa a caixa da roda */ cx(sx * (xf), yA, (f0 + f1) / 2, .05, yB - yA, f1 - f0, INT(cInt), { r: .02 }); cx(sx * (xf - .045), mis(yA, yB, .52), (p[0] + p[1]) / 2 - .02, .07, .05, (p[1] - p[0]) * .66, INT(cInt2, .7), { r: .02, n: 2 }); disco(0, 0, 0, .0001, PRETO, 3); em(sx * (xf - .027), yA + .12, p[1] - .22, sx > 0 ? -PI / 2 : PI / 2, () => em(0, 0, 0, 0, () => disco(0, 0, 0, .075, PRETO, 18, 1), PI / 2));
        if (q == 0) { const y = s.c + .015, z = min(p[1], v0 - .10) - .06, x0 = xb(z); haste([sx * (x0 - .01), y + .01, z], [sx * (x0 + .10), y + .045, z + .01], .014, PRETO, 6); cx(sx * (x0 + .165), y - .005, z + .015, .20, .13, .085, s.retroPreto ? PRETOB : PINT, { r: .035, n: 3 }); em(sx * (x0 + .165), y + .06, z - .030, PI, () => pano(4, 3, (u, v) => [(u - .5) * .17, (v - .5) * .10, .001], CROMO, {})); cx(sx * (x0 + .235), y + .055, z + .045, .06, .012, .03, SETA, { r: .004 }); } })); dentro('corpo', () => { const f = []; for (let i = 0; i <= 8; i++) f.push(i / 8); const at = z => { const l = f.map(k => { const y = mis(max(piso(z) + .055, arco(z) + .02), cinta(z) - .01, k); return [sx * (hw(y, z) + .001), y, z]; }); risco(l, [sx, 0, 0], .007, FRESTA); }; at(p[0]); if (q == 0) at(p[1]); risco(f.map(k => { const z = mis(p[0], p[1], k), y = piso(z) + .052; return [sx * (hw(y, z) + .001), y, z]; }), [sx, 0, 0], .007, FRESTA); }); } });
    yield* passo();
    if (s.hd) yield* guardando((globalThis.CARROHD = globalThis.CARROHD || require('./carroHD.js')).cascaG(P, s.hd));
    yield* passo();
    // Compartimento traseiro dentro da carroceria. O volume respeita a última
    // fileira de bancos e, nas picapes, o comprimento e a borda da caçamba.
    // Sedas e esportivos com traseira curta nao levantam o vidro traseiro.
    const hatch=!caçamba && (s.hd?TAMPA_ALTA.has(s.hd):v3-z0<.50 || t>1.60&&v3-z0<.95), traseira=caçamba?(s.cama?.[0]??z0+.10):z0+.13;
    const fimCarga=caçamba?(s.cama?.[1]??v3-.12):min(v3+.10,...s.assentos.map(a=>a[2]-.38));
    // sedan/liftback: o carro diz o tipo da tampa; a cintura de trás é a da lataria esculpida (c + cunha)
    const cintaT=s.sedan||s.liftback?s.c+(s.cunha||0):cinta(v3);
    const pisoCarga=caçamba?(s.hd==='amazonas'?.75:.75):max(b+.12,min(s.tr-.25,R+.10));
    const topoCarga=caçamba?s.tr-.045:hatch?min(t-.18,s.c+.32):min(s.tr-.035,cinta(v3)-.035);
    const bagagem={pick:!!caçamba,hatch,tras:traseira,frente:max(traseira+.20,fimCarga),piso:pisoCarga,
      teto:max(pisoCarga+.18,topoCarga),larg:s.w*(caçamba?.73:.64)};
    const yT=caçamba?pisoCarga-.035:hatch?t-.075:cintaT+.012;
    const eixoMalaZ=caçamba?z0+.12:hatch?v2+.025:v3-.005;
    const tm=parte('tampaMala',[0,yT,eixoMalaZ],{mala:1,angulo:caçamba?-1.46:1.28});
    const limiteX=W*(caçamba?.82:hatch?.77:.78);
    const laterais=[[-1,0,0,limiteX],[1,0,0,limiteX]];
    const rampa=(v2-v3)/max(.05,t-cinta(v3));
    const planos=caçamba?[...laterais,[0,0,-1,z0+.18],[0,1,0,-pisoCarga+.055],[0,-1,0,s.tr+.035]]:
      hatch?[...laterais,[0,1,0,-max(b+.25,(s.tr||s.c)*.60)],[0,0,-1,v2+.025],[0,rampa,-1,v3+.045-rampa*cinta(v3)]]:
      [...laterais,[0,0,-1,v3+.02],[0,1,0,-min(s.tr,cinta(v3))+.17]];
    const yMin=caçamba?pisoCarga-.055:hatch?max(b+.25,(s.tr||s.c)*.60):min(s.tr,cinta(v3))-.17;
    yield* passo();
    const lanternas=limiteLanternas(P.corpo.op,z0,limiteX,yMin,caçamba?z0+.18:hatch?v2+.025:v3+.02);
    yield* passo();
    yield* recortaMala(P.corpo.op,tm.op,tm.piv,planos,lanternas);
    yield* passo();
    if(hatch) yield* recortaMala(P.corpo.vi,tm.vi,tm.piv,planos,{...lanternas,move:null});
    // piso e forração do porta-malas ficam fixos quando a tampa se abre.
    if(!caçamba) dentro('corpo',()=>{
      const d=bagagem.frente-bagagem.tras, z=(bagagem.frente+bagagem.tras)/2;
      cx(0,pisoCarga-.022,z,bagagem.larg,.04,d,INT('#202126',.95),{r:.015});
      for(const sx of [-1,1]) cx(sx*bagagem.larg*.5,pisoCarga+.08,z,.045,.16,d,INT('#27282b',.92),{r:.008});
      cx(0,pisoCarga+.10,bagagem.frente-.015,bagagem.larg,.20,.035,INT('#232429',.94),{r:.008});
    });
    yield* passo();
    // interior
    const yb = s.banco || b + .20, xm = W * .43, M1 = INT(cInt, .75), M2 = INT(cInt2, .75), nas = s.assentos; const zP = v0 - .30; dentro('corpo', () => { const za = max(v3 - .12, z0 + .30), zb = v0 + .225; cx(0, b + .06, (za + zb) / 2, W * 1.72, .03, zb - za, INT('#1b1c1e', .95), { r: 0 }); cx(0, yb + .16, zP + .12, W * 1.72, .22, .34, INT(cInt, .7), { r: .06, n: 3 }); cx(0, yb + .34, zP + .20, W * 1.66, .05, .26, INT(cInt, .7), { r: .02 }); em(xm, yb + .36, zP + .03, 0, () => cx(0, 0, 0, .40, .13, .16, INT(cInt, .7), { r: .05, n: 3 }), -.15); em(xm, yb + .42, zP - .062, PI, () => { Q([-.165, -.045, 0], [.165, -.045, 0], [.165, .055, 0], [-.165, .055, 0], m('painel'), [[1, 1], [0, 1], [0, 0], [1, 0]].map(u => [1 - u[0], u[1]])); }, .15); cx(0, yb - .02, zP - .28, .22, .20, .85, INT(cInt, .7), { r: .04, n: 2 }); em(0, yb + .30, zP - .055, PI, () => Q([-.115, -.065, 0], [.115, -.065, 0], [.115, .075, 0], [-.115, .075, 0], m('tela'), [[0, 1], [1, 1], [1, 0], [0, 0]]), .20); for (const x of [-xm * 1.55, -xm * .55, xm * .5, xm * 1.6]) cx(x, yb + .29, zP - .06, .11, .06, .012, PRETOB, { r: .004 }); cil(0, yb + .16, zP - .30, .018, .10, PRETOB, { n: 10 }); esfera(0, yb + .28, zP - .30, .026, s.cromada ? CROMO : PRETOB, 12); }); for (const a of nas) { yield* passo(); dentro('corpo', () => { const o = { m2: M2, ry: a[4] || 0, lisa: a[5], inc: a[6] }; if (!pecas()?.banco(API.tune, a[0], a[1] - .10, a[2] - .02, a[3] || .50, M1, M2, o)) banco(a[0], a[1] - .10, a[2] - .02, a[3] || .50, M1, o); }); } yield* passo(); dentro('corpo', () => { em(0, t - .12, v1 - .10, 0, () => cx(0, 0, 0, .22, .055, .02, PRETOB, { r: .01 })); });
    yield* passo();
    const vy = yb + .33, vz = zP - .20; if (!pecas()?.volante(API.tune, xm, vy, vz, .180, -.42)) volante(xm, vy, vz, .180, -.42, s.volK);
    yield* passo();
    // rodas
    for (const [q, z] of [['T', zr], ['F', zf]]) for (const sx of [1, -1]) { yield* passo(); const nm = 'roda' + q + (sx > 0 ? 'E' : 'D'); parte(nm, [sx * (W - s.pneu / 2 - .012 + (s.bit || 0)), R, z], { roda: 1, frente: q == 'F', lado: sx }); dentro(nm, () => em(0, 0, 0, sx > 0 ? 0 : PI, () => roda(R, s.pneu, s.aro || .66, s.liga || 'liga'))); if (s.hd) { const A = P[nm].op = new Malha(); CARROHD.roda(A, s.hd); if (sx < 0) { for (let i = 0; i < A.n * 3; i += 3) { A.P[i] *= -1; A.N[i] *= -1; } for (let i = 0; i < A.I.length; i += 3) { const t = A.I[i + 1]; A.I[i + 1] = A.I[i + 2]; A.I[i + 2] = t; } } } }
    yield* passo();
    const nx = {}; for (const k in P) if (k === 'corpo' || /^porta/.test(k)) nx[k] = P[k].op.I.length; if (s.extra) dentro('corpo', () => s.extra({ hd: MH, pele, sec, W, t, b, z0, z1, hw, topoY, cinta, conf, xt, lat, alto, naFrente, v1, v2, v3, v0 }));
    yield* passo();
    pecas()?.veste({ s, P, z0, z1, zr, zf, R, b, W });
    // picape: caixas de roda dentro da caçamba (aberta por fora), para o pneu ter para onde subir com o carro no chão
    if (caçamba) { const md = baixoDe()?.mede(P), e = md?.eixos[0], topo = e && 2 * e.R * .94 + md.fundo + .03, chaoC = e && Math.min(...e.topo);
      if (e && chaoC < topo) dentro('corpo', () => { for (const sx of [-1, 1]) { const xi = .50, xo = e.x + .07, h = topo - chaoC + .02, za = e.R * 1.05;
        cx(sx * (xi + xo) / 2, topo - .025, e.z, xo - xi, .025, za * 2 + .03, PRETO, { r: .008 });
        for (const f of [-1, 1]) cx(sx * (xi + xo) / 2, chaoC - .02, e.z + f * za, xo - xi, h - .005, .03, PRETO, { r: .008 });
        cx(sx * xi, chaoC - .02, e.z, .025, h - .005, za * 2, PRETO, { r: .008 }); } }); }
    yield* passo();
    const tz = z0 + .24, noTeto = !!caçamba || v3 - z0 < .62; // ponto do aerofólio: na tampa de trás, ou no teto quando não há tampa
    const leve = s.hd ? Object.keys(nx).reduce((L, k) => CARROHD.soma(L, P[k].op, nx[k], k === 'corpo' ? null : P[k].piv), CARROHD.leve(s.hd)) : null;
    yield* passo();
    return comBaixo(fecho({ bagagem, alturaChao:max(.06,b-.035), leve, tampa: s.semAero ? null : noTeto ? [t + (s.domo || .02) - .02, v2 + .10, xt * .90, 1] : [topoY(0, tz), tz, W * kx(tz) * .84, 0], classe: 'carro', L: z1 - z0, zc: (z0 + z1) / 2, W: s.w, H: s.t, R, eixos: [zr, zf], vol: { p: [xm, vy, vz], r: .180, inc: -.42 }, assentos: nas.map((a, i) => ({ p: [a[0], a[1] + .115, a[2] + .03], pose: s.pose || 'carro', ry: a[4] || 0, porta: a[7] ?? (i < 2 ? 0 : min(1, portas.length - 1)), lado: a[0] >= 0 ? 1 : -1 })), farois: [[W * .72, yF, z1 - .05], [-W * .72, yF, z1 - .05]], tras: [[W * .8, alto(z0) - .16, z0], [-W * .8, alto(z0) - .16, z0]], olho: [xm, min(yb + .82, t - .17), nas[0][2] - (s.hd ? .12 : .06)], esc: [[(s.esc || [-.42])[0] * W, b + .1, z0]], giro: s.giro })); }
  return (API = { tune: null, ID, m, K, get P() { return P; }, novo, dentro, parte, fecho, risco, roda, volante, banco, giroflex, placa, texto, carro, passo, guardando, inteiroOuAosPoucos: roda_, mats: { PINT, SEG, VID, PNEU, CROMO, PRETO, PRETOB, FAROL, LANT, SETA, RE, FRESTA, ACO, LIGA, INT, BORR }, lim, mis, sua, FEITOS: {} });
})();
if (typeof module !== 'undefined') module.exports = MODELOS;
