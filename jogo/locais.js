// Lugares novos da 1.48 (Palácio Municipal por dentro, emissora, telões): só números, iguais no servidor e na tela.
// Tudo no espaço do prédio: x para o lado, z para a frente, y do piso. pts(praca) devolve os pontos já no mundo.
var LOCAIS5J = (() => {
  const { sin, cos } = Math, noMundo = ([x, y, z, g], a, h, b) => [x + a * cos(g) + b * sin(g), y + h, z - a * sin(g) + b * cos(g)], noLote = ([x, y, z, g], X, Y, Z) => [(X - x) * cos(g) - (Z - z) * sin(g), Y - y, (X - x) * sin(g) + (Z - z) * cos(g)];
  // origem do palácio em relação à praça: PLANTA.prefeitura usa u = -14 como eixo do salão
  const palacio = praca => { const [x, , z] = noMundo(praca, -14, 0, 0); return [x, praca[1], z, praca[3]]; };
  // [tipo, x, z, altura do piso, giro, extras] no espaço do palácio
  const PAL = [], ZONAS = [], EMI = { pos: null, pts: [] }, TELAS_ = [];
  const pts = praca => { const r = [], n = {}; const poe = (o, pre, lugar, l) => { for (const [t, a, b, h = 0, g = 0, e = {}] of l) { const [x, y, z] = noMundo(o, a, h, b); n[pre + t] = (n[pre + t] || 0) + 1; r.push({ ...e, id: pre + ':' + t + n[pre + t], n: -1, k: pre, t, lugar, x, y: y + .12, z, ry: o[3] + g }); } }; poe(palacio(praca), 'pal', 'Prefeitura', PAL); if (EMI.pos) poe(EMI.pos, 'emi', 'TV 5J', EMI.pts); return r; };
  return { noMundo, noLote, palacio, PAL, ZONAS, EMI, TELAS: TELAS_, pts };
})();
if (typeof module !== 'undefined') module.exports = LOCAIS5J;
// registros que as telas preenchem (vazios no servidor)
var USA5J = {}, FONE5J = [];
