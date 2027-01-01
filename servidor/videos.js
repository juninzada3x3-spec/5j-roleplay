// Vídeos da TV 5J: um arquivo por vídeo em DADOS/tv e, com o cofre ligado, uma cópia lá. O nome do arquivo é o resumo do conteúdo, então dá para conferir o que volta do computador dos jogadores.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = (pasta, cofre, diz) => {
  const tam = new Map(), mem = new Map(), busca = new Map(), MEM = 32e6, NOME = /^([0-9a-f]{40})\.tv5$/; let usa = 0;
  try { fs.mkdirSync(pasta, { recursive: true }); for (const f of fs.readdirSync(pasta)) { const m = NOME.exec(f); if (m) tam.set(m[1], fs.statSync(path.join(pasta, f)).size); } } catch (e) { diz('A pasta dos vídeos não abriu:', e.message); }
  const arq = h => path.join(pasta, h + '.tv5'), resumo = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 40);
  // os últimos usados ficam na memória, para não ler o disco a cada pedaço
  const lembra = (h, b) => { if (mem.has(h)) { usa -= mem.get(h).length; mem.delete(h); } mem.set(h, b); usa += b.length; for (const [k, v] of mem) { if (usa <= MEM || k == h) break; usa -= v.length; mem.delete(k); } return b; };
  const grava = (h, b) => fs.promises.writeFile(arq(h) + '.novo', b).then(() => fs.promises.rename(arq(h) + '.novo', arq(h))).catch(e => diz('O vídeo ficou só na memória:', e.message));
  return {
    resumo, tem: h => tam.has(h) || mem.has(h) || cofre.ligado, // com cofre ele está lá; se não estiver, pega devolve vazio
    // devolve os bytes na hora quando estão aqui, ou uma promessa quando é preciso buscar no cofre
    pega(h) { const m = mem.get(h); if (m) { mem.delete(h); mem.set(h, m); return m; } if (tam.has(h)) try { const b = fs.readFileSync(arq(h)); return lembra(h, b); } catch { tam.delete(h); } if (!cofre.ligado) return null; if (!busca.has(h)) busca.set(h, cofre.pega('tv/' + h + '.tv5').then(b => { if (!b || resumo(b) != h) return null; tam.set(h, b.length); lembra(h, b); grava(h, b); return b; }).catch(e => { diz('O cofre não devolveu um vídeo:', e.message); return null; }).finally(() => setTimeout(() => busca.delete(h), 5000))); return busca.get(h); },
    poe(h, b) { b = Buffer.from(b.buffer, b.byteOffset, b.length); tam.set(h, b.length); lembra(h, b); grava(h, b); if (cofre.ligado) cofre.poe('tv/' + h + '.tv5', b).catch(e => diz('Não guardei um vídeo no cofre:', e.message)); },
    apaga(h) { tam.delete(h); const m = mem.get(h); if (m) { usa -= m.length; mem.delete(h); } fs.promises.unlink(arq(h)).catch(() => { }); if (cofre.ligado) cofre.tira('tv/' + h + '.tv5').catch(() => { }); },
    total: () => [...tam.values()].reduce((s, v) => s + v, 0),
  };
};
