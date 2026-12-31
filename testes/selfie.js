// node testes/selfie.js — câmera real do Three, eventos e obstáculos simulados
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const THREE = require('../cidade/three.min.js');
const eventos = {}, elementos = {};
const div = () => ({
  dataset:{modo:'joga'}, classList:{add(){},remove(){}}, append(){},
  querySelector(k){return elementos[k] ||= div()}, setPointerCapture(){}
});
const cab = new THREE.Vector3(0,1.55,0);
const A = {at:{raiz:{}},e:{yaw:0},mesh:{visible:true}};
const C = {modo:1,pit:0};
let livre=5;
const ctx = {
  THREE, window:{}, document:{body:div(),head:div(),createElement:div},
  addEventListener(k,f){eventos[k]=f}, ATORES:{EU:{A}}, TELA:{fone(){}},
  JOGO:{ativo:true,foco(){}}, CAMERA:{C,cfg:{sens:1},raio:()=>livre},
  ANIMA:{osso:()=>cab}, MORADA:{}, FISICA:{}, TECLAS:{des:()=>[]}
};
vm.runInNewContext(fs.readFileSync(__dirname+'/../jogo/fotos.js','utf8'),ctx);
const F=ctx.FOTOS, cam=new THREE.PerspectiveCamera();
const quadro=()=>{F.camera(cam,A);return cam.position.clone()};
const evento=(tipo,d)=>eventos[tipo]({preventDefault(){},stopImmediatePropagation(){},...d});
const tecla=code=>evento('keydown',{code});
F.abre({selfie:true});
const inicio=quadro(), foco=cab.clone().add(new THREE.Vector3(0,.07,0));
assert.ok(Math.abs(inicio.distanceTo(foco)-.70)<1e-6);
evento('mousemove',{movementX:140,movementY:115});
assert.ok(quadro().x<inicio.x && cam.position.y>inicio.y);
for(let i=0;i<35;i++)tecla('KeyE');
assert.ok(Math.abs(quadro().distanceTo(foco)-1.85)<1e-6);
const rot=cam.quaternion.clone();
tecla('ArrowLeft');tecla('ArrowUp');quadro();
assert.ok(rot.angleTo(cam.quaternion)>.01);
for(let i=0;i<35;i++)tecla('KeyQ');
assert.ok(Math.abs(quadro().distanceTo(foco)-.43)<1e-6);
livre=.26;
assert.ok(quadro().distanceTo(foco)<livre);
livre=5;tecla('KeyR');
assert.ok(quadro().distanceTo(inicio)<1e-6);
evento('wheel',{deltaY:100});quadro();assert.ok(C.fov>56);
tecla('KeyR');
const area=elementos['.gestos'], dedo=(pointerId,clientX)=>({pointerId,clientX,clientY:30});
area.onpointerdown(dedo(1,10));area.onpointermove(dedo(1,50));
assert.ok(quadro().distanceTo(inicio)>.05);
area.onpointerdown(dedo(2,100));area.onpointermove(dedo(2,150));
quadro();assert.equal(C.fov,28);
area.onpointercancel(dedo(1,50));area.onpointerup(dedo(2,150));
tecla('KeyC');quadro();assert.equal(C.fov,58);
tecla('KeyC');assert.ok(quadro().distanceTo(inicio)<1e-6);
tecla('Escape');assert.equal(F.on,0);assert.equal(C.modo,1);assert.ok(A.mesh.visible);
A.vei={};F.abre({selfie:true});assert.equal(F.selfie,0);F.fecha();
console.log('Selfie, zoom, toque, parede e retorno da câmera OK');
