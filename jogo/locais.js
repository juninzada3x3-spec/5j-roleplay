// Lugares novos da 1.48 (Palácio Municipal por dentro, emissora, telões): só números, iguais no servidor e na tela.
// Tudo no espaço do prédio: x para o lado, z para a frente, y do piso. pts(praca) devolve os pontos já no mundo.
//
// PALÁCIO (jogo/palacio.js desenha com estas medidas). Andares em 0, 4,6 e 9,2; telhado das alas em 14,5. Salão: x ±7,85, z −26,3 a −10,9, com
// a cúpula aberta por dentro. Alas: x ±8,15 a ±24,7, z −26,7 a −10,3. Quem chega pela praça (+z) vê a ala oeste (x negativo) à esquerda.
//   térreo   oeste: sala de segurança (frente, ao lado do salão) | armário da segurança (canto da frente) | garagem de 4 vagas (fundo, portões para a avenida) | escada reservada
//            leste: sala de imprensa (frente) | atendimento (fundo) | escada dos andares
//   1º andar oeste: gabinete oval (frente) | antessala (fundo)          leste: sala de reuniões (frente) | secretaria (fundo)
//   2º andar oeste: salão de recepções                                 leste: duas salas administrativas (frente) | antessala (fundo)
//   telhado  oeste: heliponto, com a saída da escada reservada
// A escadaria do salão sobe ao 1º andar; a escada da ala leste serve os três andares; a reservada vai da garagem ao heliponto.
//
// TV 5J (jogo/estudio.js): terreno gramado vazio ao lado da passarela do parque, com frente para a Rua Centro, a 300 m da praça. Prédio: x ±12,5, z −10,6 a 9,4.
//   recepção x −12,2 a 0, z 3,3 a 9,1 | redação x −12,2 a 0, z −10,3 a 3 | estúdio x 0,3 a 12,2, z −5,6 a 9,1 (pé-direito duplo) | sala de controle x 0,3 a 12,2, z −10,3 a −5,8
//   na frente, as vagas da imprensa; atrás, no chão, o heliponto.
var LOCAIS5J = (() => {
  const { sin, cos, PI } = Math, noMundo = ([x, y, z, g], a, h, b) => [x + a * cos(g) + b * sin(g), y + h, z - a * sin(g) + b * cos(g)], noLote = ([x, y, z, g], X, Y, Z) => [(X - x) * cos(g) - (Z - z) * sin(g), Y - y, (X - x) * sin(g) + (Z - z) * cos(g)];
  // origem do palácio em relação à praça: PLANTA.prefeitura usa u = -14 como eixo do salão
  const palacio = praca => { const [x, , z] = noMundo(praca, -14, 0, 0); return [x, praca[1], z, praca[3]]; };
  const A1 = 4.6, A2 = 9.2, TET = 14.5, MP = PI / 2;
  // [tipo, x, z, altura do piso, giro, extras] no espaço do palácio. giro: para onde a pessoa (ou a frente do veículo) fica virada; 0 = +z
  const PAL = [
    ['recepcao', 14.2, -22.3, 0, PI],
    ['imprensa', 22.55, -15.1, .2, -MP],
    ['segCentral', -13.2, -12.5, 0, PI],
    ['govArmario', -21.3, -12.9, 0, 0],
    ['govPatio', -14.73, -18, 0, PI],
    ['patioVaga', -19.66, -23.1, 0, PI, { vg: 1 }], ['patioVaga', -16.38, -23.1, 0, PI, { vg: 2 }], ['patioVaga', -13.09, -23.1, 0, PI, { vg: 3 }], ['patioVaga', -10.1, -23.1, 0, PI, { vg: 4 }],
    ['gabinete', -15.1, -11.95, A1, PI],
    ['reuniao', 10.2, -15.2, A1, MP],
    ['admGov', 12.2, -15.2, A2, 0], ['admGov', 20.7, -15.2, A2, 0],
    ['govHeli', -15.2, -22.3, TET, PI]
  ];
  // salas com porta controlada: a caixa vai de parede a parede. z: a palavra que o servidor põe em JOGO.E.gov.ac
  const ZONAS = [
    { z: 'seguranca', n: 'Sala de segurança', x0: -17.6, z0: -15.6, x1: -8.15, z1: -10.3, y0: -.3, y1: 4.4 },
    { z: 'armario', n: 'Armário da segurança', x0: -24.7, z0: -15.6, x1: -17.8, z1: -10.3, y0: -.3, y1: 4.4 },
    { z: 'garagem', n: 'Garagem oficial', x0: -21.3, z0: -26.7, x1: -8.15, z1: -15.8, y0: -.3, y1: 4.4 },
    { z: 'gabinete', n: 'Gabinete do prefeito', x0: -22.6, z0: -20.4, x1: -10.2, z1: -10.3, y0: 4.4, y1: 9 },
    { z: 'reuniao', n: 'Sala de reuniões', x0: 8.15, z0: -20, x1: 24.7, z1: -10.3, y0: 4.4, y1: 9 },
    { z: 'admin', n: 'Salas administrativas', x0: 8.15, z0: -20, x1: 24.7, z1: -10.3, y0: 9, y1: 13.7 },
    { z: 'heliponto', n: 'Heliponto do palácio', x0: -25.3, z0: -27.4, x1: -10, z1: -17.1, y0: 14.2, y1: 20 }
  ];
  // emissora: pos = [x, y do piso, z, giro] no mundo
  const EMI = { pos: [3518.3, 6.36, 3092.5, .1], pts: [
    ['tvRecepcao', -4.6, 6.3, 0, PI],
    ['tvRedacao', -6.1, -3.8, 0, PI],
    ['tvBancada', 6.25, 5.75, .15, PI],
    ['tvCamera', 2.05, -1.18, 0, .612, { cam: 1 }], ['tvCamera', 6.25, -2.35, 0, 0, { cam: 2 }], ['tvCamera', 10.45, -1.18, 0, -.612, { cam: 3 }],
    ['tvPatio', .4, 12.2, -.14, 0],
    ['patioVaga', 5.2, 13.9, -.17, 0, { vg: 1 }], ['patioVaga', 8.4, 13.9, -.19, 0, { vg: 2 }], ['patioVaga', 11.6, 13.9, -.4, 0, { vg: 3 }], ['patioVaga', -11.2, 14.2, -.14, 0, { vg: 4, grande: 1 }],
    ['tvHeli', -1.5, -21.5, .02, PI]
  ] };
  // televisores e telões. x, y, z = meio da imagem (já na frente da moldura); ry = para onde a imagem olha (0 = +z); w × h em metros, sempre 16:9.
  // p: 'pal' e 'emi' no espaço do prédio; 'rua' no mundo. A moldura é de quem fez o prédio; a imagem é de jogo/telas.js.
  const tela = (id, p, x, y, z, ry, w, tipo = 'tv', n) => ({ id, p, x, y, z, ry, w, h: +(w * 9 / 16).toFixed(3), tipo, ...(n ? { n } : {}) });
  const TELAS_ = [
    tela('pal-imprensa1', 'pal', 24.58, 2.35, -19.0, -MP, 1.6), tela('pal-imprensa2', 'pal', 24.58, 2.35, -11.2, -MP, 1.6),
    tela('pal-atendimento', 'pal', 14.2, 2.45, -26.6, 0, 2.2),
    tela('pal-seguranca', 'pal', -13.2, 2.35, -15.5, 0, 2.4),
    tela('pal-antessala', 'pal', -21.2, 6.7, -23.6, MP, 2),
    tela('pal-reuniao', 'pal', 8.27, 6.75, -15.2, MP, 3.2),
    tela('emi-recepcao', 'emi', -.1, 2.15, 6.2, -MP, 2.2),
    tela('emi-redacao1', 'emi', -12.1, 2.35, -6.6, MP, 2), tela('emi-redacao2', 'emi', -12.1, 2.35, -1, MP, 2),
    tela('emi-controle', 'emi', 6.25, 2.05, -10.18, 0, 2.6), tela('emi-controle2', 'emi', 3.5, 2.05, -10.18, 0, 1.7), tela('emi-controle3', 'emi', 9, 2.05, -10.18, 0, 1.7),
    tela('emi-cenario', 'emi', 6.25, 2.3, 8.05, PI, 3.6),
    tela('emi-fachada', 'emi', 6.25, 3.1, 9.62, 0, 6.4, 'telao'),
    tela('rua-praca', 'rua', 3221.81, 10.92, 3267.98, .1 + MP, 8, 'telao', 'Praça central'),
    tela('rua-orla', 'rua', 3681, 8.4, 4365.5, MP, 7.2, 'telao', 'Orla'),
    tela('rua-shopping', 'rua', 3456.6, 11.28, 3194.41, .09, 6.4, 'telao', 'Centro comercial')
  ];
  const pts = praca => { const r = [], n = {}; const poe = (o, pre, lugar, l) => { for (const [t, a, b, h = 0, g = 0, e = {}] of l) { const [x, y, z] = noMundo(o, a, h, b); n[pre + t] = (n[pre + t] || 0) + 1; r.push({ ...e, id: pre + ':' + t + n[pre + t], n: -1, k: pre, t, lugar, x, y: y + .12, z, ry: o[3] + g }); } }; poe(palacio(praca), 'pal', 'Prefeitura', PAL); if (EMI.pos) poe(EMI.pos, 'emi', 'TV 5J', EMI.pts); return r; };
  return { noMundo, noLote, palacio, PAL, ZONAS, EMI, TELAS: TELAS_, pts };
})();
if (typeof module !== 'undefined') module.exports = LOCAIS5J;
// registros que as telas preenchem (vazios no servidor)
var USA5J = {}, FONE5J = [];
