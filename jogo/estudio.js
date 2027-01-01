// Emissora TV 5J: prédio, recepção, redação, estúdio, sala de controle, pátio da imprensa e heliponto. Medidas no começo de jogo/locais.js; frente em +z.
// As peças e o jeito de montar vêm de publicos.js: a casca (parede, piso, colisão) entra quando alguém chega a 600 m, os móveis nascem aos poucos a 150 m e vão embora longe.
// Nada é criado antes disso: PUBLICOS só é lido na primeira vez.
var ESTUDIO = (() => {
  const T = 'tv5j', PERTO = 600, SOME = 560, LETRAS = ['TV 5J', 'Redação', 'Estúdio', 'Controle', 'Imprensa', 'Recepção'], E = LOCAIS5J.EMI.pos;
  // luz fixa do chão à noite, assada no mapa de luz junto com a das lojas (mundo.js): [x, z, raio, força]
  const LUZ = [[-5.6, 12.6, 9, .8], [6.4, 13.4, 10, .75], [-1.5, -21.5, 8.5, .6], [-2.6, -13, 5, .6], [-6, 6.2, 8, .9], [-6, -3.6, 9.5, .9], [6.2, 2, 10, .9], [6.2, -8, 6.5, .9]].map(([x, z, r, f]) => { const p = LOCAIS5J.noMundo(E, x, .1, z); return [p[0], p[1], p[2], r, f]; });
  // chão do pátio: um plano só, um pouco acima da terra, da altura da calçada na rua até quase a da porta
  const IX = -.0052, IZ = -.0095, yp = (x, z) => -.17 + IX * x + IZ * (z - 20.37);
  let g = null, pronto = 0;
  function prepara() {
    if (pronto) return; pronto = 1; const KIT = PUBLICOS.KIT, P = PUBLICOS.PECA, K = MODELOS.K, TELAS = LOCAIS5J.TELAS.filter(q => q.p == 'emi'), PTS = LOCAIS5J.EMI.pts;
    const { P0, bx, ob, fofo, so, L, em, Q, pano, torno, cil, disco, esfera, tubo, haste, curva, deitado, predio, passo, copia, cr, letra, tema, helipontoD, BR, CZ, CZE, INOX, MADC, CROMO, PRETO, PRETOB, INT, PISO, CONC, PAR, LED, TAB } = KIT, { mesa, papel, vaso, armAlto, estanteA, lixo, extintor, relogio, quadro, agua, ar, canteiro, sofaP } = P, { PI, sin, cos, min, max, abs, round, hypot, atan2 } = Math, TAU = PI * 2, H9 = PI / 2;
    const AZ = '#16223f', VM = '#c8141c', CREME = '#f1eee6', MARINHO = cr(AZ, .35), VERM = cr(VM, .35), GRAF = cr('#23272e', .45), FOSCO = cr('#16181c', .8), TELA = cr('#0a0b0e', .4), FIOV = LED('#ff4148'), FIOB = LED('#eaf3ff');
    PLANTA.PUB[T] = { dentro: [[-12.4, -10.5, 12.4, 9.3, 7]] };
    // ---------- peças da emissora ----------
    // moldura de uma tela de LOCAIS5J.TELAS: a imagem de telas.js fica no plano z = 0 dela. prof = até a parede. A base do grupo fica 10 cm acima do chão do lugar
    const moldura = (id, prof, b = .05, k = PRETO, dy = 0) => { const q = TELAS.find(t => t.id == id), w = q.w, h = q.h; em(q.x, q.y - .1 - h / 2 - dy, q.z, q.ry, () => { bx(0, 0, -.012 - (prof - .012) / 2, w, h, prof - .012, TELA, { sem: 'tbldk' }); for (const s of [-1, 1]) bx(s * (w / 2 + b / 2), -b, (.016 - prof) / 2, b, h + b * 2, prof + .016, k, { sem: 'k' }); for (const y of [-b, h]) bx(0, y, (.016 - prof) / 2, w, b, prof + .016, k, { sem: 'kld' }); }); };
    // monitor desligado: tela preta com brilho. y = base do pé
    const monitor = (x, y, z, ry, w = .56) => em(x, y, z, ry, () => copia('tvm' + w, () => { const h = w * .58; bx(0, 0, -.02, w * .38, .012, .16, PRETO); bx(0, .01, -.045, .045, .14, .03, PRETO); ob(0, .11, -.02, w, h, .035, PRETO, .006); bx(0, .125, -.001, w - .03, h - .03, .004, TELA, { sem: 'k' }); }));
    const painelM = (x, y, z, ry, w, h) => em(x, y, z, ry, () => { bx(0, 0, -.03, w, h, .06, PRETO, { sem: 'k' }); bx(0, .025, .001, w - .05, h - .05, .004, TELA, { sem: 'k' }); });
    const teclado = (x, y, z, ry) => em(x, y, z, ry, () => copia('tecl', () => { bx(0, 0, 0, .43, .018, .14, FOSCO); bx(0, .018, 0, .40, .006, .115, cr('#3a3f46', .6)); ob(.31, 0, 0, .06, .028, .10, PRETOB, .01); }));
    // cadeira de escritório em que dá para sentar
    const cadeira = (x, z, ry, k = '#23272c') => em(x, 0, z, ry, () => { K.uso('banco', 0, 0, .02, .50); P.cadE(0, 0, 0, k); });
    const poltrona = (x, z, ry, k) => em(x, 0, z, ry, () => { K.uso('banco', 0, 0, .05, .43); const t = INT(k); fofo(0, .14, .02, .58, .29, .62, t, .05); em(0, .36, -.27, 0, () => fofo(0, 0, 0, .74, .50, .15, t, .06), -.16); for (const s of [-1, 1]) fofo(s * .36, .14, .02, .13, .46, .68, t, .05, { n: 1 }); for (const a of [-.3, .3]) for (const b of [-.25, .27]) bx(a, 0, b, .04, .15, .04, MADC); so(0, 0, 0, .84, .80, .76); });
    const mesinha = (x, z, w = 1, d = .55, ry = 0) => em(x, 0, z, ry, () => { ob(0, .33, 0, w, .045, d, MADC, .012); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(a * (w / 2 - .07), 0, b * (d / 2 - .07), .04, .33, .04, PRETO); papel(.1, 0, .376, 2); so(0, 0, 0, w, .38, d); });
    // posto de trabalho: mesa, dois monitores desligados e cadeira. Quem senta fica de frente para +z
    const posto = (x, z, ry, k) => em(x, 0, z, ry, () => { mesa(0, 0, 0, 1.52, .72, MADC, { gav: 1 }); monitor(-.14, .755, .12, PI); monitor(.47, .755, .10, PI + .25, .5); teclado(-.12, .757, -.17, PI); papel(-.55, -.08, .757, 2); cadeira(0, -.80, 0, k); });
    // câmera de estúdio em pedestal: a pessoa fica na origem olhando para +z; a lente termina 93 cm à frente, a 1,5 m do chão (é dali que telas.js e emissoraV.js filmam)
    const cameraE = n => { const C = cr('#2b2f35', .45), Z_ = .62; copia('camE', () => {
      for (let i = 0; i < 3; i++) em(0, 0, Z_, i / 3 * TAU + PI / 3, () => { ob(0, .07, .17, .11, .07, .34, C, .02); cil(0, 0, .31, .05, .11, PRETO, { n: 12 }); }); cil(0, .06, Z_, .15, .10, C, { n: 18 }); cil(0, .16, Z_, .085, .62, CZ, { n: 16 }); cil(0, .78, Z_, .062, .42, CROMO, { n: 16 }); torno(0, .98, Z_, [[.27, 0], [.285, .014], [.27, .028]], PRETO, 24); for (let i = 0; i < 3; i++) em(0, .985, Z_, i * TAU / 3, () => bx(.135, 0, 0, .27, .016, .02, PRETO));
      ob(0, 1.20, Z_, .20, .07, .22, PRETO, .015); ob(0, 1.27, Z_ - .02, .26, .30, .40, C, .03); ob(0, 1.57, Z_ - .04, .07, .04, .26, PRETO, .01); bx(0, 1.63, Z_ - .04, .05, .03, .30, PRETO); for (const s of [-.14, .08]) bx(0, 1.55, Z_ + s, .03, .09, .03, PRETO); em(0, 1.43, Z_ + .18, 0, () => { torno(0, 0, 0, [[0, 0], [.075, 0], [.075, .05], [.062, .055], [.062, .11], [.07, .115], [.07, .128]], PRETOB, 20); }, H9); // corpo e lente
      em(0, 1.56, Z_ - .25, PI, () => { bx(0, 0, -.02, .22, .15, .05, PRETO); bx(0, .012, .006, .195, .125, .004, PRETOB, { sem: 'k' }); }, -.12); for (const s of [-1, 1]) { haste([s * .12, 1.24, Z_ - .08], [s * .24, 1.10, Z_ - .40], .012, CROMO, 6); haste([s * .24, 1.10, Z_ - .40], [s * .24, 1.10, Z_ - .30], .018, PRETO, 7); } so(0, 0, Z_, .46, 1.62, .46); });
      letra(String(n), .134, 1.34, Z_ - .02, .14, '#ffffff', { ry: H9 }); letra(String(n), -.134, 1.34, Z_ - .02, .14, '#ffffff', { ry: -H9 }); };
    // refletor pendurado na grade, apontado para (ax, ay, az)
    const refletor = (x, y, z, ax, ay, az, k = '#fff3dc') => { haste([x, y, z], [x, y - .26, z], .016, PRETO, 6); const dx = ax - x, dy = ay - y + .4, dz = az - z, ry = atan2(dx, dz), in_ = atan2(-dy, hypot(dx, dz)); em(x, y - .38, z, ry, () => em(0, 0, 0, 0, () => copia('refl' + k, () => { ob(0, -.13, -.05, .26, .26, .34, FOSCO, .02); disco0(k); for (const s of [-1, 1]) { em(s * .135, 0, .135, 0, () => bx(s * .05, -.11, 0, .10, .22, .008, PRETO), 0, 0); } bx(0, .135, .17, .22, .008, .10, PRETO); for (const s of [-1, 1]) bx(s * .145, -.02, -.05, .012, .20, .03, CZ); }), in_)); };
    const disco0 = k => em(0, 0, .125, 0, () => { disco(0, 0, 0, .105, LED(k), 18); }, H9);
    const abajur = (x, y, z, w, d, k = '#f6f8ff') => { ob(x, y, z, w, .07, d, FOSCO, .01); bx(x, y - .010, z, w - .10, .012, d - .10, LED(k), { sem: 't' }); for (const s of [-1, 1]) haste([x + s * w * .35, y + .07, z], [x + s * w * .35, 5.66, z], .008, CZE, 4); };
    // ---------- pátio, calçada e heliponto ----------
    const noChao = (x0, z0, x1, z1, dy, k) => Q([x0, yp(x0, z1) + dy, z1], [x1, yp(x1, z1) + dy, z1], [x1, yp(x1, z0) + dy, z0], [x0, yp(x0, z0) + dy, z0], k), linha = (x, z, w, d) => noChao(x - w / 2, z - d / 2, x + w / 2, z + d / 2, .012, cr('#f2f0ea', .8));
    const escrito = (t, x, z, h, w) => em(x, yp(x, z) + .014, z, 0, () => letra(t, 0, 0, 0, h, '#f2f0ea', { max: w }), -H9 - IZ, -IX);
    function patio() { const x0 = -13.6, x1 = 13.7, z0 = 9.2, z1 = 20.34, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, AS = CONC('#5d6065'), PD = PISO('#b9b5aa', .5), BK = CONC('#a9a69d'), TR = [2.01, 13.93, .78];
      // asfalto com o buraco da árvore que já estava aqui; passeio de pedra até a porta
      for (const [a, b, c, d] of KIT.recorte(x0, x1, z0, z1, [[-7.5, -3.7, z0, z1], [TR[0] - TR[2], TR[0] + TR[2], TR[1] - TR[2], TR[1] + TR[2]]])) noChao(a, c, b, d, 0, AS); noChao(-7.5, z0, -3.7, z1, 0, PD); for (const s of [-7.5, -3.7]) noChao(s - .06, z0 + .2, s + .06, z1, .006, BK);
      em(cx, yp(cx, cz), cz, 0, () => so(0, -1.2, 0, x1 - x0, 1.2, z1 - z0), -IZ, IX);
      for (const [x, s] of [[x0, -1], [x1, 1]]) { const a = [x, yp(x, z0), z0], b = [x, yp(x, z1), z1], A = [x, -1, z0], B = [x, -1, z1]; s > 0 ? Q(B, A, a, b, BK) : Q(A, B, b, a, BK); } Q([x0, -1, z1], [x1, -1, z1], [x1, yp(x1, z1), z1], [x0, yp(x0, z1), z1], BK);
      // canteiro da árvore
      { const [x, z, r] = TR, y = yp(x, z); for (const s of [-1, 1]) { bx(x + s * r, y - .3, z, .14, .52, r * 2 + .14, BK); bx(x, y - .3, z + s * r, r * 2 - .14, .52, .14, BK, { sem: 'ld' }); so(x + s * r, y - .3, z, .14, .52, r * 2 + .14); so(x, y - .3, z + s * r, r * 2, .52, .14); } deitado(x - r + .07, z - r + .07, x + r - .07, z + r - .07, y + .12, 1, cr('#4a3a2a', .95)); }
      // vagas da imprensa: três de carro e uma grande, com a frente para a rua
      const v = PTS.filter(p => p[0] == 'patioVaga'), c3 = v.filter(p => !p[5].grande), gr = v.find(p => p[5].grande), zv = c3[0][2], xs = [c3[0][1] - 1.6, ...c3.map(p => p[1] + 1.6)]; for (const x of xs) linha(x, zv, .11, 5.6); linha((xs[0] + xs[3]) / 2, zv - 2.85, xs[3] - xs[0] + .11, .11); for (const p of c3) escrito('Imprensa', p[1], p[2] + 2.3, .36, 2.3);
      for (const s of [-1, 1]) linha(gr[1] + s * 1.85, gr[2], .11, 6.4); linha(gr[1], gr[2] - 3.25, 3.81, .11); escrito('Imprensa', gr[1], gr[2] + 2.6, .42, 2.9); for (const p of v) { const y = yp(p[1], p[2] - 2.4); ob(p[1], y, p[2] - 2.45, 1.7, .10, .14, cr('#e0b52a', .7), .02); }
      // canteiros na frente dos vidros
      for (const [x, w, n] of [[-9.9, 4, 6], [-1.9, 2.8, 4]]) em(0, yp(x, 10.2) - .02, 0, 0, () => canteiro(x, 10.15, w, .8, n)); }
    function fundos() { const k = CONC('#a5a298'), h = PTS.find(p => p[0] == 'tvHeli'), R = 5.6, y = h[3] + .02; helipontoD(h[1], y - .264, h[2], R, VM); // o topo do heliponto é a altura do ponto
      const z1 = -10.5, z0 = h[2] + R + .3; bx(-2.6, -.5, (z0 + z1) / 2, 2.8, .42, z1 - z0, k, { sem: 'b' }); so(-2.6, -.5, (z0 + z1) / 2, 2.8, .42, z1 - z0); }
    // ---------- prédio ----------
    PUBLICOS.T[T] = () => { const O = KIT.O, t = tema(VM, { fora: PAR('#ece9e1', .1), par: PAR('#efede7'), barra: 0, piso: PISO('#a7abaf', .2), teto: PAR('#f2f1ed'), led: '#f6f9ff', bat: cr('#2b3038', .4), folha: cr('#39414c', .4), esq: cr('#1d2127', .3), cap: cr('#1d2127', .4), cad: '#23272c' }), te = { ...t, fora: cr('#262b34', .5) };
      patio(); fundos();
      // ala baixa: recepção na frente, redação atrás
      predio({ ext: [-12.3, -10.4, .15, 9.2], t, topo: 4.9, telhado: 4.2, sem: { z1: 99 }, faixas: [[3.45, 4.9, MARINHO]], andares: [{ y: 0, h: 3.6, salas: [
        ['Recepção', -12.3, 3.15, .15, 9.2, { cor: 1, piso: PISO('#d8d4ca', .1), semPlaca: 1, f: recepcao }], ['Redação', -12.3, -10.4, .15, 3.15, { piso: TAB('#a98258'), f: redacao }]],
        vaos: [['x', 9.2, -5.6, 3, 'a', { y1: 2.9 }], ['x', 9.2, -9.75, 4.5, 'c', { y1: 3.1 }], ['x', 9.2, -2.05, 3.7, 'c', { y1: 3.1 }], ['z', -12.3, 6.4, 3.8, 'j', { y0: .5, y1: 3.1 }], ['x', 3.15, -8.9, 1.9, 'd', { s: 1 }],
          ['z', .15, 4.1, 1.3, 'p', { s: -1, txt: 'Estúdio' }], ['z', .15, -3, 1.9, 'd', { s: -1, txt: 'Estúdio' }], ['z', .15, -7.4, 1.2, 'p', { s: -1, txt: 'Controle' }], ['x', -10.4, -2.6, 2.4, 'a', { y1: 2.7 }], ['z', -12.3, -3.8, 2.6, 'j', { y0: .9 }], ['x', -10.4, -9.6, 3.4, 'j', { y0: .9 }], ['x', -10.4, -5.9, 2.4, 'j', { y0: .9 }]] }] });
      // torre do estúdio: pé-direito duplo, com a sala de controle no fundo
      predio({ ext: [.15, -10.4, 12.3, 9.2], t: te, topo: 7.9, telhado: 7.1, sem: { 'z-1': 4.2 }, andares: [{ y: 0, salas: [
        ['Estúdio', .15, -5.7, 12.3, 9.2, { h: 6.6, luz: 0, piso: cr('#565c67', .72), par: PAR('#6a7383'), teto: PAR('#3a3f47'), barra: [1.3, cr('#434c5c', .7)], f: estudio }], ['Controle', .15, -10.4, 12.3, -5.7, { h: 3.6, piso: cr('#737a85', .72), par: PAR('#8a929e'), teto: PAR('#c9ccd0'), f: controle }]],
        vaos: [['x', -5.7, 1.5, 1.2, 'p', { s: 1, txt: 'Controle' }], ['x', -5.7, 6.9, 7, 'j', { y0: 1.0, y1: 2.6, nx: 4 }], ['z', .15, 4.1, 1.3, 'x', { y1: 2.15 }], ['z', .15, -3, 1.9, 'x', { y1: 2.2 }], ['z', .15, -7.4, 1.2, 'x', { y1: 2.15 }]] }] });
      // alicerce até a terra, soleiras das duas portas de vidro
      const AL = CONC('#6a6c70'); for (const [x, z, w, d] of [[0, 9.3, 25.06, .26], [0, -10.5, 25.06, .26], [-12.4, -.6, .26, 19.54], [12.4, -.6, .26, 19.54]]) { bx(x, -1, z, w, .995, d, AL, { sem: 'tb' }); so(x, -1, z, w, .995, d); } for (const [x, z, w, d] of [[-5.6, 9.75, 3.6, 1.14], [-2.6, -10.95, 2.8, 1.14]]) { bx(x, -.5, z, w, .533, d, CONC('#b9b5aa'), { sem: 'b' }); so(x, -.5, z, w, .533, d); }
      fachada(); telhados(); };
    function fachada() { const zf = 9.4, q = TELAS.find(t => t.id == 'emi-fachada');
      // marquise da entrada com luz por baixo e a linha vermelha que corre a ala baixa
      ob(-5.6, 3.12, 10.35, 5.2, .22, 1.9, MARINHO, .02); so(-5.6, 3.12, 10.35, 5.2, .22, 1.9); bx(-5.6, 3.108, 10.4, 4.6, .014, .9, LED('#fff6e6'), { sem: 't' }); bx(-5.6, 3.20, 11.305, 5.2, .05, .012, FIOV, { sem: 'k' }); for (const s of [-1, 1]) { bx(-5.6 + s * 2.45, 0, 11.1, .14, 3.12, .14, CROMO, { sem: 'tb' }); so(-5.6 + s * 2.45, -.3, 11.1, .16, 3.4, .16); }
      bx(-6.28, 3.40, zf + .02, 12.44, .07, .04, FIOV, { sem: 'k' }); bx(-12.52, 3.40, -.6, .04, .07, 20, FIOV, { sem: 'd' }); letra('TV 5J', -5.6, 3.82, zf + .024, .72, '#ffffff', { max: 6 });
      // torre: lâminas verticais dos lados do telão, moldura do telão e o letreiro grande
      const lam = cr('#3a4250', .4); for (const [a, b] of [[.2, 2.5], [10.0, 12.3]]) { const n = 7; for (let i = 0; i <= n; i++) bx(a + (b - a) * i / n, .35, zf + .09, .09, 7.2, .18, lam, { sem: 'k' }); for (let i = 0; i < n; i += 3) bx(a + (b - a) * (i + .5) / n, .5, zf + .012, .05, 6.9, .012, FIOB, { sem: 'k' }); }
      moldura('emi-fachada', .22, .22, cr('#0f1115', .35)); ob(q.x, q.y - .1 + q.h / 2 + .22, zf + .26, q.w + .5, .09, .52, GRAF, .015); bx(q.x, q.y - .1 - q.h / 2 - .30, zf + .05, q.w + .44, .05, .05, FIOV, { sem: 'k' });
      letra('TV 5J', q.x, 5.72, zf + .03, 1.62, '#ffffff', { max: 7 }); bx(q.x, 5.52, zf + .03, 5.6, .07, .05, FIOV, { sem: 'k' }); em(-.07, 5.35, -2.2, -H9, () => letra('TV 5J', 0, 0, 0, 1.9, '#ffffff', { max: 9 })); em(6.2, 4.4, -10.62, PI, () => letra('TV 5J', 0, 0, 0, 1.9, '#ffffff', { max: 9 })); }
    function telhados() { // antenas, torre de sinal e máquinas de ar
      const prato = (x, y, z, ry, R) => em(x, y, z, ry, () => { cil(0, 0, 0, R * .32, .12, CZE, { n: 14 }); haste([0, .1, 0], [0, R * .95, -.05], .06, CZE, 8); em(0, R * 1.05, 0, 0, () => { pano(20, 5, (u, v) => { const a = u * TAU, r = v * R; return [cos(a) * r, sin(a) * r, r * r / (R * 2.4)]; }, cr('#eef0f1', .4), { dois: 1 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + H9; haste([cos(a) * R * .96, sin(a) * R * .96, R * .38], [0, 0, R * .85], .014, CZ, 5); } cil(0, -.05, R * .85, .06, .10, PRETO, { n: 10 }); }, -.55); so(0, 0, 0, R, R * 1.6, R); });
      prato(-3.2, 4.22, -7.2, .7, 1.25); prato(-7.2, 4.22, -7.6, .35, .95); prato(2.6, 7.12, -7.8, .5, 1.1);
      em(9.6, 7.1, -7.4, 0, () => { const H = 11, p = (i, y) => { const a = i / 3 * TAU, r = .62 * (1 - y / H * .8); return [cos(a) * r, y, sin(a) * r]; }, k = cr('#d9dcdf', .4); for (let i = 0; i < 3; i++) { haste(p(i, 0), p(i, H), .035, k, 6); for (let j = 0; j < 9; j++) { const a = j * H / 9, b = (j + 1) * H / 9, m = cr(j % 2 ? '#d9dcdf' : VM, .4); haste(p(i, a), p((i + 1) % 3, b), .018, m, 4); haste(p(i, b), p((i + 1) % 3, b), .018, m, 4); } } haste([0, H, 0], [0, H + 1.6, 0], .025, k, 6); cil(0, H + 1.6, 0, .07, .16, LED('#ff3b30'), { n: 10 }); so(0, 0, 0, 1.2, H, 1.2); });
      for (const [x, z] of [[6.2, -3.6], [7.6, -3.6], [6.2, -2.2]]) ar(x, 7.12, z); for (const x of [-10.6, -9.2]) ar(x, 4.22, 1.2); }
    // ---------- por dentro (coordenadas do prédio: desfaz o giro do cômodo) ----------
    const noPredio = (x0, z0, x1, z1, fn) => { em(-(x0 + x1) / 2, 0, -(z0 + z1) / 2, 0, fn); };
    const TV = (id, prof, b) => em(0, -P0, 0, 0, () => moldura(id, prof, b));
    function recepcao() { noPredio(-12.3, 3.15, .15, 9.2, () => {
      // balcão com duas cadeiras e o painel de madeira com a marca
      em(-4.6, 0, 5.22, 0, () => { const w = 3.6; ob(0, 0, 0, w, 1.02, .56, MARINHO, .012); for (let i = 0; i < 17; i++) bx(-w / 2 + .13 + i * (w - .26) / 16, .12, .288, .10, .84, .016, MADC, { sem: 'k' }); bx(0, .05, .285, w - .1, .03, .012, FIOV, { sem: 'k' }); ob(0, 1.02, .02, w + .10, .05, .68, cr('#f4f2ec', .12), .01); ob(0, .72, -.42, w - .2, .04, .46, MADC, .006); so(0, 0, -.10, w, 1.07, .76); for (const s of [-1, 1]) { monitor(s * .85, .76, -.30, PI); teclado(s * .85, .762, -.50, PI); } em(1.45, 1.07, .08, -.2, () => { bx(0, 0, 0, .24, .016, .32, CZE); bx(0, .016, 0, .21, .012, .30, KIT.PAPEL); }); });
      for (const s of [-1, 1]) cadeira(-4.6 + s * .85, 4.05, 0);
      em(-4.6, 0, 3.24, 0, () => { bx(0, 0, .02, 4.4, 3.2, .05, TAB('#7a5230'), { sem: 'kb' }); for (let i = 1; i < 9; i++) bx(-2.2 + i * .489, 0, .047, .02, 3.2, .006, FOSCO, { sem: 'kb' }); letra('TV 5J', 0, 1.72, .056, .78, '#ffffff', { max: 3 }); bx(0, 1.56, .05, 2.5, .035, .014, FIOV, { sem: 'k' }); });
      // espera: dois sofás de frente para a televisão e um canto com poltronas junto do vidro
      bx(-1.9, .002, 7.5, 2.9, .012, 2.5, INT('#6d7684', .95)); sofaP(-2.75, 7.5, H9, 2.2, '#2f3b52'); bx(-9.8, .002, 6.5, 3.7, .012, 3.0, INT('#8d8576', .95)); sofaP(-11.55, 6.5, H9, 2.6, '#c8c1b2'); mesinha(-10.0, 6.5, 1.1, .6, H9); poltrona(-8.45, 5.75, -H9, '#a5352f'); poltrona(-8.45, 7.25, -H9, '#a5352f');
      bx(.02, .5, 7.0, .09, 2.5, 2.9, TAB('#7a5230'), { sem: 'db' }); TV('emi-recepcao', .09); vaso(-11.7, 8.6, 1.3); vaso(-.45, 8.7, 1.2); vaso(-11.7, 3.75, 1.2); agua(-7.0, 3.5, 0); extintor(-11.0, 3.22, 0); relogio(-10.3, 2.5, 3.24, 0); lixo(-6.5, 3.5); }); }
    function redacao() { noPredio(-12.3, -10.4, .15, 3.15, () => {
      for (const x of [-9.3, -7.7, -4.3, -2.7]) { posto(x, -.18, 0); posto(x, .58, PI); bx(x, .76, .20, 1.5, .34, .02, cr('#5b6673', .6)); } for (const x of [-9.3, -7.7]) { posto(x, -8.16, 0); posto(x, -7.40, PI); bx(x, .76, -7.78, 1.5, .34, .02, cr('#5b6673', .6)); }
      // mesa de edição: é aqui que se monta a reportagem, em pé, olhando para os três monitores
      em(-6.1, 0, -4.98, 0, () => { ob(0, .92, 0, 3.0, .045, .86, MADC, .01); for (const s of [-1, 1]) { ob(s * 1.3, 0, 0, .34, .92, .74, GRAF, .01); bx(s * 1.3, .1, .376, .28, .76, .012, cr('#39414c', .4)); } bx(0, .30, -.34, 2.4, .58, .03, GRAF); monitor(-.72, .965, -.14, .18, .66); monitor(0, .965, -.20, 0, .66); monitor(.72, .965, -.14, -.18, .66); teclado(0, .967, .18, 0); em(.55, .967, .2, .1, () => { ob(0, 0, 0, .30, .03, .20, PRETOB, .006); for (let i = 0; i < 8; i++) bx(-.11 + i * .031, .03, .0, .018, .016, .09, CZ); }); papel(-.6, .2, .967, 3); so(0, 0, 0, 3.0, .97, .86); });
      TV('emi-redacao1', .12); TV('emi-redacao2', .12); quadro(-4.6, 1.15, 3.07, PI, 2.8, 1.25, '#b98a56', 11); armAlto(-11.6, 2.8, PI, 1.0); armAlto(-1.0, 2.8, PI, 1.0); estanteA(-11.95, -9.4, H9, 1.5, 3); agua(-4.15, -10.0, 0); vaso(-11.7, 1.3, 1.2); vaso(-.5, -9.8, 1.2); vaso(-.45, .9, 1.1); relogio(-6.2, 2.75, 3.07, PI); extintor(.07, -5.4, -H9); lixo(-6.1, -6.2); lixo(-6.1, .2); }); }
    function controle() { noPredio(.15, -10.4, 12.3, -5.7, () => {
      // parede de monitores: as três telas grandes mostram o que está passando; as pequenas ficam desligadas
      bx(6.25, .78, -10.28, 10.6, 2.44, .08, cr('#39414d', .7), { sem: 'k' }); for (const id of ['emi-controle', 'emi-controle2', 'emi-controle3']) TV(id, .06, .035); for (const x of [1.75, 10.75]) for (const y of [1.06, 1.66, 2.26]) painelM(x, y, -10.20, 0, .92, .54); for (const x of [3.5, 9]) painelM(x, .92, -10.20, 0, .92, .46); bx(6.25, 3.24, -10.2, 10.4, .03, .05, FIOB, { sem: 't' });
      // mesa de corte: tampo inclinado com botões e cursores, e quem opera vê o estúdio pelo vidro de trás
      em(6.25, 0, -8.45, 0, () => { const w = 6.6; ob(0, .70, 0, w, .05, .92, GRAF, .01); for (const s of [-1, 0, 1]) bx(s * (w / 2 - .12), 0, 0, .10, .70, .78, CZE); bx(0, .22, -.36, w - .2, .46, .03, cr('#333a44', .5)); for (const x of [-2.05, 0, 2.05]) em(x, .755, .02, 0, () => { em(0, 0, 0, 0, () => { ob(0, 0, 0, 1.15, .05, .50, PRETO, .01); for (let i = 0; i < 12; i++) { bx(-.50 + i * .09, .05, .12, .012, .004, .17, CZ); bx(-.50 + i * .09, .05, .05 + (i * 7 % 5) * .03, .034, .02, .022, cr('#e8e6df', .5)); for (let j = 0; j < 3; j++) bx(-.50 + i * .09, .05, -.20 + j * .055, .05, .014, .036, cr(['#8f959c', '#8a2a2c', '#5d6a80'][(i + j) % 3], .5)); } }, .10); }); for (const x of [-3.0, -1.03, 1.03, 3.0]) monitor(x, .75, -.24, 0, .5); so(0, 0, 0, w, .80, .92); });
      for (const x of [4.2, 6.25, 8.3]) cadeira(x, -7.52, PI);
      // armários dos equipamentos
      for (const z of [-9.0, -8.25]) em(11.85, 0, z, -H9, () => { ob(0, 0, 0, .66, 2.05, .70, cr('#1c1f23', .4), .01); for (let i = 0; i < 9; i++) { bx(0, .14 + i * .205, .356, .56, .17, .01, cr('#2b3036', .4), { sem: 'k' }); bx(-.16, .20 + i * .205, .364, .16, .04, .006, CZE, { sem: 'k' }); for (let q = 0; q < 3; q++) bx(.10 + q * .05, .22 + i * .205, .363, .018, .012, .004, LED(q + i & 1 ? '#4dff7a' : '#4db4ff'), { sem: 'k' }); } so(0, 0, 0, .66, 2.05, .72); });
      extintor(12.22, -6.6, -H9); lixo(2.4, -8.5); vaso(11.7, -6.3, 1.1); }); }
    function estudio() { noPredio(.15, -5.7, 12.3, 9.2, () => { const B = PTS.find(p => p[0] == 'tvBancada'), bx_ = B[1], PL = cr('#6b7890', .5), CEN = cr('#24407f', .5);
      // tablado
      for (const [x, z, w, d] of [[bx_, 5.65, 7.7, 3.9], [bx_, 7.87, 4.6, .54]]) { ob(x, .001, z, w, .149, d, PL, .006, { sem: 'b' }); so(x, 0, z, w, .15, d); } bx(bx_, .06, 3.695, 7.6, .025, .012, FIOV, { sem: 'f' });
      // cenário: painel do meio com a televisão grande e duas abas abertas, de parede a parede
      bx(bx_, 0, 8.24, 4.7, 4.3, .16, CEN, { sem: 'b' }); so(bx_, 0, 8.24, 4.7, 4.3, .2); TV('emi-cenario', .06, .07); for (const s of [-1, 1]) { bx(bx_ + s * 2.16, .15, 8.155, .05, 4.05, .014, FIOB, { sem: 'f' }); bx(bx_ + s * 2.28, .15, 8.155, .03, 4.05, .014, FIOV, { sem: 'f' }); } bx(bx_, 4.02, 8.155, 3.6, .04, .014, FIOV, { sem: 'f' }); bx(bx_, .55, 8.155, 3.6, .04, .014, FIOB, { sem: 'f' });
      for (const s of [-1, 1]) { const ax = bx_ + s * 2.33, az = 8.22, fx = s < 0 ? .24 : 12.22, fz = 6.95, w = hypot(fx - ax, fz - az), ry = PI + s * atan2(az - fz, abs(fx - ax)); em((ax + fx) / 2, 0, (az + fz) / 2, ry, () => { bx(0, 0, 0, w, 4.1, .14, cr('#2c4b94', .5), { sem: 'b' }); so(0, 0, 0, w, 4.1, .18); for (let i = 0; i < 9; i++) bx(-w / 2 + .3 + i * (w - .6) / 8, .0, .085, .06, 4.06, .04, cr('#3d61b5', .5), { sem: 'kb' }); for (let i = 1; i < 8; i += 3) bx(-w / 2 + .3 + (i + .5) * (w - .6) / 8, .2, .075, .035, 3.7, .012, FIOB, { sem: 'k' }); letra('TV 5J', 0, 2.55, .112, .82, '#ffffff', { max: w - 1 }); bx(0, 2.40, .11, 2.2, .04, .016, FIOV, { sem: 'k' }); }); }
      // bancada do jornal: três gomos, a marca na frente, microfones e duas cadeiras. O meio fica livre para quem apresenta em pé
      em(0, .15, 0, 0, () => { const gomo = (x, z, ry, w, marca) => em(x, 0, z, ry, () => { ob(0, .04, .02, w, .86, .50, CEN, .01); bx(0, .0, .02, w - .1, .05, .40, FOSCO, { sem: 'tb' }); ob(0, .90, -.01, w + .05, marca ? .05 : .044, .74, cr('#f4f2ec', .1), .012); bx(0, .80, .276, w - .06, .03, .012, FIOB, { sem: 'k' }); bx(0, .10, .276, w - .06, .03, .012, FIOV, { sem: 'k' }); if (marca) letra('TV 5J', 0, .27, .278, .42, '#ffffff', { max: 1.7 }); so(0, 0, 0, w, .95, .70); }); gomo(bx_, 4.98, PI, 2.3, 1); for (const s of [-1, 1]) gomo(bx_ + s * 1.72, 5.17, PI + s * -.34, 1.3);
        const mic = (x, z) => em(x, .95, z, 0, () => { cil(0, 0, 0, .055, .02, PRETO, { n: 14 }); tubo(curva([[0, .02, 0], [0, .16, .01], [0, .26, .07]], 4), .007, CZE, 5); em(0, .26, .07, 0, () => cil(0, 0, 0, .018, .08, FOSCO, { n: 10 }), .9); }); mic(bx_ - 1.1, 5.0); mic(bx_ + 1.1, 5.0); mic(bx_, 4.92); papel(bx_ - .7, 5.08, .952, 3); papel(bx_ + .8, 5.08, .952, 3); for (const s of [-1, 1]) cadeira(bx_ + s * 1.35, 5.95, PI, '#3a4150'); });
      // câmeras nos pontos de quem opera
      for (const p of PTS) if (p[0] == 'tvCamera') em(p[1], 0, p[2], p[4], () => cameraE(p[5].cam));
      // canto das entrevistas
      bx(10.9, .002, 1.7, 2.3, .012, 3.0, INT('#3d4a66', .95)); poltrona(11.35, .75, -H9 + .35, '#a5352f'); poltrona(11.35, 2.65, -H9 - .35, '#a5352f'); mesinha(11.3, 1.7, .6, .5); em(11.3, .378, 1.7, 0, () => { for (const s of [-1, 1]) cil(s * .16, 0, .08, .03, .11, cr('#bfe0ea', .1), { n: 10 }); });
      // grade de luz, refletores apontados para a bancada e painéis
      const Y = 5.7; for (const z of [-4.2, -1.4, 1.4, 4.2]) haste([.3, Y, z], [12.15, Y, z], .032, CZ, 7); for (const x of [1.4, 4.6, 7.9, 11.1]) haste([x, Y + .064, -5.6], [x, Y + .064, 6.6], .032, CZ, 7); for (const x of [1.4, 4.6, 7.9, 11.1]) for (const z of [-4.2, 1.4, 4.2]) haste([x, Y + .08, z], [x, 6.6, z], .012, CZE, 4);
      for (const [x, z, a] of [[2.4, 1.4, -1.4], [4.1, 1.4, -.6], [6.25, 1.4, 0], [8.4, 1.4, .6], [10.1, 1.4, 1.4], [3.2, -1.4, -1], [9.3, -1.4, 1]]) refletor(x, Y, z, bx_ + a, 1.4, 5.8); for (const x of [3.3, 9.2]) refletor(x, Y, 4.2, x, 2, 8, '#dfe9ff'); refletor(9.8, Y, -1.4, 11.3, 1, 1.7); refletor(11.1, Y, 4.2, 11.3, 1, 2, '#ffe6c8');
      for (const [x, z] of [[6.25, -1.4], [2.3, -4.2], [6.25, -4.2], [10.2, -4.2], [1.3, 1.4], [6.25, 4.2]]) abajur(x, 5.2, z, 1.5, .5);
      // teleprompter de chão, caixas de cabo e extintor
      em(6.25, 0, .55, 0, () => { bx(0, 0, 0, .7, .05, .5, FOSCO); em(0, .05, .05, 0, () => { bx(0, 0, 0, .82, .50, .05, PRETO); bx(0, .02, .027, .78, .46, .004, TELA, { sem: 'k' }); }, -.5); so(0, 0, 0, .82, .5, .5); });
      for (const [x, z] of [[11.6, -4.9], [10.8, -4.95]]) { ob(x, 0, z, .7, .62, .55, FOSCO, .02); for (const y of [.18, .42]) bx(x, y, z + .28, .66, .03, .01, CZ, { sem: 'k' }); so(x, 0, z, .7, .62, .55); } extintor(.23, -4.6, H9); extintor(12.22, -2.4, -H9); }); }
  }
  // lote no formato de publicos.js
  const lote = () => ({ t: T, n: 'TV 5J', w: 26, d: 44, pos: E });
  function monta() { prepara(); g = PUBLICOS.monta(lote(), FISICA); CENA.cena.add(g); }
  function quadro(dt, p) { const d = Math.hypot(p[0] - E[0], p[2] - E[2]); if (!g) { if (d > PERTO) return; monta(); } const v = d < SOME; if (g.visible != v) g.visible = v; }
  return { quadro, LUZ, LETRAS, prepara, lote, yp, get g() { return g; } };
})();
if (typeof PUBLICOS != 'undefined') PUBLICOS.KIT.LETREIROS.push(...ESTUDIO.LETRAS);
