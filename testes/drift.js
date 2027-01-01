// node testes/drift.js — mesmo modelo de direção do motorista local
const assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm');
const D = require('../jogo/direcao.js'), C = require('../jogo/catalogo.js');
const carros = Object.values(C.veiculos).filter(k=>k.classe==='carro' && !k.pesado);
assert.ok(carros.length>10);
function ensaio(K,fps,solo,est){
  const v={v:16,vl:0,wy:0,est:0,gas:1,ax:0,ay:0};
  const A={K,ent:K.ent||2.7,ade:K.ader*solo,pot:K.acel,vm:K.vmax,fre:K.freio,resto:0,chao:true};
  const roda=(n,drift,dir,mao=0)=>{
    for(let i=0;i<n;i++){
      const s=v.v;
      A.resto=-(s*.018+.32+s*s*.0006);
      D.carro(v,{gas:v.gas,est:dir,mao,drift},1/fps,A);
      assert.ok(Number.isFinite(v.v+v.vl+v.wy+v.slip),K.id);
    }
  };
  roda(fps,false,est);
  assert.ok(v.v>16 && !v.drift,K.id+' não acelerou na curva');
  roda(fps,true,est);
  const ang=Math.atan2(v.vl,v.v);
  assert.ok(ang*est<-.23 && v.slip>.25 && v.patina>0,K.id+' não derrapou');
  roda(fps/2,true,-est);
  assert.ok(v.vl*est>0,K.id+' não mudou de lado');
  roda(fps*2,false,0);
  assert.ok(Math.abs(v.vl)<.1 && !v.drift && !v.patina,K.id+' não retomou aderência');
  roda(fps/2,true,est);
  const antes=v.v;
  roda(fps/2,true,est,1);
  assert.ok(!v.drift && v.v<antes);
  A.chao=false;roda(1,true,est);assert.equal(v.slip,0);
  A.chao=true;A.pot=0;roda(1,true,est);assert.equal(v.drift,0);
  A.pot=K.acel;v.v=-4;v.gas=-1;roda(1,true,est);assert.equal(v.drift,0);
  return ang;
}
for(const k of carros)for(const piso of [1,.8,.55])for(const lado of [-1,1]){
  const base=ensaio(k,120,piso,lado);
  for(const fps of [30,60])assert.ok(Math.abs(ensaio(k,fps,piso,lado)-base)<.05,k.id);
}
const fonte=fs.readFileSync(__dirname+'/../jogo/jogo.js','utf8');
const botoes={},tq={children:[],set innerHTML(s){
  for(const [_,k,t,n] of s.matchAll(/data-k="(\w+)"( data-t)?>([^<]+)/g)){
    const b={textContent:n,style:{},dataset:{k,...(t?{t:''}:{})},addEventListener(k,fn){this[k]=fn;}};
    this.children.push(b);botoes[k]=b;
  }
}};
const tec={},e={preventDefault(){}},ctx={J:{ativo:true},tec,$:()=>tq,tela:{addEventListener(){}},aperta:k=>tec[k]=1,larga:k=>tec[k]=0};
vm.runInNewContext(fonte.slice(fonte.indexOf('  let modoSalto ='),fonte.indexOf("  const toque = $('joy')")),ctx);
// O toque não deve sintetizar teclas físicas nem deixar a ação presa.
for (const k of ['KeyE','KeyF','KeyP','KeyI','Space']) {
  botoes[k].pointerdown(e); assert.equal(tec[k],1);
  botoes[k].pointercancel(); assert.equal(tec[k],0);
}
const a=botoes.ShiftLeft,p=botoes.Space;
ctx.botoesSalto('carro');assert.equal(a.textContent,'Drift');
a.pointerdown(e);assert.equal(tec['a:drift'],1);a.pointercancel();assert.equal(tec['a:drift'],0);
a.pointerdown(e);p.pointerdown(e);assert.equal(tec.Space,1);
ctx.botoesSalto('');assert.equal(tec.Space,0);assert.equal(tec['a:drift'],0);assert.equal(a.textContent,'Correr');
console.log(carros.length+' carros, 3 pisos, ambos os lados, 30/60/120 Hz e comandos de toque OK');

// Os quatro de drift: tração traseira, mais volante, ângulo maior que um esportivo comum; o Kit de drift aumenta mais; sem o drift, Espaço só freia e para reto.
{
  const angulo = (K, kit, drift) => {
    const v={v:16,vl:0,wy:0,est:0,gas:1,ax:0,ay:0}, A={K,ent:2.7,ade:K.ader,pot:K.acel,vm:K.vmax,fre:K.freio,resto:0,chao:true,kit};
    for(let i=0;i<60;i++) D.carro(v,{gas:1,est:1,mao:0,drift},1/60,A);
    return { a:Math.abs(Math.atan2(v.vl,v.v)), v, A };
  };
  for (const id of ['lince','tufao','andorinha','xogum']) {
    const K=C.veiculos[id];
    assert.equal(D.tracaoDe(K),'R',id); assert.equal(K.som,'seis',id); assert.ok(D.jeito(K).vira>D.jeito(C.veiculos.zumbi).vira,id+' mais volante');
    const com=angulo(K,0,true), kit=angulo(K,1,true), comum=angulo(C.veiculos.zumbi,0,true);
    assert.ok(com.a>comum.a*1.1,id+' drift mais aberto '+com.a+' '+comum.a); assert.ok(kit.a>com.a*1.05,id+' kit');
    const s=angulo(K,1,false); assert.ok(!s.v.drift && !s.v.patina,id+' sem comando não derrapa');
    let antes=s.v.v; for(let i=0;i<240;i++){ D.carro(s.v,{gas:0,est:0,mao:1,drift:false},1/60,s.A); assert.ok(s.v.v<=antes+1e-9 && !s.v.drift,id+' Espaço só freia'); antes=s.v.v; }
    assert.equal(s.v.v,0,id+' parou');
  }
  console.log('Carros de drift e kit OK');
}
