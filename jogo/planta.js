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
  // prédios públicos (publicos.js desenha com as mesmas medidas). fila: cadeiras lado a lado [x, z, giro, quantas]; leito: [x do pé, z do pé, giro], a cama fica 1,5 m atrás do pé
  const cadeiras = (x, z, ry, n) => Array.from({ length: n }, (_, i) => { const d = -n * .28 + .28 + i * .56; return [x + d * Math.cos(ry), z - d * Math.sin(ry), ry]; }), H9 = Math.PI / 2, senta = (l, y = 0) => l.map(q => ['assento', q[0], q[1], { ry: q[2], alt: .46, sobe: y }]);
  const PUB = {
    hospital: { dentro: [[-28, -20, 28, 8, 8.4]], balcao: [0, .55], filas: [[-8.95, .9, H9, 7], [-5.4, 5.7, Math.PI, 5], [-5.4, 4.2, Math.PI, 5], [5.4, 5.7, Math.PI, 5], [5.4, 4.2, Math.PI, 5]], leitos: [...[-26, -23.2, -20.4, -17.6, -14.8, -12].map(x => [x, -17.35, 0]), ...[-26, -23.2, -16.7, -13.9, -11.1].map(x => [x, -7.65, Math.PI]), ...[.4, 3.2, 6].map(z => [-25.35, z, H9]), ...[.4, 3.2, 6].map(z => [-18.65, z, -H9])], vagas: [[-25.4, 14.6], [-18.6, 14.6]], heli: [17, -11.5, 8.72] },
    samu: { dentro: [[-17, -14, 17, 3, 5.4]], balcao: [-12, .2], filas: [[-15.9, .2, H9, 4]], vagas: [[4, 9], [9, 9], [14, 9]] },
    // celas: [x, z] onde fica quem é preso
    pm: { dentro: [[-25, -21, 9, 6, 8.4]], balcao: [-3, -.4], filas: [[-8.6, .2, H9, 5], [-6.2, 4.6, Math.PI, 3], [.2, 4.6, Math.PI, 3]], celas: [-23.4, -20.1, -16.9, -13.6].map(x => [x + .35, -17.9]), viat: [12.2, 2.6], vagas: [[12.6, 9.4], [16.4, 9.4], [20.2, 9.4]], heli: [-15.5, -13.5, 8.72] },
    pc: { dentro: [[-19, -16, 9, 7, 8.4]], balcao: [-2, .6], filas: [[-6.6, .4, H9, 4], [-4.4, 5.6, Math.PI, 3], [.6, 5.6, Math.PI, 3]], celas: [-17.5, -14.5, -11.5].map(x => [x + .3, -13.2]), viat: [11.6, 3.4], vagas: [[12.4, 9.2], [16.4, 9.2]] },
    prf: { dentro: [[-22, -17, 6, 1, 4.2], [-22, 4.4, 22, 12.6, 5]], balcao: [-8, -3.1], filas: [[-12.6, -2.6, H9, 4], [-3.4, -2.6, -H9, 4]], celas: [-19.7, -15.3].map(x => [x + .4, -14]), viat: [-15.6, 5.2], vagas: [[-17.6, 8.6], [-13.6, 8.6]], heli: [14.6, -8.6, .3] },
    bope: { dentro: [[-23, -20, 9, 5, 8.4]], balcao: [-3, -.9], filas: [[-7.6, 3.5, H9, 4], [1.6, -1.6, -H9, 3]], celas: [3, 7].map(x => [x + .4, -16.9]), viat: [12.4, 7], vagas: [[13.4, 12.4], [18.2, 12.4]], heli: [-16.4, -12.6, 8.72] },
    bombeiros: { dentro: [[-22, -19, 22, 4, 7.6]], balcao: [-9, -.3], filas: [[-13.6, 0, H9, 4]], viat: [-1.4, 5.6], vagas: [[5.8, 11.4], [12.2, 11.4], [18.6, 11.4]], cano: [-2.6, -7.6] },
    eb: { dentro: [[-17, -44, 17, -24, 8.4], [-56, -20, -30, -6, 4.2], [-56, 2, -30, 16, 4.2], [30, -22, 56, -2, 6.2], [30, 6, 56, 20, 4.2]], balcao: [0, -30.6], filas: [[-5.6, -29.2, H9, 3], [5.6, -29.2, -H9, 3]], celas: [-14.6, -9.8].map(x => [x + .5, -40.7]), viat: [27.4, -3.4], vagas: [[33.4, 2], [39.6, 2], [45.8, 2], [52, 2]], heli: [-44, 32, .3], heli2: [-24, 32, .3] },
    // quartel de facção (quarteis.js): na favela e na mansão. venda = lado de fora do guichê; base = onde se assume e se toma o território
    quartel: { dentro: [[-9, -7.6, 9, 3.6, 4.2], [-9, -7.6, 2, 3.6, 8.4]], fab: [[4.0, -5.75], [7.05, -5.75]], bau: [-7.6, -5.9], cofre: [-4.7, -5.8], roupa: [-6.3, -2.0], venda: [-6, 4.7], base: [-.5, 6.2] },
    mansao: { dentro: [[-15, -12, 11, 6, 8.4], [13, -18, 21.5, -2, 4.3], [-20.6, 14.4, -14.6, 18.6, 3.6]], fab: [[15.1, -16.1], [18.4, -16.1]], bau: [4.35, -10.3], cofre: [6.4, -10.2], roupa: [-5.9, -10.2], venda: [-17.6, 13.3], base: [0, 12.6] },
  };
  const policia = p => { const q = PUB[p.farda], f = p.farda; return [['delegacia', q.balcao[0], q.balcao[1] + 1.5, { farda: f }], ...q.celas.map(c => ['cela', c[0], c[1]]), ['viaturas', q.viat[0], q.viat[1], { farda: f }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...[q.heli, q.heli2].filter(Boolean).map(h => ['heliponto', h[0], h[1], { ry: 0, sobe: h[2] }]), ...q.filas.slice(0, 2).flatMap(l => senta(cadeiras(...l)))]; };
  const T = {
    mercadinho: () => [['loja', 3.6, 1.2, { loja: 'mercadinho' }]], farmacia: () => [['loja', 0, -1.5, { loja: 'farmacia' }]], armas: () => [['loja', 0, -1.6, { loja: 'armas' }]],
    roupas: p => [p.morro ? ['roupas', 1.9, -2.1] : ['roupas', 2.6, -2.6]], barbearia: p => [p.morro ? ['barbearia', -.1, -.9] : ['barbearia', 0, -1.0]], imobiliaria: () => [['imobiliaria', 1.2, -1.9]], empregos: () => [['agencia', 0, -1.9]],
    banco: () => [['banco', -1, -1.9], ['banco', 4.6, -1.9], ['caixaE', -5.2, 5.1], ['caixaE', -3.6, 5.1]],
    posto: () => [['bomba', -5.6, 4.6], ['bomba', 5.6, 4.6], ['bomba', -5.6, .4], ['bomba', 5.6, .4], ['loja', 2.4, -6.2, { loja: 'posto' }], ['emprego', 6.5, -4.4, { emprego: 'frentista' }]],
    concessionaria: p => [['concessionaria', p.w * .28, -p.d * .22 + .5, { vende: p.vende }], ['saida', -p.w * .30, p.d / 2 - 3.2, { ry: Math.PI / 2 }]],
    garagem: p => [['garagem', p.w / 2 - 3.4, 3.4], ...[-3, -2, -1, 0, 1].map(i => ['vaga', i * 3.4 - 0, -4.6, { ry: 0 }])],
    oficina: p => [['oficina', -7.6, 1.2, { box: 1 }], ['oficina', 0, 1.2, { box: 2 }], ['oficina', 7.6, 1.2, { box: 3 }], ['emprego', 11.2, 3.4, { emprego: 'mecanico' }], ['vaga', 6.4, p.d / 2 - 2.7, { ry: Math.PI / 2 }]],
    delegacia: policia,
    hospital: () => { const q = PUB.hospital; return [['hospital', q.balcao[0], q.balcao[1] + 1.5], ...q.leitos.map(l => ['leito', l[0], l[1], { ry: l[2] }]), ['viaturas', -22, 11, { farda: 'samu' }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ['heliponto', q.heli[0], q.heli[1], { ry: 0, sobe: q.heli[2] }], ...senta(cadeiras(...q.filas[1])), ...senta(cadeiras(...q.filas[3]))]; },
    samu: () => { const q = PUB.samu; return [['emprego', q.balcao[0], q.balcao[1] + 1.4, { emprego: 'medico' }], ['viaturas', 1.6, 4.6, { farda: 'samu' }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...senta(cadeiras(...q.filas[0]))]; },
    bombeiros: () => { const q = PUB.bombeiros; return [['emprego', q.balcao[0], q.balcao[1] + 1.4, { emprego: 'bombeiro' }], ['viaturas', q.viat[0], q.viat[1], { farda: 'bomb' }], ['cano', q.cano[0], q.cano[1], { ry: 0, sobe: 4.2 }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...senta(cadeiras(...q.filas[0]))]; },
    empresa: p => [['emprego', -p.w * .27, -p.d * .17 - .4, { emprego: p.emprego }], ['vaga', p.w * .22, p.d / 2 - 6.4, { ry: 0 }], ['vaga', p.w * .38, p.d / 2 - 6.4, { ry: 0 }]],
    aeroclube: p => [['hangar', -15, -4.5], ['emprego', -12, -4.5, { emprego: 'piloto' }], ['heliponto', 9, 5, { ry: 0 }], ['heliponto', 9, -10, { ry: 0 }]],
    abandono: () => [],
    lavajato: () => [['desmanche', 0, -1.0], ['loja', -3.0, 2.0, { loja: 'clandestino' }]], fabrica: p => [['fabrica', 0, -2.4, { fab: p.fab }], ['bau', -5.6, -4.6, { bau: 'fab_' + p.fab }]],
    quartel: p => { const q = PUB[p.nobre ? 'mansao' : 'quartel'], o = { fac: p.fac, fab: p.fab }; return [...q.fab.map(f => ['fabrica', f[0], f[1], o]), ['facBau', q.bau[0], q.bau[1], o], ['facCofre', q.cofre[0], q.cofre[1], o], ['facRoupa', q.roupa[0], q.roupa[1], o], ['facVenda', q.venda[0], q.venda[1], o], ['facBase', q.base[0], q.base[1], o]]; },
    // cassino: ilhas de caça-níqueis à esquerda, mesas à direita, bar no fundo, caixa ao lado da porta
    cassino: () => { const l = []; CAS.maq.forEach((q, i) => q.npc || l.push(['caca', q.x, q.z, { m: q.m, ry: q.ry, maq: i }])); CAS.roletas.forEach(([x, z], i) => l.push(['roleta', x, z, { mesa: i }])); CAS.vinte.forEach(([x, z], i) => l.push(['vinteum', x, z + 1.32, { mesa: i, ry: Math.PI }])); l.push(['roda', CAS.roda[0], CAS.roda[1] + 2.9, { ry: Math.PI }], ['caixaE', -8.2, 5.3], ['loja', -2.6, -10.1, { loja: 'bar' }], ['loja', 2.6, -10.1, { loja: 'bar' }]); return l; },
    boate: () => [['loja', 6.7, -1, { loja: 'bar' }], ['loja', 6.7, 2.6, { loja: 'bar' }], ...BOA.assentos.map(q => ['assento', q[0], q[1], { ry: q[2], alt: q[3] }])],
    mirante: p => { const e = p.esp || 1; return [['som', e * MIR.som[0], MIR.som[1]], ...MIR.bar.map(q => ['loja', e * q[0], q[1], { loja: 'bar' }]), ...MIR.assentos.map(q => ['assento', e * q[0], q[1], { ry: e * q[2], alt: q[3] }])]; },
    marina: p => [['marina', 0, 0], ['emprego', 3.2, 0, { emprego: 'barqueiro' }], ['emprego', -3.2, 0, { emprego: 'pescador' }], ...p.vagas.map(v => ['ancora', v[0], v[1], { ry: v[2] }])],
  };
  function pontos(lista) { const r = []; lista.forEach((p, n) => { const tp = p.k == 'jogo' ? p.t : p.k == 'cassino' || p.k == 'boate' ? p.k : ''; if (!p.pos || !T[tp]) return; const [x, y, z, g] = p.pos, c = Math.cos(g), s = Math.sin(g), k = {}; for (const [t, a, b, o = {}] of T[tp](p)) { k[t] = (k[t] || 0) + 1; r.push({ ...o, id: n + ':' + t + k[t], n, lugar: p.n, k: tp, t, x: x + a * c + b * s, y: y + .12 + (o.sobe || 0), z: z - a * s + b * c, ry: g + (o.ry ?? 0) }); } }); return r; }
  return { T, pontos, CAS, BOA, MIR, PUB, cadeiras };
})();
if (typeof module !== 'undefined') module.exports = PLANTA;
