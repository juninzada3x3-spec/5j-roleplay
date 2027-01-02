// Pessoas: sem camisa, tatuagens (regras do servidor) e o que vai salvo. node testes/pessoas.js
const N = require('../jogo/nucleo.js'), R = globalThis.ROUPAS, T = require('../jogo/tatuagens.js');
const assert = require('assert/strict');
let T0 = 1.7e12, ev = [], erros = [], n = 0, sem = 12345;
const sorte = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const W = N.criar({ civis: 0, agora: () => T0, sorte, enviar: (sid, m) => ev.push([sid, m]), erro: (e, a) => erros.push(a + ': ' + e.stack) });
const f = (sid, a, x) => { T0 += 100; const r = W.age(sid, a, x); return r; };
const J = s => W.on.get(s), sim = (nome, r) => { n++; assert.ok(r && r.ok, nome + ' => ' + JSON.stringify(r)); return r; }, nao = (nome, r) => { n++; assert.ok(r && !r.ok, 'deveria negar: ' + nome + ' => ' + JSON.stringify(r)); };
const ve = (nome, c) => { n++; assert.ok(c, nome); };
const novo = (sid, nome, g) => { W.conecta(sid); f(sid, 'registrar', { usuario: 'pessoa' + sid, senha: 'segredo1' }); const r = sim('criar', f(sid, 'criarPers', { nome, ap: { g, tats: [['rea_olho', 12, 0, 0, 100, 0, 90, 0]], ultCam: { top: 'terno' } } })); sim('jogar', f(sid, 'jogar', { cpf: r.cpf })); return r.cpf; };
const a = novo(1, 'Ana Souza', 'm'), b = novo(2, 'Beto Lima', 'h');
ve('criação não aceita tatuagem nem camisa guardada vindas do cliente', !J(1).p.ap.tats && !J(1).p.ap.ultCam);

// ---------- sem camisa ----------
for (const s of [1, 2]) {
  const antes = { ...J(s).p.ap };
  sim('tira a camisa', f(s, 'vestir', { id: 'camN' }));
  ve('ficou sem camisa', J(s).p.ap.top === '' && J(s).p.ap.ultCam.top === antes.top && J(s).p.ap.ultCam.corTop === antes.corTop);
  sim('tirar de novo não apaga a guardada', f(s, 'vestir', { id: 'camN' }));
  ve('guardada continua', J(s).p.ap.ultCam.top === antes.top);
  ve('os outros recebem', ev.filter(e => e[1].t == 'jog' && e[1].j.sid == s).at(-1)[1].j.ap.top === '');
  sim('veste de volta', f(s, 'vestir', { id: 'camP' }));
  ve('voltou igual', J(s).p.ap.top === antes.top && J(s).p.ap.corTop === antes.corTop && J(s).p.ap.base === antes.base);
}
ve('opção aparece no menu certa', R.tira({ top: 'camiseta' }, 'top').map(q => q.id).join() === 'camN' && R.tira({ top: '' }, 'top').map(q => q.id).join() === 'camP');
{ const ap = { g: 'h', top: '' }; ve('sem camisa guardada entra a básica', R.veste(ap, 'camP').top === R.por.get('bas0').set.top); }

// ---------- tatuagens ----------
// capuz: abaixa e levanta só quando o casaco tem capuz; casaco novo vem levantado
{ const j = J(1); sim('vestir sem ter capuz não muda nada', f(1, 'vestir', { id: 'capB' })); ve('sem capuz', !j.p.ap.capuzB);
  j.p.roupas.push('rio_breu_0'); sim('casaco', f(1, 'vestir', { id: 'rio_breu_0' })); ve('vem levantado', j.p.ap.capuz === 1 && !j.p.ap.capuzB);
  sim('abaixa', f(1, 'vestir', { id: 'capB' })); ve('abaixado', j.p.ap.capuzB === 1 && j.p.ap.capuz === 1);
  ve('menu oferece levantar', R.tira(j.p.ap, 'top').some(q => q.id === 'capL') && !R.tira(j.p.ap, 'top').some(q => q.id === 'capB'));
  sim('tira a camisa', f(1, 'vestir', { id: 'camN' })); ve('sem capuz sem camisa', !j.p.ap.capuz && !j.p.ap.capuzB);
  sim('veste de volta', f(1, 'vestir', { id: 'camP' })); ve('volta abaixado', j.p.ap.capuz === 1 && j.p.ap.capuzB === 1);
  sim('levanta', f(1, 'vestir', { id: 'capL' })); ve('levantado', j.p.ap.capuzB === 0); }
const pt = { id: 'teste:tatu', t: 'tatuagem', x: 100, y: 0, z: 100, lugar: 'Estúdio de teste' }; W.pts.set(pt.id, pt);
const perto = s => { const j = J(s); j.x = 100; j.y = 0; j.z = 100; j.livre = T0 + 1e5; };
const t1 = ['ani_lobo', 1, 0, 0, 100, 0, 90, 0];
J(2).x = 900; J(2).z = 900; nao('longe do estúdio', f(2, 'tatuar', { pt: pt.id, t: t1 }));
perto(2); J(2).p.din = 0; J(2).p.banco = 0; nao('sem dinheiro', f(2, 'tatuar', { pt: pt.id, t: t1 })); ve('nada salvo', !J(2).p.ap.tats);
J(2).p.din = 200000;
for (const [nome, t] of [['desenho que não existe', ['xx', 1, 0, 0, 100, 0, 90, 0]], ['desenho com nome de objeto', ['toString', 1, 0, 0, 100, 0, 90, 0]], ['região errada', ['fco_asas', 14, 0, 0, 100, 0, 90, 0]], ['região fora', ['ani_lobo', 22, 0, 0, 100, 0, 90, 0]],
  ['posição fora', ['ani_lobo', 1, 101, 0, 100, 0, 90, 0]], ['número quebrado', ['ani_lobo', 1, 0, .5, 100, 0, 90, 0]], ['tamanho fora', ['ani_lobo', 1, 0, 0, 900, 0, 90, 0]], ['texto no lugar de número', ['ani_lobo', 1, '0', 0, 100, 0, 90, 0]], ['NaN', ['ani_lobo', 1, NaN, 0, 100, 0, 90, 0]], ['curto', ['ani_lobo', 1]], ['não é lista', { 0: 'ani_lobo', length: 8 }], ['nulo', null]])
  nao(nome, f(2, 'tatuar', { pt: pt.id, t }));
const din0 = J(2).p.din; sim('fazer', f(2, 'tatuar', { pt: pt.id, t: t1 }));
ve('cobrou o preço certo', din0 - J(2).p.din === T.preco(t1));
ve('salvou', J(2).p.ap.tats.length === 1 && J(2).p.ap.tats[0].join() === t1.join() && J(2).p.ap !== W.E.pers[b].ap === false);
ve('os outros recebem a tatuagem', ev.filter(e => e[1].t == 'jog' && e[1].j.sid == 2).at(-1)[1].j.ap.tats.length === 1);
sim('sobrepor', f(2, 'tatuar', { pt: pt.id, t: ['let_fe', 1, 10, 10, 80, 20, 80, 1] })); sim('terceira', f(2, 'tatuar', { pt: pt.id, t: ['min_lua', 1, -10, 10, 80, 0, 80, 0] }));
nao('quarta no mesmo lugar', f(2, 'tatuar', { pt: pt.id, t: ['min_lua', 1, 0, 0, 80, 0, 80, 0] }));
sim('composição', f(2, 'tatuar', { pt: pt.id, pacote: 'com_guerreiro' })); ve('entrou inteira', J(2).p.ap.tats.length === 8);
nao('composição inexistente', f(2, 'tatuar', { pt: pt.id, pacote: 'nao_existe' }));
sim('segunda composição', f(2, 'tatuar', { pt: pt.id, pacote: 'com_guerreiro' }));
{ const d = J(2).p.din; nao('composição que passa do limite', f(2, 'tatuar', { pt: pt.id, pacote: 'com_guerreiro' })); ve('e não cobra pela metade', J(2).p.din === d && J(2).p.ap.tats.length === 13); }
for (const r of [8, 9, 10, 11, 15, 16, 17, 18]) { if (J(2).p.ap.tats.length >= T.LIMITE) break; f(2, 'tatuar', { pt: pt.id, t: ['min_lua', r, 0, 0, 100, 0, 90, 0] }); }
ve('limite total', J(2).p.ap.tats.length === T.LIMITE); const din1 = J(2).p.din; nao('passou do limite', f(2, 'tatuar', { pt: pt.id, t: ['min_lua', 4, 0, 0, 100, 0, 90, 0] })); ve('não cobrou', J(2).p.din === din1);
nao('índice inválido', f(2, 'tirarTatu', { pt: pt.id, i: 99 })); nao('índice texto', f(2, 'tirarTatu', { pt: pt.id, i: '0' }));
const v0 = T.precoTirar(J(2).p.ap.tats[0]); sim('remover', f(2, 'tirarTatu', { pt: pt.id, i: 0 })); ve('removeu e cobrou', J(2).p.ap.tats.length === T.LIMITE - 1 && din1 - J(2).p.din === v0);
// não se perde ao trocar de roupa, cortar o cabelo, refazer o personagem ou vestir a farda
const q = J(2).p.ap.tats.length;
sim('vestir', f(2, 'vestir', { id: 'camN' })); J(2).p.ed = 0; sim('refazer', f(2, 'retoque', { ap: { pele: 5, tats: [] } })); ve('continua', J(2).p.ap.tats.length === q && J(2).p.ap.pele === 5);
J(2).serv = { emp: 'x' }; nao('de uniforme não', f(2, 'tirarTatu', { pt: pt.id, i: 0 })); J(2).serv = null;
J(2).caido = T0 + 1e5; nao('caído não', f(2, 'tirarTatu', { pt: pt.id, i: 0 })); J(2).caido = 0;
// personagem antigo e dado estragado
ve('antigo vale vazio', T.lista({ g: 'h' }).length === 0 && T.lista(undefined).length === 0 && T.lista({ tats: 'x' }).length === 0);
ve('registro estragado é ignorado', T.lista({ tats: [t1, ['nao'], 5] }).length === 1);
// vai na cópia do mundo
{ const E = JSON.parse(JSON.stringify(W.E)); ve('salvo no mundo', E.pers[b].ap.tats.length === q && E.pers[b].ap.ultCam); }
// catálogo
const ids = [...T.CAT.keys()]; ve('60 desenhos ou mais', ids.length >= 60); ve('todo estilo tem desenho', T.ESTILOS.every(([k]) => T.PACOTES.length && ids.some(i => i.startsWith(k + '_'))));
ve('toda região tem desenho', T.REGIOES.every((_, r) => ids.some(i => T.CAT.get(i).regs.includes(r))));
ve('toda composição é válida', T.PACOTES.every(p => T.pacote(p[0]).itens.every(t => T.valida(t))));
assert.equal(erros.length, 0, erros.join('\n'));
console.log(`PASSOU: pessoas, ${n} verificações; ${ids.length} desenhos, ${T.PACOTES.length} composições.`);
// realismo preto e cinza (1.50.2): toda figura existe e entra nas composições
{ const fs = require('fs'); for (const d of T.CAT.values()) if (d.est == 'pcz') assert.ok(fs.statSync(__dirname + '/../jogo/tatu_' + (d.arq || d.id.slice(4)) + '.jpg').size > 5000, d.id); for (const p of T.PACOTES) for (const t of T.pacote(p[0]).itens) assert.ok(T.valida(t), p[0] + ' ' + t[0]); console.log('realismo e composições OK'); }
