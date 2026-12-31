// node testes/atualizador.js — cache real em pasta temporária, sem Electron nem conexão externa.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const PASTA = fs.mkdtempSync(path.join(require('node:os').tmpdir(), '5j-atualiza-'));
const NOVO = path.join(PASTA, 'atualizacao');
const hash = texto => crypto.createHash('sha256').update(texto).digest('hex');
const versao = n => ({n, nome:'teste-'+n, arquivos:{'index.html':hash('app'+n),'jogo/logo.png':hash('logo')}});
const origem = fs.readFileSync(require.resolve('../programa/main.js'), 'utf8');
const parte = origem.slice(origem.indexOf('const VALE ='), origem.indexOf('let jan ='));
const manifesto = path.join(NOVO, 'versao.json');
const abrir = (baixa, eventos=[], timers=[]) => {
  const ctx = {fs,path,crypto,PASTA,NOVO,TESTE:false,servidor:()=> 'local',
    leJson:f=>JSON.parse(fs.readFileSync(f)), jan:{webContents:{send:(...a)=>eventos.push(a)}},
    setTimeout:(f,ms)=>timers.push([f,ms])};
  require('node:vm').runInNewContext(parte+'\nObject.assign(this,{atualiza,onde,limpaCache,acompanha})',ctx);
  ctx.baixa = baixa;
  return ctx;
};
(async () => {
  fs.mkdirSync(NOVO);
  fs.writeFileSync(path.join(PASTA,'versao.json'),JSON.stringify(versao(1)));
  fs.writeFileSync(manifesto,JSON.stringify(versao(2)));
  const antigo = path.join(NOVO,hash('app2'));
  fs.writeFileSync(antigo,'app2');
  let conteudo = 'interrompido', chamadas = 0;
  const eventos = [], timers = [];
  const baixa = async u => {
    if (u.endsWith('versao.json')) return Buffer.from(JSON.stringify(versao(3)));
    chamadas++;
    return Buffer.from(conteudo);
  };
  const app = abrir(baixa,eventos,timers);
  await assert.rejects(app.atualiza(1),/arquivo diferente/);
  assert.equal(JSON.parse(fs.readFileSync(manifesto)).n,2);
  await app.acompanha(4);
  assert.equal(timers[0][1],8000);
  conteudo = 'app3';
  await timers.shift()[0]();
  assert.equal(timers[0][1],900000);
  assert.equal(JSON.parse(fs.readFileSync(manifesto)).n,3);
  assert.equal(fs.readFileSync(app.onde('index.html'),'utf8'),'app2');
  await timers.shift()[0]();
  assert.equal(chamadas,3);
  assert.deepEqual(eventos,[['nova','teste-3']]);
  const reaberto = abrir(baixa);
  reaberto.limpaCache();
  assert.equal(fs.readFileSync(reaberto.onde('index.html'),'utf8'),'app3');
  assert.equal(fs.existsSync(antigo),false);
  console.log('Atualização interrompida, retomada, aviso único, arquivos ativos e reinício OK');
})().finally(()=>fs.rmSync(PASTA,{recursive:true,force:true})).catch(e=>{console.error(e);process.exitCode=1});
