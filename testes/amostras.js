// node testes/amostras.js — confere os dados e a integração dos efeitos com o Web Audio.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const le=nome=>fs.readFileSync(__dirname+'/../'+nome,'utf8');
// Reutiliza o AudioContext simulado do teste dos canais de volume.
const mock=le('testes/som.js').split('globalThis.ARMAS5J =')[0];
const AC=new Function('require','__dirname',mock+'\nreturn AC;')(require,__dirname);
const ctx=vm.createContext({window:{AudioContext:AC},atob,localStorage:{getItem(){return null;},setItem(){}},
  setTimeout,clearTimeout,console, RADIO:{ligado:0}});
for(const nome of ['amostras','armas','canais','som','ronco'])
  vm.runInContext(le('jogo/'+nome+'.js'),ctx,{filename:nome});
const {AMOSTRAS5J:banco,ARMAS5J,SOM,RONCO}=ctx;
SOM.liga();
const x=SOM.ctx;
const index=le('index.html');
assert.ok(index.includes('jogo/amostras.js') && index.indexOf('jogo/amostras.js')<index.indexOf('jogo/som.js'));
const dados=new Set();
let bytes=0;
for(const k of banco.nomes){
  const a=banco.pega(x,k), pcm=a.getChannelData(0);
  assert.equal(a,banco.pega(x,k),k);
  assert.ok(!dados.has(a),k);
  dados.add(a);
  const pico=pcm.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
  assert.ok(pico>.08 && pico<=1,k);
  assert.ok(a.duration>.04 && a.duration<2,k);
  bytes+=pcm.byteLength;
}
assert.ok(bytes<2e6);
assert.equal(banco.pega(x,'inexistente'),null);
const executa=(nome,...args)=>{
  const ini=x.ligou.length;
  SOM.S[nome](...args);
  return x.ligou.slice(ini).map(([no])=>no).filter(no=>dados.has(no.buffer));
};
for(const [arma,p] of Object.entries(ARMAS5J.SOM_A)){
  const local=executa('tiro',1,arma,0), longe=executa('tiro',.09,arma,90);
  assert.ok(local.some(no=>no.buffer===banco.pega(x,p[0])),arma);
  assert.ok(local.some(no=>no.buffer===banco.pega(x,p[3])),arma);
  assert.ok(!longe.some(no=>no.buffer===banco.pega(x,p[3])),arma);
}
for(let i=0;i<3;i++)assert.equal(executa('pente',i,'ak').length,1);
for(let i=0;i<7;i++){
  const primeiro=executa('passo',1,i,'tenis',4)[0];
  assert.ok(primeiro,'piso '+i);
  assert.notEqual(primeiro.buffer,executa('passo',1,i,'tenis',4)[0].buffer);
}
assert.ok(executa('batida',1,1).length);
RONCO.prepara();
for(const [tipo,classe] of [['v8','carro'],['pesado','carro'],['superbike','moto'],['eletrico','carro'],['heli','heli']]){
  const voz=RONCO.voz(tipo,1,{classe});
  const roda=rpm=>voz.som({lig:1,rpm,carga:rpm,solo:true,pneu:.65,vel:24,buzina:1},.033);
  roda(.14);
  const l=voz.partes.motores.src.filter(s=>dados.has(s.buffer));
  assert.equal(l.length,['eletrico','heli'].includes(tipo)?0:2,tipo);
  if(l.length){
    const taxa=l[0].playbackRate.value;
    roda(.95);
    assert.ok(l[0].playbackRate.value>taxa);
    assert.ok(voz.partes.veiculos.borracha);
  }
  voz.fim(true);
  assert.equal(Object.keys(voz.partes).length,0);
}
console.log(dados.size+' amostras, '+bytes+' bytes PCM, disparos, recargas, passos, colisões e motores OK');
