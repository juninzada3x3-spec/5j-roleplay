// Portões das bases das facções: regras. Quem abre e fecha é só membro da facção daquela base; quem é de fora toca o interfone.
// O portão corre para o lado. O servidor guarda se está aberto, quando mudou e quanto faltava, e nunca fecha em cima de gente ou de carro.
var PORTOES = (() => {
  const { sin, cos, hypot, max, min, abs, round } = Math, SEG = 3.6; // segundos para abrir inteiro
  // lugar de cada portão no mundo, na ordem das facções. x, z = meio do vão; w = largura; h = altura; ax, az = para onde a folha corre
  let lista = null; function todos(pontos) { if (lista) return lista; lista = []; for (const p of pontos) { if (p.t != 'quartel' || !p.pos) continue; const q = PLANTA.PUB[p.nobre ? 'mansao' : 'quartel'].portao, [x, y, z, g] = p.pos, c = cos(g), s = sin(g); lista[p.fac] = { i: p.fac, n: p.n, x: x + q[0] * c + q[1] * s, y: y + .1, z: z - q[0] * s + q[1] * c, ry: g, w: q[2], h: q[3], lx: q[0], ax: -c, az: s, nx: s, nz: c }; } return lista; }
  // quanto está aberto (0 a 1) em um instante: t0 = quando mudou, p0 = quanto estava aberto nessa hora
  const aberto = (e, t) => { const k = max(0, t - e.t0) / 1000 / SEG; return max(0, min(1, e.p0 + (e.a ? k : -k))); };
  function monta(o) { const { E, on, ok, no, agora, todos: manda, veics, C, facMembro, papel, avisa, log, noPt, temDono, pontos } = o, L = todos(pontos), st = L.map(() => ({ a: 0, t0: 0, p0: 0 })), chama = new Map(), A = {};
    const pub = i => { const e = st[i], t = agora(); return [i, e.a, +aberto(e, t).toFixed(3)]; }, avisaTodos = i => manda({ t: 'portao', v: pub(i) });
    const muda = (i, a) => { const e = st[i], t = agora(), p = aberto(e, t); e.p0 = p; e.t0 = t; e.a = a; avisaTodos(i); };
    // gente ou veículo no caminho da folha
    const local = (g, x, z) => { const dx = x - g.x, dz = z - g.z; return [-(dx * g.ax + dz * g.az), dx * g.nx + dz * g.nz]; };
    const cheio = i => { const g = L[i]; for (const K of on.values()) if (K.p && !K.vei && !K.voa && abs(K.y - g.y) < 3.5) { const [a, b] = local(g, K.x, K.z); if (abs(a) < g.w / 2 + .25 && abs(b) < .75) return 1; } for (const k in veics) { const v = veics[k]; if (v.local != 'rua' || abs(v.x - g.x) + abs(v.z - g.z) > 16 || abs(v.y - g.y) > 4) continue; const m = C.veiculos[v.m], me = m.classe == 'moto' ? 1.2 : m.pesado || m.mala >= 100 ? 4.6 : 2.6, [a, b] = local(g, v.x, v.z), r = (v.yaw || 0) - g.ry, ex = abs(sin(r)) * me + abs(cos(r)) * 1.05, ez = abs(cos(r)) * me + abs(sin(r)) * 1.05; if (abs(a) < g.w / 2 + ex - .1 && abs(b) < ez + .25) return 1; } return 0; };
    // membro de verdade, na hora do comando. Base sem dono fica livre para quem quiser assumir a facção
    const pode = (J, i) => J.p.fac === i && facMembro(J.p) || !temDono(E.fac[i]) || papel(J) >= 80;
    A.portao = (J, a) => { const q = noPt(J, a.pt, 'portao', 13); if (!q) return no('Chegue perto do portão.'); const i = q.fac, g = L[i], e = st[i]; if (!g) return no(''); if (J.caido || J.alg) return no('Você não consegue agora.'); if (agora() - (J.ultPt || 0) < 700) return no(''); J.ultPt = agora();
      if (!pode(J, i)) { const k = i + ':' + J.p.cpf, u = chama.get(k) || 0; if (agora() - u < 2e4) return no('Você já chamou. Espere alguém da facção.'); chama.set(k, agora()); let n = 0; for (const K of on.values()) if (K.p && K.p.fac === i && facMembro(K.p)) { n++; avisa(K, `${J.p.nome} está no portão${J.vei ? ` com um ${C.veiculos[veics[J.vei]?.m]?.nome || 'veículo'}` : ''} e pede para entrar.`, 'info'); } return ok(n ? 'Interfone tocado. Espere alguém da facção abrir.' : 'Interfone tocado, mas não tem ninguém da facção na cidade.'); }
      if (e.a && cheio(i)) return no('Tem alguém no vão do portão.'); muda(i, e.a ? 0 : 1); return ok(e.a ? 'Portão abrindo.' : 'Portão fechando.'); };
    A.portoes = () => ok('', { l: L.map((_, i) => pub(i)).filter(q => q[1] || q[2] > 0) });
    // fechando: se alguém entrar no vão, abre de novo
    const tique = () => { for (let i = 0; i < L.length; i++) { const e = st[i]; if (L[i] && !e.a && aberto(e, agora()) > .02 && cheio(i)) muda(i, 1); } };
    return { acoes: A, tique, cheio, pode, L, st, aberto: i => aberto(st[i], agora()) }; }
  return { SEG, todos, aberto, monta };
})();
if (typeof module !== 'undefined') module.exports = PORTOES;
