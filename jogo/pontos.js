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
  // clandestinos: três nas comunidades e um afastado
  for (const [n, x, z, morro] of [['Lava Jato Alvorada', 2500, 1980, 'Complexo da Alvorada'], ['Lava Jato Vila Esperança', 4240, 2360, 'Vila Esperança'], ['Lava Jato Pescadores', 1230, 4480, 'Vila dos Pescadores'], ['Lava Jato da Mata', 1180, 2200]]) add('lavajato', n, x, z, 18, 16, { oculto: 1, morro });
  for (const [n, x, z, f] of [['Galpão 7', 2860, 1440, 'armas'], ['Galpão 12', 3780, 5150, 'municao'], ['Galpão 3', 4400, 1500, 'drogas']]) add('fabrica', n, x, z, 20, 18, { fab: f, oculto: 1, longe: 1 });
  // marina na Praia do Farol: píer que entra no mar (−z do lote aponta para a água)
  P.push({ k: 'jogo', t: 'marina', n: 'Marina do Farol', x: 3660, z: 4680, w: 20, d: 20, fixo: 1, pos: [3660, 1.05, 4680, Math.PI / 2], comp: 80, vagas: [[7.4, -44, Math.PI / 2], [-7.4, -44, -Math.PI / 2], [7.4, -56, Math.PI / 2], [-7.4, -56, -Math.PI / 2], [9.5, -69, Math.PI / 2], [-9.5, -69, -Math.PI / 2]] });
  // (sempre no fim da lista: o número do lugar faz parte do nome dos balcões guardado no servidor)
  // cada favela tem a sua loja de roupas e a sua barbearia, dentro da comunidade, na rua de baixo. cor: parede, faixa do letreiro e letra
  for (const [morro, a, x, z, b, u, v, cor] of [
    ['Complexo da Alvorada', 'Alvorada Modas', 2262, 2392, 'Barbearia do Tião', 2350, 2362, ['#e0a04a', '#8f2f1c', '#ffe08a']], ['Alto do Ipê', 'Flor do Ipê Modas', 3548, 2046, 'Barbearia do Ipê', 3652, 2046, ['#e8b93a', '#1f5a34', '#ffe36a']],
    ['Morro do Cruzeiro', 'Cruzeiro Estilo', 3384, 2552, 'Navalha do Cruzeiro', 3392, 2676, ['#e6ecf0', '#1f3f78', '#ffffff']], ['Vila Esperança', 'Esperança Modas', 4412, 1934, 'Corte Esperança', 4560, 1922, ['#e05a8a', '#1c7f7a', '#ffe9f2']],
    ['Pedra Lisa', 'Pedra Lisa Kits', 4438, 2974, 'Régua Lisa Barbearia', 4552, 2976, ['#a8a49a', '#1b1c1f', '#7fe0ff']], ['Morro da Vigia', 'Vigia Grife', 4140, 4392, 'Barbearia da Vigia', 4146, 4500, ['#c4472f', '#17181b', '#ffb03a']],
    ['Complexo Santa Rita', 'Santa Rita Fashion', 1548, 3196, 'Salão Santa Rita', 1556, 3010, ['#d9b2d0', '#5a2a6a', '#ffe2f4']], ['Vila dos Pescadores', 'Maré Modas', 1746, 4270, 'Barbearia do Pescador', 1742, 4392, ['#2f9aa8', '#0f3550', '#e9fbff']],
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
}
