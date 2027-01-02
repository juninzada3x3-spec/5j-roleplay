// Permissão da tampa, personalização persistida e atrito do assoalho.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const N=require('../jogo/nucleo'), MIDIA=require('../jogo/multimidia');
let t=1700000000000;const w=N.criar({agora:()=>t,civis:0,enviar(){},erro:e=>{throw e;}});
const age=(id,k,a={})=>{t+=1000;return w.age(id,k,a);};
function jogador(id,nome) {
  w.conecta(id);assert(age(id,'registrar',{usuario:'somcontrole'+id,senha:'segredo1'}).ok);
  const r=age(id,'criarPers',{nome,ap:{g:'h'}});assert(age(id,'jogar',{cpf:r.cpf}).ok);return w.on.get(id);
}
const j=jogador(1,'Ana Lima'), p=jogador(2,'Pedro Dias');
j.p.papel=p.p.papel='jogador';
const placa='AAA',v=w.E.veic[placa]={placa,m:'faisca',mods:{},local:'rua',x:j.x,y:j.y,z:j.z,yaw:0,comb:30,dano:0,oc:{},lig:1,chaves:[p.p.cpf],dono:j.p.cpf};
const tampa=(id,aberta)=>age(id,'tampaMala',{placa,aberta});
assert(tampa(1,1).ok);assert.equal(v.malaAberta,1);
assert(!tampa(2,0).ok);assert(!tampa(1,'1').ok);
j.x+=20;assert(!tampa(1,0).ok);j.x=v.x;
assert(age(1,'trancar',{placa}).ok);assert.equal(v.malaAberta,0);
assert(!tampa(1,1).ok);assert(age(1,'trancar',{placa}).ok);
assert(age(1,'entrarVeic',{placa,as:0}).ok);assert(tampa(1,1).ok);
assert(age(1,'vidros',{placa,baixos:15}).ok);assert(age(1,'vidros',{placa,baixos:0}).ok);
assert(tampa(1,0).ok);assert.equal(v.malaAberta,0);
const cfg={pol:10,qtd:2,cor:1,agudos:1,cornetas:6,modelo:3,textura:4,falante:2,pintura:'#5213fe',led:'#12ddaf'};
const som=g=>age(1,'multimidia',{k:'v:'+placa,op:'caixa',g});
for(const invalido of [{cornetas:7},{modelo:5},{posCorn:4},{arranjo:9},{texturaCorn:6},{textura:-1},{falante:'2'},{led:'red'},{pintura:'#fff'}]) assert(!som({...cfg,...invalido}).ok);
assert(som(cfg).ok);for(const [k,x] of Object.entries(cfg)) assert.equal(v.caixa[k],x,k);
j.p.papel='dono';assert(age(1,'vipCarro',{placa,m:{alt:-.20}}).ok);assert.equal(v.vip.alt,-.20);
assert(age(1,'vipCarro',{placa,m:{alt:-.28}}).ok);assert.equal(v.vip.alt,-.20);j.p.papel='jogador';
assert.equal(MIDIA.normaliza({pol:10,qtd:2,cor:0,agudos:1}).cornetas,2);
const salvo=N.criar({estado:JSON.parse(JSON.stringify(w.E)),enviar(){}}).E.veic[placa];
assert.equal(salvo.caixa.pintura,cfg.pintura);assert.equal(salvo.caixa.cornetas,6);
assert(age(1,'sairVeic').ok);Object.assign(p,{x:v.x,y:v.y,z:v.z});
assert(age(2,'entrarVeic',{placa,as:0}).ok);assert(!tampa(2,1).ok);
Object.assign(j,{x:v.x,y:v.y,z:v.z});assert(age(1,'entrarVeic',{placa,as:1}).ok);assert(!tampa(1,1).ok);
// O sistema reutiliza o emissor de partículas e a simulação do jogo.
let sons=0,piso=0,via=0;
const ctx=vm.createContext({console,CENA:{VID:{kPar:1}},SOM:{onde(){sons++;}},ILHAS5J:{poca(){return null;}},FISICA:{piso(){return piso;},via(){return via;}}});
for(const f of ['cidade/three.min','jogo/baixo','jogo/veiculos'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),ctx,{filename:f});
const VEI=ctx.VEICULOS, cena=new ctx.THREE.Scene();VEI.ligar(cena,()=>{});
const car={cat:{classe:'carro'},M:{W:1.8,R:.32,alturaChao:.15,eixos:[-1.3,1.3]},d:{mods:{}},v:12,vl:0,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,inX:0,inZ:0,sus:0,vsus:0,chao:true};
assert.equal(VEI.contatoAssoalho(car),null); VEI.raspaSolo(car,.01,true);assert.equal(car.v,12);assert.equal(sons,0);
// no rebaixado máximo (20 cm) o assoalho fica no chão, sem passar dele; num desnível de 10 cm ele raspa de verdade
car.d.mods={sf:-.20,st:-.20};assert(VEI.contatoAssoalho(car).prof>=-.004);piso=.1;via=.1;assert(VEI.contatoAssoalho(car).prof>0);VEI.raspaSolo(car,.01,true);assert(car.v<12);assert(car.sus>0);assert.equal(sons,1);
car.sus=0;car.tAssoalho=0;via=-10;VEI.raspaSolo(car,.01,true);assert.equal(sons,1);
car.chao=false;const vel=car.v;VEI.raspaSolo(car,.02,true);assert.equal(car.v,vel);
car.chao=true;car.sus=0;car.d.mods={};piso=.25;via=.25;assert(VEI.contatoAssoalho(car).prof>0);
const DIR=require('../jogo/direcao'),CAT=require('../jogo/catalogo');
assert.equal(CAT.MODS.sf.de,-.20);assert.equal(CAT.MODS.st.de,-.20);assert.equal(CAT.MODS_VIP.alt.de,-.20);
// Frenagem forte: nao ultrapassa 0,034 rad e nao da rebote ao soltar.
for(const K of Object.values(CAT.veiculos).filter(k=>k.classe==='carro'))for(const dt of [1/120,1/30,.10]) {
  const o={ax:-21,ay:0,inX:0,inZ:0};let pico=0;
  for(let t=0;t<1;t+=dt){DIR.corpo(o,K,dt);pico=Math.max(pico,o.inX);}
  assert(pico<=.034&&pico>.005,K.nome+' mergulho '+pico);
  o.ax=0;for(let t=0;t<2;t+=dt){DIR.corpo(o,K,dt);assert(o.inX>-.004,K.nome+' rebote');}
  assert(Math.abs(o.inX)<.002,K.nome+' oscilacao residual');
}
console.log('Controles da tampa, permissões, personalização, migração e contato do assoalho OK');

