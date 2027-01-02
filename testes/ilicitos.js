// Ilícitos: colheita, ponto de venda, denúncia anônima, plantação destruída. node testes/ilicitos.js
const N = require('../jogo/nucleo.js'), C = globalThis.CATALOGO, IL = globalThis.ILICITOS, L = globalThis.LUGARES5J;
let T0 = 1.7e12, ev = [], err = [], bom = 0, ruim = [], rnd = null, sem = 12345;
const sorte = () => { if (rnd != null) return rnd; sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
const W = N.criar({ civis: 0, agora: () => T0, sorte, enviar: (sid, m) => ev.push([sid, m]), erro: (e, a) => err.push(a + ': ' + e.stack) });
const passa = (s, d = .25) => { for (let t = 0; t < s; t += d) { T0 += d * 1000; W.tique(d); } };
const f = (sid, a, x) => { T0 += 60; return W.age(sid, a, x); };
const ve = (n, c, x) => { if (c) bom++; else ruim.push(n + (x !== undefined ? ' => ' + JSON.stringify(x)?.slice(0, 200) : '')); }, sim = (n, r) => (ve(n, r && r.ok, r), r), nao = (n, r, m) => (ve('deveria negar: ' + n, r && !r.ok && (!m || m.test(r.msg)), r), r);
const J = s => W.on.get(s), leva = (s, q, dx = 0, dz = 0) => { const j = J(s); j.x = q.x + dx; j.y = q.y; j.z = q.z + dz; j.livre = T0 + 1e4; };
const novo = (sid, nome) => { W.conecta(sid); f(sid, 'registrar', { usuario: 'user' + sid, senha: 'segredo1' }); const r = f(sid, 'criarPers', { nome, ap: { g: 'h' } }); sim('jogar ' + nome, f(sid, 'jogar', { cpf: r.cpf })); J(sid).p.inv = [{ i: 'celular', q: 1, s: 5 }]; return r.cpf; };
const tem = (s, i) => J(s).p.inv.filter(e => e.i == i).reduce((a, e) => a + e.q, 0), poe = (s, i, q) => globalThis.ITENS.poe(J(s).p.inv, i, q, { vagas: 80 });
const cheia = s => { J(s).p.inv = []; globalThis.ITENS.poe(J(s).p.inv, 'sucata', 40, { vagas: 80 }); for (let k = 0; k < 40 && globalThis.ITENS.cabe(J(s).p.inv, 'planta', 3, 40, globalThis.ITENS.VAGAS); k++) globalThis.ITENS.poe(J(s).p.inv, 'encomenda', 1, { vagas: 80 }); };
const PT = [...W.pts.values()], cants = PT.filter(q => q.t == 'canteiro'), q = cants[0];
const a = novo(1, 'Ana Souza'), b = novo(2, 'Beto Lima'), c = novo(3, 'Caio Reis');
const chamados = () => W.E.chamados.filter(k => k.tipo == 'policia').length, policial = s => { J(s).serv = { emp: 'policial' }; }, civil = s => { J(s).serv = null; };

rnd = .9;
// ---------- colheita ----------
ve('três canteiros', cants.length == 3, cants.length); ve('os três distantes entre si', cants.every(x => cants.every(y => x == y || Math.hypot(x.x - y.x, x.z - y.z) > 500)));
leva(1, q, 30); nao('colher de longe', f(1, 'colher', { pt: q.id }), /perto/); nao('ponto que não é canteiro', f(1, 'colher', { pt: 'nada' }));
leva(1, q);
for (const [n, k] of [['caído', 'caido'], ['algemado', 'alg'], ['no veículo', 'vei']]) { J(1)[k] = k == 'caido' ? T0 + 9e5 : 1; nao('colher ' + n, f(1, 'colher', { pt: q.id })); J(1)[k] = k == 'vei' ? null : 0; }
policial(1); nao('policial colhendo', f(1, 'colher', { pt: q.id }), /policial/); civil(1);
cheia(1); nao('mochila cheia', f(1, 'colher', { pt: q.id }), /cheia/); J(1).p.inv = [];
rnd = 0; sim('colhe', f(1, 'colher', { pt: q.id })); ve('barra de progresso', J(1).prog?.n == 'Colhendo'); nao('colher duas vezes ao mesmo tempo', f(1, 'colher', { pt: q.id })); ve('nada antes do fim', tem(1, 'planta') == 0);
rnd = .9; passa(IL.CANT.seg + 1); ve('veio o mínimo', tem(1, 'planta') == 3, tem(1, 'planta')); ve('estoque baixou', W.E.cant[q.id].q == IL.CANT.max - 3, W.E.cant[q.id]); ve('sem denúncia quando a sorte ajuda', chamados() == 0);
nao('espera por pessoa', f(1, 'colher', { pt: q.id }), /Espere/); leva(1, cants[1]); nao('espera vale em outro canteiro', f(1, 'colher', { pt: cants[1].id }), /Espere/);
T0 += IL.CANT.espera; leva(1, q); sim('colhe de novo', f(1, 'colher', { pt: q.id })); leva(1, q, 4); passa(IL.CANT.seg + 1); ve('andou: cancelou', tem(1, 'planta') == 3 && !J(1).prog, tem(1, 'planta'));
leva(2, q); W.E.cant[q.id] = { q: 2, t: T0, fim: 0 }; nao('estoque vazio', f(2, 'colher', { pt: q.id }), /Não tem folha/); passa(61, 1); sim('estoque brotou de novo', f(2, 'colher', { pt: q.id })); passa(IL.CANT.seg + 1); ve('colheu o que tinha', tem(2, 'planta') == 3, tem(2, 'planta'));
// denúncia anônima
J(3).serv = { emp: 'policial' }; J(2).p.colheu = 0; W.E.cant[q.id] = { q: 30, t: T0, fim: 0 }; ev = []; rnd = 0; f(2, 'colher', { pt: q.id }); passa(IL.CANT.seg + 1);
{ const k = W.E.chamados.at(-1), d = Math.hypot(k.x - q.x, k.z - q.z); ve('denúncia anônima', chamados() == 1 && !k.de && /anônima/.test(k.txt), k); ve('local aproximado', d > 10 && d < 70, d); ve('polícia em serviço recebe', ev.some(e => e[0] == 3 && e[1].t == 'chamado')); ve('quem não é polícia não recebe', !ev.some(e => e[0] == 2 && e[1].t == 'chamado')); }
J(2).p.colheu = 0; f(2, 'colher', { pt: q.id }); passa(IL.CANT.seg + 1); ve('não repete logo em seguida', chamados() == 1, chamados());

// ---------- destruir ----------
leva(2, q); nao('civil não destrói', f(2, 'destruirCanteiro', { pt: q.id }), /polícia/); leva(3, q, 30); nao('policial longe', f(3, 'destruirCanteiro', { pt: q.id })); leva(3, q);
J(2).p.colheu = 0; sim('começa a colher', f(2, 'colher', { pt: q.id })); const antes = tem(2, 'planta'); sim('destrói', f(3, 'destruirCanteiro', { pt: q.id })); passa(9); ve('quem colhia antes do fim levou', tem(2, 'planta') >= antes);
ve('ficou vazio', W.E.cant[q.id].q == 0 && W.E.cant[q.id].fim > T0, W.E.cant[q.id]); ve('registro no log', W.E.logs.some(l => l[1] == 'policia' && /destruiu a plantação/.test(l[3]))); nao('destruir de novo', f(3, 'destruirCanteiro', { pt: q.id }), /já foi/);
J(2).p.colheu = 0; nao('vazio depois de destruído', f(2, 'colher', { pt: q.id }), /Não tem folha/); T0 += 19 * 60000; nao('ainda vazio aos 19 min', f(2, 'colher', { pt: q.id })); T0 += 5 * 60000; sim('volta depois dos 20 min', f(2, 'colher', { pt: q.id })); passa(IL.CANT.seg + 1);
civil(3);

// ---------- ponto de venda ----------
const bocas = PT.filter(k => k.t == 'boca'), B = bocas.find(k => k.fac == 0); ve('um ponto por território', bocas.length == L.bases.length, bocas.length);
const F = W.E.fac[0]; F.membros[a] = 1; J(1).p.fac = 0; W.E.terr[0] = 0; civil(1); civil(2);
J(1).p.inv = []; poe(1, 'verdinha', 10); poe(1, 'balinha', 5); const [de, ate] = C.faixaBoca('verdinha'), P = de + 5;
leva(2, B); nao('quem não é da facção não fica no ponto', f(2, 'bocaPonto', { pt: B.id })); nao('nem vê', f(2, 'bocaVe', { pt: B.id }));
leva(1, B, 20); nao('longe do ponto', f(1, 'bocaPonto', { pt: B.id })); leva(1, B);
W.E.terr[0] = 3; nao('território perdido', f(1, 'bocaPonto', { pt: B.id })); W.E.terr[0] = 0;
nao('vender sem estar no ponto', f(1, 'bocaProposta', { pt: B.id, sid: 2, l: [['verdinha', 1, P]] }), /ponto/);
for (const [n, k] of [['caído', 'caido'], ['algemado', 'alg']]) { J(1)[k] = k == 'caido' ? T0 + 9e5 : 1; nao('ficar no ponto ' + n, f(1, 'bocaPonto', { pt: B.id })); J(1)[k] = 0; }
policial(1); nao('em serviço não fica no ponto', f(1, 'bocaPonto', { pt: B.id })); civil(1);
sim('fica no ponto', f(1, 'bocaPonto', { pt: B.id })); leva(2, B, 1); { const r = sim('painel', f(1, 'bocaVe', { pt: B.id })); ve('lista o que tem e o cliente', r.sou && r.l.length == 2 && r.cli.some(k => k[0] == 2), r); }
const oferta = (n = 2, p = P, i = 'verdinha', sid = 2) => f(1, 'bocaProposta', { pt: B.id, sid, l: [[i, n, p]] });
nao('preço abaixo da faixa', oferta(1, de - 1), /vai de/); nao('preço acima da faixa', oferta(1, ate + 1), /vai de/); nao('mais do que tem', oferta(11), /só tem/); nao('quantidade quebrada', oferta(1.5)); nao('item que não é ilícito', oferta(1, 100, 'celular'), /inválido/); nao('item repetido', f(1, 'bocaProposta', { pt: B.id, sid: 2, l: [['verdinha', 1, P], ['verdinha', 1, P]] })); nao('lista vazia', f(1, 'bocaProposta', { pt: B.id, sid: 2, l: [] })); nao('para si mesmo', oferta(1, P, 'verdinha', 1));
leva(2, B, 30); nao('cliente longe', oferta(), /saiu/); leva(2, B, 1);
policial(2); nao('não vende para a polícia', oferta(), /polícia/); civil(2); J(2).alg = 1; nao('cliente algemado', oferta()); J(2).alg = 0;
const prop = () => { ev = []; sim('proposta', oferta()); const m = ev.find(e => e[0] == 2 && e[1].t == 'propVenda')?.[1]; ve('cliente recebe a proposta', m && m.tot == 2 * P, m); return m?.id; };
J(2).p.inv = []; J(2).p.din = 5000; J(2).p.banco = 0;
{ const id = prop(); nao('segunda proposta com uma aberta', oferta(), /outra proposta/); sim('recusa', f(2, 'responder', { id })); ve('recusada não mexe em nada', tem(1, 'verdinha') == 10 && tem(2, 'verdinha') == 0 && J(2).p.din == 5000); nao('aceitar depois de recusar', f(2, 'responder', { id, sim: 1 })); }
{ J(2).p.din = 0; const id = prop(); nao('sem dinheiro', f(2, 'responder', { id, sim: 1 }), /Dinheiro/); ve('nada trocou de mão', tem(1, 'verdinha') == 10 && tem(2, 'verdinha') == 0); J(2).p.din = 5000; }
{ const id = prop(); cheia(2); nao('mochila do cliente cheia', f(2, 'responder', { id, sim: 1 }), /mochila/); J(2).p.inv = []; }
{ const id = prop(); leva(2, B, 30); nao('cliente saiu antes de aceitar', f(2, 'responder', { id, sim: 1 })); leva(2, B, 1); }
{ const id = prop(); J(1).alg = 1; nao('vendedor algemado na hora', f(2, 'responder', { id, sim: 1 })); J(1).alg = 0; }
{ const id = prop(); J(1).p.inv = []; nao('vendedor ficou sem o produto', f(2, 'responder', { id, sim: 1 })); poe(1, 'verdinha', 10); }
{ const n0 = chamados(), d1 = J(1).p.din; rnd = 0; const id = prop(); sim('aceita', f(2, 'responder', { id, sim: 1 })); ve('produto trocou de mão', tem(1, 'verdinha') == 8 && tem(2, 'verdinha') == 2); ve('dinheiro vivo', J(2).p.din == 5000 - 2 * P && J(1).p.din == d1 + 2 * P, [J(1).p.din, J(2).p.din]); ve('log da venda', W.E.logs.some(l => l[1] == 'ilicito' && /vendeu 2x/.test(l[3]))); ve('denúncia da venda', chamados() == n0 + 1);
  const id2 = prop(); f(2, 'responder', { id: id2, sim: 1 }); ve('denúncia não repete', chamados() == n0 + 1, chamados() - n0); rnd = .9; }
{ const id = prop(); leva(1, B, 20); passa(1.5); ve('saiu do ponto sozinho ao se afastar', !J(1).boca); nao('proposta some junto', f(2, 'responder', { id, sim: 1 })); leva(1, B); }
sim('volta ao ponto', f(1, 'bocaPonto', { pt: B.id })); W.E.terr[0] = 5; passa(1.5); ve('perdeu o território: sai do ponto', !J(1).boca); W.E.terr[0] = 0;
sim('fica', f(1, 'bocaPonto', { pt: B.id })); sim('sai por vontade', f(1, 'bocaPonto', { pt: B.id })); ve('saiu', !J(1).boca);

// o que é apreendido continua indo para o depósito
policial(3); leva(3, B); leva(2, B, 1); J(2).maos = 1; sim('apreende', f(3, 'apreender', { sid: 2, i: 'verdinha', q: 1 })); ve('foi para o depósito', (W.E.apre || []).some(e => e.i == 'verdinha'));

ve('sem erro no servidor', !err.length, err);
for (const m of ruim) console.log('ERRADO ' + m); console.log(`${bom} certos, ${ruim.length} errados`); process.exit(ruim.length ? 1 : 0);
