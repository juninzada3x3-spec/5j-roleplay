// Batida de moto: abaixo de uns 45 km/h ela só para; acima, o servidor lança quem está nela e desconta o dano. node testes/batidaMoto.js
const N = require('../jogo/nucleo.js'), C = globalThis.CATALOGO, assert = require('assert/strict');
let T = 1.7e12, ev = [], sem = 4321;
const sorte = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const W = N.criar({ civis: 0, agora: () => T, sorte, enviar: (sid, m) => ev.push([sid, typeof m == 'string' ? JSON.parse(m) : m]), erro: (e, a) => { throw e; } });
const f = (sid, a, x) => { T += 500; return W.age(sid, a, x); };
const novo = sid => { W.conecta(sid); f(sid, 'registrar', { usuario: 'piloto' + sid, senha: 'segredo1' }); const r = f(sid, 'criarPers', { nome: 'Piloto Teste' + 'ab'[sid - 1], ap: { g: 'h' } }); assert.ok(r.ok, r.msg); assert.ok(f(sid, 'jogar', { cpf: r.cpf }).ok); };
novo(1); novo(2); const J = s => W.on.get(s);
function monta(m, placa) { W.E.veic[placa] = { placa, m, dono: J(1).p.cpf, chaves: [], cor: { pint: '#fff', seg: '#eee' }, local: 'rua', x: 1000, y: 0, z: 1000, yaw: 0, comb: 10, dano: 0, oc: {}, lig: 1, mods: {} };
  for (const s of [1, 2]) { Object.assign(J(s), { x: 1001, y: 0, z: 1000, caido: 0, vei: null, livre: T + 1e6 }); J(s).p.vida = 200; J(s).p.colete = 0; assert.ok(f(s, 'entrarVeic', { placa, as: s - 1 }).ok, 'entrar'); } return W.E.veic[placa]; }
let v = monta('moto_popular', '5JTAAA');
ev = []; f(1, 'batida', { f: 25, lanca: [0, 12] }); assert.equal(J(1).p.vida, 200); assert.equal(J(1).vei, '5JTAAA'); assert.ok(!ev.some(e => e[1].t == 'lancado'), 'abaixo de 45 km/h só para');
assert.ok(!f(2, 'batida', { f: 60, lanca: [0, 20] }).ok, 'garupa não manda batida');
ev = []; f(1, 'batida', { f: 35, lanca: [0, 999] });
for (const s of [1, 2]) { assert.equal(J(s).p.vida, 200 - 23 * 1.5); assert.equal(J(s).vei, null); const m = ev.find(e => e[0] == s && e[1].t == 'lancado'); assert.ok(m && m[1].vz == 40, 'velocidade limitada pelo servidor'); }
assert.ok(!Object.keys(v.oc).length && v.dir == null);
v = monta('moto_popular', '5JTBBB'); ev = []; f(1, 'batida', { f: 9999, lanca: ['x'] }); assert.equal(J(1).p.vida, 200 - 48 * 1.5, 'força limitada a 60'); assert.ok(!J(1).caido);
v = monta('aurora', '5JTCCC'); ev = []; f(1, 'batida', { f: 35, lanca: [0, 12] }); assert.equal(J(1).vei, '5JTCCC', 'carro não lança'); assert.ok(J(1).p.vida < 200 && J(1).p.vida > 180);
console.log('Batida de moto OK');
process.exit(0);
