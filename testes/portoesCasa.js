// node testes/portoesCasa.js — confere a grade real de colisão e os dois vãos
const R = __dirname + '/../', dir = R + 'cidade/'; for (const [k, f] of [['DADOS', 'dados'], ['TERRENO', 'terreno']]) global[k] = require(dir + f + '.js'); require(R + 'jogo/pontos.js'); for (const [k, f] of [['MALHA', 'malha'], ['FISICA', 'fisica'], ['PECAS', 'pecas'], ['MANSOES', 'mansoes'], ['FAVELA', 'favela'], ['CASAS', 'casas'], ['CIDADE', 'cidade']]) global[k] = require(dir + f + '.js');
for (const g of [TERRENO.construir(), MALHA.tracarTudo(), CIDADE.erguer()]) for (const _ of g); if (!process.env.SEM) { global.SOLIDOS = require(dir + 'solidos.js'); SOLIDOS.montar(); SOLIDOS.ligar(); }
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const THREE=require('../cidade/three.min.js'),L=require('../jogo/lugares.js');
const ctx={performance,THREE,FISICA,MANSOES,PORTOES:{SEG:1,todos:()=>[]},DADOS,REDE:{quando(){}},PREDIOS:{mats:()=>[],F:{}}};
vm.runInNewContext(fs.readFileSync(R+'jogo/portaoV.js','utf8'),ctx);
const V=ctx.PORTAOV,cena=new THREE.Scene();
V.liga(cena);
const bloqueia=(x,y,z)=>FISICA.perto(x,z).some(k=>{
  if(k.y0>y+1.55||k.y1<y+.30)return false;
  const a=x-k.x,b=z-k.z;
  return Math.abs(a*k.r[0]+b*k.r[6])<k.hx && Math.abs(a*k.r[2]+b*k.r[8])<k.hz;
});
const falhas=[];
let n=0;
for(const h of CASAS.lista){
  const id=h.id,g=L.garagensCasa[id];
  assert.ok(g && g.every(Number.isFinite),id);
  if(h.tipo!=='mansao')continue;
  const [x,y,z,ry,gx,gz,sx,sz]=g;
  const s=Math.sin(ry),c=Math.cos(ry);
  const fechou=(a,b)=>bloqueia(a-.27*s,y,b-.27*c);
  assert.ok(fechou(gx,gz)&&fechou(sx,sz),id+' começou aberto');
  V.casa([id,1,1,1,0]);V.quadro(1.5,[0,0,0]);
  assert.ok(!fechou(gx,gz)&&fechou(sx,sz),id+' abrir garagem');
  let livre=true;
  // O eixo positivo aponta para a rua. Verifique também todo o trecho no pátio.
  const fundo=Math.hypot(x-gx,z-gz);
  assert.ok((x-gx)*s+(z-gz)*c<0,id+' vaga fora do lote');
  for(let d=-fundo;d<=fundo+1.5;d+=.25)
    for(const a of [-1,0,1]) if(bloqueia(gx+s*d+a*c,y,gz+c*d-a*s)) livre=false;
  if(!livre)falhas.push(id);
  V.casa([id,1,1,0,1]);V.quadro(1.5,[0,0,0]);
  assert.ok(fechou(gx,gz)&&!fechou(sx,sz),id+' abrir social');
  V.casa([id,1,1,0,0]);V.quadro(1.5,[0,0,0]);
  assert.ok(fechou(gx,gz)&&fechou(sx,sz),id+' fechar ambos');
  n++;
}
console.log(n+' mansões, '+falhas.length+' acessos com obstáculos',falhas.slice(0,8));
assert.equal(falhas.length,0);
assert.equal(n,L.casas.filter(h=>h[1]===1).length);
