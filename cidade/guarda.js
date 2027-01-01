// GUARDA: a cidade montada fica guardada no computador da pessoa. Da segunda vez em diante ela abre pronta, em vez de ser erguida de novo casa por casa.
// A chave é o conteúdo dos arquivos que montam a cidade: mudou um deles, a cópia velha é jogada fora e tudo é montado e guardado outra vez.
// O trabalho de comprimir e abrir fica com ajudantes (outros núcleos do processador); nada disso para o jogo.
var GUARDA = (() => {
  const FONTES = ['cidade/conta', 'cidade/dados', 'jogo/pontos', 'cidade/terreno', 'cidade/malha', 'cidade/fisica', 'cidade/pecas', 'cidade/mansoes', 'cidade/favela', 'cidade/casas', 'cidade/podas', 'cidade/clareiras', 'cidade/pracas', 'cidade/ilhasol', 'cidade/mirantesTema', 'cidade/mirantes', 'cidade/lotes5j', 'cidade/raleia', 'cidade/cidade', 'cidade/solidos', 'cidade/texturas', 'cidade/pintura', 'cidade/pilha', 'cidade/guarda'];
  const FATIA = 8 << 20, SOLTO = 65536, R = { achou: false, motivo: '', abriu: 0, mb: 0, disco: 0, gravou: 0 }, NAO = '5j.semguarda', MOVEL = matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 900;
  let bd = null, chave = '', meta = null, quer = true, feitas = 0, total = 0;

  // ---------- ajudante: código que roda fora da tela ----------
  function ajudante() {
    let bd = null; const abre = () => bd || (bd = new Promise((ok, nao) => { const q = indexedDB.open('cidade5j', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => nao(q.error); }));
    const faz = async (modo, f) => { const b = await abre(); return new Promise((ok, nao) => { const t = b.transaction('p', modo), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nao(t.error || 'gravação'); }); };
    // passa um pedaço pelo compressor (n = 0) ou abre um pedaço de tamanho conhecido
    async function passa(d, T, n) { const w = T.writable.getWriter(), r = T.readable.getReader(), l = []; w.write(d).catch(() => { }); w.close().catch(() => { }); let t = 0; const S = n ? new Uint8Array(n) : null; for (; ;) { const { done, value } = await r.read(); if (done) break; if (S) S.set(value, t); else l.push(value); t += value.length; } if (S) { if (t != n) throw Error('pedaço cortado'); return S; } const o = new Uint8Array(t); let i = 0; for (const p of l) { o.set(p, i); i += p.length; } return o; }
    const OP = {
      async le({ k, n, dif }) { const d = await faz('readonly', s => s.get(k)); if (!d) throw Error('falta ' + k); const u = await passa(d, new DecompressionStream('gzip'), n); if (dif) { const q = new Uint32Array(u.buffer); for (let i = 1; i < q.length; i++) q[i] += q[i - 1]; } return [u.buffer, d.byteLength]; },
      // d: a tabela inteira; sai em pedaços independentes, para vários ajudantes abrirem ao mesmo tempo depois
      async poe({ k, d, fatia, dif }) { let disco = 0, i = 0; for (let o = 0; o < d.byteLength; o += fatia, i++) { const u = new Uint8Array(d, o, Math.min(fatia, d.byteLength - o)); if (dif) { const q = new Uint32Array(d, o, u.length / 4); for (let e = q.length - 1; e > 0; e--) q[e] -= q[e - 1]; } const c = await passa(u, new CompressionStream('gzip'), 0); disco += c.length; await faz('readwrite', s => s.put(c, k + i)); } return [i, disco]; },
    };
    onmessage = async e => { const { id, op } = e.data; try { const r = await OP[op](e.data); postMessage({ id, r }, r[0] instanceof ArrayBuffer ? [r[0]] : []); } catch (x) { postMessage({ id, erro: String(x?.message || x) }); } };
  }
  const equipe = [], esperam = new Map(); let nId = 0, vez = 0;
  function contrata(n) { if (equipe.length >= n) return; const u = URL.createObjectURL(new Blob(['(' + ajudante + ')()'], { type: 'text/javascript' })); while (equipe.length < n) { const w = new Worker(u); w.onmessage = ({ data: { id, r, erro } }) => { const p = esperam.get(id); esperam.delete(id); if (p) erro ? p[1](Error(erro)) : p[0](r); }; w.onerror = e => { for (const [k, p] of esperam) { esperam.delete(k); p[1](Error('ajudante: ' + e.message)); } }; equipe.push(w); } }
  const pede = (op, dados, solta = [], quem = vez++) => new Promise((ok, nao) => { const id = ++nId; esperam.set(id, [ok, nao]); equipe[quem % equipe.length].postMessage({ id, op, ...dados }, solta); });

  // ---------- banco ----------
  const abreBd = () => new Promise((ok, nao) => { const q = indexedDB.open('cidade5j', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => { bd = q.result; bd.onversionchange = () => bd.close(); ok(bd); }; q.onerror = () => nao(q.error); });
  const faz = (modo, f) => new Promise((ok, nao) => { const t = bd.transaction('p', modo), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nao(t.error || Error('gravação')); });
  const marca = async () => { const t = await Promise.all(FONTES.map(f => fetch(f + '.js').then(r => { if (!r.ok) throw Error(f); return r.text(); }))); const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.join('\n//\n') + MOVEL)); return [...new Uint8Array(h, 0, 12)].map(b => b.toString(16).padStart(2, '0')).join(''); };

  // ---------- abrir ----------
  // devolve null (montar tudo) ou { estado, vetor(nome), placa(gl, nome), fixas, extra }
  async function procura() {
    if (window.SEM_GUARDA) { quer = false; R.motivo = 'desligada'; return null; } try { if (sessionStorage.getItem(NAO)) { sessionStorage.removeItem(NAO); R.motivo = 'a cópia anterior falhou'; [chave] = await Promise.all([marca(), abreBd()]); return null; } } catch { }
    try { let m;[chave, m] = await Promise.all([marca(), abreBd().then(() => faz('readonly', s => s.get('meta')))]); if (!m || m.chave != chave) { R.motivo = m ? 'o mapa mudou' : 'primeira vez'; return null; } meta = m; } catch (e) { R.motivo = String(e?.message || e); if (!bd || !chave) quer = false; return null; }
    const t0 = performance.now(); R.achou = true; R.disco = meta.disco; contrata(Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)));
    const B = meta.blocos, dados = new Map(), naPlaca = new Map(); for (const n in B) total += B[n].p;
    const partes = (n, f) => Promise.all(Array.from({ length: B[n].p }, async (_, i) => { const [b] = await pede('le', { k: chave + '/' + n + '/' + i, n: Math.min(FATIA, B[n].n - i * FATIA), dif: B[n].dif }); f(new Uint8Array(b), i * FATIA); feitas++; R.mb += b.byteLength / 1048576; }));
    const vetor = n => { if (!dados.has(n)) dados.set(n, (async () => { const b = B[n]; if (!b) throw Error('sem ' + n); let u = null; if (b.p == 1) await partes(n, d => { u = d; }); else { u = new Uint8Array(b.n); await partes(n, (d, o) => u.set(d, o)); } return new globalThis[b.t](u.buffer); })()); return dados.get(n); };
    // malha pronta: cada pedaço vai direto para a placa de vídeo, sem ocupar memória do jogo
    const placa = (gl, n) => { if (!naPlaca.has(n)) { const b = gl.createBuffer(), A = B[n].dif ? gl.ELEMENT_ARRAY_BUFFER : gl.COPY_WRITE_BUFFER, usa = f => { const v = gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.bindVertexArray(null); gl.bindBuffer(A, b); f(); gl.bindBuffer(A, null); gl.bindVertexArray(v); }; usa(() => gl.bufferData(A, B[n].n, gl.STATIC_DRAW)); naPlaca.set(n, { b, ok: partes(n, (d, o) => usa(() => gl.bufferSubData(A, o, d))) }); } return naPlaca.get(n); }; // a lista de pontos só aceita o lugar dela, que faz parte do estado da malha ligada: por isso solta a malha antes e devolve depois
    // as tabelas grandes do estado voltam para os lugares delas
    const estado = Promise.all([faz('readonly', s => s.get(chave + '/estado')), ...meta.estado.map(vetor)]).then(([S, ...v]) => { if (!S) throw Error('sem estado'); meta.estado.forEach((n, i) => { const c = n.split('.'), k = c.pop(); let o = S; for (const q of c) o = o[q]; o[k] = v[i]; dados.delete(n); }); return S; });
    // já vai buscando o resto enquanto os outros arquivos carregam
    const g = window.PREPARA?.g; if (g && !g.isContextLost()) for (const f of meta.fixas) for (const k of 'PNUCI') placa(g, f.nome + k); for (const n of meta.soltos) vetor(n);
    const tudo = Promise.all([estado, ...dados.values(), ...[...naPlaca.values()].map(q => q.ok)]).then(() => { R.abriu = Math.round(performance.now() - t0); for (const w of equipe.splice(0)) w.terminate(); }); tudo.catch(() => { }); estado.catch(() => { }); for (const p of dados.values()) p.catch(() => { }); for (const q of naPlaca.values()) q.ok.catch(() => { });
    const o = { estado, vetor, placa, tudo, fixas: meta.fixas, extra: meta.extra, quanto: () => total ? feitas / total : 1, solta() { dados.clear(); naPlaca.clear(); o.estado = null; } }; return o;
  }
  const achado = procura().catch(e => { R.achou = false; R.motivo = String(e?.message || e); quer = false; return null; });

  // ---------- guardar ----------
  const fila = [], est = [], fixas = []; let limpo = null, aberto = false;
  const monta = () => { if (R.achou || !quer || !bd || !chave) return false; if (!limpo) { limpo = faz('readwrite', s => s.clear()).catch(() => { quer = false; }); try { contrata(1); } catch { quer = false; return false; } } return true; };
  // a: tabela que ninguém mais vai mexer. já = pode ser levada agora; senão espera a hora de gravar (a placa de vídeo ainda vai ler)
  function poe(nome, a, { dif, ja, solto = 1 } = {}) { if (!monta()) return; const q = { nome, a, t: a.constructor.name, n: a.byteLength, dif: !!dif, solto }; fila.push(q); if (ja) leva(q); }
  const leva = q => { if (q.vai) return q.vai; const { a } = q, d = a.byteOffset || a.byteLength != a.buffer.byteLength ? a.slice().buffer : a.buffer; q.a = null; return q.vai = limpo.then(() => pede('poe', { k: chave + '/' + q.nome + '/', d, fatia: FATIA, dif: q.dif }, [d], 0)).then(([p, disco]) => { q.p = p; q.disco = disco; }); };
  // estado: o que cada parte da cidade devolve em guarda(). As tabelas grandes saem dali e vão à parte
  function estado(S) { if (!monta()) return;
    const tira = (o, c) => { for (const q of Object.keys(o)) { const v = o[q]; if (ArrayBuffer.isView(v) && v.byteLength >= SOLTO) { est.push(c + q); poe(c + q, v, { ja: 1, solto: 0 }); o[q] = null; } else if (q == 'geral' || q == 'cruza') tira(v, c + q + '.'); } };
    for (const k of ['f', 's', 't', 'c']) tira(S[k], k + '.');
    try { bd.transaction('p', 'readwrite').objectStore('p').put(S, chave + '/estado').onerror = () => { quer = false; }; } catch (e) { quer = false; R.motivo = String(e?.message || e); console.warn('a cidade não pôde ser guardada, a próxima abertura vai montar tudo de novo:', R.motivo.slice(0, 200)); } }
  // malha já junta de uma camada de pedaços fixos
  function fixa(nome, p, m) { if (!monta()) return; fixas.push({ nome, p, nv: m.P.length / 3, ni: m.I.length }); for (const k of 'PNUCI') poe(nome + k, m[k], { dif: k == 'I', solto: 0 }); }
  // com o jogo já aberto: grava o resto aos poucos e só no fim a etiqueta que diz que está tudo ali
  async function grava() { if (aberto || !fila.length || !monta()) return; aberto = true; const t0 = performance.now(), fonte = temFonte(); try { for (const q of fila) { await leva(q); if (!quer) return; } const blocos = {}; let disco = 0; for (const { nome, t, n, p, dif, disco: d } of fila) { blocos[nome] = { t, n, p, dif }; disco += d; } await faz('readwrite', s => s.put({ chave, blocos, estado: est, fixas, soltos: fila.filter(q => q.solto).map(q => q.nome), extra: { fonte }, disco }, 'meta')); R.disco = disco; R.gravou = Math.round(performance.now() - t0); } catch (e) { R.motivo = String(e?.message || e); } for (const w of equipe.splice(0)) w.terminate(); fila.length = 0; }
  // a cópia não serviu: joga fora e começa de novo montando
  async function falhou(e) { console.warn('cidade guardada não abriu:', e); try { sessionStorage.setItem(NAO, 1); } catch { return false; } try { await faz('readwrite', s => s.clear()); } catch { } location.reload(); return true; }
  // as placas e fachadas são pintadas com uma fonte que vem da internet: se da primeira vez ela não chegou, a cópia vale só até a fonte aparecer
  const temFonte = () => { try { return [...document.fonts].some(f => /overpass/i.test(f.family) && f.status == 'loaded'); } catch { return true; } };
  async function confereFonte() { if (!meta || meta.extra?.fonte !== false) return; for (let i = 0; i < 20; i++) { if (temFonte()) { await faz('readwrite', s => s.clear()).catch(() => { }); return; } await new Promise(r => setTimeout(r, 3000)); } }
  return { abre: () => achado, poe, estado, fixa, grava, falhou, confereFonte, R };
})();
