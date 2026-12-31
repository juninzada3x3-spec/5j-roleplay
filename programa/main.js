// Programa do 5J Roleplay para Windows. Abre o jogo numa janela própria, sem navegador, e se atualiza sozinho pelo servidor.
const { app, BrowserWindow, protocol, net, ipcMain, session, shell, screen, powerSaveBlocker } = require('electron'), os = require('os'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { pathToFileURL } = require('url');
const TESTE = process.argv.includes('--teste'), PASTA = app.isPackaged ? path.join(process.resourcesPath, 'jogo') : path.join(__dirname, '..');
if (TESTE) app.setPath('userData', path.join(app.getPath('temp'), 'teste-5j')); else app.setPath('userData', path.join(app.getPath('appData'), '5J Roleplay'));
const CASA = app.getPath('userData'), NOVO = path.join(CASA, 'atualizacao'), ARQ = path.join(CASA, 'programa.json'); fs.mkdirSync(NOVO, { recursive: true });
const leJson = (f, p) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return p; } }, padrao = leJson(path.join(__dirname, 'servidor.json'), {}), cfg = { servidor: '', cheia: true, semVsync: false, monitor: 0, ...leJson(ARQ, {}) }, salva = () => { try { fs.writeFileSync(ARQ, JSON.stringify(cfg)); } catch { } };
const endereco = u => { try { const x = new URL(/^https?:/.test(u) ? u : 'https://' + u); return x.protocol == 'https:' || /^(localhost|127\.|10\.|192\.168\.)/.test(x.hostname) ? x.origin : ''; } catch { return ''; } }, servidor = () => endereco(cfg.servidor) || endereco(padrao.url || '');

// placa de vídeo boa, sem freio em segundo plano
for (const s of ['force_high_performance_gpu', 'ignore-gpu-blocklist', 'enable-gpu-rasterization', 'disable-renderer-backgrounding', 'disable-background-timer-throttling', 'disable-backgrounding-occluded-windows']) app.commandLine.appendSwitch(s); app.commandLine.appendSwitch('js-flags', '--max-old-space-size=4096'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
if (cfg.semVsync) { app.commandLine.appendSwitch('disable-frame-rate-limit'); app.commandLine.appendSwitch('disable-gpu-vsync'); } if (TESTE) { app.commandLine.appendSwitch('use-gl', 'angle'); app.commandLine.appendSwitch('use-angle', 'swiftshader'); app.commandLine.appendSwitch('enable-unsafe-swiftshader'); }
protocol.registerSchemesAsPrivileged([{ scheme: 'app5j', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
if (!TESTE && !app.requestSingleInstanceLock()) app.quit();

// ---------- arquivos do jogo: os do instalador ou os da atualização mais nova ----------
const VALE = /^(index\.html|(cidade|jogo)\/[A-Za-z0-9_.-]+\.(js|png|jpg))$/, TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg' }, dele = leJson(path.join(PASTA, 'versao.json'), { n: 0, nome: '0', arquivos: {} });
let usa = leJson(path.join(NOVO, 'versao.json'), null); if (!usa || !(usa.n > dele.n)) usa = null; const versao = () => usa || dele;
const onde = n => { const h = usa?.arquivos[n]; return h && h != dele.arquivos[n] ? path.join(NOVO, h) : path.join(PASTA, n); };
async function baixa(u, seg) { const c = new AbortController(), t = setTimeout(() => c.abort(), seg * 1000); try { const r = await net.fetch(u, { signal: c.signal, cache: 'no-store', bypassCustomProtocolHandlers: true }); if (!r.ok) throw new Error(r.status); return Buffer.from(await r.arrayBuffer()); } finally { clearTimeout(t); } }
// baixa só o que mudou; cada arquivo é conferido antes de valer
// O jogo aberto continua usando a versão ativa até reiniciar. Uma atualização
// em segundo plano só troca o manifesto depois de conferir todos os downloads.
let pronta = versao();
async function atualiza(seg, diz) {
  const s = servidor();
  if (!s) return false;
  const v = JSON.parse((await baixa(s + '/versao.json', seg)).toString('utf8'));
  if (!Number.isSafeInteger(v.n) || v.n <= pronta.n) return false;
  if (!v.arquivos?.['index.html'] || !v.nome) throw new Error('lista incompleta');
  const arquivos = Object.entries(v.arquivos);
  if (arquivos.some(([n, h]) => !VALE.test(n) || typeof h !== 'string' || !/^[0-9a-f]{64}$/.test(h)))
    throw new Error('arquivo inválido na atualização');
  const falta = arquivos.filter(([n, h]) => dele.arquivos[n] !== h && !fs.existsSync(path.join(NOVO, h)));
  let k = 0;
  for (const [n, h] of falta) {
    diz?.(`Baixando atualização: ${++k} de ${falta.length}`);
    const b = await baixa(s + '/' + n + '?v=' + h.slice(0, 8), 180);
    if (crypto.createHash('sha256').update(b).digest('hex') !== h) throw new Error('arquivo diferente: ' + n);
    fs.writeFileSync(path.join(NOVO, h + '.p'), b);
    fs.renameSync(path.join(NOVO, h + '.p'), path.join(NOVO, h));
  }
  const destino = path.join(NOVO, 'versao.json');
  fs.writeFileSync(destino + '.p', JSON.stringify(v));
  fs.renameSync(destino + '.p', destino);
  pronta = v;
  return v;
}

function limpaCache() {
  const bons = new Set(Object.values(versao().arquivos));
  for (const f of fs.readdirSync(NOVO)) {
    if (/^[0-9a-f]{64}(\.p)?$/.test(f) && !bons.has(f)) {
      try { fs.unlinkSync(path.join(NOVO, f)); } catch { }
    }
  }
}

// Espera a consulta terminar antes de agendar outra, mesmo quando o servidor
// demora para acordar. Retoma o ciclo normal depois das tentativas rápidas.
async function acompanha(tentativas) {
  if (!jan || TESTE) return;
  let proximas = 0;
  try {
    const v = await atualiza(tentativas ? 75 : 30);
    if (v) jan?.webContents.send('nova', v.nome);
  } catch {
    proximas = Math.max(0, tentativas - 1);
  }
  if (jan) setTimeout(() => acompanha(proximas), proximas ? 8000 : 15 * 60000);
}

let jan = null, abertura = null;
const TELA = t => 'data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html><meta charset="utf-8"><body style="margin:0;height:100vh;display:grid;place-content:center;text-align:center;background:#0d1016;color:#f3f5f8;font:600 15px Segoe UI,sans-serif;-webkit-app-region:drag;user-select:none"><div style="font-size:42px;font-weight:900;letter-spacing:-1px">5J <span style="color:#ffb800">Roleplay</span></div><p id="t" style="color:#aab2bf;margin:14px 0 0">${t}</p></body>`);
async function abre() {
  protocol.handle('app5j', async q => { const u = new URL(q.url), n = u.pathname == '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1)); if (u.host != 'jogo' || !VALE.test(n)) return new Response('', { status: 404 }); try { const r = await net.fetch(pathToFileURL(onde(n)).href), h = { 'Content-Type': TIPO[path.extname(n)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: '"' + (versao().arquivos[n] || versao().n) + '"' }; return new Response(r.body, { status: 200, headers: h }); } catch { return new Response('', { status: 404 }); } });
  const S = session.defaultSession, nosso = w => String(w?.getURL?.() || '').startsWith('app5j://jogo/'), pode = ['media', 'fullscreen', 'pointerLock', 'keyboardLock', 'speaker-selection', 'automatic-fullscreen']; S.setPermissionRequestHandler((w, p, ok) => ok(nosso(w) && pode.includes(p))); S.setPermissionCheckHandler((w, p, o) => String(o).startsWith('app5j://jogo') && pode.includes(p));
  abertura = new BrowserWindow({ width: 460, height: 240, frame: false, resizable: false, backgroundColor: '#0d1016', show: false, webPreferences: { sandbox: true } }); abertura.once('ready-to-show', () => abertura?.show()); await abertura.loadURL(TELA('Procurando atualização')); const diz = t => abertura?.webContents.executeJavaScript(`document.getElementById('t').textContent=${JSON.stringify(t)}`).catch(() => { });
  let foi = false, dorme = false; try { const v = await atualiza(4.5, diz); if (v) { usa = v; foi = true; } } catch (e) { dorme = !!servidor(); } diz(foi ? 'Atualizado. Abrindo a cidade' : 'Abrindo a cidade');
  const mon = screen.getAllDisplays().find(d => d.id == cfg.monitor), onde0 = mon ? { x: mon.workArea.x + 40, y: mon.workArea.y + 40 } : {}; try { powerSaveBlocker.start('prevent-display-sleep'); } catch { }
  jan = new BrowserWindow({ ...onde0, width: 1280, height: 760, minWidth: 800, minHeight: 500, title: '5J Roleplay', backgroundColor: '#0d1016', autoHideMenuBar: true, show: false, fullscreen: !TESTE && cfg.cheia, icon: path.join(__dirname, 'icone.ico'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false, v8CacheOptions: 'bypassHeatCheck' } }); jan.removeMenu();
  jan.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; }); jan.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('app5j://jogo/')) e.preventDefault(); }); jan.webContents.on('before-input-event', (e, i) => { if (i.type == 'keyDown' && i.key == 'F11') { e.preventDefault(); cheia(!jan.isFullScreen()); } }); jan.webContents.on('render-process-gone', (e, d) => { if (d.reason != 'clean-exit') jan.reload(); });
  jan.once('ready-to-show', () => { jan.show(); jan.focus(); /* um pouco mais de prioridade que os outros programas abertos */ for (const p of app.getAppMetrics()) try { os.setPriority(p.pid, os.constants.priority.PRIORITY_ABOVE_NORMAL); } catch { } abertura?.destroy(); abertura = null; }); jan.on('closed', () => { jan = null; app.quit(); }); jan.loadURL('app5j://jogo/index.html');
  // Só descarta a versão anterior ao abrir a nova, nunca durante uma partida.
  try { limpaCache(); } catch { }
  if (dorme) acompanha(4);
  else if (!TESTE) setTimeout(() => acompanha(0), 15 * 60000);
}
// monitores ligados no computador, em pontos de verdade da tela, e em qual deles o jogo está
const monitores = () => { const aqui = jan && screen.getDisplayMatching(jan.getBounds()).id, pri = screen.getPrimaryDisplay().id; return screen.getAllDisplays().map(d => ({ w: Math.round(d.size.width * d.scaleFactor), h: Math.round(d.size.height * d.scaleFactor), hz: Math.round(d.displayFrequency || 0), nome: d.label || '', aqui: d.id == aqui, principal: d.id == pri })); };
function poeMonitor(i) { const d = screen.getAllDisplays()[i]; if (!d || !jan) return false; const era = jan.isFullScreen(), b = d.workArea; cfg.monitor = d.id; salva(); const vai = () => { jan.setBounds({ x: b.x + Math.max(0, (b.width - 1280) >> 1), y: b.y + Math.max(0, (b.height - 760) >> 1), width: Math.min(1280, b.width), height: Math.min(760, b.height) }); if (era) setTimeout(() => jan?.setFullScreen(true), 120); }; if (era) { jan.once('leave-full-screen', vai); jan.setFullScreen(false); } else vai(); return true; }
// uso do processador e da memória: do jogo e do computador inteiro
let cpu0 = null; function uso() { const m = app.getAppMetrics(), c = os.cpus().reduce((s, q) => { const t = q.times; s.o += t.idle; s.t += t.user + t.nice + t.sys + t.irq + t.idle; return s; }, { o: 0, t: 0 }), a = cpu0; cpu0 = c; return { cpu: Math.round(Math.min(100, m.reduce((s, p) => s + (p.cpu?.percentCPUUsage || 0), 0) / Math.max(1, os.cpus().length))), cpuTotal: a && c.t > a.t ? Math.round(100 * (1 - (c.o - a.o) / (c.t - a.t))) : null, ram: Math.round(m.reduce((s, p) => s + (p.memory?.workingSetSize || 0), 0) / 1024), ramTotal: Math.round(os.totalmem() / 1048576), ramLivre: Math.round(os.freemem() / 1048576), nucleos: os.cpus().length, modelo: os.cpus()[0]?.model || '' }; }
const cheia = on => { if (!jan) return; jan.setFullScreen(!!on); cfg.cheia = !!on; salva(); };
ipcMain.on('dados', e => { e.returnValue = { versao: versao().nome, servidor: servidor(), semVsync: !!cfg.semVsync }; });
ipcMain.handle('cheia', () => !!jan?.isFullScreen()); ipcMain.handle('monitores', monitores); ipcMain.handle('poeMonitor', (e, i) => poeMonitor(i | 0)); ipcMain.handle('uso', uso); ipcMain.handle('telaCheia', (e, on) => cheia(on)); ipcMain.handle('fecha', () => app.quit()); ipcMain.handle('reinicia', () => { app.relaunch(); app.quit(); }); ipcMain.handle('semVsync', (e, on) => { cfg.semVsync = !!on; salva(); }); ipcMain.handle('servidor', (e, u) => { const x = u ? endereco(String(u)) : ''; if (u && !x) return false; cfg.servidor = x; salva(); return true; });
app.on('second-instance', () => { if (jan) { if (jan.isMinimized()) jan.restore(); jan.focus(); } }); app.on('window-all-closed', () => app.quit());
app.whenReady().then(abre).then(async () => { if (!TESTE) return; // teste da montagem: abre, espera a cidade, tira uma foto e sai
  const w = jan.webContents, log = []; w.on('console-message', (e, ...a) => { const m = e.message ?? a[1], l = e.level ?? a[0]; if (l == 'error' || l == 3) log.push(m); }); let r = null; for (let i = 0; i < 150 && !r; i++) { await new Promise(q => setTimeout(q, 2000)); r = await w.executeJavaScript('document.querySelector("#escolhe button")?.click(),window.CENA&&CENA.estado.pronto?{versao:APP5J.versao,servidor:APP5J.servidor,seguro:isSecureContext,voz:typeof AudioEncoder,modo:JOGO.modo,arquivos:document.scripts.length}:null').catch(() => null); } if (r) r.online = await w.executeJavaScript(`(async()=>{if(!APP5J.servidor)return 'sem endereco';for(let i=0;i<30;i++){const k=await new Promise(ok=>{const s=new WebSocket(APP5J.servidor.replace(/^http/,'ws')+'/ws');s.onopen=()=>{s.close();ok('conectou')};s.onerror=()=>ok('');setTimeout(()=>ok(''),9000)});if(k)return k;await new Promise(q=>setTimeout(q,3000))}return 'nao respondeu'})()`).catch(e => String(e)); await new Promise(q => setTimeout(q, 4000)); const saida = process.argv.find(a => a.startsWith('--saida='))?.slice(8) || CASA; const im = await w.capturePage(); fs.writeFileSync(path.join(saida, 'programa.png'), im.toPNG()); fs.writeFileSync(path.join(saida, 'programa.json'), JSON.stringify({ r, log: log.slice(0, 20) }, null, 1)); app.exit(r ? 0 : 1); }).catch(e => { console.error(e); if (TESTE) app.exit(2); });
