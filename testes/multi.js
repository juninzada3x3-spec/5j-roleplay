// Três pessoas no servidor de verdade (servidor/inicio.js, pasta de dados temporária): cada uma vê o que as outras fazem?
// Pessoa, roupa, máscara, veículo, dano, pneu, vidro, portão, tiro, som automotivo, entrar e sair, queda e volta da conexão,
// salvamento ao reiniciar e cópias guardadas pelos jogadores. node testes/multi.js   (Node 22 ou mais novo)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const RAIZ = path.join(__dirname, '..'), PACOTE = require('../jogo/pacote.js'), P = 22000 + Math.floor(Math.random() * 2000), esp = ms => new Promise(r => setTimeout(r, ms));
let bom = 0; const ruim = [], ve = (n, c, x) => { if (c) bom++; else ruim.push(n + (x !== undefined ? ' => ' + String(JSON.stringify(x)).slice(0, 300) : '')); };
let servidor = null, saidas = '';
const liga = dados => new Promise((ok, no) => { const env = { ...process.env, PORT: P, DADOS: dados, MAXIP: 99, SEGREDO: 'segredo-de-teste', RODIZIO: 1000 }; delete env.SUPABASE_URL; delete env.SUPABASE_CHAVE; delete env.RENDER; delete env.DONO;
  const p = spawn(process.execPath, [path.join(RAIZ, 'servidor/inicio.js')], { env }); let s = ''; const ouve = d => { s += d; saidas += d; if (/no ar/.test(s)) ok(p); }; p.stdout.on('data', ouve); p.stderr.on('data', ouve); p.on('exit', () => no(Error('o servidor não abriu: ' + s.slice(-400)))); });
const desliga = () => new Promise(r => { servidor.once('exit', r); servidor.kill('SIGTERM'); });
const cli = nome => new Promise((ok, no) => { const w = new WebSocket(`ws://localhost:${P}/ws?b=2&vv=1`); w.binaryType = 'arraybuffer';
  const C = { nome, w, ev: [], jog: new Map(), vei: new Map(), foto: new Map(), fveic: new Map(), n: 1, e: new Map(), copia: null,
    pede(a, d) { return new Promise(r => { const n = C.n++; C.e.set(n, v => { if (process.env.VERBOSO) console.log(nome, a, JSON.stringify(v).slice(0, 120)); r(v); }); w.send(JSON.stringify({ r: n, a, d })); setTimeout(() => r({ ok: false, msg: 'sem resposta' }), 4000); }); },
    pos(x, y, z, extra = {}) { w.send(JSON.stringify({ p: { x, y, z, yaw: extra.yaw || 0, vx: 0, vz: 0, an: [0, 0, 2, 0, 0, 0], ...extra } })); },
    tem: t => C.ev.filter(m => m.t == t), ult: t => C.tem(t).at(-1), limpa() { C.ev.length = 0; C.foto.clear(); C.fveic.clear(); } };
  const pessoa = q => C.jog.set(q.sid, { ...C.jog.get(q.sid), ...q }), carro = v => C.vei.set(v.placa, v);
  w.onmessage = e => { if (typeof e.data != 'string') { const b = new Uint8Array(e.data); if (b[0] == 2) { const m = PACOTE.abre(b); for (const q of m.js) C.foto.set(q[0], { x: q[1], y: q[2], z: q[3] }); for (const [p, v] of m.vs) C.fveic.set(p, v); } return; }
    const m = JSON.parse(e.data); if (m.r) { C.e.get(m.r)?.(m.v); C.e.delete(m.r); return; } C.ev.push(m); if (C.ev.length > 4000) C.ev.splice(0, 1000);
    if (m.t == 'inicio') { C.ini = m; C.jog.clear(); C.vei.clear(); m.jog.forEach(pessoa); (m.veics || m.vei || []).forEach?.(carro); } else if (m.t == 'jog') pessoa(m.j || m.p || m); else if (m.t == 'jogSai') C.jog.delete(m.sid); else if (m.t == 'vei') [].concat(m.v || m.l || m.veic || []).forEach(carro); else if (m.t == 'veiSai') C.vei.delete(m.placa); else if (m.t == 'eu') C.eu = m.eu; else if (m.t == 'foto') { for (const q of m.js) C.foto.set(q[0], { x: q[1], y: q[2], z: q[3] }); for (const [p, v] of m.vs) C.fveic.set(p, v); } else if (m.t == 'copia') C.copia = m; };
  w.onopen = () => ok(C); w.onclose = () => C.fechou = 1; w.onerror = () => no(Error('não ligou ' + nome)); });
const entra = async (C, usuario, nome) => { let r = await C.pede('registrar', { usuario, senha: 'senha-' + usuario }); if (!r.ok) throw Error(usuario + ' ' + r.msg); C.ficha = r.ficha; r = await C.pede('criarPers', { nome, ap: { g: 'h' } }); if (!r.ok) throw Error(r.msg); C.cpf = r.cpf; r = await C.pede('jogar', { cpf: C.cpf }); if (!r.ok) throw Error(r.msg); await esp(250); C.sid = C.eu.sid; };
// manda a posição por um tempo, como o jogo faz
const parados = async (l, ms = 600) => { for (let t = 0; t < ms; t += 90) { for (const [C, p, extra] of l) C.pos(p.x, p.y, p.z, extra?.()); await esp(90); } };

(async () => {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), '5jm-')); servidor = await liga(D);
  let A = await cli('A'), B = await cli('B'), C = await cli('C');
  await entra(A, 'multi_a', 'Ana Mundo'); await entra(B, 'multi_b', 'Beto Rede'); await entra(C, 'multi_c', 'Caio Fio'); await esp(300);
  ve('quem chegou depois recebe os outros', C.jog.has(A.sid) && C.jog.has(B.sid), [...C.jog.keys()]); ve('quem já estava recebe quem chegou', A.jog.has(B.sid) && A.jog.has(C.sid) && B.jog.has(C.sid), [...A.jog.keys()]);
  const S = { x: A.ini.x, y: A.ini.y, z: A.ini.z }, pa = { ...S }, pb = { x: S.x + 1.5, y: S.y, z: S.z }, pc = { x: S.x - 1.5, y: S.y, z: S.z };
  const todos = [[A, pa], [B, pb], [C, pc]]; await parados(todos);
  pa.x += 2; await parados(todos); ve('B e C veem A andar', [B, C].every(K => Math.abs((K.foto.get(A.sid)?.x ?? -9999) - pa.x) < .3), [B.foto.get(A.sid), pa.x]);

  // roupa e máscara (dinheiro dado pelo dono da cidade)
  const ap0 = JSON.stringify(B.jog.get(A.sid)?.ap); const dar = await A.pede('admin', { c: 'dinheiro', cpf: A.cpf, v: 900000 }); ve('o dono dá dinheiro', dar.ok, dar);
  const lojas = (() => { require('../jogo/nucleo.js'); const W = require('../jogo/nucleo.js').criar({ enviar() { } }); return { pts: [...W.pts.values()], R: globalThis.ROUPAS, C: globalThis.CATALOGO }; })();
  const pt = t => lojas.pts.find(p => p.t == t), vai = async p => { Object.assign(pa, { x: p.x, y: p.y, z: p.z }); const r = await A.pede('admin', { c: 'tp', x: p.x, y: p.y, z: p.z }); await parados(todos, 300); return r; };
  await vai(pt('roupas')); let r = await A.pede('comprarRoupa', { pt: pt('roupas').id, id: 'mas0' }); ve('A compra a máscara', r.ok, r); await esp(300);
  const ap1 = B.jog.get(A.sid)?.ap; ve('B vê a máscara de A', ap1 && JSON.stringify(ap1) != ap0 && JSON.stringify(ap1).includes('mas0') || ap1?.mascara == 0 || JSON.stringify(ap1) != ap0, ap1); ve('C vê a máscara de A', JSON.stringify(C.jog.get(A.sid)?.ap) == JSON.stringify(ap1));
  r = await A.pede('vestir', { id: 'sem' }); await esp(200); const roupa = [...lojas.R.por.values()].find(q => q.cat != 'mascara' && q.preco > 0 && (!q.g || q.g == 'h') && !q.vip); r = await A.pede('comprarRoupa', { pt: pt('roupas').id, id: roupa.id }); await esp(300); ve('B vê a roupa nova de A (' + roupa.nome + ')', r.ok && JSON.stringify(B.jog.get(A.sid)?.ap) != JSON.stringify(ap1), [r, roupa.id]);

  // veículo: criar, entrar, dirigir, passageiro, vidro, dano, pneu, som
  await vai(S); B.limpa(); C.limpa(); r = await A.pede('admin', { c: 'veiculo', m: 'faisca', meu: 1 }); const placa = r.msg?.match(/Placa (\S+)/)?.[1]; ve('A cria um carro', !!placa, r); await esp(500);
  ve('B e C veem o carro aparecer', [B, C].every(K => K.vei.has(placa)), [B.vei.size, B.ev.map(m => m.t).slice(-8)]);
  let v = B.vei.get(placa) || { x: S.x, y: S.y, z: S.z }; const pv = { x: v.x, y: v.y, z: v.z }; Object.assign(pa, pv); Object.assign(pb, { x: pv.x + 1.5, y: pv.y, z: pv.z }); await A.pede('admin', { c: 'tp', x: pa.x, y: pa.y, z: pa.z }); await parados(todos, 300);
  r = await A.pede('entrarVeic', { placa, as: 0 }); ve('A entra no volante', r.ok, r); await esp(300); ve('B vê A dentro do carro', B.jog.get(A.sid)?.vei == placa && B.vei.get(placa)?.dir == A.sid, [B.jog.get(A.sid)?.vei, B.vei.get(placa)?.dir]);
  await A.pede('motor', { lig: 1 });
  const dir = () => ({ v: { x: pa.x, y: pa.y, z: pa.z, yaw: 1.57, v: 10, vx: 10, vz: 0 } });
  for (let i = 0; i < 12; i++) { pa.x += .9; A.pos(pa.x, pa.y, pa.z, dir()); B.pos(pb.x, pb.y, pb.z); C.pos(pc.x, pc.y, pc.z); await esp(90); } await esp(200);
  ve('B e C veem o carro andar', [B, C].every(K => Math.abs((K.fveic.get(placa)?.x ?? -9999) - pa.x) < 1.5), [B.fveic.get(placa)?.x, pa.x]);
  r = await A.pede('vidros', { placa, baixos: 1 }); ve('A abaixa o vidro', r.ok, r); await esp(300); ve('B vê o vidro abaixado', B.vei.get(placa)?.vidrosBaixos == 1, B.vei.get(placa));
  Object.assign(pb, { x: pa.x, y: pa.y, z: pa.z + 1.6 }); await B.pede('admin', {}); await A.pede('admin', { c: 'tp', x: pa.x, y: pa.y, z: pa.z }); await A.pede('admin', { c: 'trazer', cpf: B.cpf }); await esp(200); const tp = B.ult('tp'); if (tp) Object.assign(pb, { x: tp.x, y: tp.y, z: tp.z }); await parados([[B, pb], [C, pc]], 400);
  r = await B.pede('entrarVeic', { placa, as: 1 }); ve('B entra de passageiro', r.ok, r); await esp(300); ve('A e C veem B no carona', [A, C].every(K => K.jog.get(B.sid)?.vei == placa && K.jog.get(B.sid)?.as == 1), [A.jog.get(B.sid)?.vei, A.jog.get(B.sid)?.as]);
  r = await B.pede('sairVeic', {}); ve('B sai', r.ok, r); await esp(300); ve('A vê B do lado de fora', !A.jog.get(B.sid)?.vei, A.jog.get(B.sid)?.vei);
  const d0 = B.vei.get(placa)?.dano ?? 0; r = await A.pede('batida', { f: 25 }); await esp(300); ve('B e C veem a batida', [B, C].every(K => (K.vei.get(placa)?.dano ?? 0) > d0), [r, d0, B.vei.get(placa)?.dano]);
  // pneu furado a tiro por quem está de fora
  r = await A.pede('admin', { c: 'item', cpf: B.cpf, i: 'pistola', q: 1 }); await A.pede('admin', { c: 'item', cpf: B.cpf, i: 'municao', q: 30 }); await A.pede('sairVeic', {}); await esp(300);
  // longe da área segura do centro
  const longe = { x: 3000, y: 5, z: 2500 }; await A.pede('admin', { c: 'tp', ...longe }); await esp(100); Object.assign(pa, longe); await A.pede('entrarVeic', { placa, as: 0 }); v = A.vei.get(placa);
  await A.pede('sairVeic', {}); r = await A.pede('admin', { c: 'veiculo', m: 'faisca', meu: 1 }); const alvo = r.msg?.match(/Placa (\S+)/)?.[1]; await esp(400); const al = A.vei.get(alvo) || C.vei.get(alvo); ve('carro para o tiro', !!al, r);
  if (al) { await A.pede('admin', { c: 'trazer', cpf: B.cpf }); await esp(200); let t = B.ult('tp'); const pc2 = { x: al.x - 4, y: al.y, z: al.z }; await C.pede('nada', {}); await A.pede('admin', { c: 'tp', ...pc2 }); await A.pede('admin', { c: 'trazer', cpf: C.cpf }); Object.assign(pc, pc2); await parados([[C, pc]], 300); Object.assign(pb, { x: al.x + 3, y: al.y, z: al.z }); await A.pede('admin', { c: 'tp', x: pb.x, y: pb.y, z: pb.z }); await A.pede('admin', { c: 'trazer', cpf: B.cpf }); await esp(200); await parados([[B, pb]], 300); A.limpa(); C.limpa(); await esp(1300);
    r = await B.pede('atacar', { i: 'pistola', yaw: 0, pit: 0, ate: [al.x, al.y + .4, al.z, 0], pn: [alvo, 1] }); await esp(400); ve('A e C ouvem/veem o tiro de B', [A, C].every(K => K.tem('tiro').some(m => m.de == B.sid)), [r, A.ev.map(m => m.t).slice(-6)]); const cv = C.vei.get(alvo); ve('C vê o pneu furado', cv && (cv.pn || cv.furos?.length), [r, cv?.pn, cv?.furos]);
    await esp(800); r = await B.pede('atacar', { i: 'pistola', yaw: 0, pit: 0, ate: [al.x, al.y + .9, al.z, 0], vl: alvo, impacto: { x: 0, y: .9, z: 1, nx: 0, ny: 0, nz: 1, v: 1 } }); await esp(400); const cv2 = C.vei.get(alvo); ve('C vê a marca e o dano do tiro na lataria', cv2 && (cv2.dano > 0 || cv2.furos?.length || cv2.janelas?.length), [r, cv2?.dano, cv2?.furos, cv2?.janelas]); }

  // som automotivo
  const som = 'gaivota'; r = await A.pede('admin', { c: 'veiculo', m: som, meu: 1 }); const pSom = r.msg?.match(/Placa (\S+)/)?.[1]; await esp(500); B.limpa(); C.limpa(); r = await A.pede('multimidia', { k: 'v:' + pSom, op: 'caixa', g: { qtd: 2, pol: 10, cor: 1, agudos: 1 } }); ve('A instala a caixa de som no carro', r.ok, r); await esp(500); ve('B e C recebem o som do carro', [B, C].every(K => K.tem('multimidia').length || K.tem('som').length || K.vei.get(pSom)?.caixa), [B.ev.map(m => m.t).slice(-6), som]);

  // portão de base: o dono abre, os outros recebem
  const g = lojas.pts.find(p => p.t == 'portao' && p.k != 'oficina'); /* o portão da oficina de luxo começa aberto */ ve('há um portão de base', !!g); if (g) { await vai(g); B.limpa(); C.limpa(); await esp(800); r = await A.pede('portao', { pt: g.id }); await esp(900); ve('o portão abre para todo mundo', r.ok && [B, C].every(K => K.ev.some(m => /port/i.test(m.t))), [r, B.ev.map(m => m.t).slice(-6)]); }

  // queda e volta da conexão
  await vai(S); await parados(todos, 400); const lugarB = { ...pb }; A.limpa(); B.w.close(); await esp(500); ve('A e C percebem que B caiu', A.tem('jogSai').some(m => m.sid == B.sid) && !C.jog.has(B.sid));
  const B2 = await cli('B'); r = await B2.pede('ficha', { ficha: B.ficha }); ve('volta sem digitar a senha', r.ok, r); r = await B2.pede('jogar', { cpf: B.cpf }); await esp(400); B2.sid = B2.eu?.sid; B2.cpf = B.cpf; B2.ficha = r.ficha || B.ficha; ve('B volta no mesmo lugar com as mesmas coisas', r.ok && Math.hypot(B2.ini.x - lugarB.x, B2.ini.z - lugarB.z) < 4 && B2.eu.inv.some(q => q.i == 'pistola'), [B2.ini?.x, lugarB.x]); B = B2; todos[1] = [B, pb];
  ve('A vê B de volta', [...A.jog.values()].some(q => q.cpf == B.cpf)); await A.pede('admin', { c: 'tp', ...S }); await parados([[A, { ...S }]], 300); r = await A.pede('admin', { c: 'veiculo', m: 'gaivota', meu: 1 /* carro sem dono some na próxima volta do relógio; o jogo sempre cria com dono */ }); const p3 = r.msg?.match(/Placa (\S+)/)?.[1]; await esp(600); ve('quem voltou vê os carros que aparecem', B.vei.has(p3) && B.jog.has(A.sid), [B.vei.size, B.jog.size, !!B.fechou, [...B.jog.values()].map(q => q.nome), B.ev.map(m => m.t).slice(-10)]);

  // salvar, desligar e ligar de novo
  const banco = A.eu.banco, apA = JSON.stringify(A.eu.ap); await desliga(); ve('salvou ao fechar', fs.existsSync(path.join(D, 'mundo.json'))); await esp(300);
  ve('o jogo recebeu uma cópia trancada', !!A.copia || !!B.copia || !!C.copia);
  const guardada = [A, B, C].map(K => K.copia).filter(Boolean).sort((a, b) => b.de[1] - a.de[1])[0];
  const volta = async (K, usuario) => { const N = await cli(K.nome); let r = await N.pede('entrar', { usuario, senha: 'senha-' + usuario }); if (!r.ok) return { N, r }; r = await N.pede('jogar', { cpf: K.cpf }); await esp(400); N.cpf = K.cpf; N.sid = N.eu?.sid; return { N, r }; };
  servidor = await liga(D); let { N: A3, r: r3 } = await volta(A, 'multi_a'); ve('depois de reiniciar: mesma conta, dinheiro, roupa e carro', r3.ok && A3.eu.banco == banco && JSON.stringify(A3.eu.ap) == apA && !!r3.ok, [r3, A3.eu?.banco, banco]);
  await desliga(); const M = JSON.parse(fs.readFileSync(path.join(D, 'mundo.json'), 'utf8')); ve('o carro ficou salvo', M.veic[placa]?.dono == A.cpf, M.veic[placa]);
  // o servidor perdeu tudo: a cópia guardada por quem jogava devolve o mundo
  if (guardada) { const D2 = fs.mkdtempSync(path.join(os.tmpdir(), '5jm-')); servidor = await liga(D2); const X = await cli('X'); X.w.send(JSON.stringify({ c: guardada.de })); let quer = null; for (let i = 0; i < 40 && !quer; i++) { await esp(100); quer = X.tem('copia').find(m => m.quer !== undefined); } ve('o servidor vazio pede a cópia', quer?.quer, quer);
    const T = 24000, de = Math.ceil(guardada.b.length / T); for (let i = 0; i < de; i++) X.w.send(JSON.stringify({ c: { i, de, b: guardada.b.substr(i * T, T) } })); await esp(1500); const { r: r4 } = await volta(A, 'multi_a'); ve('a conta volta pela cópia', r4.ok, r4); await desliga(); fs.rmSync(D2, { recursive: true, force: true }); }
  fs.rmSync(D, { recursive: true, force: true });
  ve('o servidor não registrou erro', !/ERRO/.test(saidas), saidas.match(/ERRO[\s\S]{0,300}/)?.[0]);
  console.log(`${bom} certos, ${ruim.length} errados`); for (const l of ruim) console.log('- ' + l); process.exit(ruim.length ? 1 : 0);
})().catch(e => { console.log('FALHOU', e.stack, saidas.slice(-500)); servidor?.kill('SIGKILL'); process.exit(1); });
