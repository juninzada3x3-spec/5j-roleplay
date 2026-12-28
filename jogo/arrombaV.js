// Tela do arrombamento do baú e do portão: o texto do E, a fechadura com uma trava de cada vez e quanto falta para o baú fechar. Quem decide tudo é o servidor (arromba.js).
var ARROMBAV = (() => {
  const { max, ceil, atan2, sin, cos, exp, PI } = Math, id = f => 'fac:' + f, agora = () => performance.now(); let S = null, A = null, tim = 0;
  const EU = () => ATORES.EU, membro = p => JOGO.E.fac?.i === p.fac, aberto = p => !!A && A.fac === p.fac && agora() < A.ate, tem = () => JOGO.E.inv.some(q => q.i == 'lockpick');
  const rot = p => membro(p) || aberto(p) ? 'Abrir baú' : tem() ? 'Arrombar baú' : ARROMBA.FALTA;
  async function usa(p) {
    if (membro(p) || aberto(p)) return JOGO.abreBau(id(p.fac)); if (S) return; if (!tem()) return TELA.aviso(ARROMBA.FALTA, 'mau'); return tenta(p, 'arromba', { fac: p.fac }); }
  // portão trancado de outra facção: o texto da tecla U, ou nada
  const portao = p => { const q = PORTAOV.G?.[p.pg]; return q && !q.g.lj && q.tr && !q.a && !S && tem() && !PORTAOV.tranca(p) ? 'Arrombar o portão' : ''; }, usaPortao = p => { if (!S) tenta(p, 'arrombaPortao', { pt: p.id }); };
  async function tenta(p, acao, o_) {
    S = { p }; const s = S, r = await REDE.pede(acao, o_); if (S !== s) return; if (!r.ok) { S = null; return TELA.resp(r); }
    s.id = r.id; JOGO.equipa('', 1); EU().acao = 'mexer'; EU().tAcao = 1e9; const alvos = [r.alvo];
    // cada trava só cede na hora dela: o servidor manda onde ela está e quanto falta
    const o = s.o = { n: r.n, f: r.faixa, passo: async (k, v) => { const q = await REDE.pede('arrombaPasso', { id: r.id, k, v }); if (q.ok && q.alvo != null) setTimeout(() => { alvos[q.k] = q.alvo; }, q.em); } };
    const v = await TELA.fechadura(alvos, o); if (S === s && v && !v.length) REDE.pede('arrombaPara', { id: r.id }).then(q => { if (!q.ok && S === s) fim(); }); }
  function fim() { if (!S) return; const o = S.o; S = null; o?.fecha?.(); const e = EU(); if (e.acao == 'mexer') { e.acao = ''; e.tAcao = 0; } JOGO.foco(); }
  // ---------- quanto falta para fechar ----------
  const resta = i => A && id(A.fac) == i ? `Fecha em ${max(0, ceil((A.ate - agora()) / 1000))} s` : '';
  function conta() { const e = document.getElementById('arrH'); if (!A || agora() > A.ate + 3000) { A = null; clearInterval(tim); if (e) e.hidden = true; return; } const d = e || Object.assign(document.createElement('div'), { id: 'arrH', innerHTML: '<b></b><i><u></u></i>' }); if (!e) document.body.append(d); const s = max(0, (A.ate - agora()) / 1000), t = `Baú aberto: ${ceil(s)} s`, h = document.querySelector('#iD header p'); d.hidden = INV.on; if (d.firstChild.textContent != t) d.firstChild.textContent = t; d.querySelector('u').style.transform = `scaleX(${(s / A.tot).toFixed(3)})`; if (h && INV.on && INV.fora?.id == id(A.fac)) h.textContent = resta(id(A.fac)); }
  REDE.quando('arromba', m => {
    if (m.f == 'fechou') { if (A?.id !== m.id) return; const i = id(m.fac); A = null; conta(); if (INV.on && INV.fora?.id == i) INV.fecha(); return TELA.aviso(m.msg); }
    if (S?.id === m.id) fim(); TELA.aviso(m.msg, m.f == 'abriu' ? 'bom' : 'mau', m.f == 'abriu' ? 'gazua' : ''); if (m.f != 'abriu' || m.g != null) return;
    A = { id: m.id, fac: m.fac, tot: m.ms / 1000, ate: agora() + m.ms }; clearInterval(tim); tim = setInterval(conta, 250); conta(); JOGO.abreBau(id(m.fac)); });
  REDE.quando('rede', m => { if (m.ok) return; if (S) JOGO.progT = null; fim(); if (A) { A = null; conta(); } });
  // corpo virado para o baú enquanto mexe na fechadura. Andar continua valendo: quem se afasta perde a tentativa
  function guia(inp, dt) { if (!S?.id || inp.x || inp.z) return null; const u = EU(), e = u.A.e; if (u.caido || u.alg || u.A.vei) return null; let g = atan2(S.p.x - e.x, S.p.z - e.z) - e.yaw; g = atan2(sin(g), cos(g)); e.yaw += g * (1 - exp(-10 * dt)); if (u.acao != 'mexer') { u.acao = 'mexer'; u.tAcao = 1e9; } return e.yaw; }
  return { rot, usa, portao, usaPortao, guia, resta, get ativo() { return !!S; }, get acesso() { return A; } };
})();
