// MEDIDA DE DESEMPENHO, repetível: abertura, memória, desenhos, triângulos, processador por quadro, rede e servidor.
//   Vazamento de memória: --partes tela --so vazaRoupa,vazaInterior,vazaVeiculos
//   node ferramentas/testes/mede.js --antes /caminho/da/versaoA --depois /caminho/da/versaoB [--saida pasta] [--partes abre,tela,rede] [--voltas 2]
// As duas versões são medidas alternadas (A, B, A, B) para o barulho da máquina não favorecer nenhuma. Sem placa de vídeo o desenho
// é desligado (só o processador é medido). Sai um JSON por versão (antes.json / depois.json) e o resumo comparado (comparacao.md).
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn, execSync, execFile } = require('child_process');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const AQUI = path.join(__dirname, '..', '..'), ANTES = arg('antes'), DEPOIS = arg('depois', AQUI), SAIDA = path.resolve(arg('saida', path.join(AQUI, 'ferramentas/relatorio/v150'))), PARTES = arg('partes', 'abre,tela,rede').split(','), VOLTAS = +arg('voltas', 1), GENTE = arg('gente', '10,20,50').split(',').map(Number), COM_PLACA = process.argv.includes('--com-placa');
const SO = arg('so', '').split(',').filter(Boolean);
const esp = ms => new Promise(r => setTimeout(r, ms)), TIPOS = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const serve = raiz => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Content-Length': d.length, 'Cache-Control': 'no-store' }); r.end(d); }); }); s.listen(0, '127.0.0.1', () => ok(s)); });
const GPU = COM_PLACA ? '' : "for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','generateMipmap','clear','blitFramebuffer','clearBufferfv','invalidateFramebuffer','texImage2D','texImage3D','texSubImage2D','texSubImage3D','compressedTexSubImage2D','bufferData','bufferSubData','copyBufferSubData'])WebGL2RenderingContext.prototype[n]=function(){};";
const INIT = GPU + "window.SEM_LACO=1;window.esperar=ms=>new Promise(r=>setTimeout(r,ms));window.TPRONTO=0;const _t=setInterval(()=>{if(window.CENA&&CENA.estado.pronto){window.TPRONTO=performance.now();clearInterval(_t)}},100)";
const vagas = () => { try { return +execSync("pgrep -fc '^python3 ferramentas/pag.py'").toString(); } catch { return 0; } };
async function pagina(url, perfil) {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), '5jm-'));
  while (vagas() >= 2) await esp(3000);
  const p = spawn('python3', ['ferramentas/pag.py', 'index.html', arg('tam', '800x450'), D], { cwd: AQUI, env: { ...process.env, BASE: url, INIT, OCIOSO: '420', ...(perfil ? { PERFIL: perfil } : {}) }, stdio: ['ignore', 'ignore', fs.openSync(path.join(D, 'erro'), 'a')] });
  const fim = new Promise(r => p.on('exit', r));
  const roda = async (js, seg = 600) => { try { fs.unlinkSync(path.join(D, 'ok')); } catch { } fs.writeFileSync(path.join(D, 'x'), JSON.stringify({ js })); fs.renameSync(path.join(D, 'x'), path.join(D, 'p.json'));
    for (let i = 0; i < seg * 5; i++) { if (fs.existsSync(path.join(D, 'ok'))) { await esp(100); const v = JSON.parse(fs.readFileSync(path.join(D, 'r.json'), 'utf8')); if (typeof v == 'string' && v.startsWith('FALHA')) throw Error(v.slice(0, 300)); return v; } if (p.exitCode != null) throw Error('a página fechou: ' + fs.readFileSync(path.join(D, 'erro'), 'utf8').slice(-600)); await esp(200); } throw Error('sem resposta'); };
  return { roda, D, erros: () => { try { return [...new Set(fs.readFileSync(path.join(D, 'log'), 'utf8').split('\n').filter(l => /^(ERR|C error)/.test(l)))].slice(0, 8); } catch { return []; } }, fecha: async () => { try { fs.writeFileSync(path.join(D, 'p.json'), '"fim"'); } catch { } await Promise.race([fim, esp(15000)]); p.kill(); } };
}
const PRONTO = "(async()=>{for(let i=0;i<1200&&!window.TPRONTO;i++)await esperar(250);return {seg:+(TPRONTO/1000).toFixed(1),guarda:{achou:GUARDA.R.achou,abriuMs:GUARDA.R.abriu}}})()";
const ENTRA = "(async()=>{const q=s=>document.querySelector(s);for(let i=0;i<300;i++){if(JOGO.modo=='joga'&&window.ATORES&&ATORES.EU)break;let b;if(q('#cn')&&!window.nome1){window.nome1=1;const c=q('#cn');c.value='Teste Da Medida';c.dispatchEvent(new Event('input'));b=q('#cria [data-ok]');}else b=q('#cria [data-a=jogar]')||q('.pac [data-a=fim]')||q('.pac [data-a=sim]')||(q('.pac [data-i=\"1\"]')&&!window.esc1&&(window.esc1=1,q('.pac [data-i=\"1\"]')))||(window.esc1=0,q('.pac [data-a=ok]'));if(b)b.click();await esperar(400);}if(JOGO.modo!='joga')return {erro:'não entrou no jogo'};for(let i=0;i<20;i++){CENA.passo(1/30);MORADA.quadro(1/30)}REDE.nucleo.E.hora=10.5;REDE.nucleo.E.clima='sol';for(let i=0;i<14;i++){for(let k=0;k<30;k++){CENA.passo(.1);MORADA.quadro(.1)}await esperar(30)}return {ok:1}})()";
const eval1 = js => '(async()=>{try{return await (' + js + ')}catch(e){return {erro:e.stack.slice(0,900)}}})()';

async function abre(raiz, R) {
  const s = await serve(raiz), url = `http://127.0.0.1:${s.address().port}/`, perfil = fs.mkdtempSync(path.join(os.tmpdir(), '5jp-'));
  let p = await pagina(url, perfil); const a = await p.roda(PRONTO); const arq = await p.roda(eval1("(async()=>{for(let i=0;i<600&&!GUARDA.R.gravou;i++)await esperar(500);return {gravou:GUARDA.R.gravou,discoMB:+(GUARDA.R.disco||0).toFixed(1)}})()")); await p.fecha();
  p = await pagina(url, perfil); const b = await p.roda(PRONTO); await p.fecha(); s.close(); fs.rmSync(perfil, { recursive: true, force: true });
  (R.abertura ||= []).push({ primeiraSeg: a.seg, guardadaSeg: b.seg, usouCopia: b.guarda.achou, discoMB: +(arq.discoMB / 1048576).toFixed(1) });
}
// A máquina de teste tem pouca memória: se a página cair, abre outra e repete aquele item (até 3 vezes)
async function tela(raiz, R) {
  const s = await serve(raiz), T = { quedasDaPagina: 0 }; let p = null;
  const abrePagina = async () => { if (p) await p.fecha(); p = await pagina(`http://127.0.0.1:${s.address().port}/`); await p.roda(PRONTO); const e = await p.roda(eval1(ENTRA)); if (e.erro) throw Error(e.erro); await p.roda(fs.readFileSync(path.join(__dirname, 'mede_pagina.js'), 'utf8') + ';1'); };
  const itens = [['arquivos', 'MEDE.arquivos()'], ['memoriaInicio', 'MEDE.memoria()'], ['vistas', 'MEDE.vistas()'], ['interiores', 'MEDE.interiores()'], ['juntos', 'MEDE.juntos()'], ['dirigindo', 'MEDE.dirigindo()'], ['chegada', "MEDE.chegada(['imperador','sangria','bravo','amazonas'])"], ['rapido', 'MEDE.rapido()'], ['memoriaFim', 'MEDE.memoria()'], ['vazaRoupa', 'MEDE.vazaRoupa()'], ['vazaInterior', 'MEDE.vazaInterior()'], ['vazaVeiculos', 'MEDE.vazaVeiculos()']].filter(x => SO.length ? SO.includes(x[0]) : !/^vaza/.test(x[0]));
  try {
    for (const [n, js] of itens) for (let k = 0; k < 3; k++) { try { if (!p) await abrePagina(); T[n] = await p.roda(eval1(js)); if (T[n]?.erro) console.log(n, 'falhou:', T[n].erro.slice(0, 300)); break; } catch (x) { T[n] = { erro: x.message.slice(0, 300) }; T.quedasDaPagina++; console.log(n, 'a página caiu:', x.message.slice(0, 160)); if (p) await p.fecha(); p = null; await esp(20000); } }
    if (p) T.errosDaPagina = p.erros();
  } finally { if (p) await p.fecha(); s.close(); }
  (R.tela ||= []).push(T);
}
const rede = (raiz, n, R) => new Promise(ok => execFile(process.execPath, [path.join(AQUI, 'testes/carga.js'), n, '20', raiz], { timeout: 180000, env: { ...process.env, TIPOS: '1' } }, (e, o) => { const l = String(o).split('\n'), j = l.find(x => x[0] == '{'); (((R.rede ||= {})[n]) ||= []).push(j ? { ...JSON.parse(j), tipos: l.filter(x => /KB\/s/.test(x)).map(x => x.trim().replace(/\s+/g, ' ')) } : { erro: String(o || e).slice(0, 500) }); ok(); }));

// resumo: junta as voltas pela mediana de cada número
const junta = l => { if (!l.length) return null; const a = l[0]; if (typeof a == 'number') { const v = l.filter(x => typeof x == 'number').sort((x, y) => x - y); return v.length % 2 ? v[v.length >> 1] : +((v[v.length / 2 - 1] + v[v.length / 2]) / 2).toFixed(2); } if (Array.isArray(a)) return a.map((_, i) => junta(l.map(x => x?.[i]))); if (a && typeof a == 'object') return Object.fromEntries(Object.keys(a).map(k => [k, junta(l.map(x => x?.[k]).filter(x => x !== undefined))])); return a; };
const plano = (o, pre, s) => { for (const [k, v] of Object.entries(o || {})) { if (k == 'tipos' || k == 'errosDaPagina') continue; const n = pre ? pre + ' ' + k : k; if (v && typeof v == 'object' && !Array.isArray(v)) plano(v, n, s); else if (Array.isArray(v)) { if (v.every(x => typeof x == 'number')) v.forEach((x, i) => s[n + ' [' + i + ']'] = x); } else s[n] = v; } return s; };
function resumo(A, B) { const J = R => ({ abertura: junta(R.abertura || []), tela: junta(R.tela || []), rede: Object.fromEntries(Object.entries(R.rede || {}).map(([n, l]) => [n, junta(l)])) }), a = plano(J(A), '', {}), b = B ? plano(J(B), '', {}) : null;
  let s = '| medida | antes |' + (b ? ' depois | mudança |' : '') + '\n|---|---|' + (b ? '---|---|' : '') + '\n';
  for (const k of Object.keys(a)) { const x = a[k], y = b?.[k]; s += `| ${k} | ${x} |` + (b ? ` ${y ?? ''} | ${typeof x == 'number' && typeof y == 'number' && x ? ((y - x) / Math.abs(x) * 100).toFixed(0) + '%' : ''} |` : '') + '\n'; } return s; }

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const V = []; if (ANTES) V.push(['antes', path.resolve(ANTES), {}]); V.push([ANTES ? 'depois' : arg('nome', 'antes'), path.resolve(DEPOIS), {}]);
  const grava = () => { for (const [n, r, R] of V) { R.pasta = path.basename(r); try { R.versao = execSync('git -C ' + r + ' log -1 --format=%h%x20%s').toString().trim(); } catch { } R.maquina = { processadores: os.cpus().length, placa: COM_PLACA ? 'sim' : 'desligada (só processador)' }; fs.writeFileSync(path.join(SAIDA, n + '.json'), JSON.stringify(R, null, 1)); }
    fs.writeFileSync(path.join(SAIDA, ANTES ? 'comparacao.md' : V[0][0] + '-tabela.md'), '# Medida ' + (ANTES ? V[0][2].versao + ' x ' + V[1][2].versao : V[0][2].versao) + '\n\nms = [meio, 95%, pior]. Sem placa de vídeo: só o processador.\n\n' + resumo(V[0][2], V[1]?.[2])); };
  // volta ímpar começa pela outra, para nenhuma ficar sempre com a máquina fria
  for (let v = 0; v < VOLTAS; v++) { const ordem = v % 2 ? [...V].reverse() : V;
    for (const parte of PARTES) { if (parte == 'rede') { for (const n of GENTE) for (const [nome, raiz, R] of ordem) { console.log('rede', n, nome); await rede(raiz, n, R); grava(); } }
      else for (const [nome, raiz, R] of ordem) { console.log(parte, nome); try { await (parte == 'abre' ? abre : tela)(raiz, R); } catch (x) { console.log(parte, nome, 'FALHOU', x.message.slice(0, 600)); } grava(); } } }
  console.log('pronto em ' + SAIDA);
})();
