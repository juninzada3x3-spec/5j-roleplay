// Guarda o mundo fora do servidor (Supabase Storage). Na hospedagem grátis o disco some a cada reinício; o cofre não.
// Variáveis: SUPABASE_URL e SUPABASE_CHAVE (a chave secreta do projeto). Sem elas, o jogo salva só no disco.
const zlib = require('zlib'), crypto = require('crypto');
const URL_ = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, ''), CHAVE = (process.env.SUPABASE_CHAVE || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(), B = process.env.COFRE || 'cinco-j', ligado = /^https?:\/\//.test(URL_) && CHAVE.length > 8, eu = crypto.randomBytes(8).toString('hex'), esp = ms => new Promise(r => setTimeout(r, ms));
async function fala(m, u, corpo, h = {}, seg = 25) { const r = await fetch(URL_ + '/storage/v1' + u, { method: m, body: corpo, signal: AbortSignal.timeout(seg * 1000), headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE, ...h } }); return r; }
const poe = async (n, b, t = 'application/octet-stream') => { for (let i = 0; ; i++) { try { const r = await fala('POST', `/object/${B}/${n}`, b, { 'x-upsert': 'true', 'Content-Type': t, 'cache-control': 'max-age=0' }); if (r.ok) return true; throw new Error('cofre respondeu ' + r.status + ' ' + (await r.text()).slice(0, 160)); } catch (e) { if (i >= 2) throw e; await esp(700 * (i + 1)); } } };
// devolve null se o arquivo não existe; erro de verdade é lançado, para nunca confundir "não consegui ler" com "está vazio"
const pega = async n => { for (let i = 0; ; i++) { try { const r = await fala('GET', `/object/authenticated/${B}/${n}?t=${Date.now()}`, undefined, { 'cache-control': 'no-cache' }); if (r.ok) return Buffer.from(await r.arrayBuffer()); const t = await r.text(); if (r.status == 404 || r.status == 400 && /not.?found/i.test(t)) return null; throw new Error('cofre respondeu ' + r.status + ' ' + t.slice(0, 160)); } catch (e) { if (i >= 4) throw e; await esp(900 * (i + 1)); } } };
const pegaJ = async n => {
  const b = await pega(n);
  return b && JSON.parse(b.toString('utf8'));
};
const poeJ = (n, o) => poe(n, JSON.stringify(o), 'application/json');
const vivo = () => poeJ('vivo.json', {id:eu,t:Date.now()});
// Servidores antigos mandam apenas "para" e "t". Os novos também avisam se a gravação falhou.
async function abre(diz) {
  const r = await fala('POST', '/bucket', JSON.stringify({ id: B, name: B, public: false }), { 'Content-Type': 'application/json' });
  if (!r.ok) {
    const t = await r.text();
    if (!/exist|duplicate/i.test(t)) throw new Error('não abri o cofre: ' + r.status + ' ' + t.slice(0, 160));
  }
  const v = await pegaJ('vivo.json');
  await poeJ('vez.json', { id: eu, t: Date.now() });
  const troca = v && v.id !== eu && Date.now() - v.t < 80000;
  if (troca) {
    diz('Esperando o servidor antigo salvar.');
    let pronto = false;
    for (let i = 0; i < 14; i++) {
      await esp(1500);
      const l = await pegaJ('largou.json');
      if (l?.para === eu) {
        if (l.ok === false) throw new Error('O servidor antigo não conseguiu salvar. A troca foi cancelada.');
        pronto = true;
        break;
      }
    }
    if (!pronto) {
      const atual = await pegaJ('vivo.json');
      if (atual?.id !== v.id || atual.t !== 0)
        throw new Error('O servidor anterior não confirmou a última gravação.');
    }
  }
  const b = await pega('mundo.json.gz');
  if (!b && troca) throw new Error('O mundo salvo não chegou ao cofre.');
  const e = b ? JSON.parse(zlib.gunzipSync(b).toString('utf8')) : null;
  if (b && !require('./mundo.js').valido(e)) throw new Error('Mundo incompleto ou incompatível no cofre.');
  if ((await pegaJ('vez.json'))?.id !== eu) throw new Error('Outro servidor solicitou a vez durante a abertura.');
  await vivo();
  return e;
}
const compacta = require('node:util').promisify(zlib.gzip);
async function guarda(txt) {
  const b = await compacta(txt,{level:6});
  await poe('mundo.json.gz', b, 'application/gzip');
  return b;
}
const copia = b => poe('copia-' + new Date().toISOString().slice(0, 10) + '.json.gz', b, 'application/gzip');
// Não sobrepor consultas lentas nem entregar duas vezes ao mesmo pedido recusado.
function vigia(largar) {
  let n = 0, ocupado = false, parado = false, recusado = null;
  const parar = () => { parado = true; clearInterval(t); };
  const t = setInterval(async () => {
    if (ocupado || parado) return;
    ocupado = true;
    try {
      const v = await pegaJ('vez.json');
      if (parado) return;
      if (v && v.id !== eu && v.id !== recusado && Date.now() - v.t < 21000) {
        const ok = await largar();
        if (ok) parar();
        else recusado = v.id;
        await poeJ('largou.json', { para: v.id, t: Date.now(), ok });
        return;
      }
      if (++n % 5 === 0) await vivo();
    } catch (e) {
      console.warn('Falha ao acompanhar a troca de servidor:',e.message);
    } finally { ocupado = false; }
  }, 6000);
  t.unref?.();
  return parar;
}
// arquivos soltos (vídeos da TV 5J): cada um com o seu nome, no mesmo cofre
const tira = async n => { const r = await fala('DELETE', `/object/${B}/${n}`); return r.ok; };
module.exports = { ligado, poe, pega, tira, abre, guarda, copia, vigia, morre: () => poeJ('vivo.json', { id: eu, t: 0 }).catch(() => { }) };
