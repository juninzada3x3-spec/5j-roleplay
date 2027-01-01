// node --test testes/salvamento.js
// Sobe o servidor com um disco temporário e sem precisar de chaves ou serviços externos.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const base = require('../jogo/nucleo.js').criar({}).E;
function mundo(nome) {
  const conta = {u:nome, pers:[], papel:'jogador'};
  return JSON.stringify({...base, contas:{[nome]:conta}});
}
function disco(t, arquivos) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '5j-disco-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  for (const [n, texto] of Object.entries(arquivos)) fs.writeFileSync(path.join(dir,n),texto);
  return dir;
}
function inicia(dir, preparo = '', noAr = 'process.emit("SIGTERM")') {
  const env = { ...process.env, DADOS:dir, SUPABASE_URL:'', SUPABASE_CHAVE:'',
    SUPABASE_SERVICE_ROLE_KEY:'', DONO:'', SEGREDO:'', RENDER_SERVICE_ID:'' };
  const codigo = `
    const http = require('node:http'), escuta = http.Server.prototype.listen;
    http.Server.prototype.listen = function() {
      return escuta.call(this,0,'127.0.0.1',()=>{ console.log('ABRIU'); ${noAr}; });
    };
    ${preparo}
    require('./servidor/inicio.js');
  `;
  const r = spawnSync(process.execPath,['-e',codigo],{cwd:path.join(__dirname,'..'),env,encoding:'utf8',timeout:12000});
  if (r.error) throw r.error;
  return {codigo:r.status, log:r.stdout+r.stderr};
}
const antigo = 'copia-2026-12-30-10h.json', recente = 'copia-2026-12-31-17h.json';
function verifica(t, arquivos, contas) {
  const dir = disco(t,arquivos), r = inicia(dir);
  assert.equal(r.codigo,0,r.log);
  assert.match(r.log,/ABRIU/);
  const salvo = JSON.parse(fs.readFileSync(path.join(dir,'mundo.json'),'utf8'));
  assert.deepEqual(Object.keys(salvo.contas),contas);
}
test('instalação sem arquivos pode iniciar', t => verifica(t,{},[]));
test('arquivo principal válido tem prioridade', t => verifica(t,{
  'mundo.json':mundo('atual'), [recente]:mundo('outra')
},['atual']));
test('arquivo principal ausente recupera a cópia mais recente', t => verifica(t,{
  [antigo]:mundo('antiga'), [recente]:mundo('recente')
},['recente']));
test('escrita interrompida com temporário completo', t => verifica(t,{
  'mundo.json.novo':mundo('ultima'), [recente]:mundo('anterior')
},['ultima']));
test('pula arquivos incompletos e recupera a cópia íntegra', t => verifica(t,{
  'mundo.json':'{', [recente]:'{"versao":1,"pers":{}}', [antigo]:mundo('integra')
},['integra']));
test('sem cópia válida, não publica mundo vazio nem sobrescreve os arquivos', t => {
  const dir = disco(t,{'mundo.json':'{', [antigo]:'{}'});
  const r = inicia(dir);
  assert.notEqual(r.codigo,0,r.log);
  assert.doesNotMatch(r.log,/ABRIU/);
  assert.equal(fs.readFileSync(path.join(dir,'mundo.json'),'utf8'),'{');
  assert.equal(fs.readFileSync(path.join(dir,antigo),'utf8'),'{}');
});
test('um formato mais novo interrompe a abertura sem restaurar uma versão antiga', t => {
  const novo = JSON.stringify({...base,versao:2});
  const dir = disco(t,{'mundo.json':novo, [antigo]:mundo('antes')});
  const r = inicia(dir);
  assert.notEqual(r.codigo,0,r.log);
  assert.doesNotMatch(r.log,/ABRIU/);
  assert.equal(fs.readFileSync(path.join(dir,'mundo.json'),'utf8'),novo);
});
test('falha ao ler dados do cofre preserva o disco', t => {
  const antes = mundo('atual'), dir = disco(t,{'mundo.json':antes});
  const r = inicia(dir, `
    const c=require('./servidor/cofre.js');
    c.ligado=true;
    c.abre=async()=>({versao:1, pers:{}});
  `);
  assert.notEqual(r.codigo,0,r.log);
  assert.doesNotMatch(r.log,/ABRIU/);
  assert.equal(fs.readFileSync(path.join(dir,'mundo.json'),'utf8'),antes);
});
test('guarda 24 cópias horárias sem apagar as manuais', async t => {
  const manual = 'copia-antes-da-troca.json';
  const dir = disco(t, {[manual]:'preservar'});
  for (let i=0;i<24;i++) {
    const nome='copia-2020-01-01-'+String(i).padStart(2,'0')+'h.json';
    fs.writeFileSync(path.join(dir,nome),mundo('anterior'));
  }
  await require('../servidor/mundo.js').rotaciona(dir,mundo('novo'));
  assert.equal(fs.readdirSync(dir).length,25);
  assert.equal(fs.existsSync(path.join(dir,'copia-2020-01-01-00h.json')),false);
  assert.equal(fs.readFileSync(path.join(dir,manual),'utf8'),'preservar');
});
test('a última gravação espera a anterior e não é repetida ao fechar', t => {
  const dir = disco(t,{'mundo.json':mundo('atual')});
  const r = inicia(dir, `
    const c = require('./servidor/cofre.js');
    const real = setInterval;
    let salvar, n=0;
    global.setInterval = (fn,ms,...args) => {
      if(ms===6000) salvar=fn;
      return real(fn,ms,...args);
    };
    c.abre = async()=>null;
    c.ligado = true;
    c.vigia = ()=>{};
    c.copia = c.morre = async()=>{};
    c.guarda = async texto => {
      const i=++n;
      console.log('INICIO'+i);
      if(i===1) {
        setImmediate(()=>{process.emit('SIGTERM');process.emit('SIGTERM');});
        await new Promise(ok=>setTimeout(ok,90));
      }
      console.log('FIM'+i);
    };
  `, 'salvar()');
  assert.equal(r.codigo,0,r.log);
  assert.deepEqual(r.log.match(/(?:INICIO|FIM)\d+/g),['INICIO1','FIM1','INICIO2','FIM2']);
});
