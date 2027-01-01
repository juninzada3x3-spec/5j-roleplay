// node testes/caixas.js — encaixe e descarte nas malhas reais dos veículos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=new Proxy({},{get:()=>()=>{}});
const g=vm.createContext({Buffer,MOVEIS:require('../cidade/moveis.js'),
  document:{createElement:()=>({getContext:()=>ctx})},performance,console});
g.window=g;
const hd=fs.readdirSync(__dirname+'/../jogo').filter(f=>/^hd_.*\.js$/.test(f)).map(f=>'jogo/'+f.slice(0,-3));
for(const f of ['cidade/three.min','cidade/carrosM','jogo/modelos','jogo/frota','jogo/frota2','jogo/carrosHD',...hd,'jogo/carroHD','jogo/frota3','jogo/barcos','jogo/catalogo','jogo/visual','jogo/multimidia','jogo/caixas'])
  vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),g,{filename:f});
let n=0,kits=0;
for(const [m,cat] of Object.entries(g.CATALOGO.veiculos)) {
  const p=g.MIDIA5J.perfil(m,cat);
  if(cat.classe!=='carro') {assert(!p);continue;}
  n++;
  const V=g.VISUAL.criar(m), M=V.M, v={cat,V,M,m,d:{}};
  const padrao=g.CAIXAS.medidas(m,cat,M,{pol:10,qtd:2,agudos:1,cor:0});
  // Em porta-malas rasos, a profundidade nao pode miniaturizar os falantes.
  if(M.bagagem && M.bagagem.teto-M.bagagem.piso>=.46) assert(padrao.d>=.25,m+' falantes de 10 pol miniaturizados');
  if(M.bagagem)assert(padrao.largura>=M.bagagem.larg*.78,m+' gabinete pequeno demais');
  if(['aurora','vila','cordial','imperador','relampago','zumbi'].includes(m))assert(!M.bagagem.hatch,m+' vidro traseiro nao pode abrir junto com a tampa');
  const anterior=V.corpo.children.length;
  for(const pol of [8,10,12,15,18]) for(const qtd of [1,2,3,4,5,6,7,8]) for(const agudos of [0,1]) {
    const config={pol,qtd,agudos,cor:2};
    const a=g.CAIXAS.medidas(m,cat,M,config);
    assert.equal(!!a,pol<=p.max && qtd<=2*p.col);
    if(!a) continue;
    kits++;
    assert(a.largura<=M.W*.85 && a.largura>a.col*a.passo,m);
    assert(a.base>0 && a.z<M.zc && a.z>=M.zc-M.L/2-.2,m+' '+a.z);
    if(M.bagagem) {
      const b=M.bagagem;
      assert(a.z-.052>=b.tras-1e-6 && a.z+a.fundo<=b.frente+1e-6,m+' comprimento');
      assert(a.base+a.altura<=b.teto+1e-6 && a.largura<=b.larg+1e-6,m+' volume');
      if(!b.pick) for(const ass of M.assentos) assert(ass.p[2]>a.z+a.fundo || Math.abs(ass.p[0])>a.largura/2,m+' assento');
    }
  }
  for(const modelo of [0,1,2,3]) for(const cornetas of [0,1,2,3,4,5,6]) {
    const a=g.CAIXAS.medidas(m,cat,M,{pol:p.max,qtd:p.col*2,agudos:+(cornetas>0),cor:1,modelo,cornetas,tweeters:cornetas%2?4:0,modulo:cornetas%4});
    assert(a && a.escala>0 && Number.isInteger(a.col) && a.col*a.lin>=p.col*2,m+' layout');
    if(M.bagagem) assert(a.base+a.altura<=(M.bagagem.pick&&modelo===1?M.H:M.bagagem.teto)+1e-6 && a.z+a.fundo<=M.bagagem.frente,m+' layout cabe');
    kits++;
  }
  // na caçamba, o Paredão passa da borda para o falante grande não virar miniatura
  if(M.bagagem?.pick) assert(g.CAIXAS.medidas(m,cat,M,{pol:12,qtd:8,agudos:1,cor:0,modelo:1}).d>=.2,m+' paredão miniaturizado');
  v.d.caixa={pol:p.max,qtd:p.col*2,agudos:1,cor:3,cornetas:6,modelo:1,textura:3,falante:1,pintura:'#15a0f1',led:'#ff0000',tweeters:4,modulo:3,modoLed:2};
  g.CAIXAS.veste(v);
  const kit=V.caixa;
  assert(kit && kit.obj.parent===V.corpo && kit.obj.children.length===2,m);
  if(M.bagagem){
    const box=new g.THREE.Box3().setFromObject(kit.obj), b=M.bagagem;
    assert(box.min.z>=b.tras-1e-4 && box.max.z<=b.frente+1e-4,m+' geometria fora em z');
    assert(box.min.y>=b.piso-1e-4 && box.max.y<=(b.pick?M.H:b.teto)+1e-4,m+' geometria fora em y');
    assert(box.max.x<=b.larg/2+1e-4 && box.min.x>=-b.larg/2-1e-4,m+' geometria fora em x');
  }
  let saiu=0;
  for(const o of kit.obj.children) {
    assert(o.geometry.attributes.position.array.every(Number.isFinite));
    o.geometry.addEventListener('dispose',()=>saiu++);
  }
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
  // cada modo de LED: fixo, ritmo, arco-íris e apagado; caixa antiga continua valendo
  for(const modoLed of [0,1,2,3]) {
    v.d.caixa={pol:8,qtd:1,agudos:0,cor:0,modoLed};g.CAIXAS.veste(v);assert.equal(V.caixa.modo,modoLed);
    g.CAIXAS.quadro(v,5);const c=V.caixa.luz.material.color;assert([c.r,c.g,c.b].every(Number.isFinite));
    if(modoLed===0) assert.equal(c.r,1.5);
    if(modoLed===2) assert(!(c.r===c.g&&c.g===c.b));
  }
  v.d.caixa={pol:8,qtd:1,agudos:1,cor:4};g.CAIXAS.veste(v);assert.equal(V.caixa.modo,1);
  v.d.caixa=null;g.CAIXAS.veste(v);
  assert.equal(V.corpo.children.length,anterior);
  V.solta();
}
assert(n>40);
console.log(n+' carros, '+kits+' combinações, fixação, limites e descarte OK');
