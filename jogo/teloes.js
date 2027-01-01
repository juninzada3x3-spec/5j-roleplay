// Telões da rua (1.48): a estrutura em volta das telas com p:'rua' de LOCAIS5J.TELAS. A imagem é de telas.js. O da praça já nasce pronto; os outros só existem depois da obra (JOGO.E.gov.tl). Aparecem a menos de 260 m e saem da memória longe.
var TELOES = (() => {
  const { PI, cos, sin, hypot } = Math, L = []; let pronto = 0;
  const chaoEm = (x, z) => FISICA.piso(x, TERRENO.altura(x, z) + 2.2, z);
  const existe = (t, i) => { const l = globalThis.JOGO?.E?.gov?.tl; return l ? l.includes(t.id) : !i; };
  // a caixa sólida de um telão que ainda não existe fica fora do caminho, como a das portas abertas
  const solido = (q, on) => { if (q.on == on) return; q.on = on; for (const [k, y, a, b] of q.cx) { const s = on ? 0 : -400; k.y = y + s; k.y0 = a + s; k.y1 = b + s; } };
  const some = q => { CENA.cena.remove(q.m); q.m.geometry.dispose(); q.m = null; };
  // no espaço do telão: x ao longo da imagem, z para quem olha, y a partir do chão embaixo do meio da imagem
  function liga() { pronto = 1; for (const t of LOCAIS5J.TELAS) { if (t.p != 'rua') continue; const y = chaoEm(t.x, t.z), C = cos(t.ry), S = sin(t.ry), q = { t, y, H: t.y - y, pe: [], cx: [], on: 1, i: L.length }, guarda = k => { k.jogo = 1; q.cx.push([k, k.y, k.y0, k.y1]); }; for (const s of [-1, 1]) { const a = s * t.w * .32, b = -.34, X = t.x + a * C + b * S, Z = t.z - a * S + b * C; q.pe.push(chaoEm(X, Z) - y); guarda(FISICA.caixa(X, y + q.H / 2 - .5, Z, [C, 0, S, 0, 1, 0, -S, 0, C], .36, q.H / 2 + .5, .36)); } const X = t.x - .34 * S, Z = t.z - .34 * C; guarda(FISICA.caixa(X, t.y, Z, [C, 0, S, 0, 1, 0, -S, 0, C], t.w / 2 + .2, t.h / 2 + .25, .28)); L.push(q); } }
  function monta(q) { const P = PREDIOS, { bx } = P.F, K = MODELOS.K, { t, H } = q, w = t.w, h = t.h, FE = P.cr('#1b1f24', .4, .5), OU = P.cr('#c9973f', .35, .8), PE = P.CONC('#b9b2a4'), a = new K.Malha(); K.novo(); const o = K.alvo(a), b = H - h / 2, c = H + h / 2;
    for (const [i, s] of [-1, 1].entries()) { const x = s * w * .32, y = q.pe[i]; bx(x, y - .6, -.34, .72, 1.25, .72, PE); bx(x, y + .65, -.34, .78, .07, .78, OU); bx(x, y + .7, -.34, .42, b - y - .6, .42, FE); for (const e of [-1, 1]) bx(x + e * .215, y + .72, -.34, .02, b - y - .72, .1, OU); }
    bx(0, b - .18, -.34, w * .64, .22, .3, FE); bx(0, b - .12, -.33, w + .3, h + .24, .5, FE); bx(0, b - .1, -.05, w + .24, .1, .1, FE); bx(0, c, -.05, w + .24, .1, .1, FE); for (const s of [-1, 1]) bx(s * (w / 2 + .07), b - .1, -.05, .1, h + .2, .1, FE); bx(0, c + .12, -.2, w + .5, .09, .95, FE); bx(0, c + .21, -.2, w + .54, .04, 1.0, OU); bx(0, b - .17, .0, w + .3, .05, .05, OU); bx(0, b, -.02, w, h, .02, P.cr('#07080a', .2));
    for (let i = 0; i < 9; i++) bx(-w / 2 + .5 + i * (w - 1) / 8, b + .2, -.6, .34, h - .4, .04, P.cr('#2a3037', .6)); bx(0, b + h * .5 - .25, -.64, w * .34, .5, .05, P.cr('#e6b75c', .4)); K.alvo(o);
    const m = new THREE.Mesh(PILHA.solta(VISUAL.geo(a)), P.mats()[0]); m.position.set(t.x, q.y, t.z); m.rotation.y = t.ry; m.castShadow = m.receiveShadow = true; m.layers.set(2); CENA.cena.add(m); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; q.m = m; }
  return { quadro(p) { if (!pronto) liga(); for (const q of L) { const d = hypot(q.t.x - p[0], q.t.z - p[2]), e = existe(q.t, q.i); solido(q, e ? 1 : 0); if (q.m) { if (!e || d > 320) some(q); } else if (e && d < 260) { monta(q); return; } } }, L };
})();
