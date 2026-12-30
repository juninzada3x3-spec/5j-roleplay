// node testes/dinamica.js — física, perfis gráficos e câmera sem carregar o mapa.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const THREE = require('../cidade/three.min.js'), D = require('../jogo/direcao.js');
const fonte = nome => fs.readFileSync(path.join(__dirname, '..', nome+'.js'),'utf8');
function modulo(nome, globais) {
  const ctx = { THREE, performance, ...globais };
  vm.runInNewContext(fonte(nome),ctx,{filename:nome});
  return ctx;
}
const carro = { classe:'carro', cat:'Esportivo', ader:10 };
const moto = { classe:'moto', id:'moto_trilha', terra:.92, ader:10 };
const pesado = { classe:'carro', pesado:true, ader:10 };
function freia(K, ade, fps) {
  const v={v:22, gas:0, est:0, vl:0, wy:0, ax:0, ay:0};
  const A={K,ent:K===moto?1.42:2.7,ade,pot:6,fre:14,vm:50,resto:0,chao:true};
  let dist=0;
  for(let i=0;i<fps*5 && v.v>.01;i++){
    dist+=v.v/fps;
    (K===moto?D.moto:D.carro)(v,{gas:0,mao:1,est:0},1/fps,A);
    assert.ok(v.v>=-1e-6 && Number.isFinite(v.v));
  }
  assert.ok(v.v<=.01);
  return dist;
}
function ressalto(K, fps) {
  const v={v:14,chao:true,sus:0,vsus:0,x:0,z:0};
  D.suspensao(v,K,1/fps,0,0,true);
  assert.equal(v.sus,0);
  let pico=0;
  for(let i=0;i<fps*3;i++){
    D.suspensao(v,K,1/fps,.08,0,true);
    pico=Math.max(pico,Math.abs(v.sus));
  }
  assert.ok(pico>.005 && pico<.13 && Math.abs(v.sus)<.0001);
  return pico;
}
for(const K of [carro,moto,pesado]){
  const seco=freia(K,10,120), molhado=freia(K,8,120);
  assert.ok(molhado>seco*1.15);
  assert.ok(Math.abs(freia(K,8,30)-molhado)<.5);
  assert.ok(Math.abs(ressalto(K,30)-ressalto(K,120))<.006);
  assert.ok(D.tracao({v:9,ay:8},6,{K,ade:6},K===moto)<D.tracao({v:9,ay:8},6,{K,ade:10},K===moto));
}
assert.ok(freia(pesado,10,120)>1.15*freia(carro,10,120));
const { GRAMA }=modulo('cidade/grama',{TERRENO:{L:5800,RIOS:[],sorteio:()=>()=>.4}});
const cena=new THREE.Scene();
GRAMA.liga({T3:THREE,cena,material:()=>new THREE.MeshBasicMaterial()});
for(const r of [8,13,16,22,13,0]){
  GRAMA.perfil(r);
  const [perto,longe]=cena.children;
  for(const q of [perto,longe]){
    const g=q.geometry, n=g.drawRange.count, ids=g.index.array;
    assert.ok(n<=ids.length && n%3===0);
    let camadas=0;
    for(let i=0;i<n;i++){
      assert.ok(ids[i]<g.attributes.aR.count);
      if(g.attributes.aR.getZ(ids[i])<0)camadas++;
    }
    if(r)assert.equal(camadas,q===perto&&r>=16?288:0);
    else assert.ok(!q.visible);
  }
}
function camera(intensidade,mira,choque){
  const {CAMERA}=modulo('jogo/camera',{VIDEO:{V:{tremor:intensidade}},CARONA:{mira:()=>false,livre:()=>false},ARMAS5J:{mira:()=>0},JOGO:{}});
  CAMERA.C.modo=3;
  const cam=new THREE.PerspectiveCamera();
  const vei={cat:carro,M:{olho:[0,1,0]},corpoG:new THREE.Group(),g:new THREE.Group(),v:14,yaw:0,ax:7,chao:true,trepida:.8};
  if(choque)CAMERA.treme(1);
  CAMERA.atualiza(cam,{vei,semCarona:true,mira},1/60);
  return cam.position;
}
const neutra=camera(0,false,false);
assert.ok(neutra.equals(camera(0,false,true)));
assert.ok(neutra.equals(camera(1,true,true)));
const delta=neutra.distanceTo(camera(1,false,true));
assert.ok(delta>.001 && delta<.04);
// Os índices viajam pelo resumo dos atores. Registrar duas vezes não altera a ordem.
const ctx=modulo('jogo/jogador',{ANIMA:{AC:{}},RASTRO:{PONTA:{}}});
vm.runInNewContext(fonte('jogo/armas'),ctx);
const atores=ctx.ATORES;
atores.EU.A={e:{olhaY:0}};
ctx.ARMAS5J.liga();
const nomes=Object.keys(atores.OB);
ctx.ARMAS5J.liga();
for(const nome of Object.keys(ctx.ARMAS5J.M)){
  atores.EU.A.naMao=nome;
  assert.equal(nomes[atores.resumo()[5]-1],nome);
}
console.log('Frenagem, tração, suspensão a 30/120 Hz, camadas de grama e tremor OK');
