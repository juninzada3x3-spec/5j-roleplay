// node testes/boateVip.js — no servidor: o andar de cima e o camarim da boate só para o dono, a administração e quem tem VIP.
const N = require('../jogo/nucleo.js'); let sem = 777, T0 = 1.7e12, ev = [], bom = 0, ruim = [];
const W = N.criar({ agora: () => T0, sorte: () => (sem = (sem * 16807) % 2147483647) / 2147483647, enviar: (sid, m) => ev.push([sid, m]), erro: (e, a) => ruim.push(a + ': ' + e) });
const f = (sid, a, x) => { T0 += 800; return W.age(sid, a, x); }, passa = s => { for (let t = 0; t < s; t += .25) { T0 += 250; W.tique(.25); } }, ve = (n, c, x) => c ? bom++ : ruim.push(n + ' => ' + JSON.stringify(x));
const J = s => W.on.get(s); W.conecta(1); f(1, 'registrar', { usuario: 'boate1', senha: 'segredo1' }); const r = f(1, 'criarPers', { nome: 'Vera Visita', ap: { g: 'm' } }); f(1, 'jogar', { cpf: r.cpf }); J(1).p.papel = 'jogador';
const L = globalThis.LUGARES5J, p = L.pontos.find(q => q.k == 'boate' && q.pos), [x, y, z, ry] = p.pos, c = Math.cos(ry), s = Math.sin(ry), M = (a, h, b) => { const j = J(1); j.x = x + a * c + b * s; j.y = y + h; j.z = z - a * s + b * c; j.vei = null; };
const loc = () => { const j = J(1), X = j.x - x, Z = j.z - z; return [X * c - Z * s, j.y - y, X * s + Z * c]; };
J(1).visita = p.n; // já está dentro com ingresso
for (const [nome, q] of [['camarote de cima', [-8.5, 3.6, 0]], ['bar VIP', [7.5, 3.6, 2]], ['camarim', [-8.5, .95, -9]]]) { M(...q); passa(1.5); const l = loc(); ve(nome + ': quem não tem VIP volta', l[1] < 1 && Math.hypot(l[0] + 2.6, l[2] - 7.9) < 1, l); }
M(0, .15, 0); passa(1.5); let l = loc(); ve('a pista continua livre', Math.abs(l[1] - .15) < .05, l);
W.E.contas[J(1).p.conta].vip = { ate: 0 }; for (const [nome, q] of [['camarote', [-8.5, 3.6, 0]], ['camarim', [-8.5, .95, -9]]]) { M(...q); passa(1.5); l = loc(); ve(nome + ': com VIP fica', Math.abs(l[1] - q[1]) < .05, l); }
if (ruim.length) console.log(ruim.join('\n')); console.log('boate VIP no servidor:', bom, 'ok,', ruim.length, 'falhas'); process.exit(ruim.length ? 1 : 0);
