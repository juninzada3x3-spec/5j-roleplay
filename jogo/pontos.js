// Lugares do jogo. O mapa reserva um lote na rua mais próxima de (x, z); o prédio em si é desenhado por predios.js.
{ const P = DADOS.pontos, add = (t, n, x, z, w, d, o = {}) => P.push({ k: 'jogo', t, n, x, z, w, d, ...o });
  for (const p of P) if (p.k == 'oficina') { p.k = 'jogo'; p.t = 'oficina'; p.w = 28; p.d = 24; } else if (p.k == 'hospital') Object.assign(p, { k: 'jogo', t: 'hospital', n: 'Hospital e Pronto-Socorro', w: 58, d: 42, alto: 13 }); // o hospital que era só enfeite virou o pronto-socorro de verdade
  // serviços públicos
  add('delegacia', 'Batalhão da Polícia Militar', 3640, 3220, 52, 44, { farda: 'pm', alto: 14 }); add('delegacia', 'Delegacia da Polícia Civil', 3090, 3130, 40, 34, { farda: 'pc', alto: 13 }); add('delegacia', 'Posto da PRF', 2260, 547, 46, 36, { farda: 'prf', longe: 1, costa: 26, av: 6, alto: 11 }); add('delegacia', 'Base do BOPE', 2560, 3260, 48, 42, { farda: 'bope', alto: 16 });
  add('samu', 'Base do SAMU', 3900, 3200, 36, 30, { alto: 12 }); add('bombeiros', 'Corpo de Bombeiros', 3300, 3560, 46, 40, { alto: 18 }); add('empregos', 'Agência de Empregos', 3190, 3160, 20, 18);
  // comércio
  for (const [n, x, z] of [['Posto Central', 3480, 3180], ['Posto da Orla', 3860, 4560], ['Posto Vila Operária', 1960, 3650], ['Posto Contraforte', 3600, 2130], ['Posto Costa Leste', 4880, 2940]]) add('posto', n, x, z, 30, 24);
  for (const [n, x, z] of [['Mercadinho da Praça', 3330, 3210], ['Mercadinho da Orla', 3820, 4420], ['Mercadinho Vila Operária', 1800, 3640], ['Mercadinho Península', 1840, 4200], ['Mercadinho Beira-Serra', 1330, 2350], ['Mercadinho Contraforte', 3440, 2150], ['Mercadinho Costa Leste', 4860, 3150]]) add('mercadinho', n, x, z, 14, 14);
  for (const [n, x, z] of [['Farmácia Central', 3380, 3260], ['Farmácia da Orla', 3870, 4360], ['Farmácia Vila Operária', 2030, 3620], ['Farmácia do Vale', 3110, 2560]]) add('farmacia', n, x, z, 13, 13);
  for (const [n, x, z] of [['Arsenal da Serra', 3000, 3270], ['Arsenal Leste', 4090, 3500]]) add('armas', n, x, z, 15, 14);
  for (const [n, x, z] of [['Banco da Serra, Centro', 3260, 3180], ['Banco da Serra, Orla', 3900, 4260], ['Banco da Serra, Vila', 2100, 3560]]) add('banco', n, x, z, 20, 18);
  add('concessionaria', 'Serra Veículos', 3540, 3260, 36, 28, { vende: 'carro' }); add('concessionaria', 'Imperial Motors', 4060, 4640, 32, 26, { vende: 'luxo' }); add('concessionaria', 'Duas Rodas', 2360, 3420, 24, 22, { vende: 'moto' });
  for (const [n, x, z] of [['Roupas da Matriz', 3190, 3300], ['Marola Surf', 3840, 4300], ['Quebrada Street', 1900, 3690], ['5J Store', 3560, 2080], ['Leste Outlet', 4900, 3040]]) add('roupas', n, x, z, 15, 14);
  add('barbearia', 'Barbearia do Jun', 3420, 3160, 12, 13); add('imobiliaria', 'Imobiliária Rio da Serra', 3100, 3240, 14, 14);
  for (const [n, x, z] of [['Garagem Centro', 3390, 3360], ['Garagem Orla', 3920, 4460], ['Garagem Vila Operária', 1890, 3560], ['Garagem Vale', 3080, 2400], ['Garagem Leste', 4080, 2900], ['Garagem Península', 1840, 4480]]) add('garagem', n, x, z, 26, 20);
  // empregos
  add('empresa', 'Transportadora do Porto', 2620, 3480, 32, 26, { emprego: 'caminhoneiro' }); add('empresa', 'Viação Serra', 2140, 3480, 34, 28, { emprego: 'onibus' }); add('empresa', 'Limpeza Urbana', 1760, 3500, 28, 24, { emprego: 'lixeiro' }); add('empresa', 'Ponto de Táxi Central', 3140, 3330, 24, 18, { emprego: 'taxista' }); add('empresa', 'Entrega Rápida', 3040, 3180, 18, 16, { emprego: 'entregador' }); add('aeroclube', 'Aeroclube da Serra', 4760, 3450, 44, 38);
  // Lava Jatos em lugares isolados, com pátio fechado e portão. dfac = facção responsável enquanto o ADM não escolher outra
  for (const [n, x, z, dfac, pg] of [['Lava Jato Alvorada', 2455, 676, 0, 20], ['Lava Jato Vila Esperança', 5238, 2679, 3, 21], ['Lava Jato Pescadores', 708, 2673, 7, 22], ['Lava Jato da Mata', 3419, 553, 6, 23]]) add('lavajato', n, x, z, 35, 34, { oculto: 1, dfac, pg, longe: 1, costa: 24, av: 4 });
  for (const [n, x, z, f] of [['Galpão 7', 2860, 1440, 0], ['Galpão 12', 3780, 5150, 1], ['Galpão 3', 4400, 1500, 2]]) add('abandono', n, x, z, 20, 18, { est: 'galpao', v: f, longe: 1 }); // eram as fábricas; hoje cada facção tem a sua no quartel
  // marina na Praia do Farol: píer que entra no mar (−z do lote aponta para a água)
  P.push({ k: 'jogo', t: 'marina', n: 'Marina do Farol', x: 3660, z: 4680, w: 20, d: 20, fixo: 1, pos: [3660, 1.05, 4680, Math.PI / 2], comp: 80, vagas: [[7.4, -44, Math.PI / 2], [-7.4, -44, -Math.PI / 2], [7.4, -56, Math.PI / 2], [-7.4, -56, -Math.PI / 2], [9.5, -69, Math.PI / 2], [-9.5, -69, -Math.PI / 2]] });
  // (sempre no fim da lista: o número do lugar faz parte do nome dos balcões guardado no servidor)
  // cada favela tem a sua loja de roupas e a sua barbearia, dentro da comunidade, na rua de baixo. cor: parede, faixa do letreiro e letra
  for (const [morro, a, x, z, b, u, v, cor] of [
    ['Complexo da Alvorada', 'Alvorada Modas', 2134, 2266, 'Barbearia do Tião', 2179, 2250, ['#e0a04a', '#8f2f1c', '#ffe08a']], ['Alto do Ipê', 'Flor do Ipê Modas', 3573, 1900, 'Barbearia do Ipê', 3627, 1900, ['#e8b93a', '#1f5a34', '#ffe36a']],
    ['Morro do Cruzeiro', 'Cruzeiro Estilo', 3513, 2573, 'Navalha do Cruzeiro', 3517, 2638, ['#e6ecf0', '#1f3f78', '#ffffff']], ['Vila Esperança', 'Esperança Modas', 4457, 2069, 'Corte Esperança', 4534, 2063, ['#e05a8a', '#1c7f7a', '#ffe9f2']],
    ['Pedra Lisa', 'Pedra Lisa Kits', 4466, 3102, 'Régua Lisa Barbearia', 4525, 3103, ['#a8a49a', '#1b1c1f', '#7fe0ff']], ['Morro da Vigia', 'Vigia Grife', 4267, 4415, 'Barbearia da Vigia', 4270, 4471, ['#c4472f', '#17181b', '#ffb03a']],
    ['Complexo Santa Rita', 'Santa Rita Fashion', 1551, 3144, 'Salão Santa Rita', 1555, 3047, ['#d9b2d0', '#5a2a6a', '#ffe2f4']], ['Vila dos Pescadores', 'Maré Modas', 1614, 4304, 'Barbearia do Pescador', 1611, 4367, ['#2f9aa8', '#0f3550', '#e9fbff']],
  ]) { add('roupas', a, x, z, 9.4, 11, { morro, cor, fixo: 1, base: -.45 }); add('barbearia', b, u, v, 8.2, 10, { morro, cor }); }
  // terraço de festa de cada favela, na parte alta e com vista da cidade; a loja de roupas fica em cima dele. O mapa acha sozinho o lugar que mais vê a cidade (favela.js) e põe os dois lá
  // letras = nome grande para foto, est = jeito do lugar, cor: parede, destaque, segunda cor, madeira
  for (const [morro, n, letras, est, cor] of [
    ['Complexo da Alvorada', 'Mirante da Alvorada', 'ALVORADA', 0, ['#e0a04a', '#ff7a1a', '#ffd23a', '#a8713f']], ['Alto do Ipê', 'Mirante do Ipê', 'IPÊ', 1, ['#f0d98a', '#ffc21a', '#2f8f4a', '#8a5a34']],
    ['Morro do Cruzeiro', 'Mirante do Cruzeiro', 'CRUZEIRO', 2, ['#e9eef2', '#2f7fff', '#ffffff', '#b98a56']], ['Vila Esperança', 'Mirante da Esperança', 'ESPERANÇA', 3, ['#e05a8a', '#ff3f9a', '#22d3c5', '#a8713f']],
    ['Pedra Lisa', 'Mirante da Pedra Lisa', 'PEDRA LISA', 4, ['#6d6f72', '#27d7ff', '#c9ccce', '#6d472a']], ['Morro da Vigia', 'Mirante da Vigia', 'VIGIA', 5, ['#2a2b2e', '#ff3b24', '#ffb03a', '#6d3f24']],
    ['Complexo Santa Rita', 'Mirante de Santa Rita', 'SANTA RITA', 6, ['#c9b2d9', '#b14cff', '#ff7ad0', '#8a5a34']], ['Vila dos Pescadores', 'Mirante dos Pescadores', 'PESCADORES', 7, ['#2f9aa8', '#18e0d0', '#f4f1e8', '#8a6a48']],
  ]) add('mirante', n, 0, 0, 40, 22, { morro, letras, est, cor, fixo: 1 });
  // base do Exército na Estrada da Cachoeira, longe da cidade. antes = escolhe o lote primeiro que os outros; av = quanto a rua pode fazer curva na frente do lote
  add('delegacia', 'Base do Exército', 2464, 1604, 120, 96, { farda: 'eb', longe: 1, av: 14, antes: 1, alto: 16 });
  // quartel de cada facção, com a fábrica dela dentro. Nas favelas o mapa acha sozinho o platô no alto do morro (favela.js); as duas últimas ficam em mansões
  // fac = número da facção, pais = bandeira e cores, fab = o que a fábrica faz (CATALOGO.RECEITAS)
  for (const [fac, morro, pais, fab] of [[0, 'Complexo da Alvorada', 'japao', 'metal'], [1, 'Alto do Ipê', 'africa', 'polvora'], [2, 'Morro do Cruzeiro', 'eua', 'colete'], [3, 'Vila Esperança', 'portugal', 'estufa'], [4, 'Pedra Lisa', 'turquia', 'ferramenta'], [5, 'Morro da Vigia', 'brasil', 'pistola'], [6, 'Complexo Santa Rita', 'alemanha', 'lab'], [7, 'Vila dos Pescadores', 'israel', 'municao']]) add('quartel', 'QG ' + morro, 0, 0, 21, 17, { fac, morro, pais, fab, fixo: 1, alto: 10 });
  add('quartel', 'Mansão Imperial', 930, 2290, 46, 40, { fac: 8, nobre: 1, ext: [-36.5, -42, 36.5, 20], pais: 'argentina', fab: 'armas', antes: 1, alto: 11 }); add('quartel', 'Mansão Dourada', 4390, 4940, 46, 40, { fac: 9, nobre: 1, ext: [-36.5, -42, 36.5, 20], pais: 'franca', fab: 'municao556', antes: 1, alto: 11 });
  // imóveis vazios e abertos: no centro e nos bairros, casarão ou galpão; em cada favela, três grupos de casinhas ligadas por parede quebrada, em alturas diferentes do morro
  for (const [n, x, z, est, v, placa] of [['Casarão da Matriz', 3215, 3385, 'casarao', 0, 'PENSÃO CENTRAL'], ['Cortiço da Praça', 3345, 3105, 'casarao', 1, 'ALUGA-SE'], ['Hotel Fechado', 3455, 3440, 'casarao', 2, 'HOTEL SERRA'], ['Sobrado do Mercado', 3130, 3060, 'casarao', 3, 'VENDE-SE'], ['Prédio da Esquina', 3575, 3395, 'casarao', 4, 'FECHADO'], ['Armazém do Porto', 2520, 3300, 'galpao', 1], ['Casarão da Vila', 1985, 3705, 'casarao', 1, 'ARMARINHOS'], ['Casarão do Leste', 3965, 3370, 'casarao', 2, 'PADARIA'], ['Oficina Abandonada', 4835, 2985, 'galpao', 0]]) add('abandono', n, x, z, est == 'galpao' ? 20 : 14, est == 'galpao' ? 18 : 14, { est, v, placa, alto: 9.5 });
  for (const [i, morro] of ['Complexo da Alvorada', 'Alto do Ipê', 'Morro do Cruzeiro', 'Vila Esperança', 'Pedra Lisa', 'Morro da Vigia', 'Complexo Santa Rita', 'Vila dos Pescadores'].entries()) for (let v = 0; v < 3; v++) add('abandono', 'Casas vazias ' + 'ABC'[v] + ', ' + morro, 0, 0, 17, 10, { morro, est: 'trinca', v: v + i, faixa: v, fixo: 1, alto: 9.5 });
  // ilhas com mansão à venda (jogo/ilhas.js). O lote e o terreno vêm de DADOS.ilhas
  for (const [k, i] of DADOS.ilhas.entries()) P.push({ k: 'jogo', t: 'ilha', n: i.n, x: i.lx, z: i.lz, w: DADOS.ILHA.w, d: DADOS.ILHA.d, fixo: 1, pos: [i.lx, i.y, i.lz, i.g], est: i.est, ilha: k, yi: i.y, preco: i.preco, alto: 14 });
  // arranha-céus perto das favelas: na porta tem o elevador, que leva para o terraço; lá de cima se salta de paraquedas. O mapa acha o lote perto do morro (perto = favela)
  // H = altura do terraço, est = desenho da fachada, cor = luz da torre e parede
  for (const [perto, n, H, est, cor] of [
    ['Complexo da Alvorada', 'Torre Alvorada', 185, 0, ['#ff7a1a', '#d9dde0']], ['Alto do Ipê', 'Torre do Ipê', 190, 1, ['#ffc21a', '#cfd6cf']], ['Morro do Cruzeiro', 'Torre Cruzeiro', 180, 2, ['#2f7fff', '#e6ebef']], ['Vila Esperança', 'Torre Esperança', 190, 3, ['#ff3f9a', '#e9dfe2']],
    ['Pedra Lisa', 'Torre Pedra Lisa', 175, 0, ['#27d7ff', '#b9bdc0']], ['Morro da Vigia', 'Torre Vigia', 175, 1, ['#ff3b24', '#c9c4bd']], ['Complexo Santa Rita', 'Torre Santa Rita', 180, 2, ['#b14cff', '#ddd6e4']], ['Vila dos Pescadores', 'Torre dos Pescadores', 175, 3, ['#18e0d0', '#dfeae8']],
  ]) P.push({ k: 'torre', n, x: 0, z: 0, w: 26, d: 26, perto, H, est, cor, longe: 1, alto: H + 12 });
  // ---- 1.50: lugares com lote marcado (cidade/lotes5j.js). Só no FIM: o número do ponto fica guardado ----
  const lote = (t, n, x, y, z, g, w, d, o = {}) => add(t, n, x, z, w, d, { fixo: 1, lote: 1, pos: [x, y, z, g], alto: 5.5, ...o });
  // estúdios de tatuagem (o que o ponto abre é de outra parte do jogo). cor: fachada, detalhe e letra
  lote('tatuagem', 'Traço da Serra Tattoo', 3305.69, 5.55, 3240.75, 1.6708, 9.5, 9, { cor: ['#17161a', '#c9a23a', '#ffe9b0'], nome: 'Traço da Serra' });
  lote('tatuagem', 'Maré Ink Tattoo', 3876.31, 4.89, 4379.01, -1.6058, 9.5, 9, { cor: ['#0f3440', '#27d7c4', '#d8fff8'], nome: 'Maré Ink' });
  lote('tatuagem', 'Pele Nobre Tattoo', 2978.71, 6.2, 1743.93, -3.1139, 9.5, 9, { cor: ['#ece8df', '#1b1b1d', '#1b1b1d'], nome: 'Pele Nobre' });
  lote('tatuagem', 'Risco do Ipê Tattoo', 3484.41, 5.97, 1854, 2.3532, 8, 7.5, { cor: ['#5a2a6e', '#ffc21a', '#ffe9b0'], nome: 'Risco do Ipê' });
  lote('tatuagem', 'Tinta da Alvorada Tattoo', 1941.67, 5.79, 2248.28, -2.0344, 8, 7.5, { cor: ['#a8341c', '#ffb04a', '#fff1dc'], nome: 'Tinta da Alvorada' });
  // lojas de roupas e barbearias do alto das favelas, ao lado ou atrás de cada mirante. passeio: chão até o mirante [x, z, giro, largura, fundo]; boca: onde a mureta do mirante abre [lado, lugar, largura]
  lote('roupas', 'Moda do Alto, Alvorada', 1835.95, 87.93, 2081.09, 6.7195, 5.6, 5.2, { topo: 1, mir: 'Complexo da Alvorada', nome: 'Moda do Alto', cor: ['#f4c95d','#c8552f','#fff1dc'], passeio: [[1837.55,2084.54,5.15,2.4,5.6]], boca: ['e',0,3.4] });
  lote('barbearia', 'Barbearia do Alto, Alvorada', 1854.49, 84.27, 2106.65, 9.0757, 5.6, 5.2, { topo: 1, mir: 'Complexo da Alvorada', nome: 'Barbearia do Alto', cor: ['#f4c95d','#c8552f','#fff1dc'] });
  lote('roupas', 'Moda do Alto, Ipê', 3580.21, 84.5, 1768.95, 7.5049, 5.6, 5.2, { topo: 1, mir: 'Alto do Ipê', nome: 'Moda do Alto', cor: ['#2f6b45','#ffc21a','#ffe9b0'], passeio: [[3584.81,1767.43,5.93,2.4,11.6]], boca: ['e',-0.48,3.4] });
  lote('barbearia', 'Barbearia do Alto, Ipê', 3582.27, 84.5, 1763.31, 7.5049, 5.6, 5.2, { topo: 1, mir: 'Alto do Ipê', nome: 'Barbearia do Alto', cor: ['#2f6b45','#ffc21a','#ffe9b0'] });
  lote('roupas', 'Moda do Alto, Cruzeiro', 3631.23, 69.95, 2568.05, 2.0071, 5.6, 5.2, { topo: 1, mir: 'Morro do Cruzeiro', nome: 'Moda do Alto', cor: ['#1d3f94','#e9e6de','#ffffff'], passeio: [[3634.68,2566.44,3.58,2.4,5.6]], boca: ['d',1.85,3.4] });
  lote('barbearia', 'Barbearia do Alto, Cruzeiro', 3652.92, 69.95, 2560.14, 5.1487, 5.6, 5.2, { topo: 1, mir: 'Morro do Cruzeiro', nome: 'Barbearia do Alto', cor: ['#1d3f94','#e9e6de','#ffffff'], passeio: [[3649.48,2561.75,3.58,2.4,5.6]], boca: ['e',0,3.4] });
  lote('roupas', 'Moda do Alto, Esperança', 4544.98, 82.8, 2186.13, -0.1745, 5.6, 5.2, { topo: 1, mir: 'Vila Esperança', nome: 'Moda do Alto', cor: ['#a8346a','#ffd0e4','#fff1f7'], passeio: [[4544.32,2189.87,1.4,2.4,5.6]], boca: ['d',0,3.4,1] });
  lote('barbearia', 'Barbearia do Alto, Esperança', 4539.07, 82.8, 2202.35, 2.9671, 5.6, 5.2, { topo: 1, mir: 'Vila Esperança', nome: 'Barbearia do Alto', cor: ['#a8346a','#ffd0e4','#fff1f7'], passeio: [[4539.73,2198.61,1.4,2.4,5.6]], boca: ['e',-1.6,2.5] });
  lote('roupas', 'Moda do Alto, Pedra Lisa', 4463.56, 64.32, 3220.14, 6.1087, 5.6, 5.2, { topo: 1, mir: 'Pedra Lisa', nome: 'Moda do Alto', cor: ['#3a4550','#27d7ff','#d8f7ff'], passeio: [[4462.9,3223.88,4.54,2.4,5.6]], boca: ['e',0,3.4,1] });
  lote('barbearia', 'Barbearia do Alto, Pedra Lisa', 4460.44, 64.32, 3237.86, 2.9671, 5.6, 5.2, { topo: 1, mir: 'Pedra Lisa', nome: 'Barbearia do Alto', cor: ['#3a4550','#27d7ff','#d8f7ff'], passeio: [[4461.1,3234.12,4.54,2.4,5.6]], boca: ['d',0,3.4,1] });
  lote('roupas', 'Moda do Alto, Vigia', 4429.91, 61.06, 4400.2, 4.1888, 5.6, 5.2, { topo: 1, mir: 'Morro da Vigia', nome: 'Moda do Alto', cor: ['#8f1712','#f2c21a','#ffe9b0'], passeio: [[4426.62,4398.3,2.62,2.4,5.6]], boca: ['e',1.23,3.4] });
  lote('barbearia', 'Barbearia do Alto, Vigia', 4427.72, 62.22, 4417.99, 4.1888, 5.6, 5.2, { topo: 1, mir: 'Morro da Vigia', nome: 'Barbearia do Alto', cor: ['#8f1712','#f2c21a','#ffe9b0'] });
  lote('roupas', 'Moda do Alto, Santa Rita', 1685.31, 72.17, 3014.54, 0.2618, 5.6, 5.2, { topo: 1, mir: 'Complexo Santa Rita', nome: 'Moda do Alto', cor: ['#4a2a6e','#c88aff','#f1e4ff'], passeio: [[1689.19,3017.43,1.83,2.4,11.6]], boca: ['d',0,3.4] });
  lote('barbearia', 'Barbearia do Alto, Santa Rita', 1691.1, 72.17, 3012.99, 0.2618, 5.6, 5.2, { topo: 1, mir: 'Complexo Santa Rita', nome: 'Barbearia do Alto', cor: ['#4a2a6e','#c88aff','#f1e4ff'] });
  lote('roupas', 'Moda do Alto, Pescadores', 1470.83, 62.16, 4354.84, 6.545, 5.6, 5.2, { topo: 1, mir: 'Vila dos Pescadores', nome: 'Moda do Alto', cor: ['#0f5a66','#f4efe2','#ffffff'] });
  lote('barbearia', 'Barbearia do Alto, Pescadores', 1475.39, 62.16, 4360.94, 10.472, 5.6, 5.2, { topo: 1, mir: 'Vila dos Pescadores', nome: 'Barbearia do Alto', cor: ['#0f5a66','#f4efe2','#ffffff'] });
  // a oficina principal da cidade (1.50): mesmo lote e mesmos boxes, prédio de dois andares com portão (predios.js, oficinaLux.js)
  Object.assign(P.find(p => p.n == 'Oficina do Vale'), { luxo: 1, alto: 12 });
}
// plantações escondidas na mata da serra (jogo/ilicitos.js). Só no FIM: o número do ponto fica guardado. Lugar já livre de árvore, por isso tem posição fixa
for (const [n, x, y, z] of [['Plantação do Poente', 1095.6, 92.4, 1917.5], ['Plantação do Norte', 2523.2, 18.55, 1035.7], ['Plantação da Grota', 2730.2, 13.07, 2106.8]]) DADOS.pontos.push({ k: 'jogo', t: 'canteiro', n, x, z, w: 9, d: 9, fixo: 1, oculto: 1, pos: [x, y, z, 0], alto: 2 });
