// Lugares do jogo. O mapa reserva um lote na rua mais próxima de (x, z); o prédio em si é desenhado por predios.js.
{ const P = DADOS.pontos, add = (t, n, x, z, w, d, o = {}) => P.push({ k: 'jogo', t, n, x, z, w, d, ...o });
  for (const p of P) if (p.k == 'oficina') { p.k = 'jogo'; p.t = 'oficina'; p.w = 28; p.d = 24; }
  // serviços públicos
  add('delegacia', 'Batalhão da Polícia Militar', 3640, 3220, 32, 26, { farda: 'pm' }); add('delegacia', 'Delegacia da Polícia Civil', 3090, 3130, 26, 24, { farda: 'pc' }); add('delegacia', 'Posto da PRF', 4500, 1900, 26, 22, { farda: 'prf' }); add('delegacia', 'Base do BOPE', 2560, 3260, 30, 26, { farda: 'bope' });
  add('hospital', 'Pronto-Socorro Central', 3900, 3200, 34, 26); add('bombeiros', 'Corpo de Bombeiros', 3300, 3560, 30, 26); add('empregos', 'Agência de Empregos', 3190, 3160, 20, 18);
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
  for (const [n, x, z] of [['Lava Jato Alvorada', 2240, 2330], ['Lava Jato Vila Esperança', 4420, 2560], ['Lava Jato Pescadores', 1640, 4300], ['Lava Jato da Mata', 1180, 2200]]) add('lavajato', n, x, z, 18, 16, { oculto: 1 });
  for (const [n, x, z, f] of [['Galpão 7', 2860, 1440, 'armas'], ['Galpão 12', 3780, 5150, 'municao'], ['Galpão 3', 4400, 1500, 'drogas']]) add('fabrica', n, x, z, 20, 18, { fab: f, oculto: 1, longe: 1 });
  // marina na Praia do Farol: píer que entra no mar (−z do lote aponta para a água)
  P.push({ k: 'jogo', t: 'marina', n: 'Marina do Farol', x: 3660, z: 4680, w: 20, d: 20, fixo: 1, pos: [3660, 1.05, 4680, Math.PI / 2], comp: 80, vagas: [[7.4, -44, Math.PI / 2], [-7.4, -44, -Math.PI / 2], [7.4, -56, Math.PI / 2], [-7.4, -56, -Math.PI / 2], [9.5, -69, Math.PI / 2], [-9.5, -69, -Math.PI / 2]] });
}
