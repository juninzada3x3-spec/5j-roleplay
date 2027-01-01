// Persistência local do servidor. O núcleo continua responsável pelas migrações do jogo.
const fs = require('node:fs');
const path = require('node:path');
const ARQ = 'mundo.json';
const HORARIA = /^copia-\d{4}-\d{2}-\d{2}-\d{2}h\.json$/;
const mapa = x => !!x && typeof x === 'object' && !Array.isArray(x);
function valido(e) {
  return e?.versao === 1 && mapa(e.contas) && mapa(e.pers) && mapa(e.veic) &&
    mapa(e.imov) && Array.isArray(e.fac) && Array.isArray(e.chao);
}
function carrega(dir, diz) {
  const arquivos = fs.readdirSync(dir);
  const copias = arquivos.filter(n => /^copia-.*\.json$/.test(n)).sort().reverse();
  const fontes = [ARQ, ARQ+'.novo', ...copias].filter(n => arquivos.includes(n));
  for (const nome of fontes) {
    // Erros de acesso interrompem a abertura. Não confundir falta de permissão com arquivo vazio.
    const arquivo = path.join(dir,nome);
    const txt = fs.readFileSync(arquivo,'utf8');
    let estado;
    try { estado = JSON.parse(txt); } catch { diz('JSON incompleto em',nome); continue; }
    if (estado?.versao != null && estado.versao !== 1)
      throw new Error('Versão de mundo incompatível em '+nome+'. Arquivos preservados.');
    if (!valido(estado)) { diz('Mundo incompleto em',nome); continue; }
    // Se cair novamente antes da próxima gravação, a única cópia íntegra não pode ser truncada.
    if (nome === ARQ+'.novo') fs.renameSync(arquivo,path.join(dir,ARQ));
    if (nome !== ARQ) diz('Mundo recuperado de',nome);
    return estado;
  }
  if (fontes.length) throw new Error('Não há mundo válido para carregar. Arquivos preservados.');
  return null;
}
async function grava(dir, txt, nome = ARQ) {
  const arquivo = path.join(dir,nome);
  const temp = arquivo+'.novo';
  const f = await fs.promises.open(temp,'w');
  try { await f.writeFile(txt); await f.sync(); } finally { await f.close(); }
  await fs.promises.rename(temp,arquivo);
}
async function rotaciona(dir, txt) {
  const nome = 'copia-'+new Date().toISOString().slice(0,13).replace('T','-')+'h.json';
  await grava(dir,txt,nome);
  // Só remove as cópias horárias do jogo, nunca os backups manuais.
  const lista = (await fs.promises.readdir(dir)).filter(n=>HORARIA.test(n)).sort();
  for (const antiga of lista.slice(0,-24)) await fs.promises.unlink(path.join(dir,antiga));
}
module.exports = {carrega, grava, rotaciona, valido};
