// Na hospedagem grátis o disco some quando o servidor dorme ou atualiza. Por isso cada jogador guarda no próprio computador uma cópia trancada do mundo.
// Só o servidor abre ou cria uma cópia (AES-256-GCM); no computador do jogador ela é um texto sem sentido, e mexida em uma letra já não vale.
// Quando o servidor volta vazio, ele pede a cópia de quem entra. Cópias diferentes são juntadas: de cada personagem vale a versão em que ele jogou por último.
const crypto = require('crypto'), zlib = require('zlib');
const SEG = (process.env.SEGREDO || process.env.RENDER_SERVICE_ID || '').trim(), ligado = SEG.length >= 6, K = ligado ? crypto.scryptSync(SEG, 'cinco-j/copia/1', 32) : null, MARCA = Buffer.from('5JC1'), MAXB = 3e6, MAXT = 6e7;
const zip = b => new Promise((ok, no) => zlib.gzip(b, { level: 6 }, (e, r) => e ? no(e) : ok(r)));
async function tranca(txt) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', K, iv); c.setAAD(MARCA); const x = Buffer.concat([c.update(await zip(txt)), c.final()]); return Buffer.concat([MARCA, iv, c.getAuthTag(), x]).toString('base64'); }
// devolve o mundo ou null; qualquer coisa que não saiu deste servidor é recusada
function abre(b64) { try { const b = Buffer.from(String(b64), 'base64'); if (!ligado || b.length < 40 || b.length > MAXB || !b.subarray(0, 4).equals(MARCA)) return null; const d = crypto.createDecipheriv('aes-256-gcm', K, b.subarray(4, 16)); d.setAAD(MARCA); d.setAuthTag(b.subarray(16, 32)); const e = JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(32)), d.final()]), { maxOutputLength: MAXT }).toString('utf8')); return e && e.versao == 1 && e.pers && e.contas ? e : null; } catch { return null; } }

// junta em A (em uso) o que B tem de mais novo. fora: CPFs que não podem ser trocados agora (estão jogando). Devolve quantos personagens mudaram e quais casas.
function junta(A, B, fora = new Set()) {
  let n = 0; require('../jogo/chamadas.js').junta(A, B); const casas = new Set(), rebaixa = (M, u) => { M.contas[u].papel = 'jogador'; for (const c of M.contas[u].pers) if (M.pers[c]) M.pers[c].papel = 'jogador'; }, visto = p => p?.visto || p?.criado || 0;
  // quem manda é o dono do mundo mais jogado; quem só foi o primeiro a entrar num servidor vazio volta a ser jogador
  const donos = M => Object.keys(M.contas).filter(u => M.contas[u].papel == 'dono'), dA = donos(A), dB = donos(B); if (dA.length && dB.length) { const [M, l, f] = (B.idade || 0) > (A.idade || 0) ? [A, dA, dB] : [B, dB, dA]; for (const u of l) if (!f.includes(u)) rebaixa(M, u); if (M == A) for (const u of f) if (A.contas[u]) { A.contas[u].papel = 'dono'; for (const c of A.contas[u].pers) if (A.pers[c]) A.pers[c].papel = 'dono'; } }
  for (const [u, cb] of Object.entries(B.contas)) {
    let ca = A.contas[u]; const nova = !ca; if (nova) ca = A.contas[u] = { ...cb, pers: [] }; else if ((cb.fichaFim || 0) > (ca.fichaFim || 0) && cb.senha == ca.senha) { ca.ficha = cb.ficha; ca.fichaFim = cb.fichaFim; }
    for (const c of cb.pers) { const pb = B.pers[c], pa = A.pers[c]; if (!pb || fora.has(c) || pa && (pa.conta != u || visto(pa) >= visto(pb)) || !pa && ca.pers.length >= 3) continue; passa(A, B, c, ca, casas); n++; }
  }
  A.idade = Math.max(A.idade || 0, B.idade || 0); const r = A.ramos || (A.ramos = {}); for (const [k, t] of Object.entries(B.ramos || {})) r[k] = Math.max(r[k] || 0, t); const velhos = Object.keys(r).sort((a, b) => r[b] - r[a]).slice(60); for (const k of velhos) delete r[k];
  require('../jogo/social.js').junta(A, B); require('../jogo/zap.js').junta(A, B); require('../jogo/livro.js').junta(A, B); require('../jogo/empresas.js').junta(A, B); require('../jogo/firma.js').junta(A, B); require('../jogo/governo.js').junta(A, B); require('../jogo/emissora.js').junta(A, B);
  return { n, casas };
}
// troca um personagem inteiro: ele, os carros, as casas e o lugar na facção
function passa(A, B, c, conta, casas) {
  A.pers[c] = B.pers[c]; A.pers[c].papel = conta.papel; if (!conta.pers.includes(c)) conta.pers.push(c);
  for (const v of Object.values(A.veic)) if (v.dono == c && v.local != 'rua' && !B.veic[v.placa]) delete A.veic[v.placa];
  for (const v of Object.values(B.veic)) if (v.dono == c && (!A.veic[v.placa] || A.veic[v.placa].dono == c && A.veic[v.placa].local != 'rua')) A.veic[v.placa] = { ...v, local: v.local == 'rua' ? 'garagem' : v.local, oc: {}, dir: null, lig: 0, giro: 0 };
  for (const [id, h] of Object.entries(A.imov)) if (h.dono == c && B.imov[id]?.dono != c) { h.dono = null; h.tr = 0; h.chaves = []; h.bau = []; casas.add(id); }
  for (const [id, h] of Object.entries(B.imov)) if (h.dono == c && (!A.imov[id]?.dono || A.imov[id].dono == c)) { A.imov[id] = h; casas.add(id); }
  for (const f of A.fac) delete f.membros[c]; const i = A.pers[c].fac; if (i != null) { const g = B.fac[i]?.membros[c]; if (g != null && A.fac[i]) A.fac[i].membros[c] = g; else A.pers[c].fac = null; }
}
// o que é do mundo e não de um personagem: se for igual, dá para juntar sem tirar ninguém do jogo
const geral = E => JSON.stringify([E.fac.map(f => [f.n, f.cor, f.cofre, f.bau, f.base, f.pontos]), E.terr, E.cfg, E.fab, E.anuncios]);
module.exports = { ligado, tranca, abre, junta, geral, MAXB };
