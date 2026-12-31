// node testes/acabamento.js — catálogo real, sem criar um contexto gráfico.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
globalThis.window=globalThis;
globalThis.THREE=require('../cidade/three.min.js');
globalThis.MOVEIS=require('../cidade/moveis.js');
const ctx=new Proxy({}, {get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
for (const nome of ['cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD','jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual']) {
  vm.runInThisContext(fs.readFileSync(__dirname+'/../'+nome+'.js','utf8'),{filename:nome});
}
let pneus=0, inclinadas=0;
const veiculos=Object.keys(CATALOGO.veiculos);
for(const nome of veiculos){
  const a=VISUAL.criar(nome), b=VISUAL.criar(nome);
  let base=0;
  const junto=a.inteira.children.find(m=>m.renderOrder===0).geometry;
  for(const [id,o] of Object.entries(a.pt)){
    assert.notEqual(o.userData,b.pt[id].userData);
    const q=o.userData;
    if(!q.op || q.gira) continue;
    const {aU,aG,normal,position}=q.op.attributes;
    assert.ok(Number.isFinite(q.op.boundingSphere.radius),nome+'/'+id);
    if(q.roda){
      let banda=0;
      for(let i=0;i<position.count;i++) if(aG.array[4*i]===4){
        const r=Math.hypot(aU.getX(i),aU.getY(i));
        assert.ok(r<=1.00001,nome);
        banda=Math.max(banda,r);
      }
      if(banda) { assert.ok(banda>.999,nome); pneus++; }
    }
    if(q.inc){
      const N=junto.attributes.normal;
      for(let i=0;i<normal.count;i++){
        const y=normal.getY(i)*Math.cos(q.inc)-normal.getZ(i)*Math.sin(q.inc);
        assert.ok(Math.abs(N.getY(base+i)-y)<.009,nome+'/'+id);
      }
      inclinadas++;
    }
    base+=position.count;
  }
  assert.equal(base,junto.attributes.position.count,nome);
  a.solta(); b.solta();
}
assert.ok(pneus>0 && inclinadas>0);
console.log(veiculos.length+' veículos, '+pneus+' pneus e '+inclinadas+' peças inclinadas OK');
