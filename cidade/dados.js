// RIO DA SERRA: dados editáveis do mapa. Metros. X cresce para leste, Z cresce para sul, 0 a 5800.
const DADOS = {
  lado: 5800, semente: 1907,
  // contorno da ilha (curva fechada)
  costa: [[1480, 700], [1700, 560], [1960, 610], [2160, 430], [2480, 520], [2700, 690], [2940, 560], [3200, 400], [3560, 470], [3760, 660], [4020, 640], [4330, 720], [4560, 1010], [4600, 1250], [4820, 1360], [5060, 1640], [5000, 1960], [4990, 2260], [5240, 2480], [5340, 2800], [5130, 3060], [5160, 3360], [5060, 3700], [4880, 3920], [4940, 4240], [4900, 4560], [4680, 4800], [4560, 5060], [4240, 5200], [3960, 5330], [3690, 5280], [3590, 5130], [3668, 4930], [3640, 4650], [3612, 4350], [3600, 4080], [3500, 3830], [3290, 3690], [2960, 3650], [2620, 3690], [2380, 3790], [2250, 4000], [2230, 4300], [2290, 4560], [2215, 4800], [2250, 5000], [2040, 5230], [1760, 5120], [1500, 5240], [1210, 5030], [1170, 4790], [930, 4600], [950, 4270], [690, 4010], [720, 3700], [510, 3420], [590, 3080], [670, 2800], [460, 2500], [480, 2180], [720, 1980], [700, 1660], [930, 1440], [1040, 1130], [1310, 960]],
  ilhotas: [[3010, 5330, 95, 34], [5420, 4720, 70, 26], [380, 1180, 80, 40], [5380, 1130, 60, 22], [2840, 5480, 45, 15]], // x, z, raio, altura
  // rios: x, z, nível da água, meia largura
  rios: {
    norte: [[2420, 1060, 150, 5], [2520, 1270, 104, 6], [2590, 1480, 66, 7], [2660, 1760, 30, 9], [2700, 2030, 13, 11], [2680, 2300, 6, 13], [2650, 2560, 3.4, 15], [2790, 2860, 1.5, 18]],
    oeste: [[1110, 2570, 30, 5], [1260, 2490, 17, 7], [1430, 2500, 10, 9], [1640, 2480, 7, 11], [1880, 2570, 5, 12], [2160, 2660, 3.4, 14], [2480, 2740, 2.2, 16], [2790, 2860, 1.5, 18]],
    foz: [[2790, 2860, 1.5, 20], [2860, 3080, .9, 24], [2890, 3320, .5, 28], [2935, 3560, .2, 36], [2950, 3760, 0, 60]],
  },
  // serras (mata, sem casas): x, z, raio, altura
  serras: [[1800, 1190, 570, 390], [1330, 1390, 460, 300], [2150, 980, 420, 250], [3020, 1080, 540, 420], [3560, 1000, 470, 340], [3950, 1370, 520, 300], [4380, 1480, 380, 190], [950, 1780, 360, 210], [960, 2690, 260, 120], [3230, 1330, 330, 210], [1560, 1120, 420, 260], [900, 3560, 210, 60], [4960, 3560, 200, 50], [4560, 3930, 250, 90], [3730, 5190, 130, 26], [1950, 4980, 190, 40]],
  // comunidades: centro do morro, raio, altura, destaque = vista de comparação
  // grupo: morros vizinhos com o mesmo grupo formam uma favela só, com casas também no vão entre eles
  // o jeito de cada uma: marco = construção no alto do morro, pin = parte das casas com reboco pintado (o resto é tijolo e chapisco), cores = tintas mais usadas, festa = bandeirinhas nas ruas
  comunidades: [
    { nome: 'Morro da Alvorada', grupo: 'Complexo da Alvorada', x: 2232, z: 2096, r: 278, h: 140, tom: 0, marco: 'caixa', pin: 0.3, festa: 1, cores: ['#d9a05a', '#c96a45', '#e6cf9c', '#d98f5c', '#b8694a', '#ead9b4'], destaque: 1 },
    { nome: 'Alto do Ipê', x: 3600, z: 1742, r: 280, h: 155, tom: 1, marco: 'ipe', pin: 0.62, festa: 0, cores: ['#e8b93a', '#d9a02e', '#8fae5c', '#f0d98a', '#6f9a58', '#e9e2c4'] },
    { nome: 'Morro do Cruzeiro', x: 3652, z: 2596, r: 260, h: 126, tom: 2, marco: 'cruzeiro', pin: 0.5, festa: 0, cores: ['#f0ece0', '#dfe6ea', '#4f7fae', '#e9dcc3', '#b9c7d6', '#f4f1e8'], destaque: 1 },
    { nome: 'Vila Esperança', x: 4506, z: 2215, r: 290, h: 152, tom: 3, marco: 'capela', pin: 0.95, festa: 1, cores: ['#e05a8a', '#2fa7a0', '#f0b72e', '#e8743a', '#5a8fd0', '#8a5fc0', '#7fbf4f'] },
    { nome: 'Pedra Lisa', x: 4496, z: 3240, r: 252, h: 114, tom: 4, marco: 'pedra', pin: 0.14, festa: 0, cores: ['#b8b4aa', '#a3724e', '#c9c2b2', '#8f8a80'] },
    { nome: 'Morro da Vigia', x: 4404, z: 4440, r: 252, h: 118, tom: 5, marco: 'torre', pin: 0.42, festa: 0, cores: ['#c4472f', '#d9723a', '#8f2f26', '#e6b48a', '#e9dcc3'], destaque: 1 },
    { nome: 'Santa Rita', grupo: 'Complexo Santa Rita', x: 1800, z: 3096, r: 262, h: 123, tom: 6, marco: 'igreja', pin: 0.7, festa: 1, cores: ['#e0a7b4', '#c9b2d9', '#f0e2c8', '#e9c9a8', '#d98fa0', '#f4f0e6'] },
    { nome: 'Morro do Rio', grupo: 'Complexo Santa Rita', x: 1246, z: 3076, r: 246, h: 119, tom: 7, marco: 'reservatorio', pin: 0.5, festa: 0, cores: ['#4f9a8a', '#6fae9c', '#3f7f8f', '#cfe0d4', '#8fb8a0'] },
    { nome: 'Vila dos Pescadores', x: 1470, z: 4340, r: 268, h: 114, tom: 8, marco: 'barco', pin: 0.82, festa: 0, cores: ['#2f9aa8', '#f4f1e8', '#e8846a', '#2f5a8a', '#7fc3c9', '#f0d9a0'], destaque: 1 },
    { nome: 'Céu Aberto', grupo: 'Complexo da Alvorada', x: 1752, z: 2042, r: 272, h: 155, tom: 9, marco: 'laje', pin: 0.36, festa: 1, cores: ['#7fb2d9', '#e6ecf0', '#5f8fc0', '#d9cbb0', '#a9c4d9'] },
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
for (const f of DADOS.favelas) { f.x = f.morros.reduce((s, c) => s + c.x, 0) / f.morros.length; f.z = f.morros.reduce((s, c) => s + c.z, 0) / f.morros.length; f.r = Math.max(...f.morros.map(c => c.r + Math.hypot(c.x - f.x, c.z - f.z))); f.dono = f.morros.find(c => c.destaque) || f.morros[0]; }
if (typeof module !== 'undefined') module.exports = DADOS;
