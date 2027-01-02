// Tatuagens dos estúdios: catálogo, regiões do corpo, preço e regras do servidor. Os desenhos ficam em tatuD.js, a pintura na pele em tatuR.js, a tela em tatuV.js.
// Cada tatuagem salva em p.ap.tats: [desenho, região, x, y, tamanho, giro, intensidade, colorida]. Personagem antigo não tem o campo: vale lista vazia.
var TATUAGENS = (() => {
  const { round, min, max } = Math;
  // [nome, largura máxima em metros que a região aceita]
  const REGIOES = [['Braço direito', .11], ['Braço esquerdo', .11], ['Antebraço direito', .095], ['Antebraço esquerdo', .095], ['Mão direita', .065], ['Mão esquerda', .065], ['Dedos da mão direita', .020], ['Dedos da mão esquerda', .020],
    ['Ombro direito', .13], ['Ombro esquerdo', .13], ['Peitoral', .26], ['Abdômen', .22], ['Costas', .34], ['Pescoço', .075], ['Rosto', .036], ['Perna direita', .17], ['Perna esquerda', .17], ['Panturrilha direita', .12], ['Panturrilha esquerda', .12],
    ['Braço direito inteiro', .30], ['Braço esquerdo inteiro', .30], ['Tronco inteiro', 1.0]];
  const R = { braD: 0, braE: 1, antD: 2, antE: 3, maoD: 4, maoE: 5, dedD: 6, dedE: 7, ombD: 8, ombE: 9, peito: 10, abdome: 11, costas: 12, pescoco: 13, rosto: 14, pernaD: 15, pernaE: 16, pantD: 17, pantE: 18, fechD: 19, fechE: 20, tronco: 21 };
  // onde cada tipo de desenho pode ir
  const MEMBRO = [0, 1, 2, 3, 15, 16, 17, 18], MEDIO = [...MEMBRO, 4, 5, 8, 9, 10, 11, 12, 13], GRANDE = [0, 1, 8, 9, 10, 11, 12, 15, 16], PEQ = [...MEDIO, 6, 7, 14];
  const ONDE = { largo: [10, 12, 11, 0, 1, 2, 3, 15, 16, 13], barriga: [11, 10, 12], pesc: [13, 4, 5, 2, 3], rosto: [14, 13, 4, 5], p: PEQ, m: MEDIO, g: GRANDE, braco: [19, 20], perna: [15, 16, 17, 18, 2, 3], costas: [12], tronco: [21], peito: [10, 12], faixa: [0, 1, 2, 3, 15, 16, 17, 18, 13, 11] };
  const ESTILOS = [['pcz', 'Realismo preto e cinza'], ['bar', 'Barriga'], ['pes', 'Pescoço'], ['rst', 'Rosto'], ['rea', 'Realistas'], ['bla', 'Blackwork'], ['tri', 'Tribal'], ['ori', 'Orientais'], ['rel', 'Religiosas'], ['let', 'Escritas'], ['min', 'Minimalistas'], ['geo', 'Geométricas'], ['ani', 'Animais'], ['cor', 'Coroas'], ['ros', 'Rosas'], ['rlg', 'Relógios'], ['cav', 'Caveiras'], ['anj', 'Anjos'], ['dra', 'Dragões'], ['fbr', 'Fechamento de braço'], ['fco', 'Fechamento de costas'], ['com', 'Corpo inteiro']];
  // [id, nome, preço, onde, largura em metros, altura / largura]. O id nunca muda: é o que fica salvo.
  const MEDIAS = [10, 12, 11, 0, 1, 2, 3, 8, 9, 15, 16, 17, 18, 4, 5, 13];
  const L = [
    // realismo preto e cinza (1.51): figura pronta em jogo/tatu_<id>.jpg, feita em ferramentas/tatu3d. Só saem em tinta preta.
    ['pcz_chefao', 'O Chefão e a roleta', 8500, 'costas', .30, 1.35], ['pcz_atirador', 'Atirador maluco', 7200, 'peito', .31, .702], ['pcz_ceia', 'Santa Ceia', 7800, 'peito', .38, .298], ['pcz_anjos', 'Os três anjos', 7600, 'peito', .28, .93],
    ['pcz_freira', 'Freira armada', 7400, 'peito', .27, 1.2], ['pcz_palhaca', 'Palhaça do dinheiro', 7400, 'peito', .27, 1.2], ['pcz_bandido', 'Bandido de touca', 7200, 'peito', .27, 1.2], ['pcz_ninja', 'Menina de touca ninja', 7400, 'peito', .27, 1.2], ['pcz_catrina', 'Catrina das rosas', 7600, 'peito', .27, 1.2], ['pcz_santa', 'Santa em oração', 7800, 'peito', .27, 1.2], ['pcz_caido', 'O anjo caído', 7900, 'peito', .36, .569], ['pcz_olhar', 'Olhar do anjo caído', 3200, 'largo', .20, .5],
    // realismo por foto, segunda leva: peças médias (a primeira região da lista é a que já vem escolhida)
    ...[['mudo', 'Anjo: não falo', 6800, .24, 1.12, 0], ['surdo', 'Anjo: não ouço', 6800, .24, 1.12, 0], ['cego', 'Anjo: não vejo', 6800, .24, 1.12, 0], ['medusa', 'Medusa', 7400, .26, 1.1, 10], ['mascaras', 'Ri agora, chora depois', 6800, .24, 1.0, 10], ['chora', 'Anjo chorando', 7200, .26, 1.15, 10],
      ['olho', 'Olhar', 3200, .20, .64, 10], ['relogio', 'Relógio e rosas', 7400, .22, 1.38, 0], ['rosas', 'Rosas', 5200, .22, 1.0, 0], ['lavagem', 'Lavagem de dinheiro', 7000, .25, 1.28, 12], ['ases', 'Quatro ases', 5800, .22, 1.02, 2], ['pistola', 'Pistola e rosas', 6200, .26, .98, 11],
      ['cruz', 'Cruz e terço', 5600, .20, 1.3, 2], ['asas', 'Asas e rosa', 4200, .34, .56, 12], ['chefao2', 'Chefão na rajada', 7600, .28, 1.1, 12]].map(([k, n, v, w, a, r]) => ['pcz_' + k, n, v, [r, ...MEDIAS.filter(q => q != r)], w, a]),
    ['pcz_trio', 'Não vejo, não ouço, não falo', 8200, [2, 3, 0, 1, 15, 16, 17, 18], .16, 2.6],
    // mão, pescoço (deitado, dando a volta pela frente)
    ...[['mcatrina', 'Mão: catrina'], ['mmedusa', 'Mão: medusa'], ['mrosa', 'Mão: rosa'], ['mrelogio', 'Mão: relógio'], ['molho', 'Mão: olho']].map(([k, n]) => ['pcz_' + k, n, 2800, [4, 5], .062, 1.2]),
    ['pcz_pasas', 'Asas no pescoço', 3000, [13], .18, .5], ['pcz_prosas', 'Rosas no pescoço', 3000, [13], .17, .5], ['pcz_polhar', 'Olhar no pescoço', 3000, [13], .16, .5],
    // fechamentos por foto que dão a volta no membro (emenda atrás): braço, coxa e panturrilha. Largura = a volta inteira.
    ['pcz_bracofe', 'Braço fechado: fé', 11500, 'braco', .30, 1.8], ['pcz_bracocrime', 'Braço fechado: crime', 11500, 'braco', .30, 1.8], ['pcz_bracoanjos', 'Braço fechado: anjos', 11500, 'braco', .30, 1.8],
    ['pcz_coxafe', 'Coxa fechada: fé', 9800, [15, 16], .45, .95], ['pcz_coxacrime', 'Coxa fechada: crime', 9800, [15, 16], .45, .95], ['pcz_canelafe', 'Panturrilha fechada: fé', 8400, [17, 18], .33, 1.15], ['pcz_canelacrime', 'Panturrilha fechada: crime', 8400, [17, 18], .33, 1.15],
    // terceira leva: costas e peito inteiros, mais fechamentos, mãos e pescoço
    ['pcz_costasanjos', 'Costas: os 3 anjos e a cruz', 10500, [12], .34, 1.35], ['pcz_costascrime', 'Costas: o império do Chefão', 10500, [12], .34, 1.35], ['pcz_guerreiro', 'Costas: anjo de asas abertas', 10800, [12], .36, 1.3],
    ...[['crime', 'Peito: o Chefão no cassino', .70, .39], ['faixas', 'Peito: os enfaixados', .62, .39], ['palhaco', 'Peito: palhaço triste', .68, .39], ['coracao', 'Peito: coração, pomba e mãos', .64, .38], ['familia', 'Peito: Maria, Jesus e o coração', .64, .38]].map(([k, n, a, w]) => ['pcz_peito' + k, n, 8600, [10, 12, 11], w, a]),
    // opções de barriga: usam a mesma figura das peças médias (ARQUIVO), com tamanho e altura de barriga
    ['pcz_blavagem', 'Barriga: lavagem de dinheiro', 7000, [11], .22, 1.28], ['pcz_brosas', 'Barriga: rosas', 5200, [11], .26, 1.0], ['pcz_basas', 'Barriga: asas e rosa', 4200, [11], .32, .56],
    // pacote gigante (1.57): 50 peças sob medida
    ...[['bracofaixas', 'Braço: enfaixados'], ['bracomafia', 'Braço: máfia'], ['bracojesus', 'Braço: Jesus e Maria'], ['bracodama', 'Braço: damas'], ['bracoguerra', 'Braço: anjos']].map(([k, n]) => ['pcz_' + k, n, 11500, 'braco', .30, 1.8]),
    ...[['coxaguerreiro', 'Coxa: guerreiro'], ['coxamafia', 'Coxa: máfia'], ['coxacatrina', 'Coxa: catrina'], ['coxafaixas', 'Coxa: enfaixados'], ['coxapalhaco', 'Coxa: palhaço'], ['coxajesus', 'Coxa: Jesus'], ['coxafreira', 'Coxa: freira']].map(([k, n]) => ['pcz_' + k, n, 9800, [15, 16], .45, .95]),
    ...[['canelajesus', 'Panturrilha: Jesus'], ['canelafaixas', 'Panturrilha: enfaixados'], ['canelapalhaco', 'Panturrilha: palhaço'], ['canelamedusa', 'Panturrilha: medusa'], ['canelaninja', 'Panturrilha: ninja']].map(([k, n]) => ['pcz_' + k, n, 8400, [17, 18], .33, 1.15]),
    ...[['costasjesus', 'Costas: Jesus'], ['costascatrina', 'Costas: catrina'], ['costasmedusa', 'Costas: medusa']].map(([k, n]) => ['pcz_' + k, n, 10500, [12], .34, 1.35]),
    ...[['peitocatrina', 'Peito: catrina'], ['peitomedusa', 'Peito: medusa'], ['peitoninja', 'Peito: ninja']].map(([k, n]) => ['pcz_' + k, n, 8600, [10, 12], .37, .66]),
    ...[['bcassino', 'Barriga: cassino'], ['bcoracao', 'Barriga: coração'], ['bmedusa', 'Barriga: medusa'], ['bpalhaco', 'Barriga: palhaço']].map(([k, n]) => ['pcz_' + k, n, 7000, [11], .28, 1.0]),
    ...[['mpalhaco', 'Mão: palhaço'], ['mcoracao', 'Mão: coração'], ['mjesus', 'Mão: Jesus'], ['mshh', 'Mão: silêncio'], ['mroleta', 'Mão: roleta'], ['mpomba', 'Mão: pomba'], ['mdinheiro', 'Mão: dinheiro'], ['mfaixa', 'Mão: faixa'], ['mcoringa', 'Mão: coringa'], ['mguerreiro', 'Mão: guerreiro']].map(([k, n]) => ['pcz_' + k, n, 2800, [4, 5], .062, 1.2]),
    ...[['pcoracao', 'Pescoço: coração e pombas'], ['pjesus', 'Pescoço: Jesus'], ['pcassino', 'Pescoço: cassino'], ['pmedusa', 'Pescoço: medusa'], ['pfaixas', 'Pescoço: faixas']].map(([k, n]) => ['pcz_' + k, n, 3000, [13], .17, .5]),
    ...[['frosa', 'Rosto: rosa', .040, 1.0], ['fpomba', 'Rosto: pomba', .036, .9], ['fcoracao', 'Rosto: coração', .036, 1.2], ['fcruz', 'Rosto: cruz', .033, 1.3], ['fpalhaco', 'Rosto: palhaço', .040, 1.15], ['fjesus', 'Rosto: Jesus', .035, 1.1], ['frelogio', 'Rosto: relógio', .035, 1.2], ['fmascaras', 'Rosto: máscaras', .045, 1.0]].map(([k, n, w, a]) => ['pcz_' + k, n, 1200, [14], w, a]),
    // barriga, pescoço e rosto
    ['bar_gotica', 'Barriga: Família acima de tudo', 3800, 'barriga', .30, .42], ['bar_rosas', 'Barriga: rosas e espinhos', 3600, 'barriga', .30, .6], ['bar_asas', 'Barriga: asas e cruz', 3900, 'barriga', .30, .62],
    ['pes_chamas', 'Chamas subindo', 900, 'pesc', .075, .9], ['pes_morcego', 'Morcego', 850, 'pesc', .075, .62], ['pes_aranha', 'Aranha na teia', 900, 'pesc', .07, 1.05], ['pes_rosa', 'Rosa no pescoço', 950, 'pesc', .065, 1.1], ['pes_olho', 'Olho que tudo vê', 880, 'pesc', .07, .8], ['pes_sigilo', 'Sigilo', 820, 'pesc', .07, 1.1],
    ['rst_lagrima', 'Lágrima', 250, 'rosto', .008, 1.5], ['rst_lagrimas', 'Três lágrimas', 380, 'rosto', .013, 1.9], ['rst_cruz', 'Cruz fina', 260, 'rosto', .011, 1.6], ['rst_frase', 'Frase na sobrancelha', 420, 'rosto', .036, .26], ['rst_teia', 'Teia', 480, 'rosto', .034, 1], ['rst_espinho', 'Espinhos', 420, 'rosto', .036, .4], ['rst_raio', 'Raio', 240, 'rosto', .012, 1.7], ['rst_coracao', 'Coração partido', 260, 'rosto', .012, 1], ['rst_sigilo', 'Sigilo no rosto', 460, 'rosto', .030, 1.1],
    ['pcz_fe', 'Costas: Santa Ceia e os três anjos', 9800, 'costas', .33, 1.3],
    ['rea_olho', 'Olho realista', 900, 'm', .11, .62], ['rea_leao', 'Leão realista', 1400, 'g', .16, 1.15], ['rea_pena', 'Pena ao vento', 650, 'm', .09, 1.9], ['rea_bussola', 'Bússola antiga', 950, 'm', .12, 1], ['rea_ampulheta', 'Ampulheta', 800, 'm', .09, 1.5],
    ['bla_mandala', 'Lua cheia pontilhada', 700, 'm', .11, 1], ['bla_floresta', 'Floresta em faixa', 850, 'faixa', .16, .6], ['bla_serpente', 'Serpente negra', 900, 'm', .09, 2.1], ['bla_mao', 'Mão e olho', 750, 'm', .10, 1.4],
    ['tri_ombreira', 'Tribal de ombro', 700, 'm', .14, 1.1], ['tri_faixa', 'Faixa tribal', 550, 'faixa', .22, .36], ['tri_chama', 'Chamas tribais', 600, 'm', .10, 1.7], ['tri_sol', 'Sol tribal', 550, 'm', .11, 1],
    ['ori_carpa', 'Carpa', 1200, 'g', .14, 1.5], ['ori_onda', 'Grande onda', 900, 'm', .15, .8], ['ori_cerejeira', 'Cerejeira', 850, 'm', .11, 1.6], ['ori_lotus', 'Flor de lótus', 650, 'm', .11, .75], ['ori_mascara', 'Máscara oriental', 1000, 'm', .11, 1.25],
    ['rel_cruz', 'Cruz trabalhada', 500, 'p', .08, 1.5], ['rel_maos', 'Mãos em oração', 900, 'm', .10, 1.35], ['rel_terco', 'Terço', 700, 'faixa', .11, 1.6], ['rel_pomba', 'Pomba da paz', 600, 'm', .12, .85], ['rel_coracao', 'Coração sagrado', 850, 'm', .11, 1.3],
    ['let_fe', 'Fé', 250, 'p', .07, .6], ['let_familia', 'Família', 350, 'p', .13, .42], ['let_liberdade', 'Liberdade', 350, 'p', .15, .36], ['let_mae', 'Amor de mãe', 400, 'p', .13, .55], ['let_gratidao', 'Gratidão', 350, 'p', .14, .38], ['let_forca', 'Força e honra', 450, 'p', .14, .55],
    ['min_batida', 'Batida do coração', 200, 'p', .11, .35], ['min_onda', 'Ondinha', 150, 'p', .06, .7], ['min_montanha', 'Montanhas', 200, 'p', .08, .55], ['min_aviao', 'Avião de papel', 200, 'p', .07, .8], ['min_lua', 'Lua e estrelas', 220, 'p', .06, 1.1], ['min_infinito', 'Infinito', 180, 'p', .08, .45],
    ['geo_lobo', 'Lobo geométrico', 1100, 'm', .12, 1.2], ['geo_mandala', 'Mandala', 1000, 'm', .14, 1], ['geo_triangulo', 'Triângulo da serra', 650, 'm', .10, 1], ['geo_hexa', 'Colmeia', 600, 'm', .11, 1.15],
    ['ani_lobo', 'Lobo uivando', 950, 'm', .11, 1.35], ['ani_aguia', 'Águia', 1100, 'g', .20, .65], ['ani_tigre', 'Tigre', 1200, 'g', .13, 1.1], ['ani_borboleta', 'Borboleta', 450, 'p', .09, .8], ['ani_escorpiao', 'Escorpião', 600, 'm', .09, 1.35], ['ani_coruja', 'Coruja', 850, 'm', .10, 1.25],
    ['cor_rei', 'Coroa de rei', 450, 'p', .09, .7], ['cor_rainha', 'Coroa de rainha', 450, 'p', .09, .65], ['cor_cinco', 'Coroa de cinco pontas', 300, 'p', .07, .6], ['cor_louros', 'Coroa de louros', 700, 'm', .13, .9],
    ['ros_unica', 'Rosa aberta', 700, 'm', .10, 1.4], ['ros_trio', 'Três rosas', 1100, 'g', .13, 1.7], ['ros_fina', 'Rosa de traço fino', 400, 'p', .07, 1.8], ['ros_espinho', 'Ramo com espinhos', 550, 'faixa', .16, .45],
    ['rlg_romano', 'Relógio romano', 1000, 'm', .12, 1], ['rlg_bolso', 'Relógio de bolso', 950, 'm', .10, 1.35], ['rlg_quebrado', 'Tempo partido', 1150, 'm', .12, 1.1], ['rlg_rosa', 'Relógio com rosa', 1400, 'g', .13, 1.6],
    ['cav_classica', 'Caveira', 700, 'm', .10, 1.2], ['cav_coroa', 'Caveira coroada', 900, 'm', .10, 1.4], ['cav_flor', 'Caveira florida', 1100, 'm', .11, 1.3], ['cav_cartola', 'Caveira de cartola', 850, 'm', .11, 1.45],
    ['anj_asas', 'Asas abertas', 1600, 'peito', .30, .5], ['anj_guarda', 'Anjo da guarda', 1500, 'g', .16, 1.4], ['anj_querubim', 'Anjinho', 800, 'm', .11, 1.1], ['anj_caido', 'Asa caída', 900, 'm', .09, 1.7],
    ['dra_oriental', 'Dragão oriental', 2200, 'g', .17, 1.8], ['dra_cabeca', 'Cabeça de dragão', 1300, 'm', .13, 1.1], ['dra_enrolado', 'Dragão em espiral', 1500, 'g', .16, 1], ['dra_tribal', 'Dragão tribal', 1200, 'g', .13, 1.5],
    ['fbr_oriental', 'Fechamento oriental', 5200, 'braco', .30, 1.8], ['fbr_religioso', 'Fechamento religioso', 4800, 'braco', .30, 1.8], ['fbr_negro', 'Fechamento blackwork', 4200, 'braco', .30, 1.8], ['fbr_natureza', 'Fechamento de rosas e relógio', 5000, 'braco', .30, 1.8], ['fpe_mar', 'Fechamento de perna (mar)', 4600, 'perna', .36, 1.4],
    ['fco_dragao', 'Costas: dragão', 6500, 'costas', .34, 1.35], ['fco_asas', 'Costas: asas', 6000, 'costas', .36, 1.2], ['fco_leao', 'Costas: leão coroado', 6200, 'costas', .32, 1.4], ['fco_mandala', 'Costas: mandalas', 5500, 'costas', .32, 1.5],
    ['com_tronco', 'Volta do tronco', 7500, 'tronco', .90, .55],
  ];
  // composições de corpo inteiro: várias peças aplicadas de uma vez (cada uma pode ser ajustada ou removida depois)
  // item: [desenho, região, tamanho (se não for 100), altura (se não for a padrão)]
  const fechado = (rosto, pescoco, peito, barriga, costas, braco, maoD, maoE, coxa, canela) => [[rosto, 14], [pescoco, 13], [peito, 10, 80], [barriga, 11, 75], [costas, 12], [braco, 19], [braco, 20], [maoD, 4], [maoE, 5], [coxa, 15], [coxa, 16], [canela, 17], [canela, 18]];
  const PACOTES = [
    ['com_fcrime', 'Corpo fechado: crime', 72000, fechado('rst_lagrimas', 'pcz_polhar', 'pcz_chefao2', 'pcz_pistola', 'pcz_chefao', 'pcz_bracocrime', 'pcz_mcatrina', 'pcz_molho', 'pcz_coxacrime', 'pcz_canelacrime')],
    ['com_ffe', 'Corpo fechado: fé', 72000, fechado('rst_cruz', 'pcz_prosas', 'pcz_santa', 'pcz_cruz', 'pcz_fe', 'pcz_bracofe', 'pcz_mrosa', 'pcz_mrelogio', 'pcz_coxafe', 'pcz_canelafe')],
    ['com_fanjos', 'Corpo fechado: anjos', 72000, fechado('rst_coracao', 'pcz_pasas', 'pcz_anjos', 'pcz_chora', 'pcz_caido', 'pcz_bracoanjos', 'pcz_mmedusa', 'pcz_mrosa', 'pcz_coxafe', 'pcz_canelafe')],
    ['com_fmafia', 'Corpo fechado: máfia', 80000, [['pcz_frelogio', 14], ['pcz_polhar', 13], ['pcz_peitocrime', 10], ['pcz_blavagem', 11], ['pcz_costascrime', 12], ['pcz_bracomafia', 19], ['pcz_bracomafia', 20], ['pcz_mcatrina', 4], ['pcz_molho', 5], ['pcz_coxamafia', 15], ['pcz_coxamafia', 16], ['pcz_canelacrime', 17], ['pcz_canelacrime', 18]]],
    ['com_fceu', 'Corpo fechado: céu e inferno', 80000, [['pcz_fcoracao', 14], ['pcz_pcoracao', 13], ['pcz_peitocoracao', 10], ['pcz_bmedusa', 11], ['pcz_costasanjos', 12], ['pcz_bracoanjos', 19], ['pcz_bracofaixas', 20], ['pcz_mshh', 4], ['pcz_mpomba', 5], ['pcz_coxafaixas', 15], ['pcz_coxafaixas', 16], ['pcz_canelafaixas', 17], ['pcz_canelafaixas', 18]]],
    ['com_fjesus', 'Corpo fechado: Jesus', 80000, [['pcz_fjesus', 14], ['pcz_pjesus', 13], ['pcz_peitofamilia', 10], ['pcz_brosas', 11], ['pcz_costasjesus', 12], ['pcz_bracojesus', 19], ['pcz_bracojesus', 20], ['pcz_mjesus', 4], ['pcz_mcoracao', 5], ['pcz_coxajesus', 15], ['pcz_coxajesus', 16], ['pcz_canelajesus', 17], ['pcz_canelajesus', 18]]],
    ['com_fpalhaco', 'Corpo fechado: palhaço', 80000, [['pcz_fpalhaco', 14], ['pcz_pfaixas', 13], ['pcz_peitopalhaco', 10], ['pcz_bpalhaco', 11], ['pcz_costasmedusa', 12], ['pcz_bracocrime', 19], ['pcz_bracocrime', 20], ['pcz_mpalhaco', 4], ['pcz_mcoringa', 5], ['pcz_coxapalhaco', 15], ['pcz_coxapalhaco', 16], ['pcz_canelapalhaco', 17], ['pcz_canelapalhaco', 18]]],
    ['com_fdamas', 'Corpo fechado: damas', 80000, [['pcz_frosa', 14], ['pcz_prosas', 13], ['pcz_peitocatrina', 10], ['pcz_bcoracao', 11], ['pcz_costascatrina', 12], ['pcz_bracodama', 19], ['pcz_bracodama', 20], ['pcz_mmedusa', 4], ['pcz_mrosa', 5], ['pcz_coxacatrina', 15], ['pcz_coxafreira', 16], ['pcz_canelamedusa', 17], ['pcz_canelamedusa', 18]]],
    ['com_fguerra', 'Corpo fechado: anjos de guerra', 80000, [['pcz_fpomba', 14], ['pcz_pasas', 13], ['pcz_peitoninja', 10], ['pcz_bmedusa', 11], ['pcz_guerreiro', 12], ['pcz_bracoguerra', 19], ['pcz_bracoguerra', 20], ['pcz_mguerreiro', 4], ['pcz_mfaixa', 5], ['pcz_coxaguerreiro', 15], ['pcz_coxaguerreiro', 16], ['pcz_canelaninja', 17], ['pcz_canelaninja', 18]]],
    ['com_fcassino', 'Corpo fechado: cassino', 80000, [['pcz_fmascaras', 14], ['pcz_pcassino', 13], ['pcz_peitocrime', 10], ['pcz_bcassino', 11], ['pcz_costascrime', 12], ['pcz_bracomafia', 19], ['pcz_bracocrime', 20], ['pcz_mroleta', 4], ['pcz_mdinheiro', 5], ['pcz_coxacrime', 15], ['pcz_coxacrime', 16], ['pcz_canelacrime', 17], ['pcz_canelacrime', 18]]],
    ['com_chefe', 'Chefão fechado', 21000, [['pcz_chefao', 12], ['pcz_atirador', 10], ['fbr_negro', 19], ['fbr_negro', 20]]],
    ['com_devoto', 'Fé fechada', 20500, [['pcz_fe', 12], ['pcz_ceia', 10], ['fbr_religioso', 19], ['fbr_religioso', 20]]],
    ['com_guerreiro', 'Guerreiro oriental', 16000, [['fbr_oriental', 19], ['fbr_oriental', 20], ['fco_dragao', 12], ['ori_carpa', 15], ['ori_onda', 16]]],
    ['com_fiel', 'Devoção', 14000, [['fbr_religioso', 19], ['fbr_religioso', 20], ['fco_asas', 12], ['rel_cruz', 13], ['let_fe', 10]]],
    ['com_sombra', 'Noite fechada', 14500, [['fbr_negro', 19], ['fbr_negro', 20], ['fco_mandala', 12], ['fpe_mar', 15], ['fpe_mar', 16]]],
  ];
  // ids que reaproveitam o arquivo de outra figura
  const ARQUIVO = { pcz_blavagem: 'lavagem', pcz_brosas: 'rosas', pcz_basas: 'asas' };
  const NOVAS = new Set(('bracofaixas bracomafia bracojesus bracodama bracoguerra coxaguerreiro coxamafia coxacatrina coxafaixas coxapalhaco coxajesus coxafreira canelajesus canelafaixas canelapalhaco canelamedusa canelaninja costasjesus costascatrina costasmedusa peitocatrina peitomedusa peitoninja bcassino bcoracao bmedusa bpalhaco '
    + 'mpalhaco mcoracao mjesus mshh mroleta mpomba mdinheiro mfaixa mcoringa mguerreiro pcoracao pjesus pcassino pmedusa pfaixas frosa fpomba fcoracao fcruz fpalhaco fjesus frelogio fmascaras').split(' ').map(k => 'pcz_' + k));
  const CAT = new Map(L.map(([id, nome, preco, onde, w, asp]) => [id, { id, nome, preco, onde, w, asp, est: id.slice(0, 3), regs: Array.isArray(onde) ? onde : ONDE[onde],
    volta: /^pcz_(braco|coxa|canela)/.test(id), frente: /^pcz_p(asas|rosas|olhar|coracao|jesus|cassino|medusa|faixas)$/.test(id), mao: /^pcz_(mcatrina|mmedusa|mrosa|mrelogio|molho|mpalhaco|mcoracao|mjesus|mshh|mroleta|mpomba|mdinheiro|mfaixa|mcoringa|mguerreiro)$/.test(id),
    barriga: /^pcz_b(cassino|coracao|medusa|palhaco)$/.test(id), nova: NOVAS.has(id),
    face: { pcz_frosa: 'bochecha', pcz_fpomba: 'tempora', pcz_fcoracao: 'bochecha', pcz_fcruz: 'bochecha', pcz_fpalhaco: 'bochecha', pcz_fjesus: 'tempora', pcz_frelogio: 'tempora', pcz_fmascaras: 'testa' }[id],
    inteira: /^pcz_(costas|guerreiro|peito)/.test(id), arq: ARQUIVO[id] }]));
  const LIMITE = 16, POR_REGIAO = 3;
  const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  // confere um registro vindo de fora: só números inteiros dentro do limite, desenho que existe e região aceita
  function valida(t) {
    if (!Array.isArray(t) || t.length != 8 || typeof t[0] != 'string' || !CAT.has(t[0])) return null;
    const [d, r, x, y, s, g, i, c] = t;
    if (!inteiro(r, 0, REGIOES.length - 1) || !CAT.get(d).regs.includes(r) || !inteiro(x, -100, 100) || !inteiro(y, -100, 100) || !inteiro(s, 40, 160) || !inteiro(g, -180, 180) || !inteiro(i, 30, 100) || !inteiro(c, 0, 1)) return null;
    return [d, r, x, y, s, g, i, c];
  }
  const lista = ap => Array.isArray(ap?.tats) ? ap.tats.map(valida).filter(Boolean).slice(0, LIMITE) : [];
  // largura final em metros (o que a região aceita vezes o tamanho escolhido)
  const largura = t => { const d = CAT.get(t[0]); if (d.volta || d.frente || d.barriga || d.face) return d.w * t[4] / 100; return min(d.w, d.inteira && t[1] == 11 ? .30 : d.est == 'pcz' && [10, 11, 12].includes(t[1]) ? .38 : d.est == 'bar' && t[1] != 13 ? .32 : REGIOES[t[1]][1]) * t[4] / 100; };
  const preco = t => { const d = CAT.get(t[0]); return round(d.preco * (.6 + .4 * t[4] / 100) * (t[7] ? 1.2 : 1) / 10) * 10; };
  const precoTirar = t => max(150, round(preco(t) * .4 / 10) * 10);
  const padrao = (d, r) => [d, r, 0, r != 11 ? 0 : String(d).startsWith('bar') ? 60 : ARQUIVO[d] ? 40 : 0, 100, 0, 90, 0];
  const pacote = id => { const p = PACOTES.find(q => q[0] == id); return p && { id, nome: p[1], preco: p[2], itens: p[3].map(([d, r, s, y]) => { const t = padrao(d, r); if (s) t[4] = s; if (y != null) t[3] = y; return t; }) }; };
  // cabe junto com o que a pessoa já tem?
  function cabe(l, novas) {
    if (l.length + novas.length > LIMITE) return `Você pode ter no máximo ${LIMITE} tatuagens. Remova alguma.`;
    for (const n of novas) if (l.filter(q => q[1] == n[1]).length + novas.filter(q => q[1] == n[1]).length > POR_REGIAO) return `${REGIOES[n[1]][0]}: no máximo ${POR_REGIAO} tatuagens no mesmo lugar.`;
    return '';
  }
  // ---------- servidor ----------
  function monta(X) {
    const { noPt, ok, no, mostra, pagaQ, falta, log, rs } = X;
    const porta = (J, a) => { if (!noPt(J, a.pt, 'tatuagem', 10)) return 'Chegue perto da cadeira do estúdio de tatuagem.'; if (J.serv) return 'Saia do serviço antes de fazer tatuagem.'; if (J.caido || J.alg) return 'Você não consegue agora.'; return ''; };
    const cobra = (J, a, v, nome) => { if (!pagaQ(J, v)) return 'Dinheiro insuficiente. ' + falta(J, v); X.lucro(X.pts.get(a.pt), v, nome, J.p.cpf); return ''; };
    const grava = (J, l) => { J.p.ap = { ...J.p.ap, tats: l }; J.sujo = 1; mostra(J); };
    return { acoes: {
      tatuar(J, a) {
        const m = porta(J, a); if (m) return no(m);
        const l = lista(J.p.ap), pc = typeof a.pacote == 'string' ? pacote(a.pacote) : null;
        let novas, v, nome;
        if (pc) { novas = pc.itens; v = pc.preco; nome = 'Composição ' + pc.nome; }
        else { const t = valida(a.t); if (!t) return no('Essa tatuagem não está disponível.'); novas = [t]; v = preco(t); nome = 'Tatuagem ' + CAT.get(t[0]).nome; }
        const e = cabe(l, novas) || cobra(J, a, v, nome); if (e) return no(e);
        grava(J, [...l, ...novas]); log('compra', `${nome} por ${rs(v)}`, J);
        return ok(nome + ' pronta. Ficou bom!');
      },
      tirarTatu(J, a) {
        const m = porta(J, a); if (m) return no(m);
        const l = lista(J.p.ap); if (!inteiro(a.i, 0, l.length - 1)) return no('Tatuagem não encontrada.');
        const t = l[a.i], v = precoTirar(t), e = cobra(J, a, v, 'Remoção de tatuagem'); if (e) return no(e);
        grava(J, l.filter((_, k) => k != a.i)); log('compra', `remoção de ${CAT.get(t[0]).nome} por ${rs(v)}`, J);
        return ok('Tatuagem removida.');
      },
    } };
  }
  return { REGIOES, R, ESTILOS, CAT, PACOTES, LIMITE, POR_REGIAO, valida, lista, largura, preco, precoTirar, padrao, pacote, cabe, monta };
})();
if (typeof module !== 'undefined') module.exports = TATUAGENS;
