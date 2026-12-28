// Mesas de até seis jogadores: pôquer Texas Hold'em e vinte e um. Embaralhar, distribuir, conferir e pagar é só no servidor.
// A conversa com a tela (jogo/mesasV.js) é a ação 'mesa6' e o recado 'mesa6'. As fichas da pessoa ficam em p.mesa e só mudam quando a rodada acaba: se o servidor cair no meio, cada um recebe de volta o que tinha.
var MESAS = (() => {
  const { min, max, floor, hypot, sin, cos, PI, atan2 } = Math, AJ = typeof AJUSTES !== 'undefined' ? AJUSTES : typeof require !== 'undefined' ? require('./ajustes.js') : null;
  AJ?.add('mes', 'Mesas do cassino', [
    { k: 'tempo', n: 'Tempo por jogada', de: 10, a: 90, v: 25, un: 's', d: 'Acabou o tempo: a pessoa passa, para ou desiste.' },
    { k: 'faltas', n: 'Vezes sem jogar', de: 1, a: 10, v: 2, un: '', d: 'Quantas vezes seguidas alguém deixa o tempo acabar antes de sair da mesa.' },
    { k: 'prazo', n: 'Espera de quem caiu da rede', de: 10, a: 300, v: 60, un: 's', d: 'O lugar fica guardado por esse tempo.' },
    { k: 'pMin', n: 'Pôquer: entrada mínima', de: 100, a: 1e6, v: 2000, un: 'R$', d: 'Fichas para sentar na mesa de pôquer.' },
    { k: 'pMax', n: 'Pôquer: entrada máxima', de: 100, a: 1e7, v: 50000, un: 'R$', d: 'O máximo de fichas que dá para comprar.' },
    { k: 'cego', n: 'Pôquer: cego pequeno', de: 1, a: 1e5, v: 50, un: 'R$', d: 'O cego grande é sempre o dobro.' },
    { k: 'vMin', n: 'Vinte e um: entrada mínima', de: 100, a: 1e6, v: 1000, un: 'R$', d: 'Fichas para sentar na mesa de vinte e um.' },
    { k: 'vMax', n: 'Vinte e um: entrada máxima', de: 100, a: 1e7, v: 100000, un: 'R$', d: 'O máximo de fichas que dá para comprar.' },
    { k: 'bMin', n: 'Vinte e um da casa: aposta mínima', de: 10, a: 1e5, v: 50, un: 'R$', d: '' },
    { k: 'bMax', n: 'Vinte e um da casa: aposta máxima', de: 10, a: 1e6, v: 20000, un: 'R$', d: '' },
    { k: 'aposta', n: 'Vinte e um da casa: tempo para apostar', de: 5, a: 60, v: 15, un: 's', d: 'Começa a contar na primeira aposta.' },
    { k: 'disp', n: 'Vinte e um entre jogadores: entrada da rodada', de: 10, a: 1e6, v: 500, un: 'R$', d: 'Todos põem o mesmo valor no pote.' }]);
  // ---------- lugar da mesa e das cadeiras: a mesma conta no servidor e no desenho ----------
  const MED = { A: 1.35, B: .70, cad: .38, alt: .92, raioD: 1.35, planoD: -.55, vao: [2.15, 1.55] }, LONGE = 16;
  const forma = q => q.t == 'vinte6' && q.modo != 'disputa' ? 'meia' : 'oval';
  // [x, z, rumo] no espaço da mesa, no sentido do relógio visto de cima: a cadeira seguinte é a da esquerda
  const X6 = MED.A + MED.cad, Z6 = MED.B + MED.cad, LUG = { oval: [[X6, 0, -PI / 2], [.52, Z6, PI], [-.52, Z6, PI], [-X6, 0, PI / 2], [-.52, -Z6, 0], [.52, -Z6, 0]], meia: Array.from({ length: 6 }, (_, i) => { const a = (10 + i * 32) * PI / 180, r = MED.raioD + MED.cad; return [r * cos(a), MED.planoD + r * sin(a), atan2(-cos(a), -sin(a))]; }) };
  const cadeiras = q => { const c = cos(q.ry || 0), s = sin(q.ry || 0); return LUG[forma(q)].map(([a, b, r]) => [q.x + a * c + b * s, q.y - .02, q.z - a * s + b * c, (q.ry || 0) + r]); };

  // ---------- sorteio de verdade: nunca Math.random. Número de 0 a n - 1 sem preferência por nenhum ----------
  const CR = typeof process !== 'undefined' && process.versions?.node && typeof require !== 'undefined' ? require('crypto') : null, SAC = new Uint32Array(1024); let iS = 1024;
  const s32 = () => { if (iS >= 1024) { CR ? CR.randomFillSync(SAC) : globalThis.crypto.getRandomValues(SAC); iS = 0; } const v = SAC[iS]; SAC[iS++] = 0; return v; };
  const ate = n => { const lim = 4294967296 - 4294967296 % n; let v; do v = s32(); while (v >= lim); return v % n; };
  const baralho = (k = 1) => { const b = []; for (let j = 0; j < k; j++) for (let i = 0; i < 52; i++) b.push(i); for (let i = b.length - 1; i > 0; i--) { const j = ate(i + 1), c = b[i]; b[i] = b[j]; b[j] = c; } return b; };

  // ---------- pôquer: força da mão. Quanto maior o número, melhor; igual = empate. Vale com 2 a 7 cartas ----------
  // categoria: 0 carta alta, 1 par, 2 dois pares, 3 trinca, 4 sequência, 5 flush, 6 full house, 7 quadra, 8 sequência do mesmo naipe. depois vêm os desempates, do maior para o menor
  const CT = new Uint8Array(15), NB = new Uint32Array(4), NQ = new Uint8Array(4);
  const seqDe = b => { for (let h = 14; h > 5; h--) if ((b >> (h - 4) & 31) == 31) return h; return (b & 0x403c) == 0x403c ? 5 : 0; }; // a última é ás, dois, três, quatro e cinco
  const altas = (b, n) => { let r = 0; for (let h = 14; h > 1 && n; h--) if (b >> h & 1) { r = r * 16 + h; n--; } while (n--) r *= 16; return r; };
  function forca(cs) {
    CT.fill(0); NB.fill(0); NQ.fill(0); let b = 0, fl = -1, q4 = 0, t1 = 0, t2 = 0, p1 = 0, p2 = 0;
    for (const c of cs) { const h = c % 13 ? c % 13 + 1 : 14, n = c / 13 | 0; CT[h]++; NB[n] |= 1 << h; b |= 1 << h; if (++NQ[n] > 4) fl = n; }
    if (fl >= 0) { const s = seqDe(NB[fl]); if (s) return 0x800000 + s * 0x10000; }
    for (let h = 14; h > 1; h--) { const k = CT[h]; if (k == 4) q4 = q4 || h; else if (k == 3) t1 ? t2 = t2 || h : t1 = h; else if (k == 2) p1 ? p2 = p2 || h : p1 = h; }
    if (q4) return 0x700000 + q4 * 0x10000 + altas(b & ~(1 << q4), 1) * 0x1000;
    if (t1 && (t2 || p1)) return 0x600000 + t1 * 0x10000 + max(t2, p1) * 0x1000;
    if (fl >= 0) return 0x500000 + altas(NB[fl], 5);
    const s = seqDe(b); if (s) return 0x400000 + s * 0x10000;
    if (t1) return 0x300000 + t1 * 0x10000 + altas(b & ~(1 << t1), 2) * 0x100;
    if (p2) return 0x200000 + p1 * 0x10000 + p2 * 0x1000 + altas(b & ~(1 << p1 | 1 << p2), 1) * 0x100;
    if (p1) return 0x100000 + p1 * 0x10000 + altas(b & ~(1 << p1), 3) * 0x10;
    return altas(b, 5);
  }
  // as cinco cartas que formam a mão, para a tela destacar
  function cinco(cs) { if (cs.length < 6) return [...cs]; const F = forca(cs), n = cs.length; for (let a = 0; a < n; a++) for (let b = n > 6 ? a + 1 : a; b < n; b++) { const l = cs.filter((_, i) => i != a && i != b); if (l.length == 5 && forca(l) == F) return l; } return cs.slice(0, 5); }
  const UM = ['', '', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'valete', 'dama', 'rei', 'ás'], VAR = { 11: 'valetes', 12: 'damas', 13: 'reis', 14: 'ases' }, vs = h => VAR[h] || UM[h];
  const nomeMao = f => { const c = f >> 20, a = f >> 16 & 15, b = f >> 12 & 15; return ['Carta alta, ' + UM[a], 'Par de ' + vs(a), `Dois pares, ${UM[a]} e ${UM[b]}`, 'Trinca de ' + vs(a), 'Sequência até ' + UM[a], 'Flush, maior carta ' + UM[a], `Full house, ${UM[a]} com ${UM[b]}`, 'Quadra de ' + vs(a), a == 14 ? 'Sequência real' : 'Sequência do mesmo naipe até ' + UM[a]][c]; };

  // ---------- a mesa: M guarda tudo da rodada, cad são os seis lugares ----------
  // lugar S: cpf, nome, sid, f (fichas), ap (na frente dele nesta rua), tot (posto na rodada), cs (cartas), na (está na rodada), est, agiu, faltas, caiu, sai
  const novaMesa = q => ({ q, t: q.t, modo: q.t == 'vinte6' ? q.modo || 'banca' : '', cad: Array(6).fill(null), fase: 'espera', r: 0, n: 0, vez: -1, fim: 0, tot: 0, seq: 0, btn: -1, psb: -1, pbb: -1, deu: new Map(), sb: -1, bb: -1, mesa: [], b: [], alta: 0, salto: 0, corre: 0, casa: [], vira: 0, mao: 0, ordem: [], res: null, ev: [], vendo: new Set(), id: '' });
  const ev = (M, e, o) => M.ev.push({ e, ...o }), prox = (M, c, f) => { for (let k = 1; k <= 6; k++) { const i = (c + k + 6) % 6; if (M.cad[i] && f(M.cad[i], i)) return i; } return -1; };
  const gente = M => M.cad.filter(Boolean), vivo = S => S.na && S.est != 'fora', soJoga = S => S.na && S.est == 'joga';
  const poeF = (S, v) => { v = min(v, S.f); S.f -= v; S.ap += v; S.tot += v; if (!S.f && S.est == 'joga') S.est = 'tudo'; return v; };

  // ---------- pôquer ----------
  // quem paga os cegos: o grande anda uma cadeira ocupada por rodada, o pequeno fica onde estava o grande e o botão onde estava o pequeno (podem cair em cadeira vazia: ninguém paga o grande duas vezes seguidas). Com dois, o botão paga o pequeno
  function posicoes(M, l) {
    const at = i => l.includes(i), px = c => prox(M, c, (_, i) => at(i)); let bt, ps, pb;
    if (M.pbb < 0) { bt = l[ate(l.length)]; ps = l.length == 2 ? bt : px(bt); pb = px(ps); }
    else { pb = px(M.pbb); if (l.length == 2) bt = ps = l.find(i => i != pb); else { ps = M.pbb; bt = M.psb; if (bt == pb || bt == ps || bt < 0) for (let k = 1; k < 6; k++) { const i = (ps - k + 6) % 6; if (at(i) && i != pb) { bt = i; break; } } } }
    // quem acabou de chegar entre o botão e o cego pequeno espera uma rodada
    if (l.length > 2) for (let i = (bt + 1) % 6; i != ps; i = (i + 1) % 6) if (at(i) && M.cad[i].novo) return posicoes(M, l.filter(k => k != i));
    return { l, bt, ps, pb };
  }
  function pqComeca(M, cego, cartas) {
    let l = []; M.cad.forEach((S, i) => { if (S && !S.sai) { S.na = 0; S.ap = S.tot = 0; S.cs = []; S.est = 'espera'; S.agiu = 0; if (S.f > 0) S.caiu ? S.deve = 1 : l.push(i); } }); if (l.length < 2) return false;
    // quem saiu da mesa (ou caiu) e voltou logo só recebe cartas na sua vez do cego grande: senão daria para levantar sempre antes de pagar. se faltar gente, joga já
    if (M.pbb >= 0) { const g = prox(M, M.pbb, (_, i) => l.includes(i)); for (const i of [...l]) if (M.cad[i].deve && i != g && l.length > 2) l = l.filter(k => k != i); }
    const P = posicoes(M, l); l = P.l; M.btn = P.bt; M.psb = P.ps; M.pbb = P.pb; M.sb = l.includes(P.ps) ? P.ps : -1; M.bb = P.pb; M.cego = cego; M.r++; M.b = cartas || baralho(); M.mesa = []; M.res = null; M.corre = 0; M.fase = 'pre';
    for (const i of l) { const S = M.cad[i]; S.na = 1; S.novo = S.deve = 0; S.est = 'joga'; } ev(M, 'rodada', { r: M.r, btn: M.btn });
    if (M.sb >= 0) ev(M, 'cego', { c: M.sb, v: poeF(M.cad[M.sb], cego), k: 'p' }); ev(M, 'cego', { c: M.bb, v: poeF(M.cad[M.bb], cego * 2), k: 'g' }); M.alta = M.salto = cego * 2;
    for (let v = 0; v < 2; v++) for (let k = 1; k <= 6; k++) { const i = (M.btn + k) % 6, S = M.cad[i]; if (S?.na) { const c = M.b.pop(); S.cs.push(c); ev(M, 'carta', { c: i, i: v, m: 0, _k: c }); } }
    pqAnda(M, M.bb); return true;
  }
  // até quanto a pessoa precisa igualar. se ninguém mais pode apostar, basta o maior valor que os outros puseram
  const alvo = (M, S) => gente(M).some(o => o != S && soJoga(o)) ? M.alta : min(M.alta, gente(M).reduce((m, o) => o != S && vivo(o) ? max(m, o.ap) : m, 0));
  function pqOp(M, c) {
    const S = M.cad[c], t = alvo(M, S), fal = max(0, t - S.ap), T = S.ap + S.f, outro = gente(M).some(o => o != S && soJoga(o));
    // só aumenta quem ainda não jogou nesta rua ou enfrenta um aumento inteiro: um "tudo" menor que o mínimo não reabre a rodada
    const pode = outro && S.f > fal && (!S.agiu || M.alta - S.ap >= M.salto), m = M.alta + M.salto, faixa = pode && T >= m ? [m, T] : 0;
    return { passar: fal ? 0 : 1, pagar: min(fal, S.f), apostar: M.alta ? 0 : faixa, aumentar: M.alta ? faixa : 0, desistir: 1, tudo: pode || S.f <= fal ? T : 0, _p: pode ? 1 : 0 };
  }
  // faz a jogada; devolve '' ou o motivo da recusa
  function pqAge(M, c, a, v, rs = String) {
    const S = M.cad[c], O = pqOp(M, c), A0 = M.alta; let k = a;
    if (a == 'passar') { if (!O.passar) return `Você não pode passar: precisa pagar ${rs(O.pagar)}.`; ev(M, 'passa', { c }); }
    else if (a == 'desistir') { S.est = 'fora'; ev(M, 'desiste', { c }); }
    else if (a == 'pagar') { if (!O.pagar) return 'Não há nada para pagar.'; ev(M, 'aposta', { c, v: poeF(S, O.pagar), a: S.f ? 'pagar' : 'tudo' }); }
    else if (a == 'apostar' || a == 'aumentar' || a == 'tudo') {
      if (a == 'tudo') { if (!O.tudo) return 'A última aposta foi menor que o aumento mínimo: você só pode pagar ou desistir.'; v = O.tudo; }
      else { if (!Number.isSafeInteger(v) || v < 1) return 'Valor inválido.'; const F = O[a]; if (!F) return a == 'apostar' && M.alta ? 'Já há uma aposta: pague ou aumente.' : a == 'aumentar' && !M.alta ? 'Não há aposta para aumentar.' : !O._p ? 'A última aposta foi menor que o aumento mínimo: você só pode pagar ou desistir.' : 'Suas fichas não dão.'; if (v < F[0] || v > F[1]) return a == 'apostar' ? `Aposte de ${rs(F[0])} a ${rs(F[1])}.` : `Aumente para um valor de ${rs(F[0])} a ${rs(F[1])}.`; if (v == O.tudo) k = 'tudo'; }
      const d = poeF(S, v - S.ap); if (S.ap > A0) { if (S.ap - A0 >= M.salto) M.salto = S.ap - A0; M.alta = S.ap; } ev(M, 'aposta', { c, v: d, a: k });
    } else return 'Jogada desconhecida.';
    S.agiu = 1; pqAnda(M, c); return '';
  }
  // de quem é a vez depois da cadeira c; se ninguém precisa jogar, fecha a rua
  function pqAnda(M, c) {
    if (gente(M).filter(vivo).length < 2) return pqFecha(M); const js = gente(M).filter(soJoga), so = js.length == 1 ? js[0] : null;
    const v = prox(M, c, S => soJoga(S) && (so ? S.ap < alvo(M, S) : !S.agiu || S.ap < M.alta)); if (v < 0) return pqFecha(M); M.vez = v; M.n++;
  }
  function pqFecha(M) {
    // a parte que ninguém pagou volta para quem apostou
    const l = gente(M).filter(S => S.na), viv = l.filter(vivo), a = viv.reduce((m, S) => S.tot > (m?.tot || 0) ? S : m, null), seg = l.reduce((m, S) => S != a ? max(m, S.tot) : m, 0); M.volta = null;
    if (a && a.tot > seg) { const d = a.tot - seg; a.tot -= d; a.ap -= d; a.f += d; if (a.est == 'tudo' && !a.sai) a.est = 'joga'; M.volta = { c: M.cad.indexOf(a), v: d }; ev(M, 'volta', M.volta); }
    if (l.some(S => S.ap > 0)) ev(M, 'junta'); for (const S of l) { S.ap = 0; S.agiu = 0; } M.alta = 0; M.salto = M.cego * 2; M.vez = -1; M.n++;
    if (viv.length < 2 || M.fase == 'river') { M.corre = 0; M.acaba = 1; return; }
    M.corre = gente(M).filter(soJoga).length < 2 ? 1 : 0; if (!M.corre) pqRua(M);
  }
  // abre a próxima rua: queima uma carta e vira três, uma e uma
  function pqRua(M) { M.b.pop(); const k = M.fase == 'pre' ? 3 : 1, cs = []; for (let i = 0; i < k; i++) cs.push(M.b.pop()); M.mesa.push(...cs); M.fase = { pre: 'flop', flop: 'turn', turn: 'river' }[M.fase]; ev(M, 'mesa', { cs }); if (M.corre) { M.n++; if (M.fase == 'river') { M.corre = 0; M.acaba = 1; } } else { M.vez = prox(M, M.btn, soJoga); M.n++; } }
  // potes: um para cada altura de "tudo". o que os desistentes puseram acima da última altura cai no último pote
  function potesDe(M) { const l = gente(M).filter(S => S.na), viv = l.filter(vivo), hs = [...new Set(viv.map(S => S.tot))].filter((h, _, q) => h || q.length == 1).sort((a, b) => a - b), r = []; let h0 = 0; hs.forEach((h, i) => { const v = l.reduce((s, S) => s + max(0, min(S.tot, i == hs.length - 1 ? Infinity : h) - h0), 0); r.push({ v, q: viv.filter(S => S.tot >= h).map(S => M.cad.indexOf(S)).sort((a, b) => a - b) }); h0 = h; }); return r; }
  // fim da rodada de pôquer: tira a comissão, divide cada pote e devolve o resultado. taxa(pote) só é chamada quando houve disputa
  function pqFim(M, taxa) {
    const pt = potesDe(M), tot = pt.reduce((s, p) => s + p.v, 0), viv = gente(M).filter(vivo), abre = viv.length > 1, ord = i => (i - M.btn + 5) % 6; // 0 = primeiro à esquerda do botão
    const com = M.mesa.length > 2 && tot > 0 ? min(tot, max(0, floor(taxa(tot)) || 0)) : 0, g = new Map(), F = new Map(); if (abre) for (const S of viv) F.set(M.cad.indexOf(S), forca([...S.cs, ...M.mesa]));
    if (abre) for (const i of [...F.keys()].sort((a, b) => ord(a) - ord(b))) ev(M, 'abre', { c: i, m: 0, cs: M.cad[i].cs }); if (com) ev(M, 'casa', { v: com });
    let ac = 0, tx = 0; pt.forEach((p, n) => { ac += p.v; const t = tot ? floor(com * ac / tot) : 0, v = p.v - (t - tx); tx = t; const m = abre ? max(...p.q.map(i => F.get(i))) : 0, w = p.q.filter(i => !abre || F.get(i) == m).sort((a, b) => ord(a) - ord(b)), q = floor(v / w.length); w.forEach((i, k) => { const x = q + (k < v - q * w.length ? 1 : 0); if (!x) return; M.cad[i].f += x; g.set(i, (g.get(i) || 0) + x); ev(M, 'ganha', { c: i, v: x, pote: n }); }); });
    M.pote = tot; M.fase = 'mostra'; M.abre = abre ? 1 : 0; M.vez = -1; M.n++; M.acaba = 0; M.potesF = pt;
    M.res = { com, ganha: [...g].map(([c, v]) => ({ c, v, ...(abre ? { k: nomeMao(F.get(c)), cs: cinco([...M.cad[c].cs, ...M.mesa]) } : {}) })), volta: M.volta };
    return { tot, com };
  }
  // levanta no meio: desiste. quem já foi com tudo, ou quando só falta abrir as cartas, continua valendo
  function pqSai(M, c) { const S = M.cad[c]; if (S.est != 'joga' || M.corre || M.acaba) return; S.est = 'fora'; ev(M, 'desiste', { c }); if (M.vez == c) return pqAnda(M, c); const v = M.vez, n = M.n; pqAnda(M, (v + 5) % 6); if (M.vez == v) M.n = n; }

  // ---------- vinte e um ----------
  const pontos = c => { let s = 0, a = 0; for (const q of c) { const v = q % 13; s += v ? min(10, v + 1) : 1; if (!v) a = 1; } return a && s < 12 ? s + 10 : s; }, macio = c => { let s = 0; for (const q of c) s += q % 13 ? min(10, q % 13 + 1) : 1; return c.some(q => q % 13 == 0) && s < 12; }, igual = c => c.length == 2 && min(9, c[0] % 13) == min(9, c[1] % 13);
  function viComeca(M, ent, cartas) {
    const D = M.modo == 'disputa', l = []; M.cad.forEach((S, i) => { if (!S || S.sai) return; S.na = 0; S.tot = 0; S.maos = []; S.est = 'espera'; if (D) S.ap = 0; if (S.caiu && D) return; if (D ? S.f >= ent : S.ap > 0) l.push(i); }); if (l.length < (D ? 2 : 1)) return false;
    if (D) { M.r++; M.btn = prox(M, M.btn < 0 ? ate(6) : M.btn, (_, i) => l.includes(i)); } M.b = cartas || baralho(D ? 1 : 6); M.res = null; M.casa = []; M.vira = 0; M.fase = 'jogo'; ev(M, 'rodada', { r: M.r, btn: M.btn });
    // na banca joga da cadeira 0 para a 5; entre jogadores começa à esquerda de quem tem o botão, que roda
    M.ordem = Array.from({ length: 6 }, (_, k) => D ? (M.btn + 1 + k) % 6 : k).filter(i => l.includes(i));
    for (const i of M.ordem) { const S = M.cad[i]; S.na = 1; S.est = 'joga'; if (D) { S.f -= ent; S.ap = ent; ev(M, 'aposta', { c: i, v: ent, a: 'entrada' }); } S.tot = S.ap; S.maos = [{ c: [], v: S.ap, fim: 0, r: '', g: 0 }]; }
    for (let v = 0; v < 2; v++) { for (const i of M.ordem) carta(M, i, 0); if (!D) { const c = M.b.pop(); M.casa.push(c); ev(M, 'casaCarta', { k: v ? -1 : c }); } }
    if (!D) { for (const i of M.ordem) { const h = M.cad[i].maos[0]; if (pontos(h.c) == 21) { h.bj = 1; ev(M, 'vinteum', { c: i, m: 0 }); } } if (pontos(M.casa) == 21) { for (const i of M.ordem) { M.cad[i].maos[0].fim = 1; M.cad[i].est = 'parou'; } M.vez = -1; M.n++; viCasa(M); return true; } }
    M.io = 0; M.mao = 0; viAnda(M); return true;
  }
  const carta = (M, i, m) => { const h = M.cad[i].maos[m], c = M.b.pop(); h.c.push(c); ev(M, 'carta', { c: i, i: h.c.length - 1, m, ...(M.modo == 'disputa' ? { _k: c } : { k: c }) }); };
  // acha a próxima mão que ainda joga. entre jogadores, quem tem 21 ou passou continua com a vez (só para parar): pular a pessoa contaria aos outros o que ela tem
  function viAnda(M) {
    const D = M.modo == 'disputa'; for (; M.io < M.ordem.length; M.io++, M.mao = 0) { const i = M.ordem[M.io], S = M.cad[i]; for (; M.mao < S.maos.length; M.mao++) { const h = S.maos[M.mao], p = pontos(h.c); if (!h.fim && p > 21 && !h.r) { h.r = 'estourou'; ev(M, 'estoura', { c: i, m: M.mao, ...(D ? { _so: 1 } : {}) }); } if (!h.fim && p > 20 && !D) h.fim = 1; if (!h.fim) { M.vez = i; M.n++; return; } } S.est = 'parou'; }
    M.vez = -1; M.n++; D ? M.acaba = 1 : viCasa(M);
  }
  function viOp(M, c) { const S = M.cad[c], h = S.maos[M.mao], p = pontos(h.c), B = M.modo != 'disputa'; return { pedir: p < 21 ? 1 : 0, parar: 1, dobrar: B && h.c.length == 2 && S.f >= h.v ? h.v : 0, dividir: B && S.maos.length < 3 && igual(h.c) && S.f >= h.v ? h.v : 0 }; }
  function viAge(M, c, a) {
    const S = M.cad[c], h = S.maos[M.mao], m = M.mao, B = M.modo != 'disputa', mais = () => { S.f -= h.v; S.ap += h.v; S.tot += h.v; };
    if (a == 'pedir') { if (pontos(h.c) > 20) return pontos(h.c) > 21 ? 'Você passou de vinte e um: agora só dá para parar.' : 'Você já tem vinte e um.'; carta(M, c, m); }
    else if (a == 'parar') { h.fim = 1; ev(M, 'para', { c, m }); }
    else if ((a == 'dobrar' || a == 'dividir') && !B) return 'Nesta mesa todos disputam com a mesma entrada: não dá para dobrar nem dividir.';
    else if (a == 'dobrar') { if (h.c.length != 2) return 'Só dá para dobrar com duas cartas.'; if (S.f < h.v) return 'Suas fichas não dão.'; mais(); ev(M, 'aposta', { c, v: h.v, a: 'dobrar', m }); h.v *= 2; carta(M, c, m); if (pontos(h.c) < 22) { h.fim = 1; ev(M, 'para', { c, m }); } }
    else if (a == 'dividir') { if (S.maos.length > 2 || !igual(h.c)) return 'Só dá para dividir duas cartas iguais.'; if (S.f < h.v) return 'Suas fichas não dão.'; mais(); ev(M, 'aposta', { c, v: h.v, a: 'dividir', m }); ev(M, 'divide', { c, m }); S.maos.splice(m + 1, 0, { c: [h.c.pop()], v: h.v, fim: 0, r: '', g: 0 }); carta(M, c, m); carta(M, c, m + 1); }
    else return 'Jogada desconhecida.';
    viAnda(M); return '';
  }
  // a casa vira a segunda carta e compra até 17. se todo mundo estourou ou já ganhou de primeira, só vira
  function viCasa(M) { M.fase = 'casa'; M.fim = 0; M.vira = 1; ev(M, 'casaVira', { k: M.casa[1] }); if (M.ordem.some(i => M.cad[i].maos.some(h => pontos(h.c) < 22 && !h.bj))) while (pontos(M.casa) < 17) { const c = M.b.pop(); M.casa.push(c); ev(M, 'casaCarta', { k: c }); } }
  function viFimBanca(M) {
    const pc = pontos(M.casa), bjc = pc == 21 && M.casa.length == 2, r = []; M.res = { ganha: [] };
    for (const i of M.ordem) { const S = M.cad[i]; let g = 0; S.maos.forEach((h, m) => { const p = pontos(h.c); h.g = 0; if (p > 21) h.r = 'estourou'; else if (h.bj && !bjc) { h.r = 'vinteum'; h.g = floor(h.v * 2.5); } else if (bjc && !h.bj) h.r = 'perdeu'; else if (pc > 21 || p > pc) { h.r = 'ganhou'; h.g = h.v * 2; } else if (p == pc) { h.r = 'empatou'; h.g = h.v; } else h.r = 'perdeu'; g += h.g; if (!h.g) ev(M, 'perde', { c: i, v: h.v, m }); }); S.f += g; if (g) { ev(M, 'ganha', { c: i, v: g, pote: 0 }); M.res.ganha.push({ c: i, v: g }); } r.push({ c: i, ap: S.tot, pr: g }); }
    M.fase = 'mostra'; M.abre = 1; M.n++; return r;
  }
  // mesma entrada para todos: ganha quem ficou mais perto de 21 sem passar. empate divide; se todos passaram ou todos empataram, cada um recebe a entrada de volta e não há comissão
  function viFimDisputa(M, taxa) {
    const tot = M.ordem.reduce((s, i) => s + M.cad[i].tot, 0), P = M.ordem.map(i => pontos(M.cad[i].maos[0].c)), m = max(0, ...P.filter(p => p < 22)), w = M.ordem.filter((_, k) => P[k] == m), volta = !m || w.length == M.ordem.length;
    for (const i of M.ordem) { const h = M.cad[i].maos[0]; ev(M, 'abre', { c: i, m: 0, cs: h.c }); h.r = pontos(h.c) > 21 ? 'estourou' : volta ? 'empatou' : w.includes(i) ? w.length > 1 ? 'empatou' : 'ganhou' : 'perdeu'; h.g = 0; } ev(M, 'junta');
    const com = volta ? 0 : min(tot, max(0, floor(taxa(tot)) || 0)), v = tot - com, g = volta ? M.ordem : w, q = floor(v / g.length); if (com) ev(M, 'casa', { v: com });
    M.res = { com, ganha: [], volta: volta ? 1 : 0 }; g.forEach((i, k) => { const S = M.cad[i], x = volta ? S.tot : q + (k < v - q * g.length ? 1 : 0); S.f += x; S.maos[0].g = x; ev(M, volta ? 'volta' : 'ganha', { c: i, v: x, ...(volta ? {} : { pote: 0 }) }); M.res.ganha.push({ c: i, v: x, k: m ? m + ' pontos' : '' }); });
    for (const i of M.ordem) M.cad[i].ap = 0; M.pote = tot; M.fase = 'mostra'; M.abre = 1; M.n++; M.acaba = 0; return { tot, com };
  }
  // levanta no meio: as mãos param como estão e continuam valendo
  function viSai(M, c) { const S = M.cad[c]; if (M.fase != 'jogo') return; for (const h of S.maos) h.fim = 1; if (M.vez == c) viAnda(M); }

  // ---------- servidor: quem está em cada mesa, tempo, dinheiro e recados ----------
  function monta(x) {
    const { E, on, pts, noPt, ok, no, env, agora, log, rs, pagaQ, falta, ganha, porCpf, avisa, LI, SE, EM } = x, le = k => x.AJ.le('mes', k), T = new Map(), onde = new Map(); let t1 = 0; const H = { cartas: null };
    for (const q of pts.values()) if (q.t == 'poquer' || q.t == 'vinte6') { const M = novaMesa(q); M.cs = cadeiras(q); T.set(q.id, M); }
    const livre = J => !(J.caido || J.alg || J.vei || J.lev || J.p.preso), lugarId = (M, c) => 'mesa:' + M.q.id + ':' + c, jog = S => { const J = S.sid ? on.get(S.sid) : null; return J?.p && J.p.cpf == S.cpf ? J : null; }, inteiro = v => typeof v == 'number' && Number.isSafeInteger(v) && v > 0;
    const lim = M => { const e = M.t == 'poquer' ? [max(le('pMin'), le('cego') * 2), le('pMax')] : [max(le('vMin'), M.modo == 'banca' ? le('bMin') : le('disp')), le('vMax')]; e[1] = max(e[0], e[1]); const l = { ent: e.map(floor), pct: M.modo == 'banca' ? 0 : EM.pct(M.q.lugar) || 0, tempo: le('tempo') }; if (M.t == 'poquer') { l.sb = floor(le('cego')); l.bb = l.sb * 2; } else if (M.modo == 'banca') { l.ap = [floor(le('bMin')), floor(max(le('bMin'), le('bMax')))]; } else l.v = floor(le('disp')); return l; };
    // a ficha da pessoa pode ter sido trocada por uma cópia mais nova do mundo enquanto ela estava fora: aí as fichas daqui não valem mais
    const dono = S => { const p = E.pers[S.cpf]; return p && p.mesa === S.pm ? p : null; }, noBanco = (p, v) => { ganha(p, v, 'banco'); const J = porCpf(p.cpf); if (J) J.sujo = 1; x.suja(); };
    const parada = M => !/^(pre|flop|turn|river|jogo|casa)$/.test(M.fase), podeJogar = M => { const v = M.modo == 'disputa' ? floor(le('disp')) : 1; return gente(M).filter(S => !S.sai && !S.caiu && S.f >= v).length; };

    // ---------- o que cada um vê ----------
    function pub(M) {
      const V = M.t != 'poquer', fim = M.fase == 'mostra', B = M.modo == 'banca', L = parada(M) || !M.lim ? lim(M) : M.lim, m = { pt: M.q.id, t: M.t, modo: M.modo, lugar: M.q.lugar, seq: M.seq, lim: L, fase: M.fase, r: M.r, n: M.n, vez: M.vez, seg: M.fim ? max(0, Math.round((M.fim - agora()) / 100) / 10) : 0, tot: M.fim ? M.tot : 0, pote: fim ? M.pote || 0 : gente(M).reduce((s, S) => s + (parada(M) ? 0 : S.tot), 0) };
      m.cad = M.cad.map(S => { if (!S) return null; const q = { sid: S.sai ? 0 : S.sid, nome: S.nome, f: S.f, ap: S.ap, est: S.est, nc: V ? 0 : S.cs.length, caiu: S.caiu ? 1 : 0 }; if (S.sai) q.sai = 1; if (V) q.maos = (S.maos || []).map(h => B || fim ? { v: h.v, nc: h.c.length, cs: h.c, p: pontos(h.c), s: macio(h.c) ? 1 : 0, r: h.r, g: h.g } : { v: h.v, nc: h.c.length }); else if (fim && M.abre && S.est != 'fora' && S.cs.length) q.cs = S.cs; return q; });
      if (!V) Object.assign(m, { btn: M.btn, sb: M.sb, bb: M.bb, mesa: M.mesa, alta: M.alta, potes: fim ? M.potesF || [] : M.mesa.length || M.corre ? potesDe({ cad: M.cad.map(S => S && { ...S, tot: S.tot - S.ap }) }).filter(p => p.v) : [] }); else { m.mao = M.mao; if (B) m.casa = M.casa.length ? { cs: M.vira ? M.casa : [M.casa[0], -1], p: pontos(M.vira ? M.casa : [M.casa[0]]) } : { cs: [], p: 0 }; else m.btn = M.btn; }
      m.res = fim ? M.res : null; return m;
    }
    function euDe(M, c) {
      const S = M.cad[c], e = { c }, vez = M.vez == c && !parada(M) && !M.corre && !M.acaba;
      if (M.t == 'poquer') { e.cartas = S.cs; e.mao = S.cs.length ? nomeMao(forca([...S.cs, ...M.mesa])) : ''; if (vez) { e.op = pqOp(M, c); delete e.op._p; } }
      else { if (M.modo == 'disputa') { const h = S.maos?.[0]; e.cartas = h ? h.c : []; e.p = h ? pontos(h.c) : 0; } if (vez) e.op = viOp(M, c); else if (M.fase == 'aposta' && !S.ap && S.f >= lim(M).ap[0]) { const a = lim(M).ap; e.op = { aposta: [a[0], min(a[1], S.f)] }; } }
      return e;
    }
    const cadDe = (M, J) => { const q = J.p && onde.get(J.p.cpf); return q && q.M == M && M.cad[q.c] && !M.cad[q.c].sai && M.cad[q.c].sid == J.sid ? q.c : -1; };
    // evento com _k mostra a carta só ao dono dela; com _so só o dono recebe
    const evDe = (l, c) => l.filter(e => !e._so || e.c === c).map(e => { const { _k, _so, ...q } = e; if (_k !== undefined && e.c === c) q.k = _k; return q; });
    const recado = (M, J, l = [], P = pub(M)) => { const c = cadDe(M, J); M.vendo.add(J.sid); env(J, { t: 'mesa6', m: { ...P, eu: c < 0 ? null : euDe(M, c) }, ev: evDe(l, c) }); };
    function manda(M) { M.seq++; const P = pub(M), l = M.ev; M.ev = []; for (const J of on.values()) if (J.p && !J.bot && (cadDe(M, J) >= 0 || hypot(J.x - M.q.x, J.z - M.q.z) < (M.vendo.has(J.sid) ? LONGE + 4 : LONGE))) recado(M, J, l, P); }

    // ---------- andamento ----------
    // depois de qualquer mudança: acerta o dinheiro se a rodada acabou, liga a contagem certa e avisa todo mundo em volta
    function segue(M, n0) {
      const t = agora(); if (M.acaba) fecha(M); const folga = M.ev.reduce((s, e) => s + (e.e == 'carta' || e.e == 'casaCarta' ? 220 : e.e == 'mesa' ? 900 : 0), 0);
      if (M.fase == 'mostra') { if (!M.fim) { M.fim = t + (M.abre ? 7000 : 4000) + folga; M.tot = 0; } } else if (M.fase == 'casa') { if (!M.fim) { M.fim = t + 1100 + folga * 3; M.tot = 0; } } else if (M.corre) { if (n0 !== M.n) { M.fim = t + 1800; M.tot = 0; } } else if (!parada(M) && n0 !== M.n) { M.tot = M.lim.tempo; M.fim = t + M.tot * 1000 + folga; }
      manda(M);
    }
    const some = M => gente(M).reduce((s, S) => s + (S.na ? S.pm.v : 0), 0);
    // fim da rodada: o único momento em que p.mesa muda por causa do jogo. confere a soma antes de valer
    function fecha(M) {
      M.fim = 0; M.acaba = 0; const l = gente(M).filter(S => S.na); if (l.some(S => !dono(S))) return anula(M); const antes = some(M); let r, com = 0, casa = 0, pote = 0;
      if (M.t == 'poquer') { r = pqFim(M, v => EM.rake(M.q.lugar, { id: M.id, j: 'poquer', pote: v, pct: M.lim.pct })); com = r.com; pote = r.tot; }
      else if (M.modo == 'disputa') { r = viFimDisputa(M, v => EM.rake(M.q.lugar, { id: M.id, j: 'vinte6', pote: v, pct: M.lim.pct })); com = r.com; pote = r.tot; }
      else { r = viFimBanca(M); for (const q of r) { casa += q.ap - q.pr; pote += q.ap; } M.pote = pote; }
      const depois = l.reduce((s, S) => s + S.f, 0); if (depois != antes - com - casa || l.some(S => !(S.f >= 0) || !Number.isSafeInteger(S.f))) { log('erro', `mesa ${M.id}: a soma das fichas não bateu (${antes}, ${depois}, ${com}, ${casa})`); return anula(M); }
      for (const S of l) { S.pm.v = S.f; S.na = 0; } x.suja(); // a partir daqui a rodada valeu para todos
      if (M.modo == 'banca') for (const q of r) EM.aposta(M.q.lugar, { id: M.id + ':' + q.c, j: 'vinte6', ap: q.ap, pr: q.pr });
      LI.reg('partida', { u: M.q.lugar, v: pote, para: M.res.ganha.map(g => M.cad[g.c].cpf).join(' '), obs: `${M.t == 'poquer' ? 'pôquer' : M.modo == 'banca' ? 'vinte e um da casa' : 'vinte e um entre jogadores'}, ${l.length} na rodada${com ? ', comissão ' + rs(com) : ''}` });
      for (const S of l) if (S.sai) embora(M, M.cad.indexOf(S)); else if (S.f < (M.modo == 'disputa' ? M.lim.v : M.modo == 'banca' ? M.lim.ap[0] : 1)) S.zero = agora();
    }
    // alguma coisa deu errado: cada um fica com o que tinha antes da rodada
    function anula(M) { M.ev.push({ e: 'anula' }); M.cad.forEach((S, i) => { if (!S || !(S.na || S.sai)) return; const p = dono(S); S.na = 0; S.ap = S.tot = 0; S.cs = []; S.maos = []; S.est = 'espera'; if (!p) return tiraS(M, i); S.f = S.pm.v; if (S.sai) embora(M, i); }); Object.assign(M, { vez: -1, mesa: [], casa: [], corre: 0, acaba: 0, res: null, alta: 0, fase: 'espera', fim: 0 }); M.n++; prepara(M, 5); }
    const tiraS = (M, c) => { const S = M.cad[c]; M.cad[c] = null; if (M.t == 'poquer') { const t = agora(); for (const [k, v] of M.deu) if (t - v > 6e5) M.deu.delete(k); M.deu.set(S.cpf, t); } if (onde.get(S.cpf)?.M == M) onde.delete(S.cpf); ev(M, 'sai', { c }); };
    // fecha a conta de quem saiu: tudo que é dele vai para o banco, uma vez só
    function embora(M, c) { const S = M.cad[c], p = dono(S), v = S.f, J = porCpf(S.cpf); S.f = 0; if (p) { delete p.mesa; noBanco(p, v); if (v) { LI.reg('fichas', { u: M.q.lugar, v, para: S.cpf, obs: 'saiu da mesa' }); if (S.sai && J) env(J, { t: 'mesa6S', pt: M.q.id, v, fim: 1, txt: `A rodada que você deixou acabou: ${rs(v)} foram para o seu banco.` }); } } tiraS(M, c); return v; }
    // tira a pessoa da mesa agora. no meio da rodada, o que está com ela já volta; o que ela pôs fica na rodada e a cadeira só libera no fim
    function tiraDaMesa(M, c, txt) {
      const S = M.cad[c], J = jog(S), n0 = M.n; let v; if (M.fase == 'aposta' && S.ap) { S.f += S.ap; S.ap = 0; }
      if (S.na && dono(S)) { const p = dono(S); v = S.f; S.f = 0; S.pm.v = S.tot; S.sai = 1; if (v) { noBanco(p, v); LI.reg('fichas', { u: M.q.lugar, v, para: S.cpf, obs: 'saiu da mesa' }); } if (M.t == 'poquer') pqSai(M, c); else viSai(M, c); }
      else v = embora(M, c);
      if (J) { SE.solta(J); J.sujo = 1; env(J, { t: 'mesa6S', pt: M.q.id, v, txt: txt || (v ? `Você saiu da mesa com ${rs(v)}. O dinheiro está no seu banco.` : 'Você saiu da mesa.') }); } log('aposta', `saiu da mesa de ${M.t == 'poquer' ? 'pôquer' : 'vinte e um'} com ${rs(v)}${txt ? ' (' + txt + ')' : ''}`, J || { p: E.pers[S.cpf] }); x.suja();
      if (parada(M) && !S.na) prepara(M); segue(M, n0); return v;
    }
    // entre rodadas: espera gente, conta para a próxima ou abre as apostas
    function prepara(M, seg = 5) {
      if (!parada(M) || M.fase == 'mostra' && M.fim) return; const n = podeJogar(M);
      if (M.modo == 'banca') { if (!gente(M).length) { M.fase = 'espera'; M.fim = 0; } else if (M.fase != 'aposta') { M.fase = 'aposta'; M.r++; M.n++; M.fim = 0; M.res = null; M.casa = []; M.vira = 0; for (const S of gente(M)) { S.ap = S.tot = 0; S.maos = []; S.est = 'espera'; } } else aposTudo(M); return; }
      if (!gente(M).length) { M.psb = M.pbb = -1; M.deu.clear(); } if (n < 2) { if (M.fase != 'espera') limpa(M); M.fase = 'espera'; M.fim = 0; } else if (M.fase != 'comeca') { limpa(M); M.fase = 'comeca'; M.tot = seg; M.fim = agora() + seg * 1000; }
    }
    const limpa = M => { M.res = null; M.mesa = []; M.potesF = null; M.vez = -1; M.n++; for (const S of gente(M)) { S.ap = S.tot = 0; S.cs = []; S.maos = []; S.est = 'espera'; } };
    const aposTudo = M => { const l = gente(M).filter(S => !S.caiu && S.f + S.ap >= lim(M).ap[0]), t = agora(); if (!gente(M).some(S => S.ap)) { M.fim = 0; return; } if (l.every(S => S.ap)) M.fim = min(M.fim || 1e18, t + 900); else if (!M.fim) { M.tot = floor(le('aposta')); M.fim = t + M.tot * 1000; } };
    function comeca(M) { M.lim = lim(M); M.fim = 0; M.id = M.q.id + ':' + agora().toString(36) + ':' + (M.r + 1); const n0 = M.n, C = H.cartas?.(M), r = M.t == 'poquer' ? pqComeca(M, M.lim.sb, C) : viComeca(M, M.lim.v, C); if (!r) { M.fase = M.modo == 'banca' ? 'aposta' : 'espera'; if (M.modo != 'banca') M.n++; else for (const S of gente(M)) { S.f += S.ap; S.ap = 0; } prepara(M); return manda(M); } segue(M, n0); }
    // acabou a contagem
    function venceu(M) {
      const f = M.fase, n0 = M.n; if (f == 'comeca' || f == 'aposta') return comeca(M); if (f == 'casa') { fecha(M); M.fim = 0; return segue(M, n0); } if (f == 'mostra') { M.fim = 0; M.fase = 'espera'; if (M.modo != 'banca') limpa(M); prepara(M); return manda(M); }
      if (M.corre) { M.fim = 0; pqRua(M); return segue(M, n0); } const c = M.vez, S = M.cad[c]; if (!S) { anula(M); return manda(M); }
      S.faltas++; ev(M, 'tempo', { c }); if (M.t == 'poquer') pqAge(M, c, pqOp(M, c).passar ? 'passar' : 'desistir'); else { for (const h of S.maos) h.fim = 1; ev(M, 'para', { c, m: M.mao }); viAnda(M); } segue(M, n0); if (M.cad[c] == S && !S.sai && S.faltas >= le('faltas')) tiraDaMesa(M, c, 'Você ficou sem jogar e saiu da mesa. Suas fichas estão no banco.');
    }
    function passo(M, t) {
      for (let c = 0; c < 6; c++) {
        const S = M.cad[c]; if (!S || S.sai) continue; let J = jog(S);
        if (!J) { if (!S.caiu) { S.caiu = t; S.sid = 0; if (M.fase == 'aposta') aposTudo(M); if (M.fase == 'comeca' && podeJogar(M) < 2) prepara(M); manda(M); } J = porCpf(S.cpf); if (J) { if (!dono(S)) { tiraS(M, c); manda(M); continue; } S.sid = J.sid; S.caiu = 0; S.t = t; S.sent = t; S.se = 0; const q = M.cs[c]; if (!SE.poe(J, lugarId(M, c), { x: q[0], y: q[1], z: q[2], yaw: q[3] })) S.se = SE.quem(lugarId(M, c)) == J.sid ? 1 : 0; prepara(M); M.seq++; manda(M); } else if (t - S.caiu > le('prazo') * 1000) { tiraDaMesa(M, c, 'Você ficou tempo demais sem conexão e saiu da mesa.'); continue; } }
        if (J) { const q = M.cs[c], d = hypot(J.x - q[0], J.z - q[2]), pq = !dono(S) ? 'Você saiu da mesa.' : J.caido ? 'Você desmaiou e saiu da mesa. Suas fichas estão no banco.' : J.alg ? 'Você foi algemado e saiu da mesa. Suas fichas estão no banco.' : J.lev ? 'Você foi levado e saiu da mesa. Suas fichas estão no banco.' : J.p.preso ? 'Você foi preso e saiu da mesa. Suas fichas estão no banco.' : J.vei ? 'Você saiu da mesa. Suas fichas estão no banco.' : d > (t - S.sent < 8000 ? 8 : 3.5) ? 'Você se afastou da mesa. Suas fichas estão no banco.' : S.se && t - S.sent > 8000 && SE.quem(lugarId(M, c)) != J.sid ? 'Você levantou da mesa. Suas fichas estão no banco.' : ''; if (pq) { tiraDaMesa(M, c, pq); continue; } }
        if (!S.na && S.zero && parada(M)) { const m = M.modo == 'disputa' ? floor(le('disp')) : M.modo == 'banca' ? lim(M).ap[0] : 1; if (S.f + S.ap >= m) S.zero = 0; else if (t - S.zero > 30000) { tiraDaMesa(M, c, 'Suas fichas acabaram e você saiu da mesa.'); continue; } }
        if (M.modo == 'banca' && !S.na && !S.ap && t - S.t > 180000) tiraDaMesa(M, c, 'Você ficou sem apostar e saiu da mesa. Suas fichas estão no banco.');
      }
      if (M.fim && t >= M.fim) venceu(M);
    }

    // ---------- pedidos ----------
    // sobrou p.mesa de uma rodada que o servidor não terminou (ele reiniciou): volta tudo para o banco, uma vez só
    function devolve(p) { if (!p.mesa || onde.has(p.cpf)) return; const v = floor(Number(p.mesa.v)); delete p.mesa; if (v > 0 && Number.isSafeInteger(v)) { noBanco(p, v); LI.reg('fichas', { v, para: p.cpf, obs: 'rodada anulada, devolvido' }); const J = porCpf(p.cpf); if (J) avisa(J, `A mesa do cassino foi interrompida e a rodada não valeu. ${rs(v)} voltaram para o seu banco.`, 'bom'); } x.suja(); }
    const chave = (J, a) => typeof a.ch == 'string' && a.ch.length > 3 && a.ch.length < 25 ? 'm' + (J.p.num || J.p.cpf) + ':' + a.ch : '';
    const OPS = {
      ver(J, a) { const M = T.get(a.pt); if (!M || !noPt(J, a.pt, M.t, LONGE)) return no('Chegue perto da mesa.'); const c = cadDe(M, J); return ok('', { m: { ...pub(M), eu: c < 0 ? null : euDe(M, c) }, cadeira: c }); },
      sentar(J, a) {
        const M = T.get(a.pt), k = chave(J, a), L0 = onde.get(J.p.cpf), c = a.c; if (!M || !noPt(J, a.pt, M.t, 5)) return no('Chegue perto da mesa.'); const ve = () => ({ m: { ...pub(M), eu: cadDe(M, J) < 0 ? null : euDe(M, cadDe(M, J)) }, cadeira: cadDe(M, J) });
        if (L0) return L0.M == M && !M.cad[L0.c].sai ? ok('', ve()) : no(L0.M.cad[L0.c]?.sai ? 'A rodada em que você estava ainda está acabando. Espere alguns segundos.' : 'Você já está em outra mesa.'); if (!k) return no('Pedido sem número. Tente de novo.'); if (LI.feito(k)) return ok('', ve()); if (!livre(J)) return no('Você não consegue agora.');
        if (!Number.isInteger(c) || c < 0 || c > 5) return no('Escolha uma cadeira.'); if (M.cad[c]) return no('Este lugar está ocupado.'); if (!inteiro(a.v)) return no('Valor inválido.'); const L = lim(M); if (a.v < L.ent[0] || a.v > L.ent[1]) return no(`A entrada é de ${rs(L.ent[0])} a ${rs(L.ent[1])}.`); devolve(J.p); if (J.p.din + J.p.banco < a.v) return no('Dinheiro insuficiente. ' + falta(J, a.v));
        const q = M.cs[c], e = SE.poe(J, lugarId(M, c), { x: q[0], y: q[1], z: q[2], yaw: q[3] }); if (e) return no(e); if (!pagaQ(J, a.v)) { SE.solta(J); return no('Dinheiro insuficiente. ' + falta(J, a.v)); }
        const t = agora(), S = { cpf: J.p.cpf, nome: J.p.nome, sid: J.sid, f: a.v, ap: 0, tot: 0, cs: [], maos: [], na: 0, est: 'espera', agiu: 0, faltas: 0, caiu: 0, sai: 0, novo: 1, deve: t - (M.deu.get(J.p.cpf) || -9e15) < 6e5 ? 1 : 0, t, sent: t, zero: 0, se: SE.quem(lugarId(M, c)) == J.sid ? 1 : 0, pm: J.p.mesa = { v: a.v, id: M.q.id, t } }; M.cad[c] = S; onde.set(J.p.cpf, { M, c }); LI.marca(k); J.sujo = 1; x.suja(); LI.reg('fichas', { u: M.q.lugar, v: a.v, de: J.p.cpf, obs: 'sentou na mesa' }); log('aposta', `sentou na mesa de ${M.t == 'poquer' ? 'pôquer' : 'vinte e um'} com ${rs(a.v)}`, J); ev(M, 'senta', { c }); if (S.deve && podeJogar(M) > 2) avisa(J, 'Você saiu desta mesa há pouco: volta a receber cartas na sua vez de pagar o cego grande.', 'info'); prepara(M, 8); manda(M); return ok('', ve());
      },
      sair(J, a, M, c) { const v = tiraDaMesa(M, c, ''); return ok(v ? `${rs(v)} voltaram para o seu banco.` : '', { v }); },
      fichas(J, a, M, c) { const S = M.cad[c], k = chave(J, a), L = lim(M).ent; if (!k) return no('Pedido sem número. Tente de novo.'); if (LI.feito(k)) return ok('', { v: S.f }); if (S.na || S.ap) return no('Espere a rodada acabar para comprar fichas.'); if (!inteiro(a.v)) return no('Valor inválido.'); if (S.f + a.v > L[1]) return no(`Com essa compra você passa do limite de ${rs(L[1])}.`); if (S.f + a.v < L[0]) return no(`A entrada é de ${rs(L[0])} a ${rs(L[1])}.`); if (!dono(S)) return no('Você não está em uma mesa.'); if (!pagaQ(J, a.v)) return no('Dinheiro insuficiente. ' + falta(J, a.v)); S.f += a.v; S.pm.v += a.v; S.zero = 0; S.t = agora(); S.faltas = 0; LI.marca(k); J.sujo = 1; x.suja(); LI.reg('fichas', { u: M.q.lugar, v: a.v, de: J.p.cpf, obs: 'comprou fichas' }); ev(M, 'fichas', { c, v: a.v }); prepara(M); manda(M); return ok(`Você comprou ${rs(a.v)} em fichas.`, { v: S.f }); },
      aposta(J, a, M, c) { const S = M.cad[c]; if (M.modo != 'banca') return no('Jogada desconhecida.'); if (M.fase != 'aposta' || a.r !== M.r) return no('As apostas desta rodada já fecharam.', { velha: 1 }); if (S.ap) return no('Você já apostou nesta rodada.', { velha: 1 }); if (!inteiro(a.v)) return no('Valor inválido.'); const L = lim(M).ap; if (a.v < L[0] || a.v > L[1]) return no(`Aposte de ${rs(L[0])} a ${rs(L[1])}.`); if (a.v > S.f) return no('Suas fichas não dão.'); S.f -= a.v; S.ap = a.v; S.t = agora(); S.faltas = 0; ev(M, 'aposta', { c, v: a.v, a: 'apostar' }); aposTudo(M); manda(M); return ok(''); },
      jogar(J, a, M, c) { if (parada(M) || M.fase == 'casa' || M.corre || M.vez != c) return no(a.n === M.n ? 'Não é a sua vez.' : 'Essa jogada já passou.', a.n === M.n ? {} : { velha: 1 }); if (a.n !== M.n) return no('Essa jogada já passou.', { velha: 1 }); const n0 = M.n, S = M.cad[c], e = typeof a.a != 'string' ? 'Jogada desconhecida.' : M.t == 'poquer' ? pqAge(M, c, a.a, a.v, rs) : viAge(M, c, a.a); if (e) return no(e); S.faltas = 0; S.t = agora(); if (M.fase == 'casa') M.fim = 0; segue(M, n0); return ok(''); },
    };
    const acoes = { mesa6(J, a) { const f = typeof a.op == 'string' && Object.hasOwn(OPS, a.op) ? OPS[a.op] : null; if (!f) return no('Jogada desconhecida.'); if (a.op == 'ver' || a.op == 'sentar') return f(J, a); const L = onde.get(J.p.cpf), c = L ? cadDe(L.M, J) : -1; if (c < 0) return no('Você não está em uma mesa.'); let r; cuida(L.M, () => r = f(J, a, L.M, c)); return r || no('Não deu certo. A rodada foi anulada e cada um ficou com o que tinha.'); } };
    // um defeito em uma mesa não pode parar o relógio do servidor nem as outras mesas
    const cuida = (M, f) => { try { f(); } catch (e) { log('erro', `mesa ${M.q.id}: ${e.message}`); (typeof console !== 'undefined') && console.error('mesa ' + M.q.id, e); try { M.ev = []; anula(M); manda(M); } catch (e2) { M.fase = 'espera'; M.fim = 0; } } };
    function tique(t) {
      for (const M of T.values()) { if (M.vivo = gente(M).length) cuida(M, () => passo(M, t)); else if (M.fase != 'espera') { limpa(M); M.casa = []; M.fase = 'espera'; M.fim = 0; M.psb = M.pbb = -1; M.deu.clear(); manda(M); } } if (t - t1 < 1000 && t >= t1) return; t1 = t;
      for (const J of on.values()) if (J.p?.mesa && !onde.has(J.p.cpf)) devolve(J.p);
      for (const M of T.values()) { if (!M.vivo && !M.vendo.size) continue; for (const s of M.vendo) { const J = on.get(s); if (!J?.p) M.vendo.delete(s); else if (!gente(M).length || cadDe(M, J) < 0 && hypot(J.x - M.q.x, J.z - M.q.z) > LONGE + 4) { M.vendo.delete(s); env(J, { t: 'mesa6X', pt: M.q.id }); } } if (gente(M).length) for (const J of on.values()) if (J.p && !J.bot && !M.vendo.has(J.sid) && hypot(J.x - M.q.x, J.z - M.q.z) < LONGE) recado(M, J); }
    }
    // caiu da rede: o relógio percebe e guarda o lugar pelo prazo
    function sai(J) { const L = J.p && onde.get(J.p.cpf); if (L) cuida(L.M, () => { const S = L.M.cad[L.c]; if (S && S.sid == J.sid) S.sid = 0; }); }
    // o máximo que a casa ainda pode perder nas rodadas abertas do vinte e um contra a casa (a empresa não deixa o dono retirar esse dinheiro)
    const risco = lugar => { let s = 0; for (const M of T.values()) if (M.q.lugar == lugar && M.modo == 'banca' && /^(aposta|jogo|casa)$/.test(M.fase)) for (const S of M.cad) if (S) s += (S.maos.length && M.fase != 'aposta' ? S.maos.reduce((q, h) => q + h.v, 0) : S.ap) * 1.5; return s; };
    return { acoes, tique, sai, risco, mesas: T, onde, H, pub, jogadores: lugar => { let n = 0; for (const M of T.values()) if (M.q.lugar == lugar) n += gente(M).filter(S => !S.sai).length; return n; } };
  }
  return { MED, forma, cadeiras, monta, ate, baralho, forca, cinco, nomeMao, pontos, macio, P: { novaMesa, pqComeca, pqOp, pqAge, pqRua, pqFim, pqSai, potesDe, viComeca, viOp, viAge, viFimBanca, viFimDisputa, viSai } };
})();
if (typeof module !== 'undefined') module.exports = MESAS;
