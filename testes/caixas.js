// node testes/caixas.js — encaixe e descarte nas malhas reais dos veículos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},console});
g.window=g;
const hd=fs.readdirSync(__dirname+'/../jogo').filter(f=>/^hd_.*\.js$/.test(f)).map(f=>'jogo/'+f.slice(0,-3));
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD',...hd,'jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/multimidia','jogo/caixas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
let n=0,kits=0,rejeitados=0,maxVertices=0;
for(const [m,cat] of Object.entries(g.CATALOGO.veiculos)) {
  const p=g.MIDIA5J.perfil(m,cat);
  if(cat.classe!=='carro') {assert(!p);continue;}
  n++;
  const V=g.VISUAL.criar(m), M=V.M, v={cat,V,M,m,d:{}};
  const pre=g.MIDIA5J.padraoCaixa(p),padrao=g.CAIXAS.medidas(m,cat,M,pre);
  assert(padrao,m+' preset valido');
  if(M.bagagem)assert(padrao.largura>=M.bagagem.larg*.78,m+' gabinete pequeno demais');
  if(M.bagagem?.pick){const bh=g.MIDIA5J.trioBH(p),a=g.CAIXAS.medidas(m,cat,M,bh);assert.equal(bh.pol,15);assert.equal(a.d,.381);assert.equal(a.falantes.length,2);assert.equal(a.bocas.length,4);assert.equal(a.hornRows,1);assert(a.bocas.every(o=>o.y>a.falantes[0].y));assert(a.altura>.65&&a.largura>1.25&&a.base+a.altura>M.bagagem.teto);}
  if(['aurora','vila','cordial','imperador','relampago','zumbi'].includes(m))assert(!M.bagagem.hatch,m+' vidro traseiro nao pode abrir junto com a tampa');
  const anterior=V.corpo.children.length;
  for(const pol of [8,10,12,15]) for(const qtd of [1,2,3,4,5,6]) for(const cornetas of [0,2,4,6]) for(const modelo of [0,1,2,3,4]) {
    const config={pol,qtd,agudos:+(cornetas>0),cornetas,cor:2,modelo};
    const a=g.CAIXAS.medidas(m,cat,M,config);
    assert.equal(!!a,g.MIDIA5J.aceita(p,config),m+' servidor e cliente discordam');
    if(!a) {rejeitados++;continue;}
    kits++;
    assert.equal(a.d,pol*.0254,m+' diametro encolhido');assert.equal(a.falantes.length,qtd);assert.equal(a.bocas.length,cornetas);
    const circulos=[...a.falantes,...a.bocas,...a.dutos];
    circulos.forEach((o,i)=>{assert(Math.abs(o.x)+o.r<a.largura/2+1e-6&&o.y-o.r>=-1e-6&&o.y+o.r<=a.altura+1e-6,m+' componente fora do gabinete');for(let j=0;j<i;j++){const q=circulos[j];assert(Math.hypot(o.x-q.x,o.y-q.y)>=o.r+q.r-1e-6,m+' componentes sobrepostos');}});
    assert(a.largura<=M.W*.85 && a.largura>a.col*a.passo,m);
    assert(a.base>0 && a.z<M.zc && a.z>=M.zc-M.L/2-.2,m+' '+a.z);
    if(M.bagagem) {
      const b=M.bagagem;
      assert(a.z-.052>=b.tras-1e-6 && a.z+a.fundo<=b.frente+1e-6,m+' comprimento');
      assert(a.base+a.altura<=(b.pick?Math.max(b.teto,M.H-.075):b.teto)+1e-6 && a.largura<=b.larg+1e-6,m+' volume');
      if(!b.pick) for(const ass of M.assentos) assert(ass.p[2]>a.z+a.fundo || Math.abs(ass.p[0])>a.largura/2,m+' assento');
    }
  }
  for(const arranjo of [0,1,2])for(const posCorn of [0,1,2]){
    const q={...pre,arranjo,posCorn};const a=g.CAIXAS.medidas(m,cat,M,q);assert.equal(!!a,g.MIDIA5J.aceita(p,q));if(a){if(arranjo===1)assert.equal(a.lin,1);if(arranjo===2&&q.qtd>1)assert(a.lin>1);if(q.cornetas&&posCorn)assert.equal(a.lado,posCorn===2);}}
  for(const largCaixa of [0,1,2])for(const altCaixa of [0,1,2]){const a=g.CAIXAS.medidas(m,cat,M,{...pre,largCaixa,altCaixa});assert(a);assert.equal(a.d,pre.pol*.0254);if(largCaixa===2)assert(Math.abs(a.largura-p.espaco.largura)<.0001);if(altCaixa===2)assert(Math.abs(a.altura-p.espaco.altura)<.0001);}
  v.d.caixa={...pre,textura:3,falante:1,pintura:'#15a0f1',led:'#ff0000'};
  g.CAIXAS.veste(v);
  const kit=V.caixa;
  assert(kit && kit.obj.parent===V.corpo && kit.obj.children.length===2,m);
  if(M.bagagem){
    const box=new g.THREE.Box3().setFromObject(kit.obj), b=M.bagagem;
    assert(box.min.z>=b.tras-1e-4 && box.max.z<=b.frente+1e-4,m+' geometria fora em z');
    assert(box.min.y>=b.piso-1e-4 && box.max.y<=(b.pick?Math.max(b.teto,M.H-.075):b.teto)+1e-4,m+' geometria fora em y');
    assert(box.max.x<=b.larg/2+1e-4 && box.min.x>=-b.larg/2-1e-4,m+' geometria fora em x');
  }
  let saiu=0;
  for(const o of kit.obj.children) {
    assert(o.geometry.attributes.position.array.every(Number.isFinite));
    o.geometry.addEventListener('dispose',()=>saiu++);
  }
  maxVertices=Math.max(maxVertices,kit.obj.children.reduce((n,o)=>n+o.geometry.attributes.position.count,0));
  g.CAIXAS.veste(v);
  assert.equal(V.caixa,kit);
  g.CAIXAS.quadro(v,70); assert(!kit.obj.visible);
  g.CAIXAS.quadro(v,5); assert.equal(kit.obj.visible,!!M.bagagem?.pick,m+' tampa fechada');
  v.malaV=1;g.CAIXAS.quadro(v,5);assert(kit.obj.visible,m+' tampa aberta');
  if(M.bagagem){
    assert(V.pt.tampaMala && M.partes.tampaMala.op?.index.count>0,m+' tampa sem malha');
    assert(M.partes.corpo.op.index.count>0,m+' lataria');
      const fixa=M.partes.corpo.op,movel=M.partes.tampaMala.op,pivos=M.partes.tampaMala.piv;
      let area=0;
      const pts=movel.attributes.position, mat=movel.attributes.aG.array, v3=(i)=>new g.THREE.Vector3().fromBufferAttribute(pts,i);
      for(let i=0;i<movel.index.count;i+=3){const a=movel.index.array[i],b=movel.index.array[i+1],c=movel.index.array[i+2];if([1,2].includes(mat[a*4]))area+=v3(b).sub(v3(a)).cross(v3(c).sub(v3(a))).length()*.5;}
      assert(area>.045,m+' tampa deve conter lataria, nao apenas luzes: '+area);
      // Uma lente conectada nao pode ter vertices coincidentes em grupos
      // separados: quando a dobradica girar ela se rasgaria novamente.
      const juntas=(geo,piv)=>{const s=new Set(),p=geo.attributes.position.array,mat=geo.attributes.aG.array;for(const i of geo.index.array){const t=mat[i*4];if([8,9,12,19].includes(t))s.add(t+':'+[0,1,2].map(k=>Math.round((p[i*3+k]+piv[k])*1000)).join(','));}return s;};
      const estaticas=juntas(fixa,[0,0,0]);for(const k of juntas(movel,pivos))assert(!estaticas.has(k),m+' lente dividida '+k);
    const pos=V.pt.tampaMala.position.clone(), ang=V.pt.tampaMala.userData.angulo;
    V.pt.tampaMala.rotation.x=ang;assert.equal(V.pt.tampaMala.rotation.x,ang);assert(pos.equals(V.pt.tampaMala.position));
  }
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(saiu,2);
  assert.equal(V.corpo.children.length,anterior);
  V.solta();
}
const p=g.MIDIA5J.perfil('bravo',g.CATALOGO.veiculos.bravo), cfg={...g.MIDIA5J.trioBH(p),pol:8,qtd:6,cornetas:6,arranjo:0,posCorn:0};
const a=g.MIDIA5J.layout(p,cfg);assert(a);const kit=g.CAIXAS.fabrica({...a,base:0,z:0},cfg,false);maxVertices=Math.max(maxVertices,kit.obj.children.reduce((n,o)=>n+o.geometry.attributes.position.count,0));for(const o of kit.obj.children){o.geometry.dispose();o.material.dispose();}
assert(n>40);
assert(rejeitados>0&&maxVertices<65000);
console.log(n+' carros, '+kits+' encaixes reais, '+rejeitados+' recusados sem reduzir falantes; '+maxVertices+' vertices max, fixação e descarte OK');
