// Monta a cidade e grava jogo/lugares.js: posições que o servidor precisa conhecer sem ter o mapa. Rode de novo se mudar o mapa ou pontos.js
const R = __dirname + '/../', dir = R + 'cidade/'; for (const [k, f] of [['DADOS', 'dados'], ['TERRENO', 'terreno']]) global[k] = require(dir + f + '.js'); require(R + 'jogo/pontos.js'); for (const [k, f] of [['MALHA', 'malha'], ['FISICA', 'fisica'], ['PECAS', 'pecas'], ['MANSOES', 'mansoes'], ['FAVELA', 'favela'], ['CASAS', 'casas'], ['CIDADE', 'cidade']]) global[k] = require(dir + f + '.js');
for (const g of [TERRENO.construir(), MALHA.tracarTudo(), CIDADE.erguer()]) for (const _ of g);
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, { altura, costa, sorteio } = TERRENO, r = sorteio(777), E = MALHA.arestas.filter(e => !e.camada), corte = CIDADE.corte;
const carros = []; for (const [k, g] of CIDADE.grupos) if (/^carro/.test(k)) for (let i = 0; i < g.n; i++) carros.push([g.d[i * 15 + 3], g.d[i * 15 + 11]]);
const jogo = DADOS.pontos.map(p => p.k == 'jogo' || p.k == 'torre' ? { ...p, pos: p.pos.map(r2) } : { k: p.k, n: p.n, w: p.w, d: p.d, pos: p.pos?.map(r2) });
// quanto uma caixa (carro, lixeira, pessoa) entra em alguma coisa sólida
const bate = (x, y, z, g, hx, hz) => { let pi = 0; const s = Math.sin(g), c = Math.cos(g); for (const k of FISICA.perto(x, z)) { if (k.y0 > y + 1.7 || k.y1 < y + .3) continue; for (let u = -1; u <= 1.01; u += .5) for (let v = -1; v <= 1.01; v += .2) { const X = x + u * hx * c + v * hz * s - k.x, Z = z - u * hx * s + v * hz * c - k.z, a = k.hx - Math.abs(k.r[0] * X + k.r[6] * Z), b = k.hz - Math.abs(k.r[2] * X + k.r[8] * Z); if (a > 0 && b > 0) pi = Math.max(pi, Math.min(a, b) + .01); } } return pi; };
const beira = (tipos, n, afasta, longe, cx, extra = () => true) => { const v = []; for (let t = 0; t < 60000 && v.length < n; t++) { const e = E[r() * E.length | 0]; if (!tipos.includes(e.t)) continue; const a = e.ta + 9, b = e.L - e.tb - 9; if (b < a) continue; const s = a + r() * (b - a), k = corte(e, s), q = r() < .5 ? 1 : -1; if (e.ponte[k.i]) continue; const o = e.m - afasta, x = k.x + k.nx * q * o, z = k.z + k.nz * q * o; if (!CIDADE.urbano(x, z)) continue; if (v.some(p => Math.hypot(p[0] - x, p[2] - z) < longe) || carros.some(c => Math.hypot(c[0] - x, c[1] - z) < 7.5)) continue; const ry = Math.atan2(k.nz * q, -k.nx * q); if (bate(x, k.y, z, ry, cx[0], cx[1]) > 0 || !extra(x, z, e)) continue; v.push([r2(x), r2(k.y), r2(z), r2(ry)]); } return v; };
const vagasRua = beira(['rua', 'av'], 90, 1.05, 60, [1.05, 2.5]), paradas = beira(['av'], 26, .9, 260, [.9, 1.5]), lixo = beira(['rua'], 70, -.9, 70, [.5, .5]), chamados = beira(['rua', 'av', 'estrada'], 60, -1.2, 120, [.6, 1.2]);
const casas = CASAS.lista.map(h => [h.id, h.tipo == 'mansao' ? 1 : 0, h.planta, h.onde, ...h.porta.map(r1), r2(h.fora[0]), r2(h.fora[1])]);
const destinos = []; for (let t = 0; t < 9000 && destinos.length < 110; t++) { const h = casas[r() * casas.length | 0]; let m = 1e9; for (const e of E) if (e.t != 'ladeira') { const q = MALHA.perto([h[4], h[6]], e.c); if (q.d < m) m = q.d; } if (m > 26 || destinos.some(d => Math.hypot(d[0] - h[4], d[2] - h[6]) < 45)) continue; destinos.push([r1(h[4] + h[7]), h[5], r1(h[6] + h[8])]); }
for (const [k, i] of DADOS.ilhas.entries()) { const p = DADOS.pontos.find(q => q.t == 'ilha' && q.ilha == k); casas.push(['i' + k, 2, 'ilha', i.n, r1(p.pos[0]), r1(p.pos[1] + .15), r1(p.pos[2]), 0, 0, i.preco]); } // a ilha é comprada, vendida e trancada como qualquer casa
const boias = []; for (let t = 0; t < 9000 && boias.length < 16; t++) { const x = 1900 + r() * 1700, z = 3700 + r() * 1400; if (costa(x, z) < -70 && altura(x, z) < -4 && !boias.some(b => Math.hypot(b[0] - x, b[1] - z) < 160)) boias.push([r1(x), r1(z)]); }
const V = CIDADE.viario.pier, pesca = []; for (let i = 0; i < 6; i++) pesca.push([r1(V.x1 + 2 + (i % 3) * 4), V.y, r1(V.z + (i < 3 ? 2.2 : -2.2))]);
const PLANTA = require(R + 'jogo/planta.js'), pousos = CIDADE.viario.campos.map(q => [r1(q.x), r1(q.y), r1(q.z)]), pr = DADOS.praca.pos.map(r2), bases = DADOS.pontos.filter(p => p.t == 'quartel' && p.pos).sort((a, b) => a.fac - b.fac).map(p => { const f = DADOS.favelas.find(q => q.nome == p.morro), [x, y, z, g] = p.pos, [a, b] = PLANTA.PUB[p.nobre ? 'mansao' : 'quartel'].base; return { n: f ? f.nome : p.n, x: r1(x + a * Math.cos(g) + b * Math.sin(g)), y: r1(y + .15), z: r1(z - a * Math.sin(g) + b * Math.cos(g)), cx: r1(f ? f.x : x), cz: r1(f ? f.z : z), r: f ? r1(f.r) : 40, pais: p.pais, fab: p.fab }; }); // o quartel da facção é a base do território
// número que muda junto com o mapa: o servidor usa para levar casa, baú e carro guardados para o lugar novo
const mapa = [...JSON.stringify([casas, bases])].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// Garagens residenciais. Mesmo eixo do portão da mansão. Nas vielas,
// usa a vaga livre de obstáculos mais próxima na rede de ruas.
const garagensCasa = {};
const lotes = new Map(MANSOES.lista.map(m=>['m'+Math.round(m.x)+'_'+Math.round(m.z),m]));
const opcoes = [];
for (const e of E) {
  if (!['rua','av','estrada','ladeira'].includes(e.t)) continue;
  for (let u=e.ta+4;u<e.L-e.tb-4;u+=9) {
    const k=corte(e,u);
    if(e.ponte[k.i]) continue;
    for(const lado of [-1,1]){
      const o=lado*Math.max(.3,e.m-1.45);
      opcoes.push([k.x+k.nx*o,k.y,k.z+k.nz*o,Math.atan2(k.nz*lado,-k.nx*lado)]);
    }
  }
}
const livre=g=>g.livre ??= !bate(...g,1.18,2.7) && !carros.some(c=>Math.hypot(c[0]-g[0],c[1]-g[2])<5.8);
for (const h of CASAS.lista){
  const m=lotes.get(h.id);
  if(m){
    const cs=Math.cos(m.ry),sn=Math.sin(m.ry);
    const ponto=(a,b)=>[m.x+cs*a+sn*b,m.z-sn*a+cs*b];
    const gx=m.s*9.4*m.sx,frente=m.d/2-.15*m.sz;
    const [x,z]=ponto(gx,m.d*.32);
    const y=FISICA.piso(x,m.y+.6,z);
    garagensCasa[h.id]=[x,y,z,m.ry,...ponto(gx,frente),...ponto(m.s*3.4*m.sx,frente)].map(r2);
  }else{
    const [x,y,z]=h.porta;
    let melhor=Infinity,vaga;
    for(const g of opcoes){
      const d=(g[0]-x)**2+(g[2]-z)**2+4*(g[1]-y)**2;
      if(d<melhor && livre(g)){melhor=d;vaga=g;}
    }
    if(vaga) garagensCasa[h.id]=vaga.map(r2);
  }
}
const o = { mapa, pontos: jogo, casas, garagensCasa, vagasRua, paradas, lixo, chamados, destinos, boias, pesca, pousos, bases, praca: pr, spawn: [3663, 4, 4500] };
require('fs').writeFileSync(R + 'jogo/lugares.js', '// Gerado por ferramentas/lugares.js\nvar LUGARES5J = ' + JSON.stringify(o) + ';\nif (typeof module !== \'undefined\') module.exports = LUGARES5J;\n');
for (const k in o) console.log(k, Array.isArray(o[k]) ? o[k].length : ''); console.log(bases.map(b => b.n + ' ' + b.x + ' ' + b.z).join(' | '), JSON.stringify(V));
