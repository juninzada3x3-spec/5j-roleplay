// node testes/roupa_pele.js [--detalhe] — mede a pele aparecendo por fora do pano (blusa e calça) nas poses principais, sem WebGL.
// Conta um ponto quando a pele visível passa mais de 4 mm para fora do pano, longe das barras. JOGO=pasta compara outra versão.
const fs = require('fs'), vm = require('vm'), assert = require('assert/strict');
const nada = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : nada, apply: () => nada, construct: () => nada, set: () => true });
globalThis.window = globalThis; globalThis.document = nada; globalThis.localStorage = { getItem: () => null, setItem() { } }; globalThis.matchMedia = () => ({ matches: false });
globalThis.THREE = require('../cidade/three.min.js');
const JOGO = process.env.JOGO || __dirname + '/../jogo';
for (const nome of ['corpos', 'gente', 'panos', 'panos2', 'estampas', 'rosto', 'aderecos', 'mascaras', 'corpo', 'roupas']) {
  const s = fs.readFileSync(JOGO + '/' + nome + '.js', 'utf8').replace('return { get tTxt()', 'return { monta, get tTxt()').replace('await respira(); let nv = 0', 'if(globalThis.isolar) return partes; await respira(); let nv = 0');
  vm.runInThisContext(s, { filename: nome + '.js' });
}
globalThis.isolar = true;
const POSES = require('../ferramentas/gente/poses.json');
const SEMPRE_FORA = /^(cab|queixo|pesc|mao|ind|med|ane|min|pol|pe[DE]|dedo)/;
let E0;
const PRINCIPAIS = ['parado', 'anda', 'corre', 'agachado', 'pistola', 'fuzil', 'banco', 'carro', 'moto', 'chao', 'deitado', 'maos', 'acenar', 'danca1'];
const { max, min, floor, hypot } = Math, CEL = .04, LIMITE = .004;

// posição (e normal) de cada ponto com os ossos na pose M (12 números por osso, colunas)
function poe(p, M) {
  const n = p.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), esc = p.N8 ? 1 / 127 : 1, passo = p.N.length / n;
  for (let i = 0; i < n; i++) {
    const x = p.P[i * 3], y = p.P[i * 3 + 1], z = p.P[i * 3 + 2], a = p.N[i * passo] * esc, b = p.N[i * passo + 1] * esc, c = p.N[i * passo + 2] * esc;
    for (let j = 4 * i; j < 4 * i + 4; j++) {
      const w = p.W[j] / 255; if (!w) continue; const o = p.J[j] * 12;
      for (let r = 0; r < 3; r++) { P[i * 3 + r] += w * (M[o + r] * x + M[o + 3 + r] * y + M[o + 6 + r] * z + M[o + 9 + r]); N[i * 3 + r] += w * (M[o + r] * a + M[o + 3 + r] * b + M[o + 6 + r] * c); }
    }
  }
  return { P, N };
}
const osso = (p, i) => { let m = 0, o = 0; for (let j = 4 * i; j < 4 * i + 4; j++) if (p.W[j] > m) { m = p.W[j]; o = p.J[j]; } return o; };
// ponto do triângulo mais perto de p
function perto(p, a, b, c) {
  const s = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], d = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const ab = s(b, a), ac = s(c, a), ap = s(p, a), d1 = d(ab, ap), d2 = d(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = s(p, b), d3 = d(ab, bp), d4 = d(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = s(p, c), d5 = d(ab, cp), d6 = d(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [0, 1 - w, w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [1 - v - w, v, w];
}
// pontos do pano que ficam numa barra (borda aberta da malha)
function barras(p) {
  const chave = i => [0, 1, 2].map(e => Math.round(p.P[i * 3 + e] * 2000)).join(), id = Array.from({ length: p.n }, (_, i) => chave(i)), are = new Map();
  for (let i = 0; i < p.I.length; i += 3) for (let e = 0; e < 3; e++) { const a = id[p.I[i + e]], b = id[p.I[i + (e + 1) % 3]], k = a < b ? a + '|' + b : b + '|' + a; are.set(k, (are.get(k) || 0) + 1); }
  const borda = new Set(); for (const [k, q] of are) if (q === 1) for (const v of k.split('|')) borda.add(v);
  return id.map((k, i) => borda.has(k) ? i : -1).filter(i => i >= 0);
}
const grade = () => { const m = new Map(), k = (x, y, z) => x + ',' + y + ',' + z; return { poe(x, y, z, v) { const c = k(floor(x / CEL), floor(y / CEL), floor(z / CEL)); let l = m.get(c); if (!l) m.set(c, l = []); l.push(v); }, perto(x, y, z) { const a = floor(x / CEL), b = floor(y / CEL), c = floor(z / CEL), r = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) { const l = m.get(k(a + i, b + j, c + q)); if (l) r.push(...l); } return r; } }; };

// classe do corpo de um osso: tronco, cada braço e cada perna (para o braço cruzado na frente não contar como furo)
const classe = E => E.ossos.map(q => /^(bra|ant|mao|ind|med|ane|min|pol)/.test(q[0]) ? 'braço' + q[0].slice(-1) : /^(coxa|perna|pe|dedo)[12]?[DE]$/.test(q[0]) ? 'perna' + q[0].slice(-1) : 'tronco');

function mede(corpo, panos, M, cl) {
  const B = poe(corpo, M), g = grade(), tris = [], bordas = grade();
  for (const p of panos) {
    const Q = poe(p, M);
    for (const i of p.borda) bordas.poe(Q.P[i * 3], Q.P[i * 3 + 1], Q.P[i * 3 + 2], [Q.P[i * 3], Q.P[i * 3 + 1], Q.P[i * 3 + 2]]);
    for (let i = 0; i < p.I.length; i += 3) {
      const v = [p.I[i], p.I[i + 1], p.I[i + 2]], t = { p: v.map(k => [Q.P[k * 3], Q.P[k * 3 + 1], Q.P[k * 3 + 2]]), n: v.map(k => [Q.N[k * 3], Q.N[k * 3 + 1], Q.N[k * 3 + 2]]), c: cl[osso(p, v[0])] };
      tris.push(t);
      g.poe((t.p[0][0] + t.p[1][0] + t.p[2][0]) / 3, (t.p[0][1] + t.p[1][1] + t.p[2][1]) / 3, (t.p[0][2] + t.p[1][2] + t.p[2][2]) / 3, t);
    }
  }
  let furos = 0, fundo = 0;
  const usados = new Set(corpo.I);
  for (const i of usados) {
    if (SEMPRE_FORA.test(E0.ossos[osso(corpo, i)][0])) continue; // cabeça, pescoço, mãos e pés aparecem por natureza
    const p = [B.P[i * 3], B.P[i * 3 + 1], B.P[i * 3 + 2]], c = cl[osso(corpo, i)];
    let melhor = 9, sinal = 0, ponto;
    for (const t of g.perto(...p)) {
      if (t.c !== c) continue;
      const w = perto(p, ...t.p), q = [0, 1, 2].map(e => w[0] * t.p[0][e] + w[1] * t.p[1][e] + w[2] * t.p[2][e]), d = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      if (d >= melhor) continue;
      const n = [0, 1, 2].map(e => w[0] * t.n[0][e] + w[1] * t.n[1][e] + w[2] * t.n[2][e]), l = hypot(...n) || 1;
      melhor = d; ponto = q; sinal = ((p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1] + (p[2] - q[2]) * n[2]) / l;
    }
    if (melhor > .035 || sinal < LIMITE) continue;
    if (bordas.perto(...ponto).some(b => hypot(b[0] - ponto[0], b[1] - ponto[1], b[2] - ponto[2]) < .025)) continue;
    furos++; fundo = max(fundo, sinal);
  }
  return { furos, fundo, pele: [...usados].filter(i => !SEMPRE_FORA.test(E0.ossos[osso(corpo, i)][0])).length };
}

(async () => {
  await GENTE.abre();
  const total = {}, piores = [];
  let montagens = 0;
  for (const g of ['h', 'm']) {
    const padrao = CORPO.padrao(g), loja = ROUPAS.loja.filter(r => !r.so || r.so === g), vistos = new Set(), conjuntos = [];
    for (const [cat, campo] of [['top', 'top'], ['base', 'base']]) for (const q of loja) if (q.cat === cat && q.set[campo] && !vistos.has(campo + q.set[campo])) { vistos.add(campo + q.set[campo]); conjuntos.push([q.set[campo], ROUPAS.veste({ ...padrao, top: 'camiseta', base: 'jeans' }, q.id)]); }
    for (const [nome, ap] of conjuntos) {
      const l = await CORPO.monta(ap, 0), corpo = l.find(p => p.T === undefined), panos = l.filter(p => (p.T === CORPO.PARTE.top || p.T === CORPO.PARTE.base) && p.I.length);
      if (!corpo || !panos.length) continue;
      montagens++;
      for (const p of panos) p.borda = barras(p);
      const E = CORPOS.esqueleto[g], cl = classe(E);
      E0 = E;
      for (const pose of PRINCIPAIS) {
        const amostras = POSES[g].filter(q => q[0] === pose); if (!amostras.length) continue;
        const r = mede(corpo, panos, amostras[amostras.length >> 1][1], cl);
        const t = total[pose] ||= { furos: 0, pele: 0 }; t.furos += r.furos; t.pele += r.pele;
        piores.push([r.furos, r.fundo, g, nome, pose]);
      }
    }
  }
  const furos = Object.values(total).reduce((s, t) => s + t.furos, 0), pele = Object.values(total).reduce((s, t) => s + t.pele, 0);
  if (process.argv.includes('--detalhe')) {
    console.log(Object.entries(total).map(([k, t]) => `${k}: ${(100 * t.furos / t.pele).toFixed(2)}%`).join('  '));
    const por = {}; for (const [f, , g, nome] of piores) por[g + ' ' + nome] = (por[g + ' ' + nome] || 0) + f;
    console.log(Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 14).map(q => q.join(': ')).join('  |  '));
    console.log(piores.sort((a, b) => b[0] - a[0]).slice(0, 8).map(q => `${q[2]} ${q[3]} ${q[4]}: ${q[0]} pontos, até ${(q[1] * 1000).toFixed(0)} mm`).join('\n'));
  }
  const pct = 100 * furos / pele;
  console.log(`${montagens} roupas x ${PRINCIPAIS.length} poses: ${furos} pontos de pele para fora (${pct.toFixed(3)}% da pele visível).`);
  assert.ok(montagens > 60, 'poucas roupas medidas');
  assert.ok(pct < +(process.env.MAXIMO || 1.5), 'pele demais atravessando o pano');
  console.log('PASSOU: roupa_pele');
  process.exit(0);
})().catch(e => { console.error(e.stack.slice(-800)); process.exit(1); });
