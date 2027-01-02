// Donos do cassino e da boate, conta da empresa, ingressos e fechamento do lucro. Só regras do servidor.
var EMPRESAS = (() => {
  const { floor, min, max, round } = Math, AJ = typeof AJUSTES !== 'undefined' ? AJUSTES : require('./ajustes.js'), PL = typeof PLANTA !== 'undefined' ? PLANTA : require('./planta.js');
  const salarioDono = v => ({ k: 'salDono', n: 'Salário do proprietário', de: 0, a: 20000, v, un: 'R$', d: 'A cada 10 minutos de serviço, pago pelo saldo disponível da casa. Zero desativa.' });
  AJ.add('cas', 'Cassino', [
    salarioDono(800),
    { k: 'preco', n: 'Preço de compra do cassino', de: 100000, a: 1e8, v: 5e6, un: 'R$', d: 'Quem compra paga isto uma vez. A reserva mínima sai deste preço.' },
    { k: 'volta', n: 'Venda para a cidade', de: 0, a: 90, v: 60, un: '%', d: 'Quanto do preço o dono recebe ao vender para a cidade.' },
    { k: 'parte', n: 'Parte do dono no lucro', de: 0, a: 100, v: 50, un: '%', d: 'O resto do lucro fica na reserva da casa.' },
    { k: 'per', n: 'Fechamento do lucro', de: 5, a: 1440, v: 60, un: 'min', d: 'De quanto em quanto tempo o lucro é dividido.' },
    { k: 'res', n: 'Reserva mínima', de: 0, a: 1e8, v: 1e6, un: 'R$', d: 'O dono só recebe depois que a reserva chega a este valor.' },
    { k: 'rake', n: 'Comissão das mesas entre jogadores', de: 0, a: 20, v: 5, un: '%', d: 'Sai do pote do pôquer e do vinte e um entre jogadores.' }]);
  AJ.add('boa', 'Boate', [
    salarioDono(500),
    { k: 'bar', n: 'Participação nas vendas do bar', de: 0, a: 100, v: 65, un: '%', d: 'Percentual de cada venda que entra na conta da boate antes do imposto da cidade.' },
    { k: 'preco', n: 'Preço de compra da boate', de: 50000, a: 1e8, v: 2e6, un: 'R$', d: 'Quem compra paga isto uma vez.' },
    { k: 'volta', n: 'Venda para a cidade', de: 0, a: 90, v: 60, un: '%', d: 'Quanto do preço o dono recebe ao vender para a cidade.' },
    { k: 'min', n: 'Ingresso: menor valor', de: 1, a: 100000, v: 50, un: 'R$', d: 'O dono não pode cobrar menos que isto.' },
    { k: 'max', n: 'Ingresso: maior valor', de: 1, a: 1e6, v: 2000, un: 'R$', d: 'O dono não pode cobrar mais que isto.' },
    { k: 'ini', n: 'Ingresso: valor inicial', de: 1, a: 1e6, v: 300, un: 'R$', d: 'Vale enquanto o dono não escolher outro.' },
    { k: 'val', n: 'Validade do ingresso', de: 5, a: 1440, v: 120, un: 'min', d: 'Dentro deste tempo dá para sair e entrar de novo.' },
    { k: 'taxa', n: 'Taxa da cidade no ingresso', de: 0, a: 90, v: 10, un: '%', d: 'O resto vai para a conta da boate.' }]);
  const MV = 150, INGS = 400, LIMT = { dia: 45, sem: 12, mes: 12 }, AP = 0, PR = 1, RK = 2, N = 3, PT = 4, IQ = 5, IV = 6, IT = 7, FUSO = 3 * 36e5; // colunas dos totais: apostas, prêmios, comissão, partidas, parte do dono, ingressos, valor dos ingressos, taxa
  // trava contra dono e amigo combinados: a casa tem uma vantagem conhecida em cada jogo, e é ela que, com o tempo, sai do bolso de quem joga. o dono pode receber, somando tudo desde a compra, no máximo essa vantagem sobre o que foi apostado, a comissão das mesas e a parte do preço que não volta para ele na venda (cred). assim, por mais que um amigo ganhe ou perca de propósito, os dois juntos na média nunca recebem mais do que pagaram. vantagem da casa contra quem joga sem errar: roleta 1 em 37; caça-níqueis 5,2%, já com o pote; vinte e um 0,18%, medido em 180 milhões de mãos
  const VANT = { roleta: 1 / 37, caca: .05, vinteum: .001, vinte6: .001 };
  const c2 = v => round(v * 100) / 100, vazia = () => ({ dono: '', at: 0, conta: 0, res: 0, prej: 0, cred: 0, pago: 0, per: { ap: 0, pr: 0, rake: 0, n: 0, ini: 0 }, tot: { dia: {}, sem: {}, mes: {}, ger: [0, 0, 0, 0, 0, 0, 0, 0] }, mv: [], ing: {} });
  // dia, semana (a segunda-feira dela) e mês no horário de Brasília
  const chaves = t => { const d = new Date(t - FUSO), z = d.toISOString(), s = new Date(d.getTime() - (d.getUTCDay() + 6) % 7 * 864e5).toISOString(); return { dia: z.slice(0, 10), sem: s.slice(0, 10), mes: z.slice(0, 7) }; };
  // divide o resultado l de um período: prejuízo antigo, reserva mínima, parte do dono (pc por cento, até o limite cred) e o resto na reserva. prejuízo novo sai da reserva; o que faltar fica anotado
  function divide(f, l, minimo, pc) { let parte = 0; if (l > 0) { const cob = min(f.prej, l), falt = min(l - cob, max(0, minimo - f.res)), sobra = c2(l - cob - falt); f.prej = c2(f.prej - cob); parte = f.dono ? max(0, floor(min(sobra * pc / 100, f.cred))) : 0; f.res = c2(f.res + falt + sobra - parte); f.conta += parte; f.cred = c2(f.cred - parte); } else if (l < 0) { const usa = min(f.res, -l); f.res = c2(f.res - usa); f.prej = c2(f.prej - l - usa); } return parte; }
  function monta(x) {
    const { E, L, on, ok, no, env, avisa, agora, log, rs, papel, porCpf, acha, nomeN, pagaQ, falta, ganha, paga, prop, noPt, casas, veics } = x, EMP = E.emp = E.emp || {}, U = new Map(), le = (g, k) => x.AJ.le(g, k), LI = x.LI;
    for (const [n, p] of L.pontos.entries()) { if (!p.pos || p.k != 'cassino' && p.k != 'boate' || U.has(p.n)) continue; const m = p.k == 'cassino' ? PL.CAS : PL.BOA; U.set(p.n, { n: p.n, i: n, t: p.k == 'cassino' ? 'cas' : 'boa', m, x: p.pos[0], y: p.pos[1], z: p.pos[2], ry: p.pos[3], c: Math.cos(p.pos[3]), s: Math.sin(p.pos[3]) }); }
    const LU = [...U.values()], BO = LU.filter(u => u.t == 'boa'), fic = u => { const f = EMP[u.n] || (EMP[u.n] = vazia()), v = vazia(); for (const k in v) if (f[k] == null) f[k] = v[k]; return f; }, FI = new Map(LU.map(u => [u, fic(u)])), ficha = u => FI.get(u);
    const mudou = f => { f.at = max(agora(), f.at + 1); x.suja(); }, livre = J => !(J.caido || J.alg || J.vei || J.p.preso), dono = (J, f) => f.dono && f.dono == J.p.cpf, adm = J => papel(J) >= 30 && !!(J.voa || J.inv || J.deus), casa = v => typeof v == 'string' ? U.get(v) : null;
    const inteiro = v => typeof v == 'number' && Number.isSafeInteger(v), chave = (J, a) => typeof a.ch == 'string' && a.ch && a.ch.length <= 24 ? 'emp:' + J.p.cpf + ':' + a.ch : '', feitos = new Map();
    // pedido com número: o mesmo número nunca é feito duas vezes; a resposta guardada volta igual
    const uma = (J, a, f) => { const k = chave(J, a); if (!k) return no('Pedido sem número. Tente de novo.'); if (feitos.has(k)) return feitos.get(k); if (LI.feito(k)) return ok('Esse pedido já foi feito.', { rep: 1 }); const r = f(); if (r.ok) { LI.marca(k); feitos.set(k, r); if (feitos.size > 300) feitos.delete(feitos.keys().next().value); } return r; };
    // linha do que mexeu no bolso de uma pessoa e na conta da casa ao mesmo tempo: é com ela que duas cópias do mundo se acertam (junta)
    const anota = (f, id, k, cpf, dP, dC) => { f.mv.push([id + ':' + k, agora(), k, cpf, dP, dC]); if (f.mv.length > MV) f.mv.splice(0, f.mv.length - MV); };
    let kT = -1, kV = null; const hoje = () => { const t = floor((agora() - FUSO) / 36e5); if (t != kT) { kT = t; kV = chaves(agora()); } return kV; };
    const soma = (f, l) => { const k = hoje(); for (const g of ['dia', 'sem', 'mes']) { const q = f.tot[g]; if (!q[k[g]]) { q[k[g]] = [0, 0, 0, 0, 0, 0, 0, 0]; const c = Object.keys(q).sort(); for (const v of c.slice(0, max(0, c.length - LIMT[g]))) delete q[v]; } for (const [i, v] of l) q[k[g]][i] = c2(q[k[g]][i] + v); } for (const [i, v] of l) f.tot.ger[i] = c2((f.tot.ger[i] || 0) + v); };
    // ---------- cassino: contas ----------
    const vistos = new Map(), visto = id => { if (vistos.has(id)) return 1; vistos.set(id, 0); if (vistos.size > 5000) vistos.delete(vistos.keys().next().value); return 0; }, valido = v => typeof v == 'number' && Number.isFinite(v) && v >= 0;
    const abre = f => { if (!f.per.ini) f.per.ini = agora(); }, liq = f => c2(f.per.ap - f.per.pr + f.per.rake), prazo = () => le('cas', 'per') * 6e4;
    const NJ = { caca: 'caça-níqueis', roleta: 'roleta', vinteum: 'vinte e um', vinte6: 'vinte e um para seis', poquer: 'pôquer', roda: 'roda da sorte' };
    // uma aposta contra a casa que terminou: ap = apostado, pr = devolvido em prêmios. o mesmo número (id) não conta duas vezes
    function aposta(lugar, o) { const u = U.get(lugar); if (!u || u.t != 'cas' || !o || !valido(o.ap) || !valido(o.pr) || !o.ap && !o.pr) return 0; if (o.id && visto('a:' + o.id)) return 0; const f = ficha(u); abre(f); f.per.ap = c2(f.per.ap + o.ap); f.per.pr = c2(f.per.pr + o.pr); f.per.n++; f.cred = c2(f.cred + o.ap * (VANT[o.j] || 0)); soma(f, [[AP, o.ap], [PR, o.pr], [N, 1]]); x.FI?.jogo?.(lugar, o.j, o.ap, o.pr, 0);
      // as mesas de seis já escrevem a partida delas no livro. das máquinas, só as grandes, para o livro não encher
      if (o.j != 'vinte6' && o.j != 'poquer' && (o.j != 'caca' || o.ap >= 1000 || o.pr >= 1000)) LI.reg('partida', { u: lugar, v: o.ap - o.pr, de: o.cpf || '', obs: `${NJ[o.j] || 'jogo'}: apostou ${rs(o.ap)}, recebeu ${rs(o.pr)}` }); mudou(f); return 1; }
    const pct = () => le('cas', 'rake');
    // partida entre jogadores: devolve a comissão da casa, nunca maior que o pote
    // o.pct é a porcentagem que a mesa mostrou antes da rodada: se a administração mudou no meio, vale a mostrada (até o limite do ajuste)
    function rake(lugar, o) { const u = U.get(lugar); if (!u || u.t != 'cas' || !o || !valido(o.pote)) return 0; const k = 'r:' + o.id; if (o.id && vistos.has(k)) return vistos.get(k); const v = min(floor(o.pote), round(floor(o.pote) * (Number.isFinite(o.pct) && o.pct >= 0 ? min(o.pct, 20) : pct()) / 100)), f = ficha(u); if (o.id) { visto(k); vistos.set(k, v); } abre(f); f.per.rake = c2(f.per.rake + v); f.per.n++; f.cred = c2(f.cred + v); soma(f, [[RK, v], [N, 1]]); x.FI?.jogo?.(lugar, o.j || 'poquer', 0, 0, v); mudou(f); return v; }
    function fecha(u) { const f = ficha(u), l = liq(f), n = f.per.n, parte = divide(f, l, le('cas', 'res'), le('cas', 'parte'));
      const J = f.dono && porCpf(f.dono);
      if (J && n) avisa(J, l < 0
        ? `${u.n} fechou com prejuízo de ${rs(-l)}. Reserva de ${rs(f.res)}. Sem repasse neste período.`
        : `${u.n} fechou com resultado de ${rs(l)}. Repasse para a conta da empresa de ${rs(parte)}.`, l < 0 ? 'mau' : 'bom');
      f.per = { ap: 0, pr: 0, rake: 0, n: 0, ini: 0 }; if (parte) { soma(f, [[PT, parte]]); x.FI?.eco?.(u.n, 'parte', parte, '', `Fechamento de ${n} partida${n == 1 ? '' : 's'}`); } LI.reg('fecho', { u: u.n, v: l, para: f.dono, obs: `${n} partida${n == 1 ? '' : 's'}, parte do dono ${rs(parte)}` }); mudou(f); return parte; }
    // dinheiro preso enquanto há partida aberta: o que a casa pode ter de pagar mais o prejuízo do período, menos a reserva
    const risco = u => u.t == 'cas' ? (x.AP?.risco?.(u.n) || 0) + (x.ME?.risco?.(u.n) || 0) : 0, preso = (u, f) => u.t == 'cas' ? min(f.conta, max(0, Math.ceil(risco(u) + max(0, -liq(f)) - f.res))) : 0, disp = (u, f) => max(0, floor(f.conta - preso(u, f)));
    // ---------- lugar ----------
    const loc = (u, X, Z) => { const a = X - u.x, b = Z - u.z; return [a * u.c - b * u.s, a * u.s + b * u.c]; }, mundo = (u, a, b) => [u.x + a * u.c + b * u.s, u.z - a * u.s + b * u.c];
    const dentro = (u, X, Y, Z) => { if (Math.abs(X - u.x) > 30 || Math.abs(Z - u.z) > 30 || Y < u.y - 2 || Y > u.y + u.m.H) return false; const [a, b] = loc(u, X, Z); return Math.abs(a) <= u.m.X && b >= u.m.Z0 && b <= u.m.Z1 || u.t == 'boa' && Math.abs(a) <= 2.2 && b > u.m.Z1 && b <= 10.5; }, gente = u => { let n = 0; for (const J of on.values()) if (J.p && !J.bot && !J.inv && !(u.t == 'boa' && J.p.cpf == ficha(u).dono) && dentro(u, J.x, J.y, J.z)) n++; return n; }; /* na boate o dono não é cliente */
    const perto = (J, u) => { for (const q of x.pts.values()) if (q.lugar == u.n && (q.t == 'painel' || q.t == 'bilheteria') && Math.hypot(J.x - q.x, J.z - q.z) < 4.5 && Math.abs(J.y - q.y) < 4) return q; return null; };
    // A cobertura é privada mesmo com ingresso ou acesso à área VIP pública do salão.
    for (const u of LU) {
      u.vip = PL.camarins[u.t === 'cas' ? 'cassino' : 'boate'];
      u.destino = x.pts.get(u.i + ':camarim1');
      u.gerencia = x.pts.get(u.i + ':painel1');
    }
    function noVip(u, X, Y, Z) {
      const v = u.vip, h = Y - u.y - v.h;
      if (h < -.32 || h > 3.65 || Math.abs(X-u.x)>25 || Math.abs(Z-u.z)>25) return false;
      const [a,b] = loc(u,X,Z);
      return Math.abs(a-v.x) < v.largura/2 && Math.abs(b-v.z) < v.fundo/2;
    }
    // segundo andar e camarim da boate (1.50): dono, administração e quem tem VIP. Os outros voltam para o pé da escada
    // cassino (1.50): na galeria da direita, a sala privativa é de quem tem VIP; o escritório e a segurança, só do dono e da administração
    function salaCas(u, X, Y, Z) { if (u.t !== 'cas' || Math.abs(X - u.x) > 30 || Math.abs(Z - u.z) > 30) return 0; const h = Y - u.y; if (h < 3 || h > 6.4) return 0; const [a, b] = loc(u, X, Z); return a > 11.4 && a < 16.75 && b > -12.4 && b < 0 ? b < -7 ? 1 : 2 : 0; }
    const barrado = (u, X, Y, Z, p, liberado) => { const s = salaCas(u, X, Y, Z); return s && !liberado && !(s == 1 && x.ehVip(p)); };
    function noAlto(u, X, Y, Z) { if (u.t !== 'boa' || Math.abs(X - u.x) > 20 || Math.abs(Z - u.z) > 20) return false; const h = Y - u.y; if (h < .55 || h > 6) return false; const [a, b] = loc(u, X, Z);
      if (h > 2.5) return Math.abs(a) < 10.6 && b > u.m.Z0 && b < 8.8; return a < -4.9 && a > -10.6 && b > u.m.Z0 && b < -6.9 && h < 2.4; }
    function saida(u, fora) {
      const [x,z] = mundo(u,0,fora && u.t === 'boa' ? 12.3 : u.m.Z1-1.25);
      return { x, y:u.y+.34, z, ry:u.ry };
    }
    function protegeVip(J,X,Y,Z) {
      for (const u of LU) if (noAlto(u, X, Y, Z) && !dono(J, ficha(u)) && !adm(J) && !x.ehVip(J.p)) { if (J.lev) x.solta(J); const [sx, sz] = mundo(u, -2.6, 7.9); x.leva(J, { x: sx, y: u.y + .34, z: sz, ry: u.ry }); avisa(J, 'Área VIP da boate: só o dono, a administração e quem tem VIP.', 'mau'); return true; }
      for (const u of LU) if (barrado(u, X, Y, Z, J.p, dono(J, ficha(u)) || adm(J))) { if (J.lev) x.solta(J); const [sx, sz] = mundo(u, 17.6, -.8); x.leva(J, { x: sx, y: u.y + 3.62, z: sz, ry: u.ry }); avisa(J, salaCas(u, X, Y, Z) == 1 ? 'Sala privativa: só o dono, a administração e quem tem VIP.' : 'Área reservada ao dono do cassino.', 'mau'); return true; }
      for (const u of LU) if (noVip(u,X,Y,Z) && !dono(J,ficha(u))) {
        if (J.lev) x.solta(J);
        x.leva(J,saida(u,true));
        avisa(J,'Camarim reservado ao proprietário.','mau');
        return true;
      }
      return false;
    }
    // ---------- boate: ingresso e porta ----------
    const preco = f => min(max(le('boa', 'min'), le('boa', 'max')), max(le('boa', 'min'), f.preco || le('boa', 'ini'))), vale = (f, cpf) => { const q = f.ing[cpf]; return q && q.ate > agora() ? q : null; }, pode = (J, u) => { const f = ficha(u); return dono(J, f) || adm(J) || J.visita == u.n || !!vale(f, J.p.cpf); };
    let vez = 0; const porta = u => { const [a, b] = mundo(u, ((vez = (vez + 1) % 5) - 2) * .65, 12.35); return { x: a, y: u.y + .3, z: b, ry: u.ry }; }, SEM = 'Compre o ingresso na bilheteria para entrar.';
    const conta = (J, u) => { const f = ficha(u), q = vale(f, J.p.cpf), o = pode(J, u) ? 1 : 0, k = u.n + o + (q?.ate || 0) + preco(f); if (J.bt == k) return; J.bt = k; env(J, { t: 'porta', u: u.n, ok: o, seg: q ? round((q.ate - agora()) / 1000) : 0, v: preco(f) }); };
    const saiu = (J, u) => { J.visita = ''; J.bt = ''; if (!pode(J, u)) avisa(J, `Seu ingresso da ${u.n} venceu. Para voltar, compre outro.`); };
    // cada posição que chega: quem não tem ingresso não passa da porta. devolve 1 quando a posição não vale
    function barra(J, X, Y, Z) { if (protegeVip(J,X,Y,Z)) return 1; for (const u of BO) { const a = X - u.x, b = Z - u.z; if (a * a + b * b > 900) continue; if (!dentro(u, X, Y, Z)) { if (J.visita == u.n) saiu(J, u); if (J.vei) J.fora = [J.x, J.y, J.z, J.yaw || 0]; continue; } if (pode(J, u)) { J.visita = u.n; return 0; } if (J.bot) return 0; const t = agora(); if (t > (J.tBarra || 0)) { J.tBarra = t + 700; tiraDe(J, u); } return 1; } return 0; }
    // leva para fora quem está sem ingresso: a pé, no colo de alguém, de carona ou dirigindo (o veículo vai junto)
    function tiraDe(J, u) { if (J.lev) x.solta?.(J); const v = J.vei ? veics[J.vei] : null; if (v && v.dir == J.sid) { const q = J.fora && !dentro(u, J.fora[0], J.fora[1], J.fora[2]) ? { x: J.fora[0], y: J.fora[1], z: J.fora[2], yaw: J.fora[3] } : { ...porta(u), yaw: u.ry }; delete q.ry; v.x = q.x; v.y = q.y; v.z = q.z; v.e = null; J.x = q.x; J.y = q.y; J.z = q.z; J.livre = agora() + 4000; env(J, { t: 'tpV', x: q.x, y: q.y, z: q.z, yaw: q.yaw }); } else x.leva(J, porta(u)); if (agora() > (J.tMsg || 0)) { J.tMsg = agora() + 5000; avisa(J, SEM, 'mau'); } }
    // quem salvou lá dentro e volta sem ingresso aparece na porta
    function entrada(p, J) { const s = p.pos; if (!s) return null;
      for (const u of BO) if (noAlto(u, ...s) && ficha(u).dono !== p.cpf && !x.ehVip(p)) { const [sx, sz] = mundo(u, -2.6, 7.9); return [sx, u.y + .34, sz]; }
      for (const u of LU) if (barrado(u, ...s, p, ficha(u).dono === p.cpf)) { const [sx, sz] = mundo(u, 17.6, -.8); return [sx, u.y + 3.62, sz]; }
      for (const u of LU) if (noVip(u,...s) && ficha(u).dono !== p.cpf) {
        const q = saida(u,true); return [q.x,q.y,q.z];
      }
      for (const u of BO) if (dentro(u, s[0], s[1], s[2])) { const f = ficha(u); if (f.dono == p.cpf || vale(f, p.cpf)) return null; const q = porta(u); return [q.x, q.y, q.z]; } return null; }
    // ---------- painel ----------
    const tot = l => ({ ap: l?.[AP] || 0, pr: l?.[PR] || 0, rake: l?.[RK] || 0, n: l?.[N] || 0, par: l?.[PT] || 0, iq: l?.[IQ] || 0, iv: l?.[IV] || 0, it: l?.[IT] || 0 }), nome = c => E.pers[c] ? nomeN(c) : c == 'cidade' ? 'a cidade' : c ? 'CPF ' + c : '', valor = u => u.t == 'cas' ? le('cas', 'preco') : le('boa', 'preco'), cidade = u => floor(min(valor(u), ficha(u).pago || valor(u)) * le(u.t, 'volta') / 100);
    const HN = { fecho: 'Fechamento do período', retirada: 'Retirada', compra: 'Compra', venda: 'Venda', transf: 'Transferência' }, linhas = (u, tipos, n) => tipos.flatMap(t => LI.lista(t, u.n, n).map(q => ({ k: t, n: HN[t] || '', t: q[1], v: q[3], de: q[4] ? nome(q[4]) : '', para: q[5] ? nome(q[5]) : '', obs: q[6] }))).sort((a, b) => b.t - a.t).slice(0, n);
    function painel(u) { const f = ficha(u), k = hoje(), r = { u: u.n, t: u.t, dono: f.dono, donoN: nome(f.dono), conta: f.conta, disp: disp(u, f), preso: preso(u, f), hoje: tot(f.tot.dia[k.dia]), sem: tot(f.tot.sem[k.sem]), mes: tot(f.tot.mes[k.mes]), ger: tot(f.tot.ger), gente: gente(u), valor: valor(u), cidade: cidade(u), volta: le(u.t, 'volta'), agora: agora() };
      if (u.t == 'cas') Object.assign(r, { res: f.res, resMin: le('cas', 'res'), prej: f.prej, parte: le('cas', 'parte'), cred: max(0, floor(f.cred)), rake: pct(), per: { ...f.per, liq: liq(f), min: le('cas', 'per'), falta: f.per.ini ? max(0, round((f.per.ini + prazo() - agora()) / 1000)) : 0 }, hist: linhas(u, ['fecho', 'retirada', 'compra', 'venda', 'transf'], 30) });
      else {
        // A venda do bar já foi creditada em firma.js. Só lemos os totais para não cobrar duas vezes.
        r.bar = le('boa', 'bar');
        for (const [g, q] of [['dia', r.hoje], ['sem', r.sem], ['mes', r.mes], ['ger', r.ger]]) {
          const rel = x.FI.resumo(u.n, g, k[g]);
          q.bar = rel.c.venda || 0;
          q.despesas = rel.desp;
          q.resultado = rel.liq;
        }
      }
      r.salDono = proLabore(u.n);
      if (u.t == 'boa') Object.assign(r, { preco: preco(f), min: le('boa', 'min'), max: le('boa', 'max'), val: le('boa', 'val'), taxa: le('boa', 'taxa'), ativos: Object.values(f.ing).filter(q => q.ate > agora()).length, vendas: LI.lista('ingresso', u.n, 30).map(q => ({ t: q[1], v: q[3], n: nome(q[4]), obs: q[6] })), hist: linhas(u, ['retirada', 'compra', 'venda', 'transf'], 30) }); return r; }
    const publico = (J, u) => { const f = ficha(u); return { u: u.n, t: u.t, meu: 0, donoN: f.dono ? E.pers[f.dono]?.nome || 'outra pessoa' : '', valor: valor(u), tem: J.p.din + J.p.banco, parte: le('cas', 'parte'), rake: pct(), resMin: le('cas', 'res'), min: le('cas', 'per'), taxa: le('boa', 'taxa') }; }, vePainel = (J, u) => { J.painel = u.n; J.pAt = ficha(u).at; J.pG = gente(u); J.pT = agora(); return painel(u); };
    const VAZ = 'Há partidas abertas com dinheiro da conta. Espere terminarem.';
    // o saldo da conta vai para o banco de quem sai; reserva, prejuízo e ingressos ficam com a casa
    const passa = (u, f, K, v) => { const c = f.conta, anterior = porCpf(K.cpf);
      if (anterior && noVip(u,anterior.x,anterior.y,anterior.z)) x.leva(anterior,saida(u,true));
      x.NG.tiraServ(K.cpf, x.NG.U.get(u.n)); ganha(K, v + c, 'banco'); f.conta = 0; const J = porCpf(K.cpf); if (J) J.sujo = 1; return c; }, reserva = (u, f) => { f.pago = valor(u); if (u.t != 'cas') return; f.cred = f.pago - cidade(u); const falt = max(0, min(valor(u), le('cas', 'res') - f.res)); f.res = c2(f.res + falt); }, portas = () => { for (const J of on.values()) J.bt = ''; };
    const op = {
      camarim(J,a) {
        const u = casa(a.u);
        if (!u?.destino || !dono(J,ficha(u))) return no('Só o proprietário entra no camarim.');
        if (!livre(J) || J.lev || [...on.values()].some(k=>k.lev === J.sid)) return no('Entre a pé e sem carregar ninguém.');
        const q = u.gerencia;
        if (!q || Math.hypot(J.x-q.x,J.z-q.z)>2.5 || Math.abs(J.y-q.y)>1.7) return no('Vá até a gerência dentro de '+u.n+'.');
        x.leva(J,{...u.destino,y:u.destino.y+.16});
        return ok('Camarim VIP. Use a interação para trocar de roupa ou voltar.');
      },
      sairVip(J,a) {
        const u = casa(a.u);
        if (!u || !noVip(u,J.x,J.y,J.z)) return no('Você não está nesse camarim.');
        x.leva(J,saida(u,!dono(J,ficha(u))));
        return ok('Você saiu do camarim.');
      },
      // abre o painel: para o dono e a administração vem tudo; para os outros, só se está à venda
      ver(J, a) { const q = x.pts.get(a.pt), u = casa(a.u) || (q ? casa(q.lugar) : null); if (!u) return no('Esse lugar não tem dono.'); const f = ficha(u); if (dono(J, f)) return ok('', { m: { ...vePainel(J, u), meu: 1 } }); if (a.adm && papel(J) >= 80) return ok('', { m: { ...vePainel(J, u), meu: 0, adm: 1 } }); if (!perto(J, u)) return no('Chegue perto do balcão da gerência.'); return ok('', { m: publico(J, u) }); },
      fim(J) { J.painel = ''; return ok(''); },
      minhas(J) { return ok('', { l: LU.filter(u => dono(J, ficha(u))).map(u => ({ u: u.n, t: u.t, conta: ficha(u).conta, x: u.x, z: u.z, y: u.y })) }); },
      compra(J, a) { return uma(J, a, () => { const u = casa(a.u), f = u && ficha(u); if (!u) return no('Esse lugar não está à venda.'); if (!livre(J)) return no('Você não consegue agora.'); if (!perto(J, u)) return no('Chegue perto do balcão da gerência.'); if (f.dono) return no(f.dono == J.p.cpf ? 'Esse lugar já é seu.' : 'Outra pessoa já comprou este lugar.'); const v = valor(u); if (a.v !== v) return no(`O preço agora é ${rs(v)}. Confira e confirme de novo.`, { v }); if (!pagaQ(J, v)) return no('Dinheiro insuficiente. ' + falta(J, v)); f.dono = J.p.cpf; f.desde = agora(); reserva(u, f); const id = LI.reg('compra', { u: u.n, v, de: J.p.cpf, para: 'cidade' }); anota(f, id, 'compra', J.p.cpf, -v, 0); mudou(f); portas(); J.sujo = 1; log('negocio', `comprou ${u.n} por ${rs(v)}`, J); return ok(`${u.n} agora é ${u.t == 'cas' ? 'seu' : 'sua'}.`); }); },
      retira(J, a) { return uma(J, a, () => { const u = casa(a.u), f = u && ficha(u); if (!u || !dono(J, f)) return no('Só o dono retira.'); if (J.alg) return no('Você não consegue agora.'); if (!inteiro(a.v) || a.v < 1) return no('Digite um valor em reais, sem centavos.'); const d = disp(u, f); if (a.v > d) return no(d < f.conta && a.v <= f.conta ? VAZ + ` Agora dá para retirar ${rs(d)}.` : `A conta tem ${rs(d)} para retirar.`); f.conta -= a.v; ganha(J.p, a.v, 'banco'); const id = LI.reg('retirada', { u: u.n, v: a.v, de: u.n, para: J.p.cpf }); anota(f, id, 'ret', J.p.cpf, a.v, -a.v); x.FI?.eco?.(u.n, 'saque', -a.v, J.p.cpf, '', id, 1); mudou(f); J.sujo = 1; log('negocio', `retirou ${rs(a.v)} de ${u.n}`, J); return ok(`${rs(a.v)} foram para o seu banco.`, { m: { ...vePainel(J, u), meu: 1 } }); }); },
      vende(J, a) { return uma(J, a, () => { const u = casa(a.u), f = u && ficha(u); if (!u || !dono(J, f)) return no('Só o dono vende.'); if (J.alg) return no('Você não consegue agora.'); if (preso(u, f)) return no(VAZ); const v = cidade(u); if (a.v !== v) return no(`A cidade agora paga ${rs(v)}. Confira e confirme de novo.`, { v }); const c = passa(u, f, J.p, v); f.dono = ''; const id = LI.reg('venda', { u: u.n, v, de: J.p.cpf, para: 'cidade', obs: c ? 'mais ' + rs(c) + ' da conta' : '' }); anota(f, id, 'venda', J.p.cpf, v + c, -c); mudou(f); portas(); log('negocio', `vendeu ${u.n} para a cidade por ${rs(v)}`, J); return ok(`Vendido. ${rs(v + c)} foram para o seu banco.`); }); },
      // vender para um jogador ou passar de graça: a outra pessoa precisa aceitar
      oferta(J, a) { const u = casa(a.u), f = u && ficha(u); if (!u || !dono(J, f)) return no('Só o dono vende.'); if (J.alg) return no('Você não consegue agora.'); const gratis = a.k == 'transf', v = gratis ? 0 : a.v; if (!gratis && (!inteiro(v) || v < 1 || v > 1e9)) return no('Digite um valor em reais, sem centavos.'); const cpf = acha(a.cpf), K = porCpf(cpf); if (cpf == J.p.cpf) return no('Esse CPF é o seu.'); if (!E.pers[cpf]) return no('CPF não encontrado.'); if (!K) return no(`${E.pers[cpf].nome} precisa estar no jogo para aceitar.`); if (preso(u, f)) return no(VAZ); for (const [i, q] of prop) if (q.tipo == 'emp' && q.dados.u == u.n) prop.delete(i); const id = E.seq++; prop.set(id, { id, de: J.p.cpf, para: cpf, tipo: 'emp', dados: { u: u.n, v, k: gratis ? 'transf' : 'venda' }, fim: agora() + 60000 }); env(K, { t: 'proposta', id, txt: gratis ? `${J.p.nome} quer passar ${u.n} para você, sem cobrar nada. Você vira o dono. Aceita?` : `${J.p.nome} quer te vender ${u.n} por ${rs(v)}. Aceita?` }); return ok(`Pedido enviado para ${K.p.nome}. A pessoa tem 1 minuto para aceitar.`); },
      preco(J, a) { const u = casa(a.u), f = u && ficha(u), lo = le('boa', 'min'), hi = max(lo, le('boa', 'max')); if (!u || u.t != 'boa' || !dono(J, f)) return no('Só o dono muda o valor.'); if (!inteiro(a.v)) return no('Digite um valor em reais, sem centavos.'); if (a.v < lo || a.v > hi) return no(`O ingresso pode custar de ${rs(lo)} a ${rs(hi)}.`); f.preco = a.v; mudou(f); log('negocio', `mudou o ingresso da ${u.n} para ${rs(a.v)}`, J); return ok(`Ingresso agora custa ${rs(a.v)}.`, { m: { ...vePainel(J, u), meu: 1 } }); },
      // administração: lista e posse (o mesmo que já existe para as lojas)
      adm(J, a) { if (papel(J) < 80) return no('Sem permissão.'); if (a.k == 'posse' || a.k == 'livre') { const u = casa(a.u), f = u && ficha(u); if (!u) return no('Esse lugar não existe.'); const cpf = a.k == 'posse' ? acha(a.cpf) : ''; if (a.k == 'posse' && (!cpf || !Object.hasOwn(E.pers, cpf) || E.pers[cpf].bot)) return no('CPF não encontrado.'); if (a.anterior != null && a.anterior !== f.dono) return no('A posse mudou. Confira o dono atual e tente de novo.');
        const r = x.FI.nomeia(u.n, cpf, J.p.cpf); if (!r.ok) return r; log('admin', cpf ? `passou ${u.n} para ${E.pers[cpf].nome}` : `tirou o dono de ${u.n}`, J); } return ok('', { l: LU.map(u => { const f = ficha(u); return { u: u.n, t: u.t, dono: f.dono, donoN: nome(f.dono), conta: f.conta, x: u.x, z: u.z, y: u.y }; }) }); } };
    // a administração passa (ou tira) a posse, mesmo com a pessoa fora do jogo. devolve o motivo da recusa ou nada
    function posse(n, cpf) { const u = casa(n), f = u && ficha(u); if (!u) return 'Esse lugar não existe.'; if (cpf == f.dono) return 'Nada mudou.'; if (preso(u, f)) return VAZ; const ex = E.pers[f.dono], c = ex ? f.conta : 0, id = LI.reg('transf', { u: u.n, v: 0, de: f.dono, para: cpf || 'cidade', obs: 'pela administração' }); if (ex) { passa(u, f, ex, 0); anota(f, id, 'sai', ex.cpf, c, -c); const K = porCpf(ex.cpf); if (K) avisa(K, `${u.n} não é mais ${u.t == 'cas' ? 'seu' : 'sua'}.`); } f.dono = cpf; if (cpf) { anota(f, id, 'entra', cpf, 0, 0); f.desde = agora();
        // Uma única dotação inicial, inacessível para saques. Trocar o dono não repõe perdas.
        if (u.t == 'cas' && !f.pago && !f.prej) f.res = max(f.res, min(valor(u), le('cas', 'res')));
        f.pago = valor(u); f.cred = max(f.cred, f.pago - cidade(u)); const K = porCpf(cpf); if (K) avisa(K, `A administração passou ${u.n} para você.`, 'bom'); } mudou(f); portas(); return ''; }
    // o que firma.js usa: salário, depósito e despesa na mesma conta. k: 'ret' e 'sal' tiram da conta para o bolso; 'dep' põe; 'mov' não mexe em bolso nenhum
    const proLabore = n => min(le('firma', 'sal'), le(U.get(n).t, 'salDono'));
    const mexe = (n, id, k, cpf, dP, dC) => { const f = ficha(U.get(n)); f.conta += dC; anota(f, id, k, cpf, dP, dC); mudou(f); }, poeIngresso = (n, v) => { const u = U.get(n), lo = le('boa', 'min'), hi = max(lo, le('boa', 'max')); if (!inteiro(v) || v < lo || v > hi) return `O ingresso pode custar de ${rs(lo)} a ${rs(hi)}.`; ficha(u).preco = v; mudou(ficha(u)); portas(); return ''; };
    const acoes = {
      emp(J, a) { const f = typeof a.op == 'string' && Object.hasOwn(op, a.op) ? op[a.op] : null; return f ? f(J, a) : no('Pedido desconhecido.'); },
      // bilheteria: cobra, registra, credita a casa e libera a porta de uma vez só. quem já tem ingresso valendo não paga de novo
      ingresso(J, a) { const q = noPt(J, a.pt, 'bilheteria', 4.5), u = q && casa(q.lugar); if (!u) return no('Chegue perto da bilheteria.'); const f = ficha(u), v = preco(f), i = vale(f, J.p.cpf), meu = dono(J, f) ? 1 : 0, e = { u: u.n, v, banco: J.p.banco, din: J.p.din, val: le('boa', 'val'), seg: i ? round((i.ate - agora()) / 1000) : 0, meu, adm: adm(J) ? 1 : 0, livre: f.dono ? 0 : valor(u) }; if (a.op == 'ver') return ok('', e); if (a.op != 'compra') return no('Pedido desconhecido.'); if (!livre(J)) return no('Você não consegue agora.'); if (meu) return ok('A casa é sua: pode entrar.', e); if (i) return ok('Seu ingresso ainda vale. Pode entrar.', e);
        return uma(J, a, () => { if (a.meio != 'banco' && a.meio != 'din') return no('Escolha banco ou dinheiro.'); if (a.v !== v) return no(`O valor do ingresso agora é ${rs(v)}. Confira e confirme de novo.`, e); if (!paga(J.p, v, a.meio == 'banco' ? 'banco' : undefined)) return no('Saldo insuficiente para comprar o ingresso.', e); const t = agora(), taxa = f.dono ? min(v, round(v * le('boa', 'taxa') / 100)) : v, l = v - taxa, id = LI.reg('ingresso', { u: u.n, v, de: J.p.cpf, para: u.n, obs: a.meio == 'banco' ? 'banco' : 'dinheiro' }); f.conta += l; f.ing[J.p.cpf] = { id, t, ate: t + le('boa', 'val') * 6e4, v }; const c = Object.keys(f.ing); if (c.length > INGS || c.length % 20 == 0) for (const k of c) if (f.ing[k].ate < t) delete f.ing[k]; anota(f, id, 'ing', J.p.cpf, -v, l); soma(f, [[IQ, 1], [IV, v], [IT, taxa]]); x.FI?.eco?.(u.n, 'ingresso', l, J.p.cpf, taxa ? `Taxa da cidade: ${rs(taxa)}` : '', id); if (taxa) x.GO?.credita?.(taxa, 'imposto', 'Ingresso da ' + u.n, 'ing:' + u.n, J.p.cpf); mudou(f); J.sujo = 1; conta(J, u); log('negocio', `comprou ingresso da ${u.n} por ${rs(v)}`, J); return ok('Ingresso comprado. Pode entrar.', { ...e, seg: round(le('boa', 'val') * 60), banco: J.p.banco, din: J.p.din }); }); } };
    // proposta aceita (responder, no núcleo). J compra ou recebe de K. devolve erro ou nada
    function aceita(J, K, d) { const u = casa(d.u), f = u && ficha(u); if (!u || f.dono != K.p.cpf) return no(`${d.u} não está mais disponível.`); if (preso(u, f)) { avisa(K, VAZ, 'mau'); return no(VAZ); } if (d.v && !pagaQ(J, d.v)) { avisa(K, J.p.nome + ' não tem dinheiro para isso.'); return no('Dinheiro insuficiente. ' + falta(J, d.v)); } const c = passa(u, f, K.p, d.v); f.dono = J.p.cpf; f.desde = agora(); const id = LI.reg(d.k == 'transf' ? 'transf' : 'venda', { u: u.n, v: d.v, de: K.p.cpf, para: J.p.cpf, obs: c ? 'mais ' + rs(c) + ' da conta' : '' }); anota(f, id, 'sai', K.p.cpf, d.v + c, -c); anota(f, id, 'entra', J.p.cpf, -d.v, 0); mudou(f); portas(); log('negocio', `${d.k == 'transf' ? 'passou' : 'vendeu'} ${u.n} para ${J.p.nome}${d.v ? ' por ' + rs(d.v) : ''}`, K); return null; }
    let t1 = 0; function tique() { const t = agora(); if (t - t1 < 1000 && t >= t1) return; t1 = t; for (const u of LU) if (u.t == 'cas') { const f = ficha(u); if (f.per.ini && (t - f.per.ini >= prazo() || f.per.ini > t + 6e4)) fecha(u); }
      for (const J of on.values()) { if (!J.p || J.bot || protegeVip(J,J.x,J.y,J.z)) continue; for (const u of BO) { const a = J.x - u.x, b = J.z - u.z, d = a * a + b * b; if (d > 6400) continue; if (dentro(u, J.x, J.y, J.z)) { if (pode(J, u)) J.visita = u.n; else tiraDe(J, u); } else if (J.visita == u.n) saiu(J, u); conta(J, u); }
        // painel aberto: uma mensagem por segundo no máximo, e só se algo mudou
        if (J.painel) { const u = U.get(J.painel), f = u && ficha(u), meu = f && dono(J, f); if (!u || !meu && papel(J) < 80) { J.painel = ''; env(J, { t: 'emp', fim: 1 }); continue; } const g = gente(u); if (f.at != J.pAt || g != J.pG || t - J.pT > 15000) { J.pAt = f.at; J.pG = g; J.pT = t; env(J, { t: 'emp', m: { ...painel(u), meu: meu ? 1 : 0, adm: meu ? 0 : 1 } }); } } } }
    function sai(J) { J.painel = ''; J.visita = ''; J.bt = ''; }
    return { acoes, tique, sai, aposta, rake, pct, aceita, barra, entrada, fecha: n => fecha(U.get(n)), painel: n => painel(U.get(n)), pode: (J, n) => pode(J, U.get(n)), U, dono: n => ficha(U.get(n))?.dono || '', saldo: n => ficha(U.get(n)).conta, disp: n => disp(U.get(n), ficha(U.get(n))), mexe, posse, proLabore, poeIngresso, ingresso: n => ({ v: preco(ficha(U.get(n))), min: le('boa', 'min'), max: max(le('boa', 'min'), le('boa', 'max')) }), totais: (n, g, k) => { const T = ficha(U.get(n)).tot; return tot(g == 'ger' ? T.ger : T[g][k]); } };
  }
  // ---------- duas cópias do mundo ----------
  // de cada empresa vale a ficha com o "at" maior, inteira. quem veio da outra cópia traz o bolso da outra história: as linhas de mv dizem o que só um dos lados viu, e a conta (ou o bolso) é acertada para nenhum real contar duas vezes
  function junta(A, B) { if (!B.emp) return; const a = A.emp || (A.emp = {}), daB = c => A.pers[c] === B.pers[c], posse = t => t == 'compra' || t == 'venda' || t == 'sai' || t == 'entra';
    for (const [n, fb0] of Object.entries(B.emp)) { const fb = { ...vazia(), ...fb0 }, fa = { ...vazia(), ...a[n] }, W = fb.at > fa.at ? { ...fb } : { ...fa }, P = fb.at > fa.at ? fa : fb, ks = l => new Set(l.map(q => q[0] + q[3])), iA = ks(fa.mv), iB = ks(fb.mv), iW = ks(W.mv), iP = ks(P.mv), corte = max(...[fa, fb].map(f => f.mv.length >= MV ? f.mv[0][1] : 0)), sabe = (k, cpf) => (daB(cpf) ? iB : iA).has(k), todas = new Map([...fa.mv, ...fb.mv].map(q => [q[0] + q[3], q])); let mexeu = 0;
      const so = (i, o) => [...todas].filter(([k, q]) => q[1] >= corte && i.has(k) && !o.has(k)), soW = so(iW, iP), soP = so(iP, iW), adota = soP.some(([, q]) => posse(q[2])) && !soW.some(([, q]) => posse(q[2])); if (adota) for (const k of ['dono', 'cred', 'pago', 'desde']) W[k] = P[k];
      const nula = new Set(), da = (p, v, t) => { if (p.banco + v >= 0) { p.banco += v; return; } if (t != 'compra' || W.dono != p.cpf) p.banco = 0; if (W.dono == p.cpf) W.dono = ''; };
      // só a ficha que perdeu viu: venda, compra e transferência valem se a outra não mudou de dono; senão são desfeitas no bolso de quem mexeu
      for (const [k, [, , t, cpf, dP, dC]] of soP) { const p = A.pers[cpf], s = p && sabe(k, cpf); if (posse(t)) { if (adota) { W.conta += dC; if (p && !s) da(p, dP, t); mexeu = 1; } else { nula.add(k); if (s) { p.banco = max(0, p.banco - dP); mexeu = 1; } } } else if (s || !cpf) { W.conta += dC; mexeu = 1; } else nula.add(k); }
      // só a ficha que ficou viu: falta acertar o bolso (ou, no ingresso não cobrado, a conta)
      for (const [k, [, , t, cpf, dP, dC]] of soW) { const p = A.pers[cpf]; if (!p || sabe(k, cpf)) continue; mexeu = 1; if (t == 'ing' || t == 'dep') { W.conta -= dC; nula.add(k); } else da(p, dP, t); }
      if (W.conta < 0) { let f = -W.conta; const r = min(W.res, f); W.conta = 0; W.res = c2(W.res - r); f = c2(f - r); for (const [, q] of [...soP, ...soW]) { const p = f > 0 && q[4] > 0 && q[5] < 0 && A.pers[q[3]]; if (p) { const k = min(p.banco, f, -q[5]); p.banco -= k; f -= k; } } W.prej = c2(W.prej + f); }
      W.ing = { ...W.ing }; for (const [c, q] of Object.entries(P.ing)) if (!W.ing[c] || q.ate > W.ing[c].ate) W.ing[c] = q; W.mv = [...todas].filter(([k]) => !nula.has(k)).map(([, q]) => q).sort((x, y) => x[1] - y[1]).slice(-MV); if (mexeu) W.at = max(fa.at, fb.at) + 1; a[n] = W; } }
  return { monta, junta, vazia, chaves, divide, VANT, MV, LIMT };
})();
if (typeof module !== 'undefined') module.exports = EMPRESAS;
