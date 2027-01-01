// node testes/mapaCasas.js — usa o catálogo real e os eventos do mapa com tela simulada.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const L = require('../jogo/lugares.js');
const casa = L.casas.find(h => h[1] === 0), mansao = L.casas.find(h => h[1] === 1);
const chave = L.casas.find(h => h[1] === 0 && h !== casa);
const imovel = (h, meu = true) => ({id:h[0], onde:h[3], meu});
const jogo = {E:{cpf:1, casas:[imovel(chave,false)]}, marcar(...p){ this.rota = this.destino = p; }, desmarcar(){this.rota=null;}};
const noop = () => {};
const icones = [];
const ctx = new Proxy({
  measureText:t => ({width:t.length*7}),
  drawImage(im,x,y,w,h){if(im.src) icones.push([im.src,x+w/2,y+h/2]);}
},{get:(o,k)=>o[k]||noop});
const painel = {clientWidth:500,clientHeight:320};
const cv = {parentNode:painel,getContext:()=>ctx,addEventListener(k,f){this[k]=f;},
  classList:{add:noop, remove:noop},getBoundingClientRect:()=>({left:0,top:0,width:500})};
const el = {'p-mapa':{querySelector:()=>({querySelector:()=>cv})},mjE:painel,
  mjL:{querySelector:()=>null},mjR:{querySelector:()=>({})},mjB:{},mjZ:{},mjD:{},mjF:{}};
let tick;
const locais = L.pontos.filter(p=>p.t==='banco'||['cassino','boate'].includes(p.k));
const sandbox = {window:{JOGO:jogo},LUGARES5J:{...L,bases:[]},
  DADOS:{pontos:[...locais,{t:'hospital',pos:[casa[4],0,casa[6]],n:'Hospital'}],comunidades:[],bairros:[]},
  CIDADE:{urbano:()=>null},CENA:{plantaC:{},estado:{j:{p:[100,3,100]}},LUGARES:[]},
  document:{getElementById:k=>el[k]},devicePixelRatio:2,addEventListener:noop,
  setInterval:f=>{tick=f},clearInterval:noop,requestAnimationFrame:()=>1,
  PLANTA:{...require('../jogo/planta.js'),pontos:()=>[]},HUD:{icone:k=>k,ruas:noop},REDE:{pede:async()=>({ok:false})},
  GPS:{metros:v=>Math.round(v)+' m',rede:()=>({A:[]})},ATORES:{EU:{}},
  ACOES:{zonas:()=>[]},ACAO:{vivos:()=>[]},Image:class {complete=true}};
vm.runInNewContext(fs.readFileSync(require.resolve('../jogo/mapa.js'),'utf8'),sandbox);
const m = sandbox.MAPA;
const clicar = dataset => el.mjL.onclick({target:{closest:()=>({dataset})}});
const desenha = () => {icones.length=0;m.desenha();return icones};
m.abre();
const destaques=m.lista().filter(p=>p.destaque);
assert.equal(destaques.length,6);
for(const p of destaques) assert(el.mjL.innerHTML.includes(p.n),p.n);
for(const [termo,n] of [['prefeito','Prefeitura'],['banqueiro','Banco Master'],['camarim','Boate Neblina'],['vip','Cassino Imperial']]){
  el.mjB.oninput({target:{value:termo}});
  assert(el.mjL.innerHTML.includes(n),termo);
  const i=m.lista().findIndex(p=>p.n===n), p=m.lista()[i];
  clicar({i:String(i)});
  clicar({rota:'1'});
  assert.deepEqual(jogo.rota,[p.x,p.z,n,1,p.y]);
  jogo.desmarcar();
  m.abre();
}
clicar({g:'casas'});
assert.match(el.mjL.innerHTML,/ainda não comprou/);
assert.equal(m.proprias().length,0);
jogo.E.casas.push(imovel(casa),imovel(mansao));
tick();
assert.equal(m.proprias().length,2);
assert.equal(m.lista().length,2+locais.length); // locais públicos, sem casas de outros jogadores
const palacio=m.lista().find(p=>p.n==='Prefeitura');
assert.equal(palacio.g,'serv');
const destino=sandbox.PLANTA.prefeitura(L.praca,true);
assert.deepEqual([palacio.x,palacio.z],[destino.x,destino.z]);
const visiveis = desenha();
assert.equal(visiveis.length,2);
for (const [tipo,x,y] of visiveis) {
  assert.equal(tipo,'minhaCasa');
  assert.ok(x>=15 && x<=485 && y>=15 && y<=305);
}
const [,clientX,clientY]=visiveis[1];
cv.pointerdown({pointerId:2,clientX,clientY});
cv.pointerup({pointerId:2,clientX,clientY,type:'pointerup'});
assert.equal(m.sel.id,mansao[0]);
assert.match(el.mjL.innerHTML,/GPS até a garagem/);
clicar({rota:'porta'});
assert.deepEqual(jogo.destino,[mansao[4],mansao[6],m.sel.n,1,mansao[5]]);
clicar({rota:'vaga'});
const [x,y,z] = L.garagensCasa[mansao[0]];
assert.deepEqual(jogo.destino,[x,z,'Garagem · '+m.sel.n,1,y]);
el.mjB.oninput({target:{value:'mansao'}});
assert.match(el.mjL.innerHTML,/Mansão/);
assert.doesNotMatch(el.mjL.innerHTML,/Hospital/);
el.mjB.oninput({target:{value:''}});
jogo.E.casas.pop();tick();
assert.equal(jogo.rota,null);
assert.equal(m.sel,null);
assert.equal(desenha().length,1);
clicar({i:String(m.lista().length)});
assert.equal(m.sel.id,casa[0]);
assert.deepEqual([m.V.x,m.V.z],[casa[4],casa[6]]);
clicar({rota:'porta'});
jogo.marcar(10,20,'Hospital');
jogo.E={cpf:2,casas:[]};tick();
assert.equal(jogo.rota[2],'Hospital');
assert.equal(m.sel,null);
assert.equal(desenha().length,0);
clicar({g:'casas'});
assert.equal(desenha()[0][0],'hospital');
for (const h of L.casas) {
  jogo.E.casas=[imovel(h)];
  const [p] = m.proprias();
  assert.deepEqual([p.x,p.y,p.z],h.slice(4,7));
  if (h[1] !== 2) assert.ok(p.vaga?.every(Number.isFinite));
}
console.log(L.casas.length+' imóveis, filtro, toque, GPS, venda e troca de personagem OK');
