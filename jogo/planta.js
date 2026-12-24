// Pontos de interação de cada prédio, no espaço do lote (x para o lado, z para a rua). Servem ao servidor (distância) e ao desenho.
var PLANTA = (() => {
  const T = {
    mercadinho: () => [['loja', 3.6, 1.2, { loja: 'mercadinho' }]], farmacia: () => [['loja', 0, -1.5, { loja: 'farmacia' }]], armas: () => [['loja', 0, -1.6, { loja: 'armas' }]],
    roupas: () => [['roupas', 2.6, -2.6]], barbearia: () => [['barbearia', 0, -1.0]], imobiliaria: () => [['imobiliaria', 1.2, -1.9]], empregos: () => [['agencia', 0, -1.9]],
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
    marina: p => [['marina', 0, 0], ['emprego', 3.2, 0, { emprego: 'barqueiro' }], ['emprego', -3.2, 0, { emprego: 'pescador' }], ...p.vagas.map(v => ['ancora', v[0], v[1], { ry: v[2] }])],
  };
  function pontos(lista) { const r = []; lista.forEach((p, n) => { if (p.k != 'jogo' || !p.pos || !T[p.t]) return; const [x, y, z, g] = p.pos, c = Math.cos(g), s = Math.sin(g), k = {}; for (const [t, a, b, o = {}] of T[p.t](p)) { k[t] = (k[t] || 0) + 1; r.push({ ...o, id: n + ':' + t + k[t], n, lugar: p.n, k: p.t, t, x: x + a * c + b * s, y: y + .12, z: z - a * s + b * c, ry: g + (o.ry ?? 0) }); } }); return r; }
  return { T, pontos };
})();
if (typeof module !== 'undefined') module.exports = PLANTA;
