// Arrombamento do baú e do portão das facções com lockpick. Só regras do servidor.
// A pessoa de fora chega no baú, gasta a lockpick no começo e acerta uma trava de cada vez. Quem marca o tempo, abre cada trava e dá o resultado é o servidor.
// Deu certo: só ela pode TIRAR coisas daquele baú, por um tempo curto. Nada disso fica guardado no mundo: se o servidor reiniciar, o baú volta fechado.
var ARROMBA = (() => {
  const { hypot, abs, max, round, sin, cos } = Math, FOLGA = 1200, FALTA = 'Você precisa de uma lockpick para arrombar este baú.', FALTAP = 'Você precisa de uma lockpick para arrombar este portão.';
  if (typeof AJUSTES != 'undefined') AJUSTES.add('arr', 'Roubo do baú e portão das facções', [
    { k: 'seg', n: 'Tempo para arrombar', de: 20, a: 40, v: 30, un: 's', d: 'Quanto dura cada tentativa.' },
    { k: 'pinos', n: 'Travas da fechadura', de: 1, a: 6, v: 4, un: '', d: 'Quantas vezes a pessoa acerta o ponteiro. Um erro encerra a tentativa.' },
    { k: 'faixa', n: 'Tamanho da faixa certa', de: 4, a: 20, v: 11, un: '', d: 'Em graus para cada lado. Quanto menor, mais difícil.' },
    { k: 'falha', n: 'Chance de falhar mesmo acertando tudo', de: 0, a: 90, v: 10, un: '%', d: 'Sorteada pelo servidor no fim.' },
    { k: 'gasta', n: 'Lockpicks por tentativa', de: 1, a: 5, v: 1, un: '', d: 'Somem no começo, dando certo ou não.' },
    { k: 'dist', n: 'Distância máxima do baú', de: 2, a: 4, v: 2.5, un: 'm', d: 'Passou disso, a tentativa é cancelada.' },
    { k: 'aces', n: 'Tempo com o baú aberto', de: 15, a: 300, v: 60, un: 's', d: 'Depois o baú fecha sozinho.' },
    { k: 'segP', n: 'Tempo para arrombar o portão', de: 5, a: 60, v: 20, un: 's', d: 'Mesmas travas, faixa, falha e lockpicks do baú.' },
    { k: 'abP', n: 'Tempo com o portão aberto', de: 15, a: 300, v: 60, un: 's', d: 'Depois o portão fecha sozinho e continua trancado.' }]);
  // retirada e entrega feitas por gente da facção têm um teto só delas, para não apagar o registro dos roubos
  if (typeof LIVRO != 'undefined') LIVRO.TETO.bauM = LIVRO.TETO.bauM || 300;
  const POR = { inconsciente: 'você desmaiou', algemado: 'você foi algemado', preso: 'você foi preso', veiculo: 'você entrou em um veículo', levado: 'te carregaram', longe: 'você se afastou do baú', parou: 'você parou', desistiu: 'você parou', facao: 'você entrou na facção', aberto: 'o portão já está aberto' };
  function monta(x) {
    const { E, L, on, ok, no, env, agora, sorte, dado, log, tem, tira, ptFac, LI, AC, C } = x, le = k => x.AJ.le('arr', k), vivos = new Map(); let n = 0;
    // o baú fica dentro da casa da base: do outro lado da parede não vale, mesmo estando perto
    const salas = {}, sala = i => salas[i] ||= (() => { const b = L.pontos.find(p => p.t == 'quartel' && p.fac === i && p.pos), P = b && PLANTA.PUB[b.nobre ? 'mansao' : 'quartel']; return b ? { x: b.pos[0], z: b.pos[2], c: cos(b.pos[3]), s: sin(b.pos[3]), r: P.dentro.filter(r => P.bau[0] > r[0] && P.bau[0] < r[2] && P.bau[1] > r[1] && P.bau[1] < r[3]) } : { r: [] }; })();
    const dentro = (J, i) => { const q = sala(i), dx = J.x - q.x, dz = J.z - q.z, a = dx * q.c - dz * q.s, b = dx * q.s + dz * q.c; return q.r.some(r => a > r[0] && a < r[2] && b > r[1] && b < r[3]); };
    const noBau = (J, i, d) => { const q = ptFac(i, 'facBau'); return !!q && hypot(J.x - q.x, J.z - q.z) <= d && abs(J.y - q.y) < 2.2 && dentro(J, i); };
    // portão da base de facção (0 a 9). Os dos Lava Jatos ficam de fora
    const noPortao = (J, i, d) => { const g = x.PO().L[i]; return !!g && !g.lj && hypot(J.x - g.x, J.z - g.z) <= d && abs(J.y - g.y) < 3; }, solto = i => { const P = x.PO(); return !P.tranc(i) || !!P.st[i].a; };
    // por que não pode, ou não pode mais
    const travado = J => J.caido ? 'inconsciente' : J.alg ? 'algemado' : J.p.preso ? 'preso' : J.vei ? 'veiculo' : J.lev ? 'levado' : '';
    const motivo = (J, r, t) => J.p.cpf != r.cpf ? 'trocou de personagem' : travado(J) || (J.p.fac === r.f ? 'facao' : !(r.g != null ? noPortao(J, r.g, r.dist) : noBau(J, r.f, r.dist)) ? 'longe' : r.g != null && solto(r.g) ? 'aberto' : J.prog !== r.prog && t < r.fim ? 'parou' : '');
    const nota = (J, r, res) => { r.li[6] = res; log('roubo', `${r.g != null ? 'portão' : 'baú'} de ${E.fac[r.f].n}: ${res}`, J.p?.cpf == r.cpf ? J : null); }, larga = (J, r) => { J.arr = null; if (J.prog === r.prog) J.prog = null; J.sujo = 1; };
    const cancela = (J, por) => { const r = J.arr; larga(J, r); nota(J, r, 'cancelou, ' + (por == 'facao' ? 'entrou na facção' : por == 'veiculo' ? 'veículo' : por == 'aberto' ? 'já estava aberto' : por)); env(J, { t: 'arromba', f: 'cancela', id: r.id, fac: r.f, g: r.g, msg: 'Arrombamento cancelado' + (POR[por] ? ': ' + (por == 'longe' && r.g != null ? 'você se afastou do portão' : POR[por]) : '') + '.' }); };
    const falha = (J, por) => { const r = J.arr; larga(J, r); nota(J, r, 'falhou, ' + por); env(J, { t: 'arromba', f: 'falhou', id: r.id, fac: r.f, g: r.g, msg: `Falha ao arrombar o ${r.g != null ? 'portão' : 'baú'}.` }); };
    const abriu = (J, t) => { const r = J.arr, s = le('aces'); larga(J, r); nota(J, r, 'abriu'); if (r.g != null) { const p = le('abP'); x.PO().forca(r.g, p * 1000); return env(J, { t: 'arromba', f: 'abriu', id: r.id, fac: r.f, g: r.g, ms: p * 1000, msg: `Portão arrombado. Ele fecha sozinho em ${p} s.` }); } J.arrA = { f: r.f, cpf: r.cpf, id: r.id, dist: r.dist, ate: t + s * 1000 }; env(J, { t: 'arromba', f: 'abriu', id: r.id, fac: r.f, ms: s * 1000, msg: 'Baú arrombado com sucesso.' }); };
    const fecha = J => { const q = J.arrA; J.arrA = null; if (String(J.vendo).startsWith('fac:') && +String(J.vendo).slice(4) === q.f) J.vendo = null; env(J, { t: 'arromba', f: 'fechou', id: q.id, fac: q.f, msg: 'O baú fechou.' }); };
    // o que a tela precisa para a próxima trava. em = quanto falta para ela ceder
    const prox = r => r.i < r.n ? { k: r.i, alvo: r.alvo, em: max(0, round(r.abre - agora())) } : { k: r.i, fim: 1 };
    // confere e gasta a lockpick, e põe a primeira trava. gt = número do portão; sem ele, é o baú
    const comeca = (J, f, t, dist, gt) => { const g = round(le('gasta')), port = gt != null, S = port ? FALTAP : FALTA, o = port ? 'portão' : 'baú'; if (tem(J.p.inv, 'lockpick') < g) return no(g > 1 ? `Você precisa de ${g} lockpicks para arrombar este ${o}.` : S); if (!tira(J.p.inv, 'lockpick', g)) return no(S); if (J.arrA && !port) fecha(J);
        const tot = le(port ? 'segP' : 'seg') * 1000, r = J.arr = { id: ++n, f: f.i, ...(port ? { g: gt } : {}), cpf: J.p.cpf, t0: t, fim: t + tot, tot, dist, n: round(le('pinos')), faixa: le('faixa'), i: 0, alvo: dado(20, 160), abre: t }; r.prog = J.prog = { n: 'Arrombando o ' + o, fim: r.fim, tot, f() { }, x: J.x, z: J.z, raio: 9, anim: 'mexer', falha: () => { if (J.arr === r) cancela(J, travado(J) || 'parou'); } };
        LI.reg('arromba', { u: port ? 'portao:' + gt : 'fac:' + f.i, v: g, de: J.p.cpf, obs: 'começou' }); r.li = E.livro.l.arromba.at(-1); log('roubo', `começou a arrombar o ${o} de ${f.n}`, J); vivos.set(J.sid, J); J.sujo = 1; x.suja(); return ok('', { id: r.id, n: r.n, faixa: r.faixa, ms: tot, ...prox(r), anim: 'mexer' }); };
    const acoes = {
      arromba(J, a) { const f = Number.isInteger(a.fac) && a.fac >= 0 ? E.fac[a.fac] : null, t = agora(), dist = le('dist'); if (!f) return no('Esse baú não pode ser arrombado.'); if (J.arr) return no('Você já está arrombando.'); if (J.vei) return no('Desça do veículo.'); if (travado(J)) return no('Você não consegue agora.'); if (!noBau(J, f.i, dist)) return no('Chegue perto do baú.'); if (J.p.fac === f.i) return no('Você é da facção. É só abrir.'); if (acesso(J, f.i)) return no('O baú já está aberto.'); if (AC.segura(J)) return no('Aqui é área segura.'); if (J.prog || J.fb || J.ab || J.exp || J.roubo) return no('Espere terminar o que está fazendo.');
        return comeca(J, f, t, dist); },
      // portão trancado de base alheia, pelos dois lados: quem entrou de carro também precisa sair
      arrombaPortao(J, a) { const q = x.noPt(J, a.pt, 'portao', 5), i = q ? q.pg : -1, P = x.PO(), t = agora(); if (!q || !noPortao(J, i, 4.6)) return no('Chegue perto do portão.'); const f = E.fac[P.facP(i)]; if (!f) return no('Esse portão não pode ser arrombado.'); if (J.arr) return no('Você já está arrombando.'); if (J.vei) return no('Desça do veículo.'); if (travado(J)) return no('Você não consegue agora.'); if (P.pode(J, i) || J.p.fac === f.i) return no('Você pode abrir este portão. É só abrir.'); if (solto(i)) return no(P.st[i].a ? 'O portão já está aberto.' : 'O portão está destrancado. É só abrir.'); if (AC.segura(J)) return no('Aqui é área segura.'); if (J.prog || J.fb || J.ab || J.exp || J.roubo) return no('Espere terminar o que está fazendo.'); return comeca(J, f, t, 5.4, i); },
      // uma trava. Repetida ou fora de ordem não muda nada; antes da hora é recusada
      arrombaPasso(J, a) { const r = J.arr, t = agora(); if (!r || a.id !== r.id) return no(''); if (a.k !== r.i) return Number.isInteger(a.k) && a.k >= 0 && a.k < r.i ? ok('', prox(r)) : no(''); const m = motivo(J, r, t); if (m) { cancela(J, m); return no(''); } if (r.i >= r.n) return no(''); if (t < r.abre) return no('', { cedo: 1, em: round(r.abre - t) }); if (typeof a.v != 'number' || !(abs(a.v - r.alvo) <= r.faixa + .01)) { falha(J, `errou a trava ${r.i + 1} de ${r.n}`); return no(''); }
        if (++r.i < r.n) { r.alvo = dado(20, 160); r.abre = r.t0 + r.i * r.tot / r.n; } return ok('', prox(r)); },
      arrombaPara(J, a) { if (!J.arr || a.id !== J.arr.id) return no(''); cancela(J, 'desistiu'); return ok(''); } };
    // só para quem arrombou, só naquele baú, só até a hora marcada
    const acesso = (J, i) => { const q = J.arrA; return q && q.f === i && q.cpf == J.p.cpf && agora() < q.ate && !travado(J) && noBau(J, i, q.dist) ? 1 : 0; };
    // não custa nada quando ninguém está arrombando
    function tique(t) { if (!vivos.size) return; for (const [sid, J] of vivos) { if (on.get(sid) !== J || !J.p) { J.arr = J.arrA = null; vivos.delete(sid); continue; } const r = J.arr; if (r) { const m = motivo(J, r, t); if (m) cancela(J, m); else if (t >= r.fim && r.i >= r.n) sorte() * 100 < le('falha') ? falha(J, 'a trava não cedeu') : abriu(J, t); else if (t > r.fim + FOLGA) falha(J, `acabou o tempo na trava ${r.i + 1} de ${r.n}`); } const q = J.arrA; if (q && (t >= q.ate || q.cpf != J.p.cpf || travado(J))) fecha(J); if (!J.arr && !J.arrA) vivos.delete(sid); } }
    function sai(J) { if (J.arr) { const r = J.arr; larga(J, r); nota(J, r, 'cancelou, caiu da rede'); } J.arrA = null; vivos.delete(J.sid); }
    // tudo que entra e sai do baú por uma pessoa: baú, quem, item, quantidade e hora
    const mexeu = (J, b, i, q, tirou) => { const u = 'fac:' + b.f.i; LI.reg(b.arr ? 'bau' : 'bauM', { u, v: q, de: tirou ? u : J.p.cpf, para: tirou ? J.p.cpf : u, obs: i }); };
    return { acoes, tique, sai, acesso, mexeu, dentro, vivos };
  }
  return { monta, FALTA };
})();
if (typeof module !== 'undefined') module.exports = ARROMBA;
