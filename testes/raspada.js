// Raspada do fundo do carro (veiculos.js): altura de verdade, metal no assoalho, plástico nas pontas, silêncio no liso.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
let sons=0,piso=0,via=0,ultimo=[];
const ctx=vm.createContext({console,CENA:{VID:{kPar:1}},SOM:{onde(...a){sons++;ultimo=a;}},ILHAS5J:{poca(){return null;}},FISICA:{piso(){return piso;},via(){return via;}}});
for(const f of ['cidade/three.min','jogo/baixo','jogo/veiculos'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),ctx,{filename:f});
const VEI=ctx.VEICULOS;VEI.ligar(new ctx.THREE.Scene(),()=>{});
const car={cat:{classe:'carro'},M:{W:1.8,R:.32,L:4.4,zc:0,alturaChao:.15,eixos:[-1.3,1.3]},d:{mods:{}},v:12,vl:0,x:0,y:0,z:0,yaw:0,pitch:0,roll:0,inX:0,inZ:0,sus:0,vsus:0,chao:true};
assert.equal(VEI.contatoAssoalho(car),null);VEI.raspaSolo(car,.01,true);assert.equal(sons,0);
// Rebaixado no talo no asfalto liso: o fundo encosta no chão (sem afundar nele), arrasta devagar e o som sai espaçado, não contínuo.
car.d.mods={sf:-.20,st:-.20};let no=VEI.contatoAssoalho(car);assert(no&&no.prof<=.001&&!no.ponta);
for(let i=0;i<180;i++)VEI.raspaSolo(car,1/60,true);assert.equal(car.sus,0,'não quica');assert(car.v>8,'não trava '+car.v);assert(sons>=3&&sons<=8,'arrasto espaçado '+sons);assert(ultimo[5]<=.36,'baixo');
// Bolsa de ar no chão também encosta; no alto, não.
car.d.mods={ar:1,arN:-1};assert(VEI.contatoAssoalho(car));car.d.mods={ar:1,arN:1};assert.equal(VEI.contatoAssoalho(car),null);
car.v=12;car.vl=0;car.sus=0;car.tAssoalho=0;car.tocando=false;sons=0;
// Lombada sob o assoalho: metal.
car.d.mods={};piso=.20;via=.20;let h=VEI.contatoAssoalho(car);assert(h&&h.prof>0&&!h.ponta);VEI.raspaSolo(car,.01,true);assert(car.v<12);assert(car.sus>0);assert.equal(sons,1);assert.equal(ultimo[4],'raspa');
// Terra e grama: atrito sem faísca nem som.
car.sus=0;car.tAssoalho=0;via=-10;VEI.raspaSolo(car,.01,true);assert.equal(sons,1);via=.20;
// Rampa pegando só a frente: ponta de plástico, e o rebaixado pega o que o original passa.
const original=ctx.FISICA.piso;
ctx.FISICA.piso=(x,y,z)=>z>1.8?.12:0;ctx.FISICA.via=()=>.12;car.v=12;car.sus=0;car.tAssoalho=0;car.d.mods={};assert.equal(VEI.contatoAssoalho(car),null);
car.d.mods={sf:-.10,st:-.10};h=VEI.contatoAssoalho(car);assert(h&&h.ponta);VEI.raspaSolo(car,.01,true);assert.equal(ultimo[4],'raspaPlastico');assert(ultimo[6]>.1,'duração pela força');
const devagar=ultimo[5];car.v=2;car.sus=0;car.tAssoalho=0;VEI.raspaSolo(car,.01,true);assert(ultimo[5]<devagar,'volume pela velocidade');
// Queda: a suspensão afunda e o fundo encosta; um muro baixo na frente não conta como piso.
ctx.FISICA.piso=original;piso=0;via=0;car.d.mods={sf:-.12,st:-.12};car.sus=-.08;assert(VEI.contatoAssoalho(car).bate>.02);car.d.mods={};
car.sus=0;ctx.FISICA.piso=(x,y,z)=>z>1.8?.5:0;assert.equal(VEI.contatoAssoalho(car),null);
// No ar não raspa.
ctx.FISICA.piso=original;car.sus=-.3;car.chao=false;const vel=car.v;VEI.raspaSolo(car,.02,true);assert.equal(car.v,vel);

// Pancada do fundo quase parado (queda reta) também soa; parado depois, não repete.
ctx.FISICA.piso=original;car.chao=true;car.tocando=false;car.v=0;car.vl=0;car.d.mods={sf:-.12,st:-.12};car.sus=-.08;piso=0;via=0;let n=sons;VEI.raspaSolo(car,.02,true);assert.equal(sons,n+1);
car.d.mods={sf:-.12,st:-.12};car.sus=-.08;car.tAssoalho=0;VEI.raspaSolo(car,.02,true);assert.equal(sons,n+1);
// Inclinação visual de batida não afunda o para-choque no chão.
car.sus=0;car.inX=1.6;assert.equal(VEI.contatoAssoalho(car),null);car.inX=0;
// Descolou: para de soar.
car.sus=0;car.v=12;n=sons;for(let i=0;i<30;i++)VEI.raspaSolo(car,.02,true);assert.equal(sons,n);
// Carro de outro jogador: a queda vem da velocidade vertical e a suspensão afunda aqui.
const r={...car,d:{mods:{sf:-.10,st:-.10}},alvo:{vy:-5},sus:0,v:10,tAssoalho:0,tocando:false};
VEI.raspaSolo(r,.02,false);r.alvo.vy=0;n=sons;VEI.raspaSolo(r,.02,false);assert(r.sus<-.04);assert.equal(sons,n+1);
for(let i=0;i<60;i++)VEI.raspaSolo(r,.02,false);assert.equal(r.sus,0);
const canais=fs.readFileSync(__dirname+'/../jogo/canais.js','utf8');assert(/raspa raspaPlastico/.test(canais));
console.log('Raspada do assoalho OK');
