// Quem está em cada lugar de sentar. Uma pessoa por lugar, decidido pelo servidor: a pessoa aperta o E, o jogo pede o lugar e já vai andando até ele, e só senta depois da resposta.
// Nada daqui é salvo: quem cai ou sai solta o lugar, e o servidor começa sempre com todos vazios.
var ASSENTOS = (() => {
  const { abs, hypot, sin, cos, atan2, PI, round } = Math;
  // RAIO: dois lugares mais perto que isto são o mesmo lugar (as cadeiras mais juntas do jogo ficam a 56 cm). PRAZO: tempo para chegar ao lugar depois de ganhar
  // ALTO: quem está deitado aparece até 1,1 m acima do piso do lugar, e não há dois lugares empilhados a menos de 2,6 m
  const RAIO = .40, ALTO = 1.5, PRAZO = 7000, OCUP = 'Este lugar está ocupado.', DURO = .085, MACIO = .045;
  // posturas de quem está em um lugar (número em PCOD, de jogador.js): banco, deitado, banqueta e imerso
  const POSES = new Set([4, 5, 8, 16]);

  // ==================== ONDE CADA PONTO SENTA (igual no servidor e na tela) ====================
  // banquetas das mesas antigas, a partir do ponto: [lado, frente, giro]. são as mesmas do desenho (mesaV e roletas, em salas.js)
  const VINTE = Array.from({ length: 5 }, (_, i) => { const a = PI * (.08 + i * .21), X = cos(a) * 1.42, Z = sin(a) * 1.32 - .28; return [X, Z - 1.32, atan2(-X, -(Z + .1)), a]; }), ROLETA = [[.2, 1.25, PI], [1.1, 1.25, PI], [1.95, .2, -PI / 2]];
  const roda = (p, g, q, alt) => ({ x: p.x + q[0] * cos(g) + q[1] * sin(g), y: p.y - .02, z: p.z - q[0] * sin(g) + q[1] * cos(g), yaw: g + q[2], pose: 'banqueta', alt });
  // quantos lugares o ponto tem
  const quantos = p => p.t == 'assento' || p.t == 'leito' || p.t == 'caca' ? 1 : p.t == 'vinteum' ? VINTE.length : p.t == 'roleta' ? ROLETA.length : 0;
  // lugar i do ponto p: { id, x, y, z, yaw, pose, alt, anda }, como J.sentar usa. y + alt é a altura do quadril
  function lugar(p, i = 0) { let q = null; if (!(i >= 0 && i < quantos(p))) return null;
    if (p.t == 'assento') { const b = p.as > .6 || p.as == null && p.alt > .6; q = { x: p.x, y: p.y - .02, z: p.z, yaw: p.ry, pose: b ? 'banqueta' : 'banco', alt: b ? p.alt : p.alt + .34, anda: 1 }; if (p.as != null) { q.y = p.y; q.alt = p.as + (p.duro ? DURO : MACIO); } }
    else if (p.t == 'leito') q = { x: p.x - sin(p.ry) * 1.66, y: p.y, z: p.z - cos(p.ry) * 1.66, yaw: p.ry, pose: 'deitado', alt: p.alt || 1.07 };
    else if (p.t == 'caca') q = { x: p.x, y: p.y - .02, z: p.z, yaw: p.ry, pose: 'banqueta', alt: .74 };
    else if (p.t == 'vinteum') q = roda(p, p.ry - PI, VINTE[i], .78);
    else q = roda(p, p.ry, ROLETA[i], .78);
    q.id = 'p:' + p.id + (quantos(p) > 1 ? ':' + i : ''); return q; }
  // lugares que só existem no desenho (casas, prédios, ruas, iate e ilha): o nome é a posição, em passos de 10 cm
  const idSolto = (x, y, z) => 'l:' + [x, y, z].map(v => round(v * 10)).join('_');

  // ==================== SERVIDOR ====================
  function monta(x) {
    const { on, pts, ok, no, agora } = x, de = new Map(), ouve = []; let prox = 0;
    const pose = J => J.an ? J.an[1] : 0, longe = (J, s) => hypot(J.x - s.x, J.z - s.z), choca = (s, q) => hypot(s.x - q.x, s.z - q.z) < RAIO && abs(s.y - q.y) < ALTO, pode = J => !!J && !!J.p && !(J.caido || J.alg || J.lev || J.vei);
    const tira = s => { if (de.get(s.sid) != s) return; de.delete(s.sid); const J = on.get(s.sid); if (J && !s.solto) for (const f of ouve) f(J, s.id); };
    // administrador invisível não segura lugar: ninguém o vê
    const some = s => !!on.get(s.sid)?.inv;
    // a pessoa já saiu do lugar, ou nem pode mais estar nele?
    const vago = s => { const K = on.get(s.sid); return !pode(K) || !!s.foi && (s.pe > 0 || longe(K, s) > .95); };
    // lugar pelo nome. devolve { id, x, y, z } ou nada
    function acha(id, q) { if (typeof id != 'string' || id.length > 60) return null;
      if (id.startsWith('p:')) { let p = pts.get(id.slice(2)), i = 0; if (!p) { const m = /^p:(.+):(\d)$/.exec(id); if (m) { p = pts.get(m[1]); i = +m[2]; } } const l = p && lugar(p, i); return l && l.id == id ? l : null; }
      if (id.startsWith('mesa:')) { const m = /^mesa:(.+):([0-5])$/.exec(id), p = m && pts.get(m[1]), c = p && globalThis.MESAS?.cadeiras?.(p)?.[+m[2]]; return c ? { id, x: c[0], y: c[1], z: c[2], mesa: 1 } : p && /^(poquer|vinte6)$/.test(p.t) && q && [q.x, q.y, q.z].every(Number.isFinite) && longe(p, q) < 3 ? { id, x: q.x, y: q.y, z: q.z, mesa: 1 } : null; }
      if (id.startsWith('l:') && q && [q.x, q.y, q.z].every(v => Number.isFinite(v) && abs(v) < 1e5)) return { id: idSolto(q.x, q.y, q.z), x: q.x, y: q.y, z: q.z };
      return null; }
    // ocupa o lugar. devolve null (é seu) ou o texto do erro. quem já tinha outro lugar larga o antigo, mas só se conseguir o novo
    function poe(J, id, q) { const l = acha(id, q); if (!l) return 'Esse lugar não existe.'; if (!pode(J)) return 'Você não consegue sentar agora.'; const eu = de.get(J.sid), t = agora(); if (eu && eu.id == l.id && !vago(eu)) return null;
      if (J.lugN && J.lugN.id == l.id && t < J.lugN.t) return 'Espere um pouco para usar este lugar de novo.';
      for (const s of de.values()) if (s.sid != J.sid && (s.id == l.id || choca(s, l))) { if (vago(s)) tira(s); else if (!some(s)) return OCUP; }
      if (eu) tira(eu); de.set(J.sid, { sid: J.sid, id: l.id, x: l.x, y: l.y, z: l.z, fim: t + PRAZO, foi: 0, pe: 0 }); return null; }
    const solta = J => { const s = J && de.get(J.sid); if (s) tira(s); }, quem = id => { for (const s of de.values()) if (s.id == id && !vago(s)) return s.sid; return 0; };
    const acoes = {
      sentar(J, a) { const q = acha(a.id, a); if (!q) return no('Esse lugar não existe.'); if (!pode(J)) return no('Você não consegue sentar agora.'); if (longe(J, q) > (q.mesa ? 5.5 : 4) || abs(J.y - q.y) > 2.4) return no('Chegue mais perto.'); const e = poe(J, q.id, q); return e ? no(e, { ocup: e == OCUP ? 1 : 0 }) : ok('', { id: q.id }); },
      // o nome evita que um aviso atrasado do lugar antigo solte o lugar novo
      levantar(J, a) { const s = de.get(J.sid); if (s && (a.id === undefined || a.id === s.id)) tira(s); return ok(''); } };
    // cada posição que chega: anota quem chegou ao lugar e quem levantou. Quem aparece sentado sem ter pedido (página antiga, ou trapaça) ocupa o lugar se ele estiver vazio;
    // se for de outra pessoa, para todo mundo ele continua em pé onde estava: nunca há duas pessoas no mesmo lugar
    function viu(J) { const a = pose(J); if (J.vei) return; const s = de.get(J.sid); if (s && a > 0 && longe(J, s) < .6 && abs(J.y - s.y) < ALTO) { s.foi = 1; s.pe = 0; return; }
      if (!POSES.has(a)) { const e = J.peL || (J.peL = {}); e.x = J.x; e.y = J.y; e.z = J.z; e.yaw = J.yaw; if (s && s.foi && !a && !s.pe) s.pe = agora(); return; }
      if (s) tira(s);
      for (const k of de.values()) if (k.sid != J.sid && choca(k, J) && !some(k)) { if (vago(k)) { tira(k); continue; } const e = J.peL; if (e) { J.x = e.x; J.y = e.y; J.z = e.z; J.yaw = e.yaw; } J.vx = J.vz = 0; J.an = 0; return; }
      de.set(J.sid, { sid: J.sid, id: idSolto(J.x, J.y, J.z), x: J.x, y: J.y, z: J.z, fim: 0, foi: 1, pe: 0, solto: 1 }); }
    // quatro vezes por segundo, só quem está em algum lugar: solta o de quem morreu, foi algemado, carregado, entrou em veículo, foi levado para longe, levantou ou não chegou a tempo
    function tique(t) { if (t < prox) return; prox = t + 250; for (const s of de.values()) { const K = on.get(s.sid); if (!pode(K)) tira(s); else if (!s.foi) { if (t > s.fim) { K.lugN = { id: s.id, t: t + 8000 }; tira(s); } } else if (longe(K, s) > .95 || s.pe && t - s.pe > 450) tira(s); } }
    return { acoes, tique, viu, poe, solta, quem, sai: solta, saiu: f => ouve.push(f), get lista() { return [...de.values()]; } };
  }
  return { monta, lugar, quantos, idSolto, VINTE, RAIO, ALTO, OCUP, POSES };
})();
if (typeof module !== 'undefined') module.exports = ASSENTOS;
