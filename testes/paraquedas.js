// node testes/paraquedas.js — usa o controlador real, com piso plano e rede local simulada.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const fonte = fs.readFileSync(path.join(__dirname,'../jogo/paraquedas.js'),'utf8');

async function voo(inp={}, fps=60, tc={}, manobra) {
  const j={p:[0,100,0],vy:-10,chao:false}, EU={A:{e:{yaw:0}}}, pedidos=[], avisos=[];
  const c={
    THREE:{}, CATALOGO:{}, ATORES:{EU}, ITENS:{tem:()=>1}, JOGO:{E:{}},
    MORADA:{}, TERRENO:{altura:()=>0}, SOM:{toca(){}}, PASSOS:{tipo:()=>0},
    TECLAS:{nome:k=>({ShiftLeft:'Ctrl',KeyS:'S',Space:'Espaço'})[k]||k},
    TELA:{aviso:s=>avisos.push(s)}, matchMedia:()=>({matches:false}),
    CAMERA:{C:{yaw:Math.PI}}, REDE:{pede:async n=>{pedidos.push(n);return {ok:true}}},
    FISICA:{piso:()=>0,mover(j,x,z,h){
      j.p[0]+=x; j.p[2]+=z; j.vy-=20*h; j.p[1]+=j.vy*h;
      if(j.p[1]<=0){j.p[1]=0;j.chao=true;j.vy=0;}
    }}
  };
  vm.runInNewContext(fonte,c);
  const para=c.PARA, dt=1/fps, passo=(i,t)=>para.voa(j,i,dt,Math.PI,t);
  const vetor={set(){}};
  para.velas.set('eu',{m:{position:vetor,rotation:vetor,scale:vetor}});
  for(let k=0;k<fps*.2;k++)passo({},{});
  passo({pula:true},{Space:1});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(para.on.modo,'aberto');
  assert.ok(avisos.at(-1).includes('Ctrl'),'dica usa a tecla de correr configurada');
  let velocidade=0, descida=0, ultima=0;
  for(let k=0;k<fps*80 && para.on;k++){
    if(manobra)manobra(k/fps,inp,tc,para.on);
    ultima=-para.on.vy;
    passo(inp,tc);
    if(k===fps*6){velocidade=Math.hypot(EU.vx,EU.vz);descida=-EU.A.e.vy;}
  }
  assert.ok(j.chao && !para.on);
  assert.deepEqual(pedidos,['paraAbre','paraFim']);
  return {alcance:Math.hypot(j.p[0],j.p[2]),velocidade,descida,ultima};
}
(async()=>{
  const normal=await voo(), frente=await voo({z:-1}), acelera=await voo({corre:1});
  const rapido=await voo({z:-1,corre:1}), freio=await voo({z:1});
  assert.ok(normal.alcance>370 && frente.alcance>normal.alcance);
  assert.ok(acelera.alcance>normal.alcance && rapido.alcance>frente.alcance);
  assert.ok(rapido.velocidade<=22 && rapido.velocidade>acelera.velocidade);
  assert.ok(freio.velocidade<6 && freio.ultima<1.5 && freio.alcance<normal.alcance);
  assert.deepEqual(await voo({corre:1,z:0},60,{KeyS:1}),freio);
  const parcial=await voo({z:.5});
  assert.ok(parcial.velocidade>freio.velocidade && parcial.velocidade<normal.velocidade);
  for(const fps of [30,120])assert.ok(Math.abs((await voo({corre:1,z:-1},fps)).alcance/rapido.alcance-1)<.025);
  const soltou=await voo({corre:1},60,{},(t,i)=>{if(t>=2)i.corre=0;});
  assert.ok(Math.abs(soltou.velocidade-normal.velocidade)<.02);
  assert.ok((await voo({x:1})).alcance<normal.alcance);
  console.table({normal,frente,acelera,rapido,freio});
})().catch(e=>{console.error(e);process.exitCode=1;});
