// node testes/baixo.js [carro,carro] — todos os carros × aro mínimo e máximo × largura × altura mínima e máxima:
// mede, vértice a vértice, quanto o pneu atravessa a lataria (por cima e pelo lado), o asfalto e quanto o assoalho passa do chão.
const assert = require('node:assert/strict');
globalThis.MODELOS = require('../jogo/modelos.js'); require('../jogo/frota3.js');
const C = require('../jogo/catalogo.js'), TUNING = require('../jogo/tuning.js'), B = require('../jogo/baixo.js');
globalThis.CATALOGO = C; globalThis.TUNING = TUNING;
const { max, min, abs, sin, cos, PI } = Math, CEL = .06;

// triângulos da carroceria numa grade, para o raio na direção "k" (0: de lado, 1: de cima)
function grade(partes, k) {
  const i = k ? 0 : 1, G = new Map();
  for (const nm in partes) {
    if (nm !== 'corpo' && nm !== 'tampaMala' && !/^porta/.test(nm)) continue;
    const o = partes[nm].piv || [0, 0, 0];
    for (const A of [partes[nm].op, partes[nm].vi]) if (A) for (let q = 0; q < A.I.length; q += 3) {
      const t = [0, 1, 2].map(j => { const v = A.I[q + j]; return [A.P[v * 3] + o[0], A.P[v * 3 + 1] + o[1], A.P[v * 3 + 2] + o[2]]; });
      for (let a = Math.floor(min(t[0][i], t[1][i], t[2][i]) / CEL); a <= Math.floor(max(t[0][i], t[1][i], t[2][i]) / CEL); a++)
        for (let b = Math.floor(min(t[0][2], t[1][2], t[2][2]) / CEL); b <= Math.floor(max(t[0][2], t[1][2], t[2][2]) / CEL); b++) {
          const c = a * 4096 + b; if (!G.has(c)) G.set(c, []); G.get(c).push(t);
        }
    }
  }
  const ponto = (u, z) => {
    let m = -Infinity;
    for (const [a, b, c] of G.get(Math.floor(u / CEL) * 4096 + Math.floor(z / CEL)) || []) {
      const d = (b[2] - c[2]) * (a[i] - c[i]) + (c[i] - b[i]) * (a[2] - c[2]); if (abs(d) < 1e-12) continue;
      const s = ((b[2] - c[2]) * (u - c[i]) + (c[i] - b[i]) * (z - c[2])) / d, r = ((c[2] - a[2]) * (u - c[i]) + (a[i] - c[i]) * (z - c[2])) / d;
      if (s < 0 || r < 0 || s + r > 1) continue;
      m = max(m, s * a[k] + r * b[k] + (1 - s - r) * c[k]);
    }
    return m;
  };
  // fresta entre chapas (até 4 cm) deixa o raio chegar ao forro escuro: não conta como furo
  return (u, z) => max(ponto(u, z), ponto(u + .02, z + .02), ponto(u - .02, z - .02));
}

function medir(M, cima, lado, q, su = 0) {
  const P = B.pose(M, q, q.arN ?? 0), r = { topo: 0, lado: 0, chao: 0, fundo: 0, k: P.k, off: P.off, dentro: max(...P.dentro), encosta: P.chao };
  for (const nm of ['rodaTE', 'rodaFE', 'rodaTD', 'rodaFD']) {
    const p = M.partes[nm]; if (!p || p.piv[0] < 0) continue;
    const i = /F/.test(nm[4]) ? 1 : 0, A = p.op, k = P.ke[i], tl = P.tl[i], th = P.cam[i] * PI / 180;
    const R = M.R * k, sobe = min(su, P.curso[i]);
    const cx = p.piv[0] - P.dentro[i], cy = p.piv[1] * k + sobe + sin(th) * M.W * .06 * tl;
    for (let v = 0; v < A.n; v++) {
      const x0 = A.P[v * 3] * k * tl, y0 = A.P[v * 3 + 1] * k, z0 = A.P[v * 3 + 2] * k;
      const x = cx + x0 * cos(th) - y0 * sin(th), y = cy + x0 * sin(th) + y0 * cos(th), z = p.piv[2] + z0, yb = y - P.off[i];
      r.chao = max(r.chao, sobe - y);                                   // abaixo do asfalto
      const t = cima(x, z); if (t > p.piv[1] + R * .4 && yb > p.piv[1] + R * .3 && yb - t > r.topo) { r.topo = yb - t; r.onde = [x, yb, z, t].map(n => +n.toFixed(2)); }      // furou capô ou para-lama
      if (yb > p.piv[1] + R * .55) { // lata de fora é a que fica para fora do meio da roda (o que está mais para dentro é forro da caixa)
        // na borda do vão (4 cm) a lata de dentro aparece antes da de fora: vale a de fora, logo acima ou mais longe do eixo
        const fz = z < p.piv[2] ? z - .04 : z + .04, s = max(lado(yb, z), lado(yb + .04, z), lado(yb, fz), lado(yb + .04, fz)); if (s > p.piv[0] - .02) if (s > p.piv[0] + .03 && x - s > r.lado) { r.lado = x - s; r.londe = [x, yb, z, s].map(n => +n.toFixed(2)); } }   // saiu pelo lado, acima do vão
    }
  }
  r.fundo = max(0, -(M.baixo.fundo + min(P.off[0], P.off[1])));
  return r;
}

const so = process.argv[2]?.split(',');
if (process.argv[3]) { const id = so[0], pol = JSON.parse(process.argv[3]).pol || 17, M = pol === 17 ? C.veiculos[id].faz() : TUNING.faz(id + '~pol' + pol), m = medir(M, grade(M.partes, 1), grade(M.partes, 0), JSON.parse(process.argv[3]), +(process.argv[4] || 0)); console.log(m, JSON.stringify(M.baixo.eixos.map(e => ({ ...e, topo: e.topo.map(n => +n.toFixed(2)), lado: e.lado.map(n => +n.toFixed(2)) }))), M.baixo.fundo, M.R, M.W); process.exit(); }
const carros = Object.values(C.veiculos).filter(v => v.classe === 'carro' && !v.pesado && (!so || so.includes(v.id)));
const pior = { topo: [0], lado: [0], chao: [0], fundo: [0], extraLado: [0] };
let casos = 0, noChao = 0, baixos = 0; const fora = [], limitados = [];
for (const cat of carros) {
  const modelos = {};
  const modelo = pol => modelos[pol] ||= pol === 17 ? cat.faz() : TUNING.faz(cat.id + '~pol' + pol);
  const M0 = modelo(17); if (!M0.baixo) continue;
  // o carro de fábrica com o mesmo curso de suspensão é a referência
  const c0 = grade(M0.partes, 1), l0 = grade(M0.partes, 0), fabrica = { 0: medir(M0, c0, l0, {}), .12: medir(M0, c0, l0, {}, .12) };
  const alturaMax = {};
  for (const pol of [15, 24]) {
    const M = modelo(pol), cima = grade(M.partes, 1), lado = grade(M.partes, 0);
    for (const tala of [1, 1.3]) for (const [nome, h] of [['min', { sf: -.20, st: -.20 }], ['max', { sf: .08, st: .08 }], ['vipAlto', { sf: .22, st: .22 }], ['ar', { ar: 1, arN: -1 }], ['torto', { sf: -.20, st: .08 }]]) for (const su of [0, .12]) {
      const rc = fabrica[su], q = { pol, tala, ...h }, m = medir(M, cima, lado, q, su); casos++;
      for (const k of ['topo', 'lado', 'chao', 'fundo']) { const v = m[k] - (k === 'lado' ? rc.lado : k === 'topo' ? rc.topo : 0); if (v > pior[k][0]) pior[k] = [v, cat.id, pol, tala, nome, su]; }
      if (m.topo > rc.topo + .03 || m.lado > rc.lado + .03 || m.chao > .02 || m.fundo > .002) fora.push(`${cat.id} aro${pol} tala${tala} ${nome} su${su}: topo ${(m.topo * 100).toFixed(1)} lado ${(m.lado * 100).toFixed(1)} chão ${(m.chao * 100).toFixed(1)} fundo ${(m.fundo * 100).toFixed(1)} cm`);
      if (nome === 'min' && !su) { baixos++; if (max(...m.off) <= -M.baixo.fundo + .012) noChao++; else limitados.push(`${cat.id} aro${pol} tala${tala}: fica a ${((M.baixo.fundo + max(...m.off)) * 100).toFixed(1)} cm (roda ${m.k.toFixed(2)})`); }
    }
  }
}
const cm = p => `${(p[0] * 100).toFixed(1)} cm (${p.slice(1, 6).join(' ')})`;
console.log(`${carros.length} carros, ${casos} combinações`);
console.log(`pior além do carro de fábrica: por cima ${cm(pior.topo)}, pelo lado ${cm(pior.lado)}; no asfalto ${cm(pior.chao)}; assoalho abaixo do chão ${cm(pior.fundo)}`);
console.log(`as duas pontas encostam no chão no mínimo: ${noChao} de ${baixos}`);
for (const l of limitados.slice(0, 60)) console.log('  ' + l);
console.log(`fora da tolerância (3 cm na lataria, 2 no asfalto): ${fora.length}`);
for (const l of fora.slice(0, 50)) console.log('  ' + l);
assert.equal(fora.length, 0);
assert.equal(noChao, baixos, 'as duas pontas encostam em todos');
// a pose não depende do passo do quadro: é conta pura da peça e da altura
const F = C.veiculos.faisca.faz(); assert.deepEqual(B.pose(F, { sf: -.2, st: -.2, pol: 24 }), B.pose(F, { sf: -.2, st: -.2, pol: 24 }));
console.log('Carro baixo OK');
