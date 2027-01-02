// Pontos de interação de cada prédio, no espaço do lote (x para o lado, z para a rua). Servem ao servidor (distância) e ao desenho.
var PLANTA = (() => {
  // Identificador antigo no mundo salvo. Só o nome público da agência central mudou.
  const MASTER = 'Banco da Serra, Centro';
  const nomeLocal = id => id === MASTER ? 'Banco Master' : id;
  // Suítes na cobertura, fora da torre do cassino e dos aparelhos de ar da boate.
  const camarins = {
    cassino: { x: 15.35, z: -3, h: 9.6, largura: 5.8, fundo: 7 },
    boate: { x: 0, z: 3.6, h: 8.5, largura: 7.8, fundo: 6.8 }
  };
  // medidas dos salões, no espaço do lote. o desenho (salas.js) usa os mesmos números
  const CAS = { X: 18.4, Z0: -14.7, Z1: 6.7, H: 7.4, bancos: [1.6, -2.6, -6.8], maq: [], roletas: [[10, .9], [15, .9]], vinte: [[8.6, -4.7], [12.4, -4.7], [16.2, -4.7]], roda: [13, -14.1], podio: [0, -3.4],
    // mesas de seis lugares (jogo/mesas.js): t: 'poquer' ou 'vinte6'; modo do vinte e um: 'banca' ou 'disputa'; sobe: altura do piso
    mesas: [{ t: 'poquer', x: -15.9, z: -8.6, sobe: 3.6, ry: 0 }, { t: 'poquer', x: -15.9, z: -4.2, sobe: 3.6, ry: 0 }, { t: 'vinte6', modo: 'banca', x: 9.5, z: -8.2, sobe: 0, ry: Math.PI }, { t: 'vinte6', modo: 'disputa', x: 15.6, z: -8.2, sobe: 0, ry: Math.PI }, /* 1.50: sala privativa da galeria da direita */ { t: 'poquer', x: 14.2, z: -9.65, sobe: 3.6, ry: 0 }] };
  // mezanino em cima da ala das máquinas (mezanino.js desenha com estes números). y: piso; x1 e z1: beiradas viradas para o salão; vao: até onde vai o buraco da escada; esc: a escada sobe de x0 para x1, n degraus
  CAS.mez = { y: 3.6, x1: -7, z1: 3.6, vao: -12.2, esc: { x0: -8.2, x1: -14, z0: -14.62, z1: -12.3, n: 20 }, xc: -7.25, col: [3.3, -1.2, -5.7, -10.2], sofa: 2.64, polt: 1, divisa: [[-18.2, -14.4, -6.4], [-18.2, -13.8, -2]], arte: [-9.7, -2.72] };
  // grupos da área VIP lá em cima. mesa: [x, z, largura, fundo, 1 = outras garrafas] ou [x, z] redonda; tap: tapete; sofas e polt: [x, z, giro, 1 = vinho]; luz: abajur; vaso: [x, z, tamanho]
  CAS.vip = [
    { mesa: [-10.34, -9.5, .7, 1.4], tap: [-10.34, -9.5, 4.1, 3.1], sofas: [[-11.82, -9.5, Math.PI / 2]], polt: [[-8.86, -10.38, -Math.PI / 2 + .12], [-8.86, -8.62, -Math.PI / 2 - .12]], vaso: [[-17.8, -11.65, 1]] },
    { mesa: [-10.34, -5.55, .7, 1.4, 1], tap: [-10.34, -5.55, 4.1, 3.1], sofas: [[-11.82, -5.55, Math.PI / 2]], polt: [[-8.86, -6.43, -Math.PI / 2 + .12], [-8.86, -4.67, -Math.PI / 2 - .12]], luz: [[-11.96, -3.98]] },
    { mesa: [-15.2, .85, 1.4, .8, 1], tap: [-15.55, .85, 3.9, 3.7], sofas: [[-15.2, -1.3, 0, 1], [-17.55, .95, Math.PI / 2, 1], [-15.2, 3, Math.PI, 1]], polt: [], luz: [[-17.75, -1.3]], vaso: [[-17.65, 2.95, 1]] },
    { mesa: [-10.2, .55], tap: [-10.2, .55, 3.7, 3.4], sofas: [], polt: [[-11.55, .55, Math.PI / 2], [-8.85, .55, -Math.PI / 2], [-10.2, -.8, 0], [-10.2, 1.9, Math.PI]], vaso: [[-7.62, 3, 1]] }];
  // embaixo do patamar da escada: os sofás do canto VIP antigo [x, z, giro, largura]
  CAS.canto = [[-15.8, -13.95, 0, 2.6], [-17.7, -11.9, Math.PI / 2, 2], [-13.55, -11.1, -Math.PI / 2, 2]];
  // um ponto por lugar: sofá e poltrona dividem o estofado em partes iguais, com o quadril 4 cm à frente do meio. as: altura do topo do estofado
  CAS.lugaresVip = [...CAS.vip.flatMap(g => [...g.sofas.map(q => [q[0], q[1], q[2], CAS.mez.sofa, CAS.mez.y]), ...g.polt.map(q => [q[0], q[1], q[2], CAS.mez.polt, CAS.mez.y])]), ...CAS.canto.map(q => [...q, 0])].flatMap(([x, z, ry, w, sobe]) => { const L = w - .3, n = Math.max(1, Math.floor(L / .6 + 1e-6)), s = Math.sin(ry), c = Math.cos(ry); return Array.from({ length: n }, (_, i) => { const a = -L / 2 + (i + .5) * L / n; return ['assento', +(x + a * c + .04 * s).toFixed(3), +(z - a * s + .04 * c).toFixed(3), { ry, as: .44, alt: .12, sobe }]; }); });
  // galeria da direita (1.50): sofá do escritório e cadeiras da segurança
  CAS.lugaresDir = [...[-.6, 0, .6].map(a => ['assento', +(14.4 + a).toFixed(2), -3.99, { ry: Math.PI, as: .44, sobe: 3.6 }]), ...[-2.5, -1.2].map(z => ['assento', 12.65, z, { ry: -Math.PI / 2, as: .5, sobe: 3.6 }])];
  const OCUPADAS = new Set(); CAS.bancos.forEach((z, b) => { for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const k = CAS.maq.length; CAS.maq.push({ x: -16.4 + i * .98, z: z + s * 1.22, zm: z + s * .36, s, ry: s > 0 ? Math.PI : 0, m: (b * 2 + (s > 0 ? 0 : 1) + (i >> 2)) % 5, npc: OCUPADAS.has(k) }); } });
  // lugares de um sofá do salão (o sofa(x, z, ry, w) de salas.js): um a cada 60 cm ou mais entre os braços, que têm 15 cm cada. as: altura do topo do estofado; o quadril fica 13 cm à frente do meio, para a panturrilha não entrar na frente do sofá
  const lugares = (x, z, ry, w, o = {}) => { const L = w - .3, n = o.n || Math.max(1, Math.floor(L / .6 + 1e-6)), s = Math.sin(ry), c = Math.cos(ry); return Array.from({ length: n }, (_, i) => { const a = -L / 2 + (i + .5) * L / n, b = .13; return ['assento', +(x + a * c + b * s).toFixed(3), +(z - a * s + b * c).toFixed(3), { ry, as: o.as ?? .44, sobe: o.sobe || 0 }]; }); };
  // camarote da boate: três cantos, cada um com um sofá grande [x, largura] e dois pequenos [x, afastamento do meio, largura] em volta da mesinha. banquetas do bar: as mesmas seis do desenho
  const BOA = { X: 10.5, Z0: -11.8, Z1: 8.7, H: 6.6, pista: [0, -.8, 4.6, 4], cantos: [-4.6, -.6, 3.4], piso: .34, sofaG: [-9.65, 2.7], sofaP: [-8.15, 1.42, 1.5], banq: [-3.3, -2.2, 0, 1.1, 3.3, 4.4], andar: 3.5 };
  BOA.assentos = [...BOA.banq.map(z => ['assento', 6.85, z, { ry: Math.PI / 2, as: .75 }]), ...BOA.cantos.flatMap(q => [...lugares(BOA.sofaG[0], q, Math.PI / 2, BOA.sofaG[1], { sobe: BOA.piso }), ...[1, -1].flatMap(s => lugares(BOA.sofaP[0], q + s * BOA.sofaP[1], s > 0 ? Math.PI : 0, BOA.sofaP[2], { sobe: BOA.piso }))])];
  // segundo andar (camarotes, camarote do dono, bar e convidados) e camarim na altura do palco
  BOA.vip = [...[-4.6, -.6, 3.35].flatMap(q => [...lugares(-9.95, q, Math.PI / 2, 2.7, { sobe: BOA.andar }), ...lugares(-8.5, q - 1.35, 0, 1.3, { sobe: BOA.andar })]), ...lugares(9.95, -4.1, -Math.PI / 2, 3.6, { sobe: BOA.andar }), ...lugares(8.5, -6.1, 0, 2.0, { sobe: BOA.andar }), ...[-1.9, 1.9].flatMap(x => lugares(x, 7.95, Math.PI, 2.6, { sobe: BOA.andar })), ...[0, 1, 2, 3].map(i => ['assento', 8.1, +(.1 + i * 1.07).toFixed(2), { ry: Math.PI / 2, as: .75, sobe: BOA.andar }]), ...[-10.35, -9.2, -8.05].map(z => ['assento', -9.55, z, { ry: -Math.PI / 2, as: .48, sobe: .82 }])];
  // cassino: banquetas do bar do fundo e os dois sofás perto da porta
  const CASL = [...Array.from({ length: 9 }, (_, i) => ['assento', +(-4.6 + i * 1.15).toFixed(2), -10.12, { ry: Math.PI, as: .75 }]), ...lugares(12.2, CAS.Z1 - .75, Math.PI, 2.8), ...lugares(16.2, CAS.Z1 - .75, Math.PI, 2.4)];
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
    quartel: { dentro: [[-9, -7.6, 9, 3.6, 4.2], [-9, -7.6, 2, 3.6, 8.4]], fab: [[4.0, -5.75], [7.05, -5.75]], bau: [-7.6, -5.9], roupa: [-6.3, -2.0], venda: [-6, 9.3], base: [-.5, 6.2], boca: [.6, 10.2], portao: [5.4, 8.2, 6.2, 4.4] },
    // pátio do Lava Jato: galpão no fundo, manobra na frente e portão de correr na rua
    lavajato: { portao: [0, 16.4, 7, 4.8] },
    // oficina de luxo (1.50): portão da frente [x, z, largura, altura]
    oficina: { portao: [-.4, 6.45, 21.2, 4.2] },
    mansao: { dentro: [[-15, -12, 11, 6, 8.4], [13, -18, 21.5, -2, 4.3], [-20.6, 14.4, -14.6, 18.6, 3.6], [-35.5, -16, -24.5, 6, 8.0], [24.5, -18.3, 35.5, 6, 8.0], [-15, -38, 9, -24, 4.7]], fab: [[15.1, -16.1], [18.4, -16.1]], bau: [4.35, -10.3], roupa: [-5.9, -10.2], venda: [-17.6, 20.9], base: [0, 12.6], boca: [-10.5, 21], portao: [0, 19.7, 7.5, 5.8] },
  };
  // ilha com mansão (ilhas.js). z > 26 já é fora do lote: escadaria e píer. H = quanto o píer fica abaixo da casa. sofá e espreguiçadeira: [x, z, giro, andar]
  PUB.ilha = { dentro: [[-24, -20, 8, 2, 8.4]], ES: [-9, -17, -4, -10.4], piscina: [-23.8, 6.8, -8.8, 15.6], fundo: 1.3, px: -4, fim: 94.5, porta: [-1.2, 4.0], bau: [-1.5, -14.4], roupa: [-17, -11.2], bares: [[-17, -5.4], [-25.2, 21.2]], heli: [20.5, -9], hangar: [12.2, .6], pista: [5.3, 14.7, 9.3, 18.7], som: [15.05, 16.8],
    sofas: [[-8.2, -3.2, H9, 0], [.2, -3.2, -H9, 0], [-12, -1.6, -H9, 0], [-20.6, .4, Math.PI, 0]], cinema: [-22, -20.6, -19.2, -17.8].flatMap(x => [[x, -13.2], [x, -15.4]]), jantar: [-6.2, -4.6, -3, -1.4].flatMap(z => [[3.75, z, H9], [6.25, z, -H9]]), camas: [[-17, -5.6, 0], [5, -5.4, 0]], sol: [-21.8, -19, -16.2, -13.4].map(x => [x, 21.6]) };
  const policia = p => { const q = PUB[p.farda], f = p.farda; return [['delegacia', q.balcao[0], q.balcao[1] + 1.5, { farda: f }], ...q.celas.map(c => ['cela', c[0], c[1]]), ['viaturas', q.viat[0], q.viat[1], { farda: f }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...[q.heli, q.heli2].filter(Boolean).map(h => ['heliponto', h[0], h[1], { ry: 0, sobe: h[2] }]), ...q.filas.slice(0, 2).flatMap(l => senta(cadeiras(...l)))]; };
  const T = {
    mercadinho: () => [['loja', 3.6, 1.2, { loja: 'mercadinho' }]], farmacia: () => [['loja', 0, -1.5, { loja: 'farmacia' }]], armas: () => [['loja', 0, -1.6, { loja: 'armas' }]],
    roupas: p => [p.topo ? ['roupas', .2, -.3] : p.morro ? ['roupas', 1.9, -2.1] : ['roupas', 2.6, -2.6]], barbearia: p => p.topo ? [['barbearia', -.3, -.3], ...lugares(1.93, -.5, -Math.PI / 2, 1.7, { as: .46 })] : [p.morro ? ['barbearia', -.1, -.9] : ['barbearia', 0, -1.0]], imobiliaria: () => [['imobiliaria', 1.2, -1.9]],
    // estúdio de tatuagem (1.50): o ponto fica ao lado da primeira poltrona; quem espera senta no sofá da frente
    tatuagem: p => [['tatuagem', -p.w / 2 + 2.9, -1.4], ...lugares(p.w / 2 - .85, .2, -Math.PI / 2, 2.2, { as: .46 })], empregos: () => [['agencia', 0, -1.9]],
    banco: () => [['banco', -1, -1.9], ['banco', 4.6, -1.9], ['caixaE', -5.2, 5.1], ['caixaE', -3.6, 5.1]],
    posto: () => [['bomba', -5.6, 4.6], ['bomba', 5.6, 4.6], ['bomba', -5.6, .4], ['bomba', 5.6, .4], ['loja', 2.4, -6.2, { loja: 'posto' }], ['emprego', 6.5, -4.4, { emprego: 'frentista' }], ['descarga', -9.6, -6.4, { ry: 0 }]],
    concessionaria: p => [['concessionaria', p.w * .28, -p.d * .22 + .5, { vende: p.vende }], ['saida', -p.w * .30, p.d / 2 - 3.2, { ry: Math.PI / 2 }]],
    garagem: p => [['garagem', p.w / 2 - 3.4, 3.4], ...[-3, -2, -1, 0, 1].map(i => ['vaga', i * 3.4 - 0, -4.6, { ry: 0 }])],
    oficina: p => [['oficina', -7.6, 1.2, { box: 1 }], ['oficina', 0, 1.2, { box: 2 }], ['oficina', 7.6, 1.2, { box: 3 }], ['emprego', 11.2, 3.4, { emprego: 'mecanico' }], ['vaga', 6.4, p.d / 2 - 2.7, { ry: Math.PI / 2 }], ...(p.luxo ? [['portao', ...PUB.oficina.portao.slice(0, 2), { pg: 30 }]] : [])],
    delegacia: policia,
    hospital: () => { const q = PUB.hospital; return [['hospital', q.balcao[0], q.balcao[1] + 1.5], ...q.leitos.map(l => ['leito', l[0], l[1], { ry: l[2] }]), ['viaturas', -22, 11, { farda: 'samu' }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ['heliponto', q.heli[0], q.heli[1], { ry: 0, sobe: q.heli[2] }], ...senta(cadeiras(...q.filas[1])), ...senta(cadeiras(...q.filas[3]))]; },
    samu: () => { const q = PUB.samu; return [['emprego', q.balcao[0], q.balcao[1] + 1.4, { emprego: 'medico' }], ['viaturas', 1.6, 4.6, { farda: 'samu' }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...senta(cadeiras(...q.filas[0]))]; },
    bombeiros: () => { const q = PUB.bombeiros; return [['emprego', q.balcao[0], q.balcao[1] + 1.4, { emprego: 'bombeiro' }], ['viaturas', q.viat[0], q.viat[1], { farda: 'bomb' }], ['cano', q.cano[0], q.cano[1], { ry: 0, sobe: 4.2 }], ...q.vagas.map(v => ['vaga', v[0], v[1], { ry: 0 }]), ...senta(cadeiras(...q.filas[0]))]; },
    empresa: p => [['emprego', -p.w * .27, -p.d * .17 - .4, { emprego: p.emprego }], ['vaga', p.w * .22, p.d / 2 - 6.4, { ry: 0 }], ['vaga', p.w * .38, p.d / 2 - 6.4, { ry: 0 }], ...(p.emprego == 'caminhoneiro' ? [['cargas', -p.w * .27 + 3.4, -p.d * .17 - .4]] : [])],
    // prédios grandes sem balcão próprio: o da gerência fica do lado de fora, ao lado da porta
    ...Object.fromEntries(['shopping', 'mercado', 'rodoviaria', 'estadio', 'parque'].map(k => [k, p => [['gerencia', 0, p.d / 2 + 2]]])),
    aeroclube: p => [['hangar', -15, -4.5], ['emprego', -12, -4.5, { emprego: 'piloto' }], ['heliponto', 9, 5, { ry: 0 }], ['heliponto', 9, -10, { ry: 0 }]],
    abandono: () => [],
    canteiro: () => [['canteiro', 0, 0]],
    ilha: p => { const q = PUB.ilha, i = { ilha: p.ilha }, H = (p.yi || 4.6) - 1.05, m = { ...i, sobe: -H }, F = 4.2; return [['ilha', ...q.porta, i], ['ilha', q.px + 1.0, q.fim - 5.2, m], ['ilhaBau', ...q.bau, i], ['ilhaRoupa', ...q.roupa, { ...i, sobe: F }], ...q.bares.map(b => ['ilhaBar', b[0], b[1], i]), ['som', ...q.som, i], ['marina', q.px, q.fim - 10, m], ...[-24.5, -14.5].flatMap(z => [1, -1].map(s => ['ancora', q.px + s * 7.8, q.fim + z, { ...m, ry: s * H9 }])), ['ancoraG', q.px, q.fim + 30.1, { ...m, ry: 0 }], ['hangar', ...q.hangar, i], ['heliponto', ...q.heli, { ...i, ry: 0, sobe: .3 }],
      ...q.sofas.map(s => ['assento', s[0], s[1], { ry: s[2], alt: .46, sobe: s[3] }]), ...q.cinema.map(s => ['assento', s[0], s[1], { ry: Math.PI, alt: .46 }]), ...q.jantar.map(s => ['assento', s[0], s[1], { ry: s[2], alt: .46 }]), ...q.camas.map(s => ['leito', s[0], s[1] + 1.5, { ry: s[2], sobe: F, alt: 1.10 }]), ...q.sol.map(s => ['leito', s[0], s[1] + 1.4, { ry: 0, alt: .84 }])]; },
    lavajato: p => [['desmanche', 0, -9.0], ['loja', -3.0, -6.0, { loja: 'clandestino' }], ['portao', PUB.lavajato.portao[0], PUB.lavajato.portao[1], { pg: p.pg }]], fabrica: p => [['fabrica', 0, -2.4, { fab: p.fab }], ['bau', -5.6, -4.6, { bau: 'fab_' + p.fab }]],
    quartel: p => { const q = PUB[p.nobre ? 'mansao' : 'quartel'], o = { fac: p.fac, fab: p.fab }; return [...q.fab.map(f => ['fabrica', f[0], f[1], o]), ['facBau', q.bau[0], q.bau[1], o], ['facRoupa', q.roupa[0], q.roupa[1], o], ['facVenda', q.venda[0], q.venda[1], o], ['facBase', q.base[0], q.base[1], o], ['boca', q.boca[0], q.boca[1], o], ['portao', q.portao[0], q.portao[1], { fac: p.fac, pg: p.fac }]]; },
    // cassino: ilhas de caça-níqueis à esquerda, mesas à direita, bar no fundo, caixa ao lado da porta
    cassino: () => { const l = []; CAS.maq.forEach((q, i) => q.npc || l.push(['caca', q.x, q.z, { m: q.m, ry: q.ry, maq: i }])); CAS.roletas.forEach(([x, z], i) => l.push(['roleta', x, z, { mesa: i }])); CAS.vinte.forEach(([x, z], i) => l.push(['vinteum', x, z + 1.32, { mesa: i, ry: Math.PI }])); l.push(['roda', CAS.roda[0], CAS.roda[1] + 2.9, { ry: Math.PI }], ['caixaE', -8.2, 5.3], ['loja', -2.6, -10.1, { loja: 'bar' }], ['loja', 2.6, -10.1, { loja: 'bar' }], ...CASL); CAS.mesas.forEach((q, i) => l.push([q.t, q.x, q.z, { mesa: i, ry: q.ry, sobe: q.sobe, modo: q.modo }])); l.push(['painel', 16.55, 2.6, { ry: Math.PI / 2 }]); return [...l, ...CAS.lugaresVip, /* 1.50, no fim para não trocar a numeração de quem já existia */ ...CAS.lugaresDir, ['painel', 14.2, -5.25, { ry: -Math.PI / 2, sobe: 3.6 }]]; },
    boate: () => [['loja', 6.7, -1, { loja: 'bar' }], ['loja', 6.7, 2.6, { loja: 'bar' }], ...BOA.assentos, ['painel', -6.6, 6.3, { ry: 0 }], ['bilheteria', 0, 11.9, { ry: Math.PI }], ['painel', 8.6, 7.4, { ry: Math.PI / 2, sobe: BOA.andar }], ...BOA.vip],
    torre: p => [['elevador', 0, 11.6, { sobeT: 1 }], ['elevador', 0, -2.2, { sobe: p.H - .1, ry: 0, desce: 1 }], ['loja', 6.4, -2.2, { loja: 'salto', sobe: p.H - .1 }]],
    mirante: p => { const e = p.esp || 1; return [['som', e * MIR.som[0], MIR.som[1]], ...MIR.bar.map(q => ['loja', e * q[0], q[1], { loja: 'bar' }]), ...MIR.assentos.map(q => ['assento', e * q[0], q[1], { ry: e * q[2], alt: q[3] }])]; },
    marina: p => [['marina', 0, 0], ['emprego', 3.2, 0, { emprego: 'barqueiro' }], ['emprego', -3.2, 0, { emprego: 'pescador' }], ...p.vagas.map(v => ['ancora', v[0], v[1], { ry: v[2] }])],
  };
  // Salão do Palácio Municipal em cidade/mansoes.js, 2,4 m diante do balcão.
  function prefeitura([x,y,z,g], entrada=false) {
    const u=-14, v=entrada ? -3 : -17.1;
    return {id:'prefeitura',n:-1,k:'prefeitura',t:'prefeitura',lugar:'Prefeitura',
      x:x+u*Math.cos(g)+v*Math.sin(g),y:y+.12,z:z-u*Math.sin(g)+v*Math.cos(g),ry:g};
  }
  function pontos(lista,praca) { const r = []; lista.forEach((p, n) => { const tp = p.k == 'jogo' ? p.t : p.k == 'cassino' || p.k == 'boate' || p.k == 'torre' || ['shopping', 'mercado', 'rodoviaria', 'estadio', 'parque'].includes(p.k) ? p.k : ''; if (!p.pos || !T[tp]) return; const [x, y, z, g] = p.pos, c = Math.cos(g), s = Math.sin(g), k = {}; for (const [t, a, b, o = {}] of T[tp](p)) { k[t] = (k[t] || 0) + 1; r.push({ ...o, id: n + ':' + t + k[t], n, lugar: p.n, k: tp, t, x: x + a * c + b * s, y: y + .12 + (o.sobe || 0), z: z - a * s + b * c, ry: g + (o.ry ?? 0) }); }
      const vip = camarins[tp];
      if (vip) r.push({ id: n + ':camarim1', n, lugar: p.n, k: tp, t: 'camarim',
        x: x + vip.x*c + vip.z*s, y: y + vip.h, z: z - vip.x*s + vip.z*c, ry: g });
    }); const PA = typeof PATIOS5J !== 'undefined' ? PATIOS5J : typeof require !== 'undefined' ? require('./patios.js') : []; for (const [i, q] of PA.entries()) r.push({ id: 'pt:' + i, n: -1, lugar: q.t == 'frota' ? 'Frota' : 'Garagem', base: q.b, k: 'patio', t: q.t == 'frota' ? 'patio' : 'garagem', org: q.t == 'frota' ? q.o : undefined, pes: q.t == 'frota' ? 0 : 1, x: q.x, y: q.y, z: q.z, ry: 0, vagas: q.v }); if(praca) r.push(prefeitura(praca)); if (praca) for (const q of (typeof LOCAIS5J !== 'undefined' ? LOCAIS5J : require('./locais.js')).pts(praca)) r.push(q); return r; }
  return { T, pontos, prefeitura, MASTER, nomeLocal, camarins, CAS, BOA, MIR, PUB, cadeiras, lugares };
})();
if (typeof module !== 'undefined') module.exports = PLANTA;
