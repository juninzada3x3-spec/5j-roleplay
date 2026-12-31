// Muita gente junta: liga o servidor de verdade, põe N jogadores simulados e mede dados enviados, processador, demora e erro de posição.
// node testes/carga.js [quantos] [segundos] [pasta do projeto]
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), N = +process.argv[2] || 20, SEG = +process.argv[3] || 20, RAIZ = process.argv[4] || path.join(__dirname, '..'), D = fs.mkdtempSync(path.join(os.tmpdir(), '5jc-')), P = 20000 + Math.floor(Math.random() * 2000), esp = ms => new Promise(r => setTimeout(r, ms)), { sin, cos, PI, hypot, min, max, atan2, random } = Math;
let PAC = null; try { PAC = require(path.join(RAIZ, 'jogo/pacote.js')); } catch { }
const s = spawn(process.execPath, ['-e', `
  process.on('message', () => {
    const {user,system}=process.cpuUsage();
    process.send({cpu:(user+system)/1e6, rss:process.memoryUsage.rss()/1048576});
  });
  require(process.argv[1]);
`, path.resolve(RAIZ, 'servidor/servidor.js')], { stdio:['ignore','pipe','pipe','ipc'], env: { ...process.env, PORT: P, DADOS: D, MAXIP: 999, MAX: 200, SEGREDO: process.env.COPIAS ? 'teste-de-carga' : '' } }); let saida = ''; s.stdout.on('data', d => saida += d); s.stderr.on('data', d => saida += d);
const tam = b => b < 126 ? b + 2 : b < 65536 ? b + 4 : b + 10, conta = {}; let medindo = 0, bytes = 0, quadros = 0; const soma = (t, n) => { if (!medindo) return; const c = conta[t] = conta[t] || [0, 0]; c[0]++; c[1] += tam(n); bytes += tam(n); };
const cli = i => new Promise((ok, no) => { const w = new WebSocket(`ws://localhost:${P}/ws${PAC ? '?b=2' : ''}`, { headers: { 'X-Forwarded-For': `10.9.${i >> 8}.${i & 255}` } }); w.binaryType = 'arraybuffer'; const C = { i, w, n: 1, e: new Map(), ve: new Map(), vv: new Map(), pede: (a, d) => new Promise(r => { const n = C.n++; C.e.set(n, r); w.send(JSON.stringify({ r: n, a, d })); }) };
  const foto = m => { const t = performance.now(); if (medindo) { if (C.tf) C.vaos.push(t - C.tf); C.tf = t; } for (const q of m.js) { const o = C.ve.get(q[0]); C.ve.set(q[0], { x: q[1], z: q[3], vx: q[5], vz: q[6], t, dt: o ? t - o.t : 80 }); } for (const [p, e] of m.vs) { const o = C.vv.get(p); C.vv.set(p, { x: e.x, z: e.z, vx: e.vx || 0, vz: e.vz || 0, t, dt: o ? t - o.t : 80 }); } }; C.vaos = [];
  w.onmessage = e => { if (typeof e.data != 'string') { const b = new Uint8Array(e.data); soma(b[0] == 2 ? 'foto' : 'voz', b.length); if (b[0] == 2) foto(PAC.abre(b)); return; } const n = Buffer.byteLength(e.data), m = JSON.parse(e.data); soma(m.r ? 'resposta' : m.t, n); if (m.r) { C.e.get(m.r)?.(m.v); C.e.delete(m.r); } else if (m.t == 'foto') foto(m); else if (m.t == 'inicio') C.ini = m; else if (m.t == 'eu') C.eu = m.eu; }; w.onopen = () => ok(C); w.onclose = () => C.fechou = 1; w.onerror = no; });
// Mede o próprio processo filho sem depender do /proc do Linux.
const medir = () => new Promise((ok, falha)=>{
  const limite=setTimeout(()=>falha(Error('Servidor sem resposta na medição')),5000);
  s.once('message', amostra=>{clearTimeout(limite);ok(amostra)});
  s.send('medir');
});
const q = (l, p) => l.length ? l.sort((a, b) => a - b)[min(l.length - 1, l.length * p | 0)] : 0;
(async () => {
  for (let k = 0; k < 60 && !/no ar/.test(saida); k++) await esp(100); const L = [];
  let A = null, X0 = 0, Z0 = 0, dirigem = 0; const t0 = performance.now(), seg = () => (performance.now() - t0) / 1000, r2 = n => +n.toFixed(2);
  // cada um anda ou dirige em um círculo que passa pelo ponto de nascer
  const lugar = (c, t) => { const a = c.f + PI + max(0, t - c.t) * c.k / c.R; return { x: X0 + (cos(c.f) + cos(a)) * c.R + c.dx, z: Z0 + (sin(c.f) + sin(a)) * c.R + c.dz, vx: -sin(a) * c.k, vz: cos(a) * c.k }; };
  const manda = c => { const p = lugar(c, seg()); Object.assign(c, p); const yaw = atan2(p.vx, p.vz); c.w.send(JSON.stringify({ p: { x: r2(p.x), y: 4.05, z: r2(p.z), yaw: r2(yaw), vx: c.vei ? 0 : r2(p.vx), vz: c.vei ? 0 : r2(p.vz), an: [0, 0, 2, +(sin(seg() + c.i) * (c.m == 'parado' ? 0 : .3)).toFixed(2), 0, 0], v: c.vei ? { x: r2(p.x), y: 4, z: r2(p.z), yaw: +yaw.toFixed(3), p: .004, r: -.012, l: 0, v: r2(c.k), e: .08, g: .45, n: .62, h: 0, vx: r2(p.vx), vz: r2(p.vz), f: 0 } : undefined } })); };
  for (let i = 0; i < N; i++) { const c = await cli(i); let r = await c.pede('registrar', { usuario: 'robo' + i, senha: 'senha-robo' + i }); if (!r.ok) throw Error(r.msg); r = await c.pede('criarPers', { nome: 'Robo ' + 'ABCDEFGHIJ'[i % 10] + 'abcdefghij'[i / 10 | 0] + ' Silva', ap: { g: i % 2 ? 'm' : 'h' } }); if (!r.ok) throw Error(r.msg); c.cpf = r.cpf; r = await c.pede('jogar', { cpf: r.cpf }); if (!r.ok) throw Error(r.msg); await esp(20); c.sid = c.eu.sid; if (!A) { A = c; X0 = c.ini.x; Z0 = c.ini.z; }
    c.m = i % 4 == 0 ? 'parado' : i % 4 == 3 ? 'dirige' : 'anda'; c.f = random() * 6.28; c.R = c.m == 'anda' ? 5 + random() * 60 : c.m == 'dirige' ? 70 + random() * 130 : 1; c.k = c.m == 'dirige' ? 12 + random() * 12 : c.m == 'anda' ? 1.6 + random() * 4 : 0; const w = i && c.m == 'parado' ? 3 + random() * 22 : 0; c.dx = cos(c.f) * w; c.dz = sin(c.f) * w; c.t = 1e9; manda(c);
    if (c.m == 'dirige') { r = await A.pede('admin', { c: 'veiculo', m: 'faisca' }); const pl = r.msg?.match(/Placa (\S+)/)?.[1]; r = pl ? await c.pede('entrarVeic', { placa: pl, as: 0 }) : r; if (r.ok) { c.vei = pl; dirigem++; } else console.log('sem carro', r.msg); }
    c.t = seg(); L.push(c); c.tm = setInterval(manda, 85, c); await esp(i % 25 == 24 ? 300 : 5); }
  await esp(3000);
  const dem = [], erro = { perto: [], medio: [], longe: [], carro: [] }; let pior = 0; const tp = setInterval(async () => { const a = performance.now(); await L[1 % N].pede('nada', {}); dem.push(performance.now() - a); }, 250);
  // compara o que cada um enxerga dos outros com o lugar de verdade, do mesmo jeito que o jogo adivinha entre um pacote e outro
  const te = setInterval(() => { const t = performance.now(); for (const c of L) for (const o of L) { if (o == c) continue; const p = lugar(o, seg()), d = hypot(p.x - c.x, p.z - c.z); if (d > 640) continue; const a = o.vei ? c.vv.get(o.vei) : c.ve.get(o.sid); if (!a) { pior++; continue; } const k = min((t - a.t) / 1000, PAC ? max(.75, min(1.3, a.dt / 1000 * 1.2)) : .35), e = hypot(a.x + a.vx * k - p.x, a.z + a.vz * k - p.z); erro[o.vei ? 'carro' : d < 70 ? 'perto' : d < 300 ? 'medio' : 'longe'].push(e); } }, 333);
  const c0 = await medir(), tc = performance.now(); medindo = 1; await esp(SEG * 1000); medindo = 0; const T = (performance.now() - tc) / 1000, c1 = await medir(); clearInterval(tp); clearInterval(te); for (const c of L) clearInterval(c.tm); const vaos = L.flatMap(c => c.vaos);
  const R = { gente: N, dirigindo: dirigem, KBsTotal: +(bytes / T / 1024).toFixed(1), KBsPorPessoa: +(bytes / T / 1024 / N).toFixed(2), GBporHora: +(bytes / T * 3600 / 1e9).toFixed(3), cpu: +((c1.cpu - c0.cpu) / T * 100).toFixed(1), memoriaMB: +c1.rss.toFixed(0), demoraMs: [.5, .95, .99].map(p => +q(dem, p).toFixed(1)), entreFotosMs: [.5, .95, .99].map(p => +q(vaos, p).toFixed(0)), erroM: Object.fromEntries(Object.entries(erro).map(([k, l]) => [k, [.5, .95].map(p => +q(l, p).toFixed(2)).join('/')])), semNoticia: pior, caiu: L.filter(c => c.fechou).length, erros: (saida.match(/ERRO/g) || []).length };
  console.log(JSON.stringify(R)); if (process.env.TIPOS) for (const [t, [n, b]] of Object.entries(conta).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12)) console.log('  ', t.padEnd(10), (b / T / 1024).toFixed(2), 'KB/s', (n / T).toFixed(1), 'por s', (b / n).toFixed(0), 'bytes cada');
  if (R.erros) console.log(saida.match(/ERRO[^\n]*\n[^\n]*/)[0]); s.kill('SIGKILL'); await esp(150); fs.rmSync(D, { recursive: true, force: true }); process.exit(0);
})().catch(e => { console.log('FALHOU', e.message, saida.slice(-600)); s.kill('SIGKILL'); process.exit(1); });
