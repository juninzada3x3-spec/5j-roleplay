// node testes/painelEmpregos.js — telas reais e servidor local, sem navegador.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const N = require('../jogo/nucleo.js');
let t = Date.now(), sid = 1, tela, tablet;
const w = N.criar({estado:null,civis:0,agora:()=>t, enviar:()=>{},erro:e=>{throw e;}});
const pede = (a,d) => { t+=100; const r=w.age(sid,a,d); assert(r.ok,a+' '+JSON.stringify(r).slice(0,160)); return r; };
function cria(id,nome,papel) {
  sid=id;
  w.conecta(id);
  pede('registrar',{usuario:'teste'+id,senha:'segredo1'});
  const {cpf}=pede('criarPers',{nome,ap:{g:'h'}});
  pede('jogar',{cpf});
  const p=w.E.pers[cpf];
  p.papel=papel;
  return p;
}
const alvo=cria(2,'Caio Reis','jogador'), admin=cria(1,'Ana Souza','dono');
const ctx = vm.createContext({
  THREE:{}, PLANTA, CATALOGO, JOGO:{E:admin}, REDE:{quando(){},pede},
  FIRMAV:{abre:(u,opt)=>{tablet=[u,opt?.aba];}},
  TELA:{menu:o=>{tela=o;},linha:o=>o, resp(){},aviso(){}}
});
for(const k of ['empresasV','adm','estab'])
  vm.runInContext(fs.readFileSync(require.resolve('../jogo/'+k+'.js'),'utf8'),ctx);
(async()=>{
  await ctx.ADM.abre('jog');
  const abas=tela.itens[0];
  assert(abas.abas.some(([k,n])=>k==='empregos'&&n==='Empregos'));
  await abas.f('empregos');
  const opcoes=[];
  tela.itens.find(q=>q.liga).liga({style:{},append:q=>opcoes.push(q)});
  const pessoa=opcoes.find(q=>q.n?.includes(alvo.nome));
  await pessoa.f();
  const nomes=[PLANTA.MASTER,...Object.keys(w.E.emp)];
  assert.equal(tela.itens.length,5);
  for(const u of nomes) {
    await pessoa.f();
    const item=tela.itens.find(q=>q.n.includes(PLANTA.nomeLocal(u)));
    assert.equal(item.v,'Nomear');
    item.f();
    await tela.itens.find(q=>q.n?.startsWith('Nomear')).f();
    assert.equal(w.FI.cargo(alvo.cpf,u),'dono');
  }
  sid=2;
  ctx.JOGO.E=alvo;
  const q=[...w.pts.values()].find(p=>p.lugar===PLANTA.MASTER && p.t==='banco');
  Object.assign(w.on.get(2),{x:q.x,y:q.y,z:q.z});
  ctx.ESTAB.abriu(q);
  await ctx.ESTAB.linha({t:'Banco Master • Sede central'}).f();
  tela.itens.find(o=>o.n?.includes('Contratar e gerenciar')).f();
  assert.deepEqual(tablet,[PLANTA.MASTER,'equipe']);
  console.log('F9, Empregos, cinco nomeações e acesso à equipe do banco OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
