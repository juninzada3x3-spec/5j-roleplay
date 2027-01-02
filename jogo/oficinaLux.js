// OFICINA DE LUXO (1.50): o lado de dentro da oficina principal (ponto com luxo: 1). A casca e o pátio são de predios.js (oficinaLux), o portão é de
// portoes.js e o motor do salão é saloes.js. Espaço do lote: x para o lado, z para a rua. Um galpão só, com mezanino em cima da faixa do fundo.
// Os boxes continuam onde sempre foram (x -7,6, 0 e 7,6, z 1,2): o conserto e a personalização não mudam.
var OFICINALUX = (() => {
  const L = { x: 13.3, z0: -11.2, z1: 6.25, H: 8.5, A: 4.8, borda: -4.8, esc: { x: 12.35, w: 1.7, z0: .9, z1: -4.8, n: 27 }, boxes: [-7.6, 0, 7.6], portao: { x: -.4, w: 21.2, h: 4.2 }, porta: { x: 11.8, w: 1.9 }, salas: [[-13.3, -8, 'dono'], [-8, -3.4, 'adm'], [-3.4, 2.4, 'reuniao'], [2.4, 6.4, 'descanso'], [6.4, 13.3, 'lounge']] };
  if (typeof SALOES === 'undefined') return { L };
  const S = SALOES, { M, em, cx, Q, cil, torno, haste, ob, bx, chao, teto, parede, sofa, poltronaEx, cadeira, mesaG, mesinha, estante, vasinho, planta, computador, monitor, telefone, pasta, quadro, moldTela, caixa, muro, lance, balaustrada } = S, { PI } = Math, MP = PI / 2;
  const PAR = M.liso('#1b1c21', .6), PAR2 = M.liso('#2a2c33', .5), ACO = M.ACO, PRETO = M.PRETO, VERM = M.liso('#b8141c', .3), LEDB = M.led('#f2f7ff', 2.2), LEDR = M.led('#ff3b1f', 2), LEDA = M.led('#19b7ff', 2), PISO = MODELOS.K.mt(30, '#090a0d', .04, 0, 0) /* preto polido liso: a superfície 30 reflete */, OURO = M.OURO, VID = M.VID;
  const { x: X, z0, z1, H, A, borda, esc } = L, PT = L.porta, PG = L.portao;
  // ---------- casca ----------
  const casco = () => { chao(-X, X, z0, z1, PISO, .025); teto(-X, X, z0, z1, M.liso('#101115', .8), H);
    parede('x', -X, 1, z0, z1, 0, H, [], PAR); parede('x', X, -1, z0, z1, 0, H, [], PAR); parede('z', z0, 1, -X, X, 0, H, [], PAR);
    parede('z', z1, -1, -X, X, 0, H, [[PG.x - PG.w / 2, PG.x + PG.w / 2, 0, PG.h], [PT.x - PT.w / 2, PT.x + PT.w / 2, 0, 2.5]], PAR);
    // LED geométrico no teto: uma fileira de losangos e hexágonos sobre cada box e o friso em volta
    for (const bxx of L.boxes) { for (const [r, n, y, m] of [[2.5, 6, H - .06, LEDB], [1.5, 6, H - .07, bxx < 0 ? LEDR : bxx > 0 ? LEDA : LEDB]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; haste([bxx + Math.cos(a) * r, y, 1 + Math.sin(a) * r], [bxx + Math.cos(b) * r, y, 1 + Math.sin(b) * r], .045, m, 5); } }
    for (const s of [-1, 1]) { ob(s * (X - .03), 4.35, (z0 + z1) / 2, .04, .05, z1 - z0 - .4, s < 0 ? LEDR : LEDA, 0); ob(0, H - .25, s < 0 ? z0 + .04 : z1 - .04, X * 2 - .4, .06, .04, LEDB, 0); }
    // faixas do piso em volta de cada box
    for (const [i, bxx] of L.boxes.entries()) { const m = [LEDR, LEDB, LEDA][i]; for (const s of [-1, 1]) { ob(bxx + s * 2.35, .027, 1.1, .06, .006, 5.6, m, 0); ob(bxx, .027, 1.1 + s * 2.8, 4.76, .006, .06, m, 0); } } };
  // ---------- térreo: boxes com elevador de duas colunas, carrinho de ferramentas e alinhamento ----------
  const boxes = () => { for (const [i, x] of L.boxes.entries()) { for (const s of [-1, 1]) { bx(x + s * 1.9, 0, 1.1, .26, 3.1, .34, i == 1 ? M.liso('#d9dcde', .2) : VERM); ob(x + s * 1.76, .5, 1.1, .1, .18, .46, ACO, .02); ob(x + s * 1.9, 3.1, 1.1, .34, .1, .42, PRETO, .02); for (const q of [-1, 1]) { haste([x + s * 1.76, .09, 1.1 + q * .16], [x + s * .95, .07, 1.1 + q * 1.15], .05, PRETO, 8); cil(x + s * .95, .03, 1.1 + q * 1.15, .09, .05, PRETO, { n: 12 }); } S.solido(x + s * 1.9, 0, 1.1, .3, 3.1, .4); }
        haste([x - 1.9, 3.18, 1.1], [x + 1.9, 3.18, 1.1], .05, ACO, 8);
        em(x - 2.05, 0, -1.35, MP, () => { ob(0, .16, 0, .75, .85, .46, i == 2 ? M.liso('#1d5fbf', .25) : VERM, .03); for (let k = 0; k < 4; k++) ob(0, .28 + k * .17, .236, .64, .02, .01, M.CROMO, 0); for (const a of [-.3, .3]) for (const b of [-.17, .17]) cil(a, .03, b, .05, .12, PRETO, { n: 8 }); S.solido(0, 0, 0, .8, 1, .5); }); }
    // alinhamento no box 3: rampas no piso e a coluna com as câmeras e a tela
    for (const s of [-1, 1]) ob(7.6 + s * .82, .025, 1.1, .5, .05, 4.6, ACO, .01); em(5.6, 0, -2.6, .5, () => { ob(0, 0, 0, .5, 1.0, .45, PRETO, .03); haste([0, 1, 0], [0, 2.3, 0], .04, ACO, 8); ob(0, 2.3, 0, 1.5, .09, .09, VERM, .01); for (const s of [-1, 1]) ob(s * .72, 2.22, .04, .14, .14, .14, PRETO, .02); monitor(0, 1.02, .02, 0, 'tela1', .62); S.solido(0, 0, 0, .6, 1.4, .5); }); };
  // ---------- faixa do fundo, embaixo do mezanino: pintura, motores, som, balanceamento ----------
  const fundo = () => { const fz = -6.4;
    // cabine de pintura fechada: paredes, vidro na frente, porta e luzes
    for (const [a, b] of [[-13.25, -11.3], [-10.1, -7.6]]) { ob((a + b) / 2, 0, fz, b - a, 1.0, .1, M.BRANCO, .01); ob((a + b) / 2, 1.0, fz, b - a, 2.1, .04, VID, 0); ob((a + b) / 2, 3.1, fz, b - a, .12, .12, ACO, .01); S.solido((a + b) / 2, 0, fz, b - a, 3.2, .12); }
    for (const x of [-13.25, -11.3, -10.1, -7.6]) bx(x, 0, fz, .1, 3.2, .12, ACO); bx(-7.6, 0, (z0 + fz) / 2, .1, 3.2, fz - z0, M.BRANCO); S.solido(-7.6, 0, (z0 + fz) / 2, .14, 3.2, fz - z0); ob(-10.4, 3.18, (z0 + fz) / 2, 5.6, .08, fz - z0, M.BRANCO, .01);
    for (const x of [-12.4, -10.4, -8.4]) ob(x, 3.12, -8.8, .35, .04, 3.6, LEDB, 0); em(-12.4, 0, -10.2, 0, () => { ob(0, 0, 0, .9, .8, .6, ACO, .03); cil(0, .8, 0, .22, .5, VERM, { n: 16 }); S.solido(0, 0, 0, .9, 1.3, .6); });
    // motores: bancada comprida, painel de ferramentas, dois motores em cavaletes e o compressor
    ob(-4.2, 0, z0 + .45, 6, .9, .7, PAR2, .02); ob(-4.2, .9, z0 + .45, 6.1, .06, .76, ACO, .01); S.solido(-4.2, 0, z0 + .45, 6.1, .96, .76); for (let i = 0; i < 7; i++) { ob(-6.8 + i * .86, .12, z0 + .81, .76, .68, .02, i % 3 ? PAR : VERM, .01); ob(-6.8 + i * .86, .7, z0 + .83, .44, .02, .02, M.CROMO, 0); }
    ob(-4.2, 1.4, z0 + .05, 6, 1.5, .04, PAR2, .01); for (let i = 0; i < 17; i++) { const x = -7 + i * .35; i % 3 ? haste([x, 1.6 + (i % 4) * .08, z0 + .1], [x, 2.15 + (i % 5) * .1, z0 + .1], .014 + (i % 3) * .004, M.CROMO, 6) : ob(x, 1.7, z0 + .1, .1, .32, .04, VERM, .01); }
    for (const x of [-5.4, -3.2]) em(x, 0, -8.6, .4, () => { for (const a of [-.35, .35]) haste([a, 0, -.35], [a, .55, 0], .04, VERM, 6), haste([a, 0, .35], [a, .55, 0], .04, VERM, 6); ob(0, .55, 0, .85, .45, .55, ACO, .08); for (let k = 0; k < 4; k++) cil(-.3 + k * .2, 1.0, -.12, .07, .14, PRETO, { n: 10 }), cil(-.3 + k * .2, 1.0, .12, .07, .14, PRETO, { n: 10 }); ob(0, 1.14, 0, .9, .1, .14, VERM, .03); cil(.5, .72, 0, .16, .06, PRETO, { n: 16 }); S.solido(0, 0, 0, 1, 1.2, .8); });
    em(-6.9, 0, -8.2, 0, () => { cil(0, .15, 0, .3, 1.1, VERM, { n: 16 }); ob(0, 1.25, 0, .4, .25, .3, PRETO, .05); S.solido(0, 0, 0, .65, 1.5, .65); });
    // som automotivo: parede de caixas com luz e a bancada de instalação
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -.6 + i * .95, y = .25 + j * 1.15; ob(x, y, z0 + .3, .85, 1.05, .5, PRETO, .04); for (const [h, r] of [[.33, .3], [.82, .13]]) em(x, y + h, z0 + .56, 0, () => { torno(0, 0, 0, [[r, 0], [r * .85, .04], [r * .35, .01], [0, .05]], j ? ACO : M.CROMO, 16); torno(0, -.005, 0, [[r + .035, 0], [r + .01, .02]], i % 2 ? LEDA : LEDR, 16); }, MP); } S.solido(.8, 0, z0 + .3, 3.9, 2.4, .55);
    // balanceamento e estante de rodas
    em(4.2, 0, -9.6, 0, () => { ob(0, 0, 0, .9, 1.0, .7, VERM, .05); ob(0, 1.0, -.2, .9, .45, .18, PRETO, .03); monitor(0, 1.45, -.2, 0, 'tela1', .5); em(.65, .75, .05, 0, () => torno(0, 0, 0, [[.14, -.12], [.3, -.11], [.34, -.06], [.34, .06], [.3, .11], [.14, .12]], PRETO, 20), 0, MP); S.solido(.2, 0, 0, 1.4, 1.1, .75); });
    for (let c = 0; c < 4; c++) for (let l = 0; l < 3; l++) em(6.1 + c * .8, .55 + l * .82, z0 + .35, 0, () => { torno(0, -.11, 0, [[.2, 0], [.33, .02], [.36, .06], [.36, .16], [.33, .2], [.2, .22]], PRETO, 20); cil(0, -.08, 0, .2, .16, c % 2 ? M.CROMO : ACO, { n: 18 }); }, MP);
    for (let l = 0; l < 3; l++) ob(7.3, .14 + l * .82, z0 + .35, 3.4, .04, .5, ACO, .005); S.solido(7.3, 0, z0 + .35, 3.4, 2.5, .55);
    // armários de ferramentas na parede esquerda
    for (let i = 0; i < 6; i++) { const z = -5.6 + i * .68; ob(-X + .3, 0, z, .52, 2.1, .64, i % 2 ? PAR2 : VERM, .02); ob(-X + .575, 1.0, z + .22, .02, .24, .03, M.CROMO, 0); } S.solido(-X + .3, 0, -3.9, .55, 2.2, 4.1);
    for (const x of [-10.4, -4, 2, 8]) ob(x, A - .22, -8.2, .3, .04, 4.6, LEDB, 0); };
  // ---------- recepção e espera ----------
  const recepcao = () => { ob(11.0, 0, 2.1, 1.9, 1.0, .6, M.MARP, .02); ob(11.0, 1.0, 2.1, 2.05, .06, .72, M.MAR, .012); ob(11.0, .14, 2.41, 1.8, .03, .01, LEDR, 0); computador(11.2, 1.06, 2.05, PI, 'tela1', .5); telefone(10.5, 1.06, 2.15, PI); S.solido(11.0, 0, 2.1, 2.0, 1.1, .7);
    sofa(10.5, -1.6, -MP, 2.6, M.COUROP); mesinha(9.35, -1.6, .6, 1.2); S.solido(10.55, 0, -1.6, .9, .8, 2.6); planta(13.0, 5.6, .9); planta(-13, 5.6, .9); sofa(12.75, 4.1, -MP, 2.2, M.COUROP); S.solido(12.8, 0, 4.1, .85, .8, 2.2);
    moldTela && ob(13.26, 1.9, 4.1, .05, 1.0, 1.75, PRETO, .01); ob(13.22, 1.97, 4.1, .01, .86, 1.6, M.led('#2f6fd0', .7), 0); };
  // ---------- mezanino: escada iluminada, passarela com vidro e as salas ----------
  const mezanino = () => { const y = A, sala = -6.0; ob(-.85, y - .24, (z0 + borda) / 2, X * 2 - 1.7, .24, borda - z0, M.liso('#14151a', .4), .01); chao(-X, X - 1.7, z0, borda, M.MADE, y + .005); ob(X - .85, y - .24, (z0 + borda) / 2, 1.7, .24, borda - z0, M.liso('#14151a', .4), .01); chao(X - 1.7, X, z0, borda, M.MADE, y + .005);
    ob(-.85, y - .2, borda + .02, X * 2 - 1.7, .06, .04, LEDR, 0); for (const x of [-7.6, -3.4, 2.4, 6.4]) { bx(x, 0, borda - .12, .16, y - .24, .16, ACO); S.solido(x, 0, borda - .12, .18, y - .24, .18); }
    const vidro = (a, b, z, h = 1.05) => { ob((a + b) / 2, y + .08, z, b - a, h, .03, VID, 0); ob((a + b) / 2, y + h + .08, z, b - a, .05, .07, M.CROMO, .01); for (let k = 0, n = Math.max(1, Math.round((b - a) / 1.6)); k <= n; k++) bx(a + (b - a) * k / n, y, z, .05, h + .1, .05, M.CROMO); };
    vidro(-X, esc.x - esc.w / 2, borda); 
    // divisórias de vidro entre as salas e a frente de cada uma, com o vão da porta
    for (const [a, b, n] of L.salas) { const c = (a + b) / 2, pw = 1.1, pc = n == 'lounge' ? b - 2.3 : b - .75; if (n != 'lounge') for (const [i, j] of [[a, pc - pw / 2], [pc + pw / 2, b]]) { if (j - i < .15) continue; ob((i + j) / 2, y, sala, j - i, 2.6, .03, VID, 0); ob((i + j) / 2, y + 2.6, sala, j - i, .07, .08, ACO, .01); S.solido((i + j) / 2, y, sala, j - i, 2.7, .1); }
      if (b < X - .1) { ob(b, y, (z0 + sala) / 2, .06, 2.7, sala - z0, PAR2, .01); S.solido(b, y, (z0 + sala) / 2, .1, 2.7, sala - z0); } ob(c, H - .08, -8.4, b - a - 1.2, .04, .25, LEDB, 0); ob(c, H - .08, -10.4, b - a - 1.2, .04, .12, LEDA, 0); }
    // escritório do dono: mesa grande, cadeira de couro, poltronas, estante e quadro
    mesaG(-11.0, -9.4, 0, 2.2, 1.0, { y }); S.solido(-11, y, -9.4, 2.2, .8, 1.0); poltronaEx(-11.0, -10.35, 0, M.COUROP, { y }); computador(-11.3, y + .76, -9.45, PI, 'tela1'); telefone(-10.2, y + .76, -9.35, PI); pasta(-10.7, y + .76, -9.2, .3); for (const s of [-1, 1]) cadeira(-11 + s * .7, -8.2, PI, M.COUROV, { y }); estante(-X + .22, -8.8, MP, 2.6, 2.4, { y }); quadro('vista0', -11, y + 2.4, z0 + .03, 0, 1.8, 1.1); vasinho(-9.9, y + .76, -9.6, .3);
    // administração: duas mesas com computador
    for (const x of [-6.9, -4.7]) { ob(x, y + .72, -10.1, 1.5, .05, .7, M.MAD, .01); for (const s of [-1, 1]) ob(x + s * .68, y, -10.1, .06, .72, .6, PRETO, .01); computador(x, y + .77, -10.15, 0, 'tela1'); cadeira(x, -9.25, PI, M.COUROP, { y }); S.solido(x, y, -10.1, 1.5, .8, .7); } for (let i = 0; i < 3; i++) ob(-7.6 + i * .55, y, -6.6, .5, 1.3, .45, ACO, .02);
    // reunião: mesa comprida com seis cadeiras e a tela
    ob(-.5, y + .72, -8.9, 3.2, .06, 1.15, M.MAD, .02); for (const s of [-1, 1]) ob(-.5 + s * 1.2, y, -8.9, .14, .72, .7, PRETO, .02); S.solido(-.5, y, -8.9, 3.2, .8, 1.15); for (const x of [-1.5, -.5, .5]) { cadeira(x, -9.85, 0, M.COUROP, { y }); cadeira(x, -7.95, PI, M.COUROP, { y }); } ob(-.5, y + 1.4, z0 + .05, 2.4, 1.35, .05, PRETO, .01); ob(-.5, y + 1.47, z0 + .085, 2.25, 1.2, .01, M.led('#2f6fd0', .8), 0);
    // descanso: sofá, frigobar e a mesinha
    sofa(4.1, -10.6, 0, 2.6, M.COUROV, { y }); S.solido(4.1, y, -10.65, 2.6, .8, .85); mesinha(4.1, -9.4, 1.1, .6, { y }); ob(5.9, y, -7.4, .55, .9, .55, M.CROMO, .03); ob(5.61, y + .35, -7.4, .02, .35, .04, PRETO, 0); S.solido(5.9, y, -7.4, .6, .95, .6);
    // lounge dos clientes: dois sofás de couro, mesa, televisor e decoração de corrida
    sofa(9.0, -10.6, 0, 3.0, M.COUROP, { y }); sofa(6.95, -8.7, MP, 2.2, M.COUROP, { y }); mesinha(8.9, -9.0, 1.4, .8, { y }); S.solido(9, y, -10.65, 3.0, .8, .85); S.solido(6.9, y, -8.7, .85, .8, 2.2); ob(13.25, y + 1.2, -8.6, .05, 1.35, 2.4, PRETO, .01); ob(13.21, y + 1.27, -8.6, .01, 1.2, 2.24, M.led('#2f6fd0', .8), 0); planta(12.8, -10.6, .9, { y });
    for (const [i, x] of [8.2, 9.4, 10.6].entries()) { em(x, y + 2.35, z0 + .06, 0, () => torno(0, 0, 0, [[.14, 0], [.38, .02], [.42, .07], [.34, .09], [.14, .06]], i == 1 ? M.CROMO : PRETO, 20), MP); }
    // escada iluminada, com corrimão de vidro
    const e = esc; lance(e.x, 0, e.z0, A, e.z1, e.w, e.n, { m: M.liso('#101115', .15), so: 'd' }); for (let i = 1; i < e.n; i++) ob(e.x, i * A / e.n - .012, e.z0 - (i - 1) * (e.z0 - e.z1) / (e.n - 1) + .012, e.w - .1, .018, .012, i % 2 ? LEDB : LEDR, 0);
    const c = e.x - e.w / 2; haste([c, 1.0, e.z0], [c, A + 1.05, e.z1], .035, M.CROMO, 8); for (let i = 0; i <= 6; i++) { const t = i / 6; bx(c, t * A, e.z0 + (e.z1 - e.z0) * t, .04, 1.02, .04, M.CROMO); } };
  // colisão fixa: paredes (com os vãos do portão e da porta), piso de cima, guarda-corpo e escada
  const estrut = col => { col.push(...muro('x', -X - .15, z0 - .3, z1, 0, H, .25), ...muro('x', X + .15, z0 - .3, z1, 0, H, .25), ...muro('z', z0 - .15, -X - .3, X + .3, 0, H, .25)); col.push(...muro('z', z1 + .1, -X - .3, X + .3, 0, H, .2, [[PG.x - PG.w / 2, PG.x + PG.w / 2, 0, PG.h], [PT.x - PT.w / 2, PT.x + PT.w / 2, 0, 2.5]]));
    col.push(caixa(-X, A - .24, z0, X, A, borda), caixa(-X, A, borda - .06, esc.x - esc.w / 2, A + 1.25, borda + .06));
    const e = esc; lance(e.x, 0, e.z0, A, e.z1, e.w, e.n, { so: 'c', col });
    const c = e.x - e.w / 2, n = 10; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; col.push(caixa(c - .05, Math.max(0, a * A - .2), e.z0 + (e.z1 - e.z0) * b, c + .05, b * A + 1.1, e.z0 + (e.z1 - e.z0) * a)); } };
  const gal = { x0: -X, x1: X, z0, z1, y0: 0, y1: H, kLuz: '#eef4ff', amb: ['#dfe6f2', .5], ref: ['#30333c', '#5a6070', '#14151a'],
    luz: [[-5, 7.6, 1, 34, 1.5], [5, 7.6, 1, 34, 1.5], [-6, 4.2, -8.4, 10, .8], [4, 4.2, -8.4, 10, .8], [-8, 7.7, -8.2, 20, 1], [8, 7.7, -8.2, 20, 1]], passos: [casco, boxes, fundo, recepcao, mezanino] };
  const obra = S.obra({ salas: { gal }, estrut, portas: [{ a: 'gal', b: 'fora', e: 'z', p: z1, c: PG.x, w: PG.w, y: 0, h: PG.h, t: 'vao', fora: 1 }, { a: 'gal', b: 'fora', e: 'z', p: z1, c: PT.x, w: PT.w, y: 0, h: 2.5, t: 'vao', fora: 1 }] });
  let w = null;
  const liga = fis => { if (w) return w; const p = DADOS.pontos.find(p => p.luxo && p.t == 'oficina'); if (!p?.pos) return null; const [x, y, z, g] = p.pos; return w = S.poe(obra, [x, y + .11, z, g], fis); };
  return { L, obra, liga, get w() { return w; } };
})();
if (typeof module !== 'undefined') module.exports = OFICINALUX;
