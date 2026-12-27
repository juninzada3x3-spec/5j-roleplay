// RIO DA SERRA: dados editáveis do mapa. Metros. X cresce para leste, Z cresce para sul, 0 a 5800.
if (typeof CONTA === 'undefined') globalThis.CONTA = require('./conta.js'); // contas iguais em todo lugar
const DADOS = {
  lado: 5800, semente: 1907,
  carros: 0, // 1 volta com o trânsito e os carros parados de enfeite. Com 0 a rua é só dos carros dos jogadores
  // contorno da ilha (curva fechada)
  costa: [[1480, 700], [1700, 560], [1960, 610], [2160, 430], [2480, 520], [2700, 690], [2940, 560], [3200, 400], [3560, 470], [3760, 660], [4020, 640], [4330, 720], [4560, 1010], [4600, 1250], [4820, 1360], [5060, 1640], [5000, 1960], [4990, 2260], [5240, 2480], [5340, 2800], [5130, 3060], [5160, 3360], [5060, 3700], [4880, 3920], [4940, 4240], [4900, 4560], [4680, 4800], [4560, 5060], [4240, 5200], [3960, 5330], [3690, 5280], [3590, 5130], [3668, 4930], [3640, 4650], [3612, 4350], [3600, 4080], [3500, 3830], [3290, 3690], [2960, 3650], [2620, 3690], [2380, 3790], [2250, 4000], [2230, 4300], [2290, 4560], [2215, 4800], [2250, 5000], [2040, 5230], [1760, 5120], [1500, 5240], [1210, 5030], [1170, 4790], [930, 4600], [950, 4270], [690, 4010], [720, 3700], [510, 3420], [590, 3080], [670, 2800], [460, 2500], [480, 2180], [720, 1980], [700, 1660], [930, 1440], [1040, 1130], [1310, 960]],
  // ilhas com mansão (jogo/ilhas.js): n nome, x z centro, r raio, h altura do morro de trás, y altura do terreno da casa, g para onde a frente e o píer olham, est jeito da casa, preco
  ilhas: [
    { n: 'Ilha do Sol', x: 3010, z: 5330, r: 108, h: 34, y: 4.6, g: 2.42, est: 0, preco: 35000000 },
    { n: 'Ilha das Palmeiras', x: 5420, z: 4720, r: 90, h: 24, y: 4.6, g: -1.571, est: 1, preco: 24000000 },
    { n: 'Ilha da Lua', x: 380, z: 1180, r: 98, h: 38, y: 5.0, g: 1.28, est: 2, preco: 29000000 },
    { n: 'Ilha do Tesouro', x: 5380, z: 1130, r: 80, h: 20, y: 4.4, g: -1.19, est: 3, preco: 19000000 },
    { n: 'Ilha dos Namorados', x: 2840, z: 5480, r: 72, h: 14, y: 4.2, g: -2.61, est: 4, preco: 15000000 },
  ],
  ILHA: { w: 60, d: 52, praia: 26, px: -4, pier: 42 }, // lote da casa, quanto de praia sobra na frente, onde corre o píer (x do lote) e quanto ele entra no mar
  // rios: x, z, nível da água, meia largura
  rios: {
    norte: [[2420, 1060, 150, 5], [2520, 1270, 104, 6], [2590, 1480, 66, 7], [2660, 1760, 30, 9], [2700, 2030, 13, 11], [2680, 2300, 6, 13], [2650, 2560, 3.4, 15], [2790, 2860, 1.5, 18]],
    oeste: [[1110, 2570, 30, 5], [1260, 2490, 17, 7], [1430, 2500, 10, 9], [1640, 2480, 7, 11], [1880, 2570, 5, 12], [2160, 2660, 3.4, 14], [2480, 2740, 2.2, 16], [2790, 2860, 1.5, 18]],
    foz: [[2790, 2860, 1.5, 20], [2860, 3080, .9, 24], [2890, 3320, .5, 28], [2935, 3560, .2, 36], [2950, 3760, 0, 60]],
  },
  // serras (mata, sem casas): x, z, raio, altura
  serras: [[1800, 1190, 570, 390], [1330, 1390, 460, 300], [2150, 980, 420, 250], [3020, 1080, 540, 420], [3560, 1000, 470, 340], [3950, 1370, 520, 300], [4380, 1480, 380, 190], [950, 1780, 360, 210], [960, 2690, 260, 120], [3230, 1330, 330, 210], [1560, 1120, 420, 260], [900, 3560, 210, 60], [4960, 3560, 200, 50], [4560, 3930, 250, 90], [3730, 5190, 130, 26], [1950, 4980, 190, 40]],
  // colinas suaves dos bairros novos de mansão: x, z, raio em x, raio em z, altura
  colinas: [[1500, 1840, 205, 235, 24], [2330, 1795, 225, 165, 26]],
  // rua de entrada dos bairros novos que não encostam sozinhos em uma via
  entradas: [{ n: 'Rua Alto da Boa Vista', p: [[1238, 1950], [1300, 1950], [1400, 1938], [1510, 1950], [1640, 1960]] }],
  // comunidades: centro do morro, raio, altura, destaque = vista de comparação
  // grupo: morros vizinhos com o mesmo grupo formam uma favela só, com casas também no vão entre eles
  // o jeito de cada uma: marco = construção no alto do morro, pin = parte das casas com reboco pintado (o resto é tijolo e chapisco), cores = tintas mais usadas, festa = bandeirinhas nas ruas
  comunidades: [
    { nome: 'Morro da Alvorada', grupo: 'Complexo da Alvorada', x: 2118, z: 2112, r: 145, h: 74, tom: 0, marco: 'caixa', pin: 0.3, festa: 1, cores: ['#d9a05a', '#c96a45', '#e6cf9c', '#d98f5c', '#b8694a', '#ead9b4'], destaque: 1 },
    { nome: 'Alto do Ipê', x: 3600, z: 1742, r: 146, h: 82, tom: 1, marco: 'ipe', pin: 0.62, festa: 0, cores: ['#e8b93a', '#d9a02e', '#8fae5c', '#f0d98a', '#6f9a58', '#e9e2c4'] },
    { nome: 'Morro do Cruzeiro', x: 3652, z: 2596, r: 135, h: 67, tom: 2, marco: 'cruzeiro', pin: 0.5, festa: 0, cores: ['#f0ece0', '#dfe6ea', '#4f7fae', '#e9dcc3', '#b9c7d6', '#f4f1e8'], destaque: 1 },
    { nome: 'Vila Esperança', x: 4506, z: 2215, r: 151, h: 81, tom: 3, marco: 'capela', pin: 0.95, festa: 1, cores: ['#e05a8a', '#2fa7a0', '#f0b72e', '#e8743a', '#5a8fd0', '#8a5fc0', '#7fbf4f'] },
    { nome: 'Pedra Lisa', x: 4496, z: 3240, r: 131, h: 60, tom: 4, marco: 'pedra', pin: 0.14, festa: 0, cores: ['#b8b4aa', '#a3724e', '#c9c2b2', '#8f8a80'] },
    { nome: 'Morro da Vigia', x: 4404, z: 4440, r: 131, h: 63, tom: 5, marco: 'torre', pin: 0.42, festa: 0, cores: ['#c4472f', '#d9723a', '#8f2f26', '#e6b48a', '#e9dcc3'], destaque: 1 },
    { nome: 'Santa Rita', grupo: 'Complexo Santa Rita', x: 1684, z: 3046, r: 136, h: 65, tom: 6, marco: 'igreja', pin: 0.7, festa: 1, cores: ['#e0a7b4', '#c9b2d9', '#f0e2c8', '#e9c9a8', '#d98fa0', '#f4f0e6'] },
    { nome: 'Morro do Rio', grupo: 'Complexo Santa Rita', x: 1342, z: 3132, r: 128, h: 63, tom: 7, marco: 'reservatorio', pin: 0.5, festa: 0, cores: ['#4f9a8a', '#6fae9c', '#3f7f8f', '#cfe0d4', '#8fb8a0'] },
    { nome: 'Vila dos Pescadores', x: 1470, z: 4340, r: 139, h: 60, tom: 8, marco: 'barco', pin: 0.82, festa: 0, cores: ['#2f9aa8', '#f4f1e8', '#e8846a', '#2f5a8a', '#7fc3c9', '#f0d9a0'], destaque: 1 },
    { nome: 'Céu Aberto', grupo: 'Complexo da Alvorada', x: 1858, z: 2076, r: 141, h: 82, tom: 9, marco: 'laje', pin: 0.36, festa: 1, cores: ['#7fb2d9', '#e6ecf0', '#5f8fc0', '#d9cbb0', '#a9c4d9'] },
  ],
  // vias principais. t: av (avenida), rua, estrada. camada 1 = elevada
  vias: [
    // o trecho da orla e do porto é desenhado à mão; o resto acompanha a costa a ~115 m da água
    { n: 'Estrada Costeira', t: 'estrada', fechada: 1, contorno: 115, p: [[4130, 5060], [3960, 5080], [3830, 4980], [3752, 4800], [3728, 4600], [3706, 4350], [3694, 4080], [3610, 3830], [3400, 3610], [3120, 3530], [2760, 3530], [2540, 3575], [2300, 3690], [2130, 3860], [2095, 4060], [2095, 4300], [2145, 4560], [2095, 4800], [2090, 4980], [1980, 5080]] },
    { n: 'Avenida Central', t: 'av', p: [[840, 3740], [1150, 3640], [1500, 3660], [1850, 3640], [2150, 3530], [2450, 3370], [2720, 3280], [3020, 3250], [3300, 3222], [3600, 3192], [3830, 3140], [4080, 2990], [4400, 2920], [4760, 2930], [5080, 2990]] },
    { n: 'Avenida do Vale', t: 'av', p: [[3236, 3545], [3205, 3231], [3180, 2980], [3170, 2880], [3130, 2550], [3090, 2230], [3060, 2020]] },
    { n: 'Avenida da Serra', t: 'av', p: [[575, 2290], [980, 2330], [1330, 2350], [1700, 2350], [2020, 2420], [2360, 2450], [2560, 2430], [2790, 2380], [3090, 2230], [3330, 2140], [3580, 2120], [3820, 2130], [4030, 2060], [4250, 1920], [4560, 1890], [4890, 1800]] },
    { n: 'Avenida Leste', t: 'av', p: [[4030, 2060], [4050, 2450], [4070, 2750], [4080, 2990], [4080, 3300], [4085, 3600], [4070, 4000], [4080, 4300], [4090, 4600], [4120, 4860], [4130, 5060]] },
    { n: 'Avenida Marginal', t: 'av', p: [[2450, 3370], [2420, 3100], [2370, 2860], [2340, 2650], [2360, 2450]] },
    { n: 'Rua do Mercado', t: 'rua', p: [[1500, 3660], [1500, 3380], [1510, 3100], [1540, 2800], [1590, 2590], [1620, 2350]] },
    { n: 'Avenida Sul', t: 'av', p: [[1850, 3640], [1830, 3980], [1830, 4300], [1850, 4600], [1880, 5010]] },
    { n: 'Estrada do Farolzinho', t: 'estrada', p: [[3960, 5080], [3850, 5200], [3740, 5240], [3650, 5190], [3655, 5090], [3730, 5030], [3830, 4980]] },
    { n: 'Estrada da Serra Leste', t: 'estrada', p: [[3060, 2020], [3130, 1850], [3190, 1700], [3080, 1550], [2880, 1440], [2720, 1370], [2650, 1220], [2640, 1040], [2680, 920], [2700, 808]] },
    { n: 'Estrada da Cachoeira', t: 'estrada', p: [[2560, 2430], [2580, 2240], [2585, 2000], [2530, 1790], [2420, 1650], [2240, 1600], [2060, 1625], [1960, 1600], [1800, 1560], [1620, 1580], [1460, 1660], [1320, 1800], [1230, 1960], [1190, 2140], [1180, 2338]] },
    { n: 'Avenida da Travessia', t: 'viaduto', camada: 1, p: [[4080, 4300], [3950, 4302], [3706, 4305], [3400, 4305], [2900, 4300], [2400, 4295], [2095, 4297], [1960, 4298], [1830, 4300]] },
  ],
  // estradas que o programa traça sozinho pelo relevo: de, por, até
  serranas: [
    { n: 'Estrada do Mirante', de: [4480, 1890], por: [], ate: [4300, 860] },
  ],
  // bairros: centro, meia largura, meia altura, ângulo, quadra (u, v), tipo
  bairros: [
    // nobres: ruas largas em curva leve (onda) e um lote de mansão atrás do outro; nada de prédio ou casa comum aqui
    { n: 'Vale Imperial', x: 930, z: 2290, a: 440, b: 230, g: .05, u: 172, v: 116, ov: 40, onda: 12, k: 'nobre' },
    { n: 'Jardim da Serra', x: 2985, z: 1730, a: 235, b: 165, g: -.12, u: 166, v: 116, onda: 10, k: 'nobre' },
    { n: 'Ponta das Palmeiras', x: 1520, z: 4915, a: 300, b: 200, g: .06, u: 166, v: 116, onda: 12, k: 'nobre' },
    { n: 'Costa Dourada', x: 4390, z: 4940, a: 280, b: 190, g: -.3, u: 166, v: 116, onda: 12, k: 'nobre' },
    { n: 'Alto do Mirante', x: 4870, z: 1640, a: 170, b: 330, g: -.1, u: 116, v: 160, onda: 9, k: 'nobre' },
    { n: 'Enseada Real', x: 4180, z: 830, a: 340, b: 160, g: .2, u: 166, v: 116, onda: 10, k: 'nobre' },
    // centro: quadras retas iguais, alinhadas com a Avenida Central e a Avenida do Vale (ou, ov = onde as avenidas cruzam)
    { n: 'Centro', x: 3280, z: 3270, a: 340, b: 290, g: -.1, u: 110, v: 80, ou: -70.7, ov: -46.3, k: 'centro' },
    { n: 'Zona Portuária', x: 2440, z: 3340, a: 400, b: 330, g: -.3, u: 120, v: 84, k: 'porto' },
    { n: 'Vale', x: 3060, z: 2700, a: 330, b: 560, g: .1, u: 100, v: 76, k: 'predios' },
    { n: 'Jardim do Leste', x: 3900, z: 3420, a: 420, b: 420, g: .02, u: 104, v: 72, k: 'predios' },
    { n: 'Praia do Farol', x: 3950, z: 4480, a: 300, b: 560, g: .035, u: 88, v: 70, k: 'casas' },
    { n: 'Costa Leste', x: 4880, z: 2900, a: 240, b: 900, g: -.12, u: 92, v: 74, k: 'casas' },
    { n: 'Vila Operária', x: 1950, z: 3640, a: 560, b: 250, g: .02, u: 100, v: 72, k: 'casas' },
    { n: 'Entre Rios', x: 2450, z: 2640, a: 420, b: 170, g: .14, u: 92, v: 70, k: 'casas' },
    { n: 'Beira-Serra', x: 1400, z: 2600, a: 560, b: 200, g: .03, u: 98, v: 74, k: 'casas' },
    { n: 'Península', x: 1930, z: 4400, a: 330, b: 720, g: .03, u: 90, v: 74, k: 'casas' },
    { n: 'Praia Oeste', x: 900, z: 3900, a: 420, b: 700, g: -.42, u: 92, v: 74, k: 'casas' },
    { n: 'Baixada', x: 2080, z: 2560, a: 330, b: 110, g: .16, u: 94, v: 70, k: 'casas' },
    { n: 'Alto Leste', x: 4350, z: 2790, a: 330, b: 110, g: 0, u: 96, v: 70, k: 'casas' },
    { n: 'Laranjal', x: 4330, z: 3790, a: 250, b: 220, g: .05, u: 92, v: 72, k: 'casas' },
    { n: 'Contraforte', x: 3560, z: 2062, a: 700, b: 62, g: 0, u: 104, v: 72, k: 'casas' },
    // bairros novos, na terra que as favelas deixaram livre. novo = construídos depois de todos os outros, com sorteio próprio: o que já existia não sai do lugar
    { n: 'Alto da Boa Vista', x: 1495, z: 1845, a: 275, b: 210, g: .04, u: 128, v: 104, onda: 11, k: 'nobre', novo: 1 },
    { n: 'Colina das Águas', x: 2330, z: 1795, a: 205, b: 150, g: -.08, u: 124, v: 100, onda: 10, k: 'nobre', novo: 1 },
    { n: 'Jardim Alvorada', x: 2425, z: 2215, a: 140, b: 175, g: .03, u: 92, v: 70, k: 'casas', novo: 1 },
    { n: 'Jardim Cruzeiro', x: 3745, z: 2520, a: 312, b: 340, g: .03, u: 94, v: 72, k: 'casas', novo: 1 },
    { n: 'Vila das Flores', x: 4335, z: 2380, a: 296, b: 240, g: .02, u: 94, v: 72, k: 'casas', novo: 1 },
    { n: 'Vila Nova', x: 2110, z: 2960, a: 240, b: 200, g: -.12, u: 94, v: 72, k: 'casas', novo: 1 },
    { n: 'Jardim da Costa', x: 4655, z: 4330, a: 140, b: 290, g: .02, u: 92, v: 72, k: 'casas', novo: 1 },
  ],
  // praça central: x, z, ângulo, largura e fundo; ocupa uma quadra inteira ao lado do cruzamento das avenidas
  praca: { n: 'Praça da Matriz', x: 3263.7, z: 3265.3, g: .1, w: 88, d: 60 },
  // terrenos reservados (sem ruas dentro): x, z, meia largura, meia profundidade
  reservas: [[2900, 2010, 130, 120], [3480, 2985, 130, 85]],
  // pontos da cidade: o programa acha um lote na rua mais próxima. w = frente, d = fundo
  pontos: [
    { k: 'estadio', n: 'Estádio da Serra', x: 2900, z: 2010, w: 210, d: 180, fixo: 1 },
    { k: 'parque', n: 'Parque da Baixada', x: 3480, z: 2985, w: 240, d: 150, fixo: 1 },
    { k: 'shopping', n: 'Centro Comercial', x: 3420, z: 3330, w: 66, d: 52 },
    { k: 'hospital', n: 'Hospital Municipal', x: 3920, z: 3080, w: 58, d: 42 },
    { k: 'mercado', n: 'Mercado Municipal', x: 2640, z: 3440, w: 52, d: 38 },
    { k: 'rodoviaria', n: 'Rodoviária', x: 2130, z: 3600, w: 64, d: 42 },
    { k: 'cassino', n: 'Cassino Maré Alta', x: 3760, z: 4720, w: 38, d: 32 },
    { k: 'cassino', n: 'Cassino Imperial', x: 3150, z: 3360, w: 38, d: 32 },
    { k: 'boate', n: 'Boate Neblina', x: 3740, z: 4140, w: 22, d: 26 },
    { k: 'boate', n: 'Boate Cais 9', x: 2500, z: 3520, w: 24, d: 26 },
    { k: 'oficina', n: 'Oficina do Vale', x: 3010, z: 2520, w: 24, d: 22 },
    { k: 'oficina', n: 'Oficina Península', x: 1900, z: 4460, w: 24, d: 22 },
    { k: 'oficina', n: 'Oficina Beira-Rio', x: 1700, z: 2700, w: 24, d: 22 },
  ],
  porto: { x0: 2390, x1: 2720, z0: 3640, z1: 3800, y: 3.1 },
  farol: [3712, 5168],
  mirantes: [{ n: 'Mirante da Serra', x: 2700, z: 1400 }, { n: 'Mirante do Cruzeiro', x: 3652, z: 2596 }, { n: 'Mirante da Ponta', x: 3800, z: 5215 }, { n: 'Mirante Oeste', x: 1400, z: 1800 }],
  // orla da Praia do Farol: reta de (x,z) norte até sul, na borda do mar
  orla: { z0: 3990, z1: 4870, viaduto: 4305, pier: 4440 },
  sol: { azimute: 262, altura: 17 }, // graus; azimute medido do norte para leste
};
// favelas como aparecem no mapa: cada morro sozinho, ou o complexo inteiro quando há grupo
DADOS.favelas = []; for (const c of DADOS.comunidades) { const n = c.grupo || c.nome; let f = DADOS.favelas.find(q => q.nome == n); if (!f) DADOS.favelas.push(f = { nome: n, morros: [], destaque: 0 }); f.morros.push(c); c.favela = f; if (c.destaque) f.destaque = 1; }
for (const f of DADOS.favelas) { f.x = f.morros.reduce((s, c) => s + c.x, 0) / f.morros.length; f.z = f.morros.reduce((s, c) => s + c.z, 0) / f.morros.length; f.r = Math.max(...f.morros.map(c => c.r + CONTA.hypot(c.x - f.x, c.z - f.z))); f.dono = f.morros.find(c => c.destaque) || f.morros[0]; }
// país que cada favela representa. cores: tintas das casas; fita: bandeirinhas, escadarias e muros; pin: parte das casas pintada; obra: construção típica no alto do morro
DADOS.paises = {
  japao: { n: 'Japão', cores: ['#f4f2ec', '#c8202a', '#e9e4da', '#d95a52', '#f0d3d8', '#e2a5b2'], fita: ['#d8202c', '#f7f6f2'], obra: 'torii' },
  africa: { n: 'África do Sul', cores: ['#1f8a4a', '#f0b81c', '#d9442a', '#2a4fa0', '#f4f1e6', '#e07a2a'], fita: ['#0f7a48', '#ffb81c', '#de3831', '#f7f6f2', '#1f3a93', '#17181b'], obra: 'baoba' },
  eua: { n: 'Estados Unidos', cores: ['#2a4a8a', '#f4f4f0', '#c23a3a', '#dfe6ee', '#4a6ab0', '#e9c4bc'], fita: ['#b8202e', '#f7f6f2', '#24407f'], obra: 'liberdade' },
  portugal: { n: 'Portugal', cores: ['#1f7a3a', '#c8262a', '#f0c81c', '#f4f1e8', '#2f6fb0', '#e9efe4'], fita: ['#0b6b34', '#d9202a', '#ffd21c'], obra: 'galo' },
  turquia: { n: 'Turquia', cores: ['#c8202a', '#f4f1ea', '#d9564a', '#e9e2d6', '#a81a22', '#f0d0c4'], fita: ['#e01a24', '#f7f6f2'], obra: 'baloes' },
  brasil: { n: 'Brasil', cores: ['#2f9a4a', '#f2c81c', '#2a5fb0', '#f4f1e4', '#7fc06a', '#f0dd7a'], fita: ['#0a8f3c', '#f7d417', '#1c3f94', '#f7f6f2'], obra: 'bola' },
  alemanha: { n: 'Alemanha', cores: ['#3a3a3e', '#c8202a', '#e8b81c', '#f0e6c8', '#9a2a22', '#d9a62a'], fita: ['#17181b', '#d4121c', '#ffcc1c'], obra: 'portao' },
  israel: { n: 'Israel', cores: ['#2f6fd0', '#f4f6f8', '#8fb8e8', '#e9eef5', '#1f4fa8', '#dfe7f2'], fita: ['#1f56c0', '#f7f8fa'], obra: 'farol' },
  argentina: { n: 'Argentina', cores: ['#8fbfe8', '#f4f6f8'], fita: ['#74acdf', '#f7f8fa', '#f6b40e'] }, franca: { n: 'França', cores: ['#24407f', '#f4f4f0'], fita: ['#1f3f94', '#f7f6f2', '#d9202a'] },
};
for (const [n, pais, pin] of [['Complexo da Alvorada', 'japao', .62], ['Alto do Ipê', 'africa', .8], ['Morro do Cruzeiro', 'eua', .66], ['Vila Esperança', 'portugal', .9], ['Pedra Lisa', 'turquia', .5], ['Morro da Vigia', 'brasil', .7], ['Complexo Santa Rita', 'alemanha', .72], ['Vila dos Pescadores', 'israel', .88]]) { const f = DADOS.favelas.find(q => q.nome == n), P = DADOS.paises[pais]; f.pais = pais; f.fita = P.fita; for (const c of f.morros) { c.cores = P.cores; c.pin = pin; c.festa = 1; } f.dono.obra = P.obra; }
// bandeiras em formas simples, numa caixa de 3 x 2 com y para cima, da de baixo para a de cima: [cor, pontos], sempre em leque a partir do primeiro ponto
DADOS.bandeira = (() => {
  const { cos, sin, PI, hypot, max, min } = CONTA, T = PI * 2, R = (k, x0, y0, x1, y1) => [k, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], D = (k, x, y, r, n = 22, a = 0, b = T) => [k, Array.from({ length: n + (b < T ? 1 : 0) }, (_, i) => [x + cos(a + (b - a) * i / n) * r, y + sin(a + (b - a) * i / n) * r])];
  const E = (k, x, y, r, g = PI / 2, n = 5, q = .382) => [k, [[x, y], ...Array.from({ length: n * 2 + 1 }, (_, i) => { const a = g + i / n * PI, d = i % 2 ? r * q : r; return [x + cos(a) * d, y + sin(a) * d]; })]], L = (k, a, b, w) => { const d = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / d * w / 2, v = (b[0] - a[0]) / d * w / 2; return [k, [[a[0] - u, a[1] - v], [b[0] - u, b[1] - v], [b[0] + u, b[1] + v], [a[0] + u, a[1] + v]]]; };
  // recorta um polígono convexo na faixa x0..x1, y0..y1
  const corta = (p, x0, y0, x1, y1) => { for (const [e, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[e] - v) * s, db = (b[e] - v) * s; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } p = o; if (p.length < 3) return null; } return p; };
  const F = {
    japao: () => [R('#f7f6f2', 0, 0, 3, 2), D('#d8202c', 1.5, 1, .6, 30)],
    alemanha: () => [R('#ffcc1c', 0, 0, 3, .667), R('#d4121c', 0, .667, 3, 1.333), R('#17181b', 0, 1.333, 3, 2)],
    franca: () => [R('#1f3f94', 0, 0, 1, 2), R('#f7f6f2', 1, 0, 2, 2), R('#d9202a', 2, 0, 3, 2)],
    argentina: () => [R('#f7f8fa', 0, .66, 3, 1.34), R('#74acdf', 0, 0, 3, .667), R('#74acdf', 0, 1.333, 3, 2), E('#f6b40e', 1.5, 1, .30, 0, 16, .60), D('#f6b40e', 1.5, 1, .17, 18), D('#d98a0c', 1.5, 1, .12, 14), D('#f6b40e', 1.5, 1, .10, 14)],
    turquia: () => [R('#e01a24', 0, 0, 3, 2), D('#f7f6f2', 1.02, 1, .50, 28), D('#e01a24', 1.145, 1, .40, 28), E('#f7f6f2', 1.66, 1, .25, PI)],
    israel: () => { const l = [R('#f7f8fa', 0, 0, 3, 2), R('#1f56c0', 0, .20, 3, .50), R('#1f56c0', 0, 1.50, 3, 1.80)]; for (const g of [PI / 2, -PI / 2]) for (let i = 0; i < 3; i++) { const p = a => [1.5 + cos(g + a * T / 3) * .40, 1 + sin(g + a * T / 3) * .40]; l.push(L('#1f56c0', p(i), p(i + 1), .068)); } return l; },
    brasil: () => { const l = [R('#0a8f3c', 0, 0, 3, 2), ['#f7d417', [[.255, 1], [1.5, .17], [2.745, 1], [1.5, 1.83]]], D('#1c3f94', 1.5, 1, .525, 28)], g = t => { const x = -.505 + 1.01 * t, y = .205 - (x + .525) * (x + .525) * .31; return [1.5 + x, 1 + y]; }; for (let i = 0; i < 6; i++) { const a = g(i / 6), b = g((i + 1) / 6), lim = p => { const d = hypot(p[0] - 1.5, p[1] - 1); return d > .52 ? [1.5 + (p[0] - 1.5) * .52 / d, 1 + (p[1] - 1) * .52 / d] : p; }; l.push(['#f7f6f2', [lim([a[0], a[1] - .085]), lim([b[0], b[1] - .085]), lim(b), lim(a)]]); } return l; },
    portugal: () => [R('#0b6b34', 0, 0, 1.2, 2), R('#d9202a', 1.2, 0, 3, 2), D('#ffd21c', 1.2, 1, .52, 28), D('#0b6b34', 1.2, 1, .44, 14, PI / 2, PI * 1.5), D('#d9202a', 1.2, 1, .44, 14, -PI / 2, PI / 2), L('#ffd21c', [.72, .84], [1.68, 1.16], .07), L('#ffd21c', [.72, 1.16], [1.68, .84], .07), ['#f7f6f2', [[1.2, .60], [1.45, .78], [1.48, 1.36], [.92, 1.36], [.95, .78]]], ['#d9202a', [[1.2, .65], [1.41, .80], [1.44, 1.32], [.96, 1.32], [.99, .80]]], ['#f7f6f2', [[1.2, .76], [1.33, .87], [1.35, 1.20], [1.05, 1.20], [1.07, .87]]], ...[[1.2, 1.12], [1.12, 1.01], [1.2, 1.01], [1.28, 1.01], [1.2, .90]].map(q => R('#1f3f94', q[0] - .028, q[1] - .04, q[0] + .028, q[1] + .04))],
    eua: s => { const l = [R('#b8202e', 0, 0, 3, 2)]; for (let i = 0; i < 6; i++) l.push(R('#f7f6f2', 0, (i * 2 + 1) * 2 / 13, 3, (i * 2 + 2) * 2 / 13)); l.push(R('#24407f', 0, 2 - 14 / 13, 1.2, 2)); const nl = s ? 4 : 9; for (let j = 0; j < nl; j++) for (let i = 0; i < (s ? 5 : j % 2 ? 5 : 6); i++) { const x = s ? .15 + i * .225 : .1 + i * .2 + (j % 2) * .1, y = 2 - 14 / 13 + (j + (s ? .65 : 1)) * (14 / 13) / (s ? 4.3 : 10); l.push(E('#f7f6f2', x, y, s ? .075 : .048)); } return l; },
    africa: () => { const t = d => [[0, 2 - d / .83205], [0, d / .83205], [1.5 - d / .5547, 1]], b = (k, h) => { const q = h / .83205, X = 1.5 + (q - h) * 1.5; return [[k, [[-.6, 2.4 - q], [1.5 - q * .6, 1 - q * .6], [X, 1 + h], [-.6, 2.4 + q]]], [k, [[-.6, -.4 - q], [X, 1 - h], [1.5 - q * .6, 1 + q * .6], [-.6, -.4 + q]]], [k, [[1.2, 1 - h], [3, 1 - h], [3, 1 + h], [1.2, 1 + h]]]]; }; return [R('#1f3a93', 0, 0, 3, 1), R('#de3831', 0, 1, 3, 2), ...b('#f7f6f2', .333), ['#ffb81c', t(.2)], ['#17181b', t(.333)], ...b('#0f7a48', .2)]; },
  };
  const feitas = {}, B = (pais, simples) => { const k = pais + (simples ? '1' : ''); return feitas[k] || (feitas[k] = F[pais](simples).map(([c, p]) => { const fora = p.some(q => q[0] < -1e-6 || q[0] > 3 + 1e-6 || q[1] < -1e-6 || q[1] > 2 + 1e-6); return [c, fora ? corta(p, 0, 0, 3, 2) : p]; }).filter(q => q[1])); };
  B.corta = corta; return B;
})();
// lote de cada ilha: o centro fica perto da praia da frente, com o morro atrás. mar = distância do centro do lote até a água, no rumo do píer
for (const i of DADOS.ilhas) { const I = DADOS.ILHA, f = i.r - I.praia - I.d / 2; i.lx = +(i.x + CONTA.sin(i.g) * f).toFixed(2); i.lz = +(i.z + CONTA.cos(i.g) * f).toFixed(2); i.mar = I.d / 2 + I.praia; } DADOS.ilhotas = DADOS.ilhas.map(i => [i.x, i.z, i.r, i.h]);
if (typeof module !== 'undefined') module.exports = DADOS;
