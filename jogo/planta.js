// Pontos de interação de cada prédio, no espaço do lote (x para o lado, z para a rua). Servem ao servidor (distância) e ao desenho.
var PLANTA = (() => {
  // medidas dos salões, no espaço do lote. o desenho (salas.js) usa os mesmos números
  const CAS = { X: 18.4, Z0: -14.7, Z1: 6.7, H: 7.4, bancos: [1.6, -2.6, -6.8], maq: [], roletas: [[10, .9], [15, .9]], vinte: [[8.6, -4.7], [12.4, -4.7], [16.2, -4.7]], roda: [13, -14.1], podio: [0, -3.4] };
  const OCUPADAS = new Set([5, 12, 19, 26, 34, 41, 46]); CAS.bancos.forEach((z, b) => { for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const k = CAS.maq.length; CAS.maq.push({ x: -16.4 + i * .98, z: z + s * 1.22, zm: z + s * .36, s, ry: s > 0 ? Math.PI : 0, m: (b * 2 + (s > 0 ? 0 : 1) + (i >> 2)) % 5, npc: OCUPADAS.has(k) }); } });
  const BOA = { X: 10.5, Z0: -11.8, Z1: 8.7, H: 6.6, pista: [0, -.8, 4.6, 4], assentos: [[6.95, -3, Math.PI / 2, .74], [6.95, .8, Math.PI / 2, .74], [6.95, 4.2, Math.PI / 2, .74], [-9.35, -4.6, Math.PI / 2, .46], [-9.35, -.6, Math.PI / 2, .46], [-9.35, 3.4, Math.PI / 2, .46]] };
  // terraço de festa das favelas: x para o lado da loja, −z para a vista. p.esp espelha quando a ladeira sobe para o outro lado
  const MIR = { pista: [-14.7, -5.3, -4.7, 4.7], dj: [-17.75, 0], som: [-15.05, 2.7], bar: [[-12.3, 6.35], [-8.7, 6.35]], barman: [-10.5, 8.55],
    assentos: [...[-13.6, -11.05, -9.95, -7.4].map(x => [x, 6.55, 0, .74, 'b']), ...[-13.6, -12.2, -10.8, -9.4, -8, -6.6].map(x => [x, -9.35, Math.PI, .74, 'v']), ...[11.4, 12.8, 14.2, 15.6, 17].map(x => [x, -2.55, Math.PI, .46, 's']), ...[-8.7, -7.2, -5.7].map(z => [18.75, z, -Math.PI / 2, .46, 's']), ...[-8.7, -7.2, -5.7].map(z => [9.95, z, Math.PI / 2, .46, 's'])],
    gente: [[-11.8, -2.4], [-8.3, 1.9], [-10.4, 2.8], [-7.2, -2.9], [-12.6, 1.3], [-9.6, -.6]], focos: [[-15.3, 4.62, -4.4], [-15.3, 4.62, -2.6], [-15.3, 4.62, -.9], [-15.3, 4.62, .9], [-15.3, 4.62, 2.6], [-15.3, 4.62, 4.4]] };
  const T = {
    mercadinho: () => [['loja', 3.6, 1.2, { loja: 'mercadinho' }]], farmacia: () => [['loja', 0, -1.5, { loja: 'farmacia' }]], armas: () => [['loja', 0, -1.6, { loja: 'armas' }]],
    roupas: p => [p.morro ? ['roupas', 1.9, -2.1] : ['roupas', 2.6, -2.6]], barbearia: p => [p.morro ? ['barbearia', -.1, -.9] : ['barbearia', 0, -1.0]], imobiliaria: () => [['imobiliaria', 1.2, -1.9]], empregos: () => [['agencia', 0, -1.9]],
    banco: () => [['banco', -1, -1.9], ['banco', 4.6, -1.9], ['caixaE', -5.2, 5.1], ['caixaE', -3.6, 5.1]],
    posto: () => [['bomba', -5.6, 4.6], ['bomba', 5.6, 4.6], ['bomba', -5.6, .4], ['bomba', 5.6, .4], ['loja', 2.4, -6.2, { loja: 'posto' }], ['emprego', 6.5, -4.4, { emprego: 'frentista' }]],
    concessionaria: p => [['concessionaria', p.w * .28, -p.d * .22 + .5, { vende: p.vende }], ['saida', -p.w * .30, p.d / 2 - 3.2, { ry: Math.PI / 2 }]],
    garagem: p => [['garagem', p.w / 2 - 3.4, 3.4], ...[-3, -2, -1, 0, 1].map(i => ['vaga', i * 3.4 - 0, -4.6, { ry: 0 }])],
    oficina: p => [['oficina', -7.6, 1.2, { box: 1 }], ['oficina', 0, 1.2, { box: 2 }], ['oficina', 7.6, 1.2, { box: 3 }], ['emprego', 11.2, 3.4, { emprego: 'mecanico' }], ['vaga', 6.4, p.d / 2 - 2.7, { ry: Math.PI / 2 }]],
    delegacia: p => [['delegacia', 0, -2.6, { farda: p.farda }], ['cela', -p.w / 2 + 3.2, -p.d / 2 + 4.0], ['viaturas', p.w / 2 - 5.2, 1.6, { farda: p.farda }], ['vaga', p.w / 2 - 4.4, p.d / 2 - 4.6, { ry: 0 }], ['vaga', p.w / 2 - 8.0, p.d / 2 - 4.6, { ry: 0 }]],
    hospital: p => [['hospital', 0, 2.2], ['leito', -11, -7, { ry: 0 }], ['leito', -7.5, -7, { ry: 0 }], ['leito', 7.5, -7, { ry: 0 }], ['leito', 11, -7, { ry: 0 }], ['viaturas', p.w / 2 - 3, 6.2, { farda: 'samu' }], ['vaga', p.w / 2 - 4.4, p.d / 2 - 3.6, { ry: 0 }], ['vaga', p.w / 2 - 8.2, p.d / 2 - 3.6, { ry: 0 }]],
    bombeiros: p => [['emprego', -4, -2.6, { emprego: 'bombeiro' }], ['viaturas', 3, 4.6, { farda: 'bomb' }], ['vaga', 7.6, p.d / 2 - 5.4, { ry: 0 }], ['vaga', 11.8, p.d / 2 - 5.4, { ry: 0 }]],
    empresa: p => [['emprego', -p.w * .27, -p.d * .17 - .4, { emprego: p.emprego }], ['vaga', p.w * .22, p.d / 2 - 6.4, { ry: 0 }], ['vaga', p.w * .38, p.d / 2 - 6.4, { ry: 0 }]],
    aeroclube: p => [['hangar', -15, -4.5], ['emprego', -12, -4.5, { emprego: 'piloto' }], ['heliponto', 9, 5, { ry: 0 }], ['heliponto', 9, -10, { ry: 0 }]],
    lavajato: () => [['desmanche', 0, -1.0], ['loja', -3.0, 2.0, { loja: 'clandestino' }]], fabrica: p => [['fabrica', 0, -2.4, { fab: p.fab }], ['bau', -5.6, -4.6, { bau: 'fab_' + p.fab }]],
    // cassino: ilhas de caça-níqueis à esquerda, mesas à direita, bar no fundo, caixa ao lado da porta
    cassino: () => { const l = []; CAS.maq.forEach((q, i) => q.npc || l.push(['caca', q.x, q.z, { m: q.m, ry: q.ry, maq: i }])); CAS.roletas.forEach(([x, z], i) => l.push(['roleta', x, z, { mesa: i }])); CAS.vinte.forEach(([x, z], i) => l.push(['vinteum', x, z + 1.32, { mesa: i, ry: Math.PI }])); l.push(['roda', CAS.roda[0], CAS.roda[1] + 2.9, { ry: Math.PI }], ['caixaE', -8.2, 5.3], ['loja', -2.6, -10.1, { loja: 'bar' }], ['loja', 2.6, -10.1, { loja: 'bar' }]); return l; },
    boate: () => [['loja', 6.7, -1, { loja: 'bar' }], ['loja', 6.7, 2.6, { loja: 'bar' }], ...BOA.assentos.map(q => ['assento', q[0], q[1], { ry: q[2], alt: q[3] }])],
    mirante: p => { const e = p.esp || 1; return [['som', e * MIR.som[0], MIR.som[1]], ...MIR.bar.map(q => ['loja', e * q[0], q[1], { loja: 'bar' }]), ...MIR.assentos.map(q => ['assento', e * q[0], q[1], { ry: e * q[2], alt: q[3] }])]; },
    marina: p => [['marina', 0, 0], ['emprego', 3.2, 0, { emprego: 'barqueiro' }], ['emprego', -3.2, 0, { emprego: 'pescador' }], ...p.vagas.map(v => ['ancora', v[0], v[1], { ry: v[2] }])],
  };
  function pontos(lista) { const r = []; lista.forEach((p, n) => { const tp = p.k == 'jogo' ? p.t : p.k == 'cassino' || p.k == 'boate' ? p.k : ''; if (!p.pos || !T[tp]) return; const [x, y, z, g] = p.pos, c = Math.cos(g), s = Math.sin(g), k = {}; for (const [t, a, b, o = {}] of T[tp](p)) { k[t] = (k[t] || 0) + 1; r.push({ ...o, id: n + ':' + t + k[t], n, lugar: p.n, k: tp, t, x: x + a * c + b * s, y: y + .12, z: z - a * s + b * c, ry: g + (o.ry ?? 0) }); } }); return r; }
  return { T, pontos, CAS, BOA, MIR };
})();
if (typeof module !== 'undefined') module.exports = PLANTA;
