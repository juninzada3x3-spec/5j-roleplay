// Servidor do 5J Roleplay. Não precisa instalar nada além do Node: node servidor/servidor.js
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const RAIZ = path.join(__dirname, '..'), DADOS = process.env.DADOS || path.join(__dirname, 'dados'), PORTA = +process.env.PORT || 8080, mundo = require('./mundo.js'), NUCLEO = require('../jogo/nucleo.js'), PACOTE = require('../jogo/pacote.js'), cofre = require('./cofre.js'), copias = require('./copias.js'); fs.mkdirSync(DADOS, { recursive: true });
const hora = () => new Date().toLocaleTimeString('pt-BR'), diz = (...a) => console.log(`[${hora()}]`, ...a);

// ---------- mundo salvo ----------
const estado = mundo.carrega(DADOS, diz);
const socks = new Map();
const videos = require('./videos.js')(path.join(DADOS, 'tv'), cofre, diz); // vídeos da TV 5J, fora do mundo salvo
const RAMO = crypto.randomBytes(9).toString('base64url'); // cada vez que o servidor liga é um ramo novo da história do mundo
const cria = estado => { const n = NUCLEO.criar({ chaveMidia:()=>crypto.randomBytes(24).toString("hex"),
  estado, dono: process.env.DONO, sidBot: () => { let n = 65500; while (N.on.has(n)) n--; return n; }, enviar: (sid, m) => { const s = socks.get(sid); s && s.manda(m); }, derruba: sid => setTimeout(() => socks.get(sid)?.fecha(), 300), sal: () => crypto.randomBytes(16).toString('hex'), hash: (sal, senha) => crypto.scryptSync(senha, sal, 32).toString('hex'), ficha: () => crypto.randomBytes(24).toString('hex'), erro: (e, a) => diz('ERRO na regra', a, e.stack),
}); if (!n.E.ramos) n.E.ramos = {}; n.TV.liga({ arq: videos, saida: (sid, b) => socks.get(sid)?.tv(b) ?? false }); return n; }; let N = cria(estado);
let gravando = null, final = null, largado = false, copia = 0, tCofre = 0, tCopia = 0;
let pendenteCofre = false;
function captura() {
  N.E.ramos[RAMO] = Math.max(Date.now(), (N.E.ramos[RAMO] || 0) + 1);
  return JSON.stringify(N.E);
}
async function periodica() {
  const mudou = N.sujo;
  N.sujo = false;
  const txt = captura();
  if (mudou) {
    espalha(txt);
    pendenteCofre = cofre.ligado;
    try {
      await mundo.grava(DADOS, txt);
      if (Date.now() - copia > 36e5) {
        await mundo.rotaciona(DADOS,txt);
        copia = Date.now();
      }
    } catch (e) { N.sujo = true; diz('Não consegui salvar no disco:',e.message); }
  }
  if (!pendenteCofre || largado || Date.now() - tCofre < 45000) return;
  tCofre = Date.now();
  const compactado = await cofre.guarda(txt);
  pendenteCofre = false;
  if (!largado && Date.now() - tCopia > 6 * 36e5) {
    await cofre.copia(compactado);
    tCopia = Date.now();
  }
}
function salva() {
  if (gravando || largado) return;
  // Aguardar a janela do cofre não exige regravar o mesmo mundo no disco a cada 6 s.
  if (!N.sujo && !(pendenteCofre && Date.now() - tCofre >= 45000)) return espalha();
  gravando = periodica().catch(e => {
    N.sujo = true;
    diz('Falha no salvamento periódico:', e.message);
  }).finally(() => { gravando = null; });
}
async function ultimaGravacao() {
  for (const sid of [...socks.keys()]) N.sai(sid);
  const txt = captura();
  // O temporário e o objeto do cofre só têm um escritor. Uma gravação antiga
  // que termine depois desta não pode desfazer compras ou pagamentos recentes.
  await gravando;
  const [local, remoto] = await Promise.allSettled([
    mundo.grava(DADOS,txt), cofre.ligado ? cofre.guarda(txt) : espalha(txt,true)
  ]);
  if (local.status === 'rejected') {
    diz('Falha no disco ao fechar:',local.reason.message);
    if (!cofre.ligado) throw local.reason;
  }
  if (remoto.status === 'rejected') throw remoto.reason;
}
function salvaJa() {
  largado = true;
  return final ||= ultimaGravacao();
}

// ---------- cópias trancadas no computador dos jogadores (só quando não há cofre) ----------
// em rodízio: cada um recebe uma nova a cada minuto e meio, e sempre tem alguém com uma de menos de meio minuto. ao fechar, todos recebem a última
const RODIZIO = +process.env.RODIZIO || 90000, C_ = { v: 0, txt: '', q: 0, pronta: null, t: 0 };
async function espalha(txt, todos) { if (!copias.ligado || cofre.ligado) return; if (txt) { C_.v++; C_.txt = txt; C_.q = N.E.ramos[RAMO]; C_.pronta = null; } if (!C_.txt) return; const t = Date.now(), v = C_.v, jogam = [...socks].filter(([sid]) => todos || N.on.get(sid)?.p).map(([, S]) => S); let l = todos ? jogam : jogam.filter(S => S.vCop !== v && !S.cheio).sort((a, b) => (a.tCop || 0) - (b.tCop || 0));
  if (!todos) { const vez = l.filter(S => t - (S.tCop || 0) > RODIZIO).slice(0, Math.ceil(jogam.length * 6000 / RODIZIO)); l = vez.length ? vez : t - C_.t > 17000 ? l.slice(0, 1) : []; } if (!l.length) return; C_.t = t; for (const S of l) { S.tCop = t; S.vCop = v; }
  try { const de = [RAMO, C_.q], p = C_.pronta || (C_.pronta = copias.tranca(C_.txt)), b = await p; if (b.length < copias.MAXB * 1.33 && (todos || !largado)) for (const S of l) if (S.vCop === v) S.manda({ t: 'copia', de, b }); } catch (e) { C_.pronta = null; diz('Não consegui fazer a cópia:', e.message); } }
// chega { c: [ramo, quando] } de quem tem uma cópia; se ela traz algo que falta aqui, pede; depois chegam os pedaços { c: { i, de, b } }
function copia_(sid, S, c) { if (Array.isArray(c)) { S.junta = null; const [r, q] = c, falta = copias.ligado && typeof r == 'string' && r.length < 24 && r != RAMO && q > 0 && !(N.E.ramos[r] >= q); if (falta) S.junta = []; return S.manda({ t: 'copia', quer: falta ? 1 : 0 }); }
  if (!S.junta || !c || typeof c.b != 'string' || c.i !== S.junta.length || !(c.de <= 200)) return; S.junta.push(c.b); if (S.junta.length < c.de) return; const X = copias.abre(S.junta.join('')); S.junta = null; if (!X) return S.manda({ t: 'copia', ok: 0 }); try { absorve(sid, X); } catch (e) { diz('ERRO na cópia', e.stack); return S.manda({ t: 'copia', ok: 0 }); } S.manda({ t: 'copia', ok: 1 }); }
function absorve(sid, X) { const E = N.E, jogam = [...N.on.values()].filter(J => J.p && !J.bot), vazio = !Object.keys(E.contas).length;
  // mundo vazio, ou a cópia é do mundo mais jogado e muda coisas gerais: ela vira o mundo, com o que já aconteceu aqui dentro dela
  if (vazio || (X.idade || 0) > (E.idade || 0) && copias.geral(X) != copias.geral(E)) { const caem = [...N.on.values()].filter(J => J.sid != sid && (J.p || J.conta) && socks.has(J.sid)).map(J => J.sid); for (const J of jogam) N.sai(J.sid); if (!vazio) copias.junta(X, E); N = cria(X); for (const [s, S] of socks) { N.conecta(s); if (caem.includes(s)) { S.manda({ t: 'aviso', txt: 'O servidor recuperou o progresso guardado. Você volta sozinho em alguns segundos.', k: 'info' }); setTimeout(() => S.fecha(), 400); } } diz('Mundo recuperado da cópia de um jogador:', Object.keys(X.pers).length, 'personagens.'); }
  else { const { n, casas } = copias.junta(E, X, new Set(jogam.map(J => J.p.cpf))); for (const J of jogam) for (const id of casas) socks.get(J.sid)?.manda({ t: 'casa', c: [id, E.imov[id].dono, E.imov[id].tr] }); if (n) diz('Cópia de um jogador trouxe', n, 'personagens mais novos.'); } N.sujo = true; }

// ---------- arquivos do jogo ----------
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' }, guardado = new Map();
// O instalador usa o HTML original. Só a página web recebe URLs por conteúdo.
let hashesWeb;
function htmlWeb(b) {
  hashesWeb ||= JSON.parse(versao()).arquivos;
  return Buffer.from(b.toString('utf8')
    .replace('<head>', '<head><script>window.SERVIDOR5J=1</script>')
    .replace(/src="((?:cidade|jogo)\/[A-Za-z0-9_.-]+\.js)"/g,
      (src,n)=>hashesWeb[n] ? 'src="'+n+'?rev='+hashesWeb[n]+'"' : src));
}
function compacta(f) {
  // Pedidos simultâneos compartilham a compressão, fora da thread da simulação.
  return f.gzip ||= new Promise(resolve=>zlib.gzip(f.b,{level:6},(err,b)=>resolve(err?null:b)));
}
function arquivo(u) { const n = u == '/' ? 'index.html' : u.slice(1); if (!/^(index\.html|(cidade|jogo)\/[A-Za-z0-9_.-]+\.(js|png|jpg))$/.test(n) || n.includes('..')) return null; const f = path.join(RAIZ, n); let st; try { st = fs.statSync(f); } catch { return null; } const c = guardado.get(n); if (c && c.m == st.mtimeMs) return c; let b = fs.readFileSync(f); if (n == 'index.html') b = htmlWeb(b); const e = path.extname(n), o = { m: st.mtimeMs, tipo: TIPO[e] || 'application/octet-stream', b, comprime: e==='.html' || e==='.js', rev: e==='.js' ? crypto.createHash('sha256').update(b).digest('hex') : null, tag: '"' + crypto.createHash('sha1').update(b).digest('base64url').slice(0, 20) + '"' }; guardado.set(n, o); return o; }
// lista com a impressão digital de cada arquivo, para o programa instalado baixar só o que mudou
let lista = null; function versao() { if (lista) return lista; let v = { n: 0, nome: '0' }; try { v = JSON.parse(fs.readFileSync(path.join(RAIZ, 'versao.json'), 'utf8')); } catch { } const nomes = ['index.html', ...['cidade', 'jogo'].flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => /^[A-Za-z0-9_.-]+\.(js|png|jpg)$/.test(f)).map(f => d + '/' + f))]; return lista = JSON.stringify({ n: v.n, nome: v.nome, arquivos: Object.fromEntries(nomes.map(n => [n, crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, n))).digest('hex')])) }); }
// falhas que os jogos contam: só na memória, sem conta, sem nome e sem endereço de quem mandou
const falhas = []; let falhasMin = 0, falhasT = 0; function falha(q, r) { const m = Date.now() / 60000 | 0; if (m != falhasT) { falhasT = m; falhasMin = 0; } let b = '', cheio = falhasMin++ > 20; q.on('data', d => { if (b.length < 6000) b += d; else cheio = true; }); q.on('end', () => { r.writeHead(204, { 'Access-Control-Allow-Origin': '*' }); r.end(); if (cheio) return; try { const o = JSON.parse(b), t = (x, n) => String(x ?? '').slice(0, n); falhas.push({ em: new Date().toISOString().slice(0, 16), onde: t(o.onde, 30), v: t(o.v, 12), placa: t(o.pl, 120), tela: t(o.tela, 12), nucleos: +o.nucleos || 0, erros: (Array.isArray(o.erros) ? o.erros : []).slice(0, 6).map(e => t(e, 400)) }); if (falhas.length > 30) falhas.shift(); console.log('falha', JSON.stringify(falhas.at(-1))); } catch { } }); }
const audioLocal=require('./audio.js');
const site = http.createServer(async (q, r) => {
  if (q.url.startsWith('/som5j/')) return audioLocal(q,r,N.midia);
  if (q.method == 'POST' && q.url == '/falha') return falha(q, r); if (q.url == '/falhas' && q.method == 'GET') { r.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return r.end(JSON.stringify(falhas, null, 1)); } if (q.method != 'GET' && q.method != 'HEAD') { r.writeHead(405); return r.end(); } const u = q.url.split('?')[0]; if (u == '/saude') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify({ ok: true, versao: JSON.parse(versao()).nome, jogando: [...N.on.values()].filter(J => J.p).length, contas: Object.keys(N.E.contas).length, copia: copias.ligado && !cofre.ligado, cofre: cofre.ligado })); } if (u == '/versao.json') { r.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return r.end(versao()); } if (u == '/index.html' && /[?&]v=/.test(q.url)) { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); return r.end(fs.readFileSync(path.join(RAIZ, 'index.html'))); } const f = arquivo(u); if (!f) { r.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return r.end('Não encontrado'); }
  const imutavel = f.rev && q.url === u+'?rev='+f.rev;
  const h = { 'Content-Type': f.tipo, ETag: f.tag, Vary: 'Accept-Encoding', 'Cache-Control': imutavel ? 'public, max-age=31536000, immutable' : 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'microphone=(self)' }; if (q.headers['if-none-match'] == f.tag) { r.writeHead(304, h); return r.end(); } const z = f.comprime && /gzip/.test(q.headers['accept-encoding'] || '') ? await compacta(f) : null; if (r.destroyed) return; if (z) h['Content-Encoding'] = 'gzip'; const b = z || f.b; if (!z && /jpg|png/.test(u)) { h['Accept-Ranges'] = 'bytes'; const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); if (m && (m[1] || m[2])) { const i = m[1] ? +m[1] : Math.max(0, b.length - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1; if (i > e || i >= b.length) { r.writeHead(416, { 'Content-Range': 'bytes */' + b.length }); return r.end(); } h['Content-Range'] = `bytes ${i}-${e}/${b.length}`; h['Content-Length'] = e - i + 1; r.writeHead(206, h); return r.end(q.method == 'HEAD' ? undefined : b.subarray(i, e + 1)); } } /* o vídeo da abertura é pedido aos pedaços */ h['Content-Length'] = b.length; r.writeHead(200, h); r.end(q.method == 'HEAD' ? undefined : b); });

// ---------- ligação ao vivo (WebSocket) ----------
let prox = 1; const novoSid = () => { do prox = prox % 65000 + 1; while (socks.has(prox)); return prox; }, porIp = new Map(), tentativas = new Map(), IPMAX = +process.env.MAXIP || 12, MAX = +process.env.MAX || 128;
const quadro = (b, op) => { const n = b.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : (() => { const x = Buffer.alloc(10); x[0] = 128 | op; x[1] = 127; x.writeUInt32BE(0, 2); x.writeUInt32BE(n, 6); return x; })(); return Buffer.concat([h, b]); };
site.on('upgrade', (q, s) => {
  const k = q.headers['sec-websocket-key'], ip = String(/^(::ffff:)?(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.)|^::1$|^f[cd]/.test(s.remoteAddress) && (q.headers['x-forwarded-for'] || '').split(',')[0].trim() || s.remoteAddress), origem = q.headers.origin; let certo = q.url.split('?')[0] == '/ws' && k && q.headers['sec-websocket-version'] == '13'; if (certo && origem && origem != 'app5j://jogo') try { certo = new URL(origem).host == q.headers.host; } catch { certo = false; }
  if (!certo || largado || socks.size >= MAX || (porIp.get(ip) || 0) >= IPMAX) { s.end('HTTP/1.1 ' + (certo ? '503 Cheio' : '400 Errado') + '\r\nConnection: close\r\n\r\n'); return; }
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'); s.setNoDelay(true); s.setTimeout(0); porIp.set(ip, (porIp.get(ip) || 0) + 1);
  const sid = novoSid(); let resto = Buffer.alloc(0), partes = [], tam = 0, op0 = 0, morto = false, jan = 0, n = 0, bytes = 0; const S = { ip, vivo: Date.now(), curto: /[?&]b=2\b/.test(q.url), vv: /[?&]vv=1\b/.test(q.url), manda(m) { if (!morto) s.write(quadro(Buffer.from(JSON.stringify(m)), 1)); }, bruto(b) { if (!morto && s.writableLength < 262144) s.write(b); }, tv(b) { if (morto || s.writableLength > 131072) return false; s.write(quadro(b, 2)); return true; }, foto(f) { if (morto) return; if (S.curto) s.write(quadro(Buffer.from(PACOTE.fecha(f.js, f.vs)), 2)); else S.manda({ t: 'foto', ...f }); }, get cheio() { return s.writableLength > 131072; }, fecha() { if (morto) return; try { s.write(quadro(Buffer.from([3, 232]), 8)); } catch { } s.end(); setTimeout(() => s.destroy(), 1000); }, ping() { if (!morto) s.write(quadro(Buffer.alloc(0), 9)); } };
  socks.set(sid, S); S.manda({ t: 'ver', v: JSON.parse(versao()).nome }); N.conecta(sid); const acaba = () => { if (morto) return; morto = true; socks.delete(sid); const c = (porIp.get(ip) || 1) - 1; c ? porIp.set(ip, c) : porIp.delete(ip); try { N.sai(sid); } catch (e) { diz('ERRO ao sair', e.stack); } }; s.on('close', acaba); s.on('error', () => s.destroy()); s.on('end', () => s.end());
  s.on('data', d => { if (largado) return; resto = resto.length ? Buffer.concat([resto, d]) : d; const agora = Date.now(); S.vivo = agora; if (agora - jan > 1000) { jan = agora; n = bytes = 0; } bytes += d.length; if (bytes > 400000) return S.fecha();
    while (!morto) { if (resto.length < 2) return; const op = resto[0] & 15, fim = resto[0] & 128, masc = resto[1] & 128; let l = resto[1] & 127, i = 2; if (!masc) return s.destroy(); if (l == 126) { if (resto.length < 4) return; l = resto.readUInt16BE(2); i = 4; } else if (l == 127) return s.destroy(); if (l + tam > 49152) return s.destroy(); if (resto.length < i + 4 + l) return; const m = resto.subarray(i, i + 4), b = Buffer.allocUnsafe(l); for (let q = 0; q < l; q++) b[q] = resto[i + 4 + q] ^ m[q & 3]; resto = resto.subarray(i + 4 + l);
      if (op == 8) return S.fecha(); if (op == 9) { s.write(quadro(b.subarray(0, 125), 10)); continue; } if (op == 10) continue; if (op) { op0 = op; partes = []; tam = 0; } partes.push(b); tam += l; if (!fim) continue; const t = Buffer.concat(partes); partes = []; tam = 0; if (++n > 160) continue; try { op0 == 2 ? t[0] == 20 ? N.TV.bin(sid, t) : voz(sid, t) : texto(sid, S, t.toString('utf8')); } catch (e) { diz('ERRO na mensagem', e.stack); } } });
});
function texto(sid, S, t) { let m; try { m = JSON.parse(t); } catch { return; } if (!m || typeof m != 'object') return; if (m.p) return N.pos(sid, m.p); if (m.c) return copia_(sid, S, m.c); if (typeof m.r != 'number') return; if (m.a == 'entrar' || m.a == 'registrar') { const a = Date.now(), l = (tentativas.get(S.ip) || []).filter(x => a - x < 60000); if (l.length >= 10) return S.manda({ r: m.r, v: { ok: false, msg: 'Muitas tentativas. Espere um minuto.' } }); l.push(a); tentativas.set(S.ip, l); } const v = N.age(sid, m.a, m.d); S.manda({ r: m.r, v }); }
// voz: chega [canal, som]; sai [1, canal, quem (2 bytes), som] só para quem pode ouvir
function voz(sid, b) { const J = N.on.get(sid), c = b[0]; if (!J?.p || b.length < 4 || b.length > 1400 || J.p.mudo > Date.now() || J.caido && c != 1) return; let q = null, V = null; const vai = (K, canal, dono) => { const n = dono ? 6 : 4, x = Buffer.allocUnsafe(b.length + n - 1); x[0] = 1; x[1] = canal; x.writeUInt16BE(sid, 2); if (dono) x.writeUInt16BE(dono, 4); b.copy(x, n, 1); socks.get(K.sid)?.bruto(quadro(x, 2)); }; if (c == 2 && !(J.radio && J.tx)) return; if (c == 3) { q = J.conv; if (!q) return; /* só depois de atender */ }
  for (const K of N.on.values()) { if (!K.p || K == J) continue; if (c == 3 && K.conv == q) { vai(K, 3); if (K.vv) V = K; continue; } if (c == 2 && K.radio == J.radio) { vai(K, 2); continue; } if (Math.hypot(K.x - J.x, K.y - J.y, K.z - J.z) < 32) vai(K, 1); } if (c == 1) N.TV.som(sid, b.subarray(1)); // microfone da TV 5J
  // viva-voz: quem está a até 12 m do aparelho escuta também, menos quem já ouve a própria pessoa falando de perto
  if (V) for (const K of N.on.values()) if (K.p && K != J && K != V && socks.get(K.sid)?.vv && Math.hypot(K.x - V.x, K.y - V.y, K.z - V.z) < 12 && Math.hypot(K.x - J.x, K.y - J.y, K.z - J.z) >= 32) vai(K, 4, V.sid); }

// ---------- relógio ----------
let u = process.hrtime.bigint(), k = 0; setInterval(() => { if (largado) return; const a = process.hrtime.bigint(), dt = Math.min(1, Number(a - u) / 1e9); u = a; try { N.tique(dt); } catch (e) { diz('ERRO no relógio', e.stack); } for (const [sid, S] of socks) { const J = N.on.get(sid); if (!J?.p || S.cheio) continue; const f = N.foto(J); if (f.js.length || f.vs.length) S.foto(f); } if (k % 50 == 25) for (const [sid, S] of socks) if (N.on.get(sid)?.lig) Date.now() - S.vivo > 15000 ? N.caiLig(sid) : S.ping(); /* no telefone: quem ficou 15 s sem dar sinal perdeu a internet, e a ligação acaba para o outro */ if (++k % 300 == 0) { const t = Date.now(); for (const S of [...socks.values()]) t - S.vivo > 75000 ? S.fecha() : S.ping(); for (const [ip, l] of tentativas) if (t - l.at(-1) > 60000) tentativas.delete(ip); } }, 80); setInterval(salva, 6000);
let saiu = false;
async function encerra() {
  if (saiu) return;
  saiu = true;
  paraVigia?.();
  const passando = largado;
  diz('Salvando e fechando.');
  setTimeout(() => { diz('Tempo esgotado ao salvar o mundo.'); process.exit(1); },20000).unref();
  try {
    await salvaJa();
    if (cofre.ligado && !passando) await cofre.morre();
    if (!cofre.ligado && copias.ligado && socks.size) await new Promise(r=>setTimeout(r,1500));
    process.exit(0);
  } catch (e) {
    diz('Falha na gravação final:',e.message);
    process.exit(1);
  }
}
process.on('SIGINT', encerra); process.on('SIGTERM', encerra);
process.on('uncaughtException', e => { diz('ERRO', e.stack); });
site.on('error', e => { diz(e.code == 'EADDRINUSE' ? `A porta ${PORTA} já está em uso. Feche o outro servidor.` : e.message); process.exit(1); });
site.listen(PORTA, () => { diz('5J Roleplay no ar.'); console.log(`\n  No seu computador: http://localhost:${PORTA}`); for (const l of Object.values(require('os').networkInterfaces()).flat()) if (l.family == 'IPv4' && !l.internal) console.log(`  Na mesma rede:     http://${l.address}:${PORTA}`); console.log('\n  A primeira conta criada vira a dona do servidor. Para fechar, aperte Ctrl+C.\n'); });
// chegou um servidor mais novo (atualização): salva, avisa todo mundo e passa a vez
const paraVigia = cofre.ligado ? cofre.vigia(async () => {
  diz('Um servidor mais novo assumiu. Passando a vez.');
  for (const S of socks.values()) S.manda({ t: 'aviso', txt: 'O servidor está atualizando. Você volta sozinho em alguns segundos.', k: 'info' });
  try {
    await salvaJa();
    return true;
  } catch (e) {
    diz('Não passei a vez. Não consegui salvar no cofre:',e.message);
    if (!saiu) { final = null; largado = false; N.sujo = true; }
    return false;
  } finally {
    for (const S of [...socks.values()]) S.fecha();
  }
}) : null;
