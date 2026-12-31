// node testes/personagem.js — geometria real sem WebGL. Intercepta as peças antes da união.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nada = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : nada, apply: () => nada, construct: () => nada, set: () => true });
globalThis.window=globalThis;globalThis.document=nada;globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.matchMedia=()=>({matches:false});
globalThis.THREE=require('../cidade/three.min.js');
for(const nome of ['corpos','gente','panos','panos2','estampas','rosto','aderecos','mascaras','corpo','roupas']) {
 const s=fs.readFileSync(__dirname+'/../jogo/'+nome+'.js','utf8').replace('return { get tTxt()', 'return { monta,esqDe,panoN, get tTxt()').replace('await respira(); let nv = 0','if(globalThis.isolar) return partes; await respira(); let nv = 0').replace('new Promise(r => setTimeout(r, 0))','Promise.resolve()');
 vm.runInThisContext(s,{filename:nome+'.js'});
}
globalThis.isolar=true;

const poses = require('../ferramentas/gente/poses.json');
let pessoas = 0, amostras = 0;
function confere(l, nome) {
  for (const p of l) {
    assert.equal(p.I.length % 3, 0, nome);
    for (const i of p.I) if (i >= p.n || i < 0 || !Number.isFinite(p.P[i*3]+p.P[i*3+1]+p.P[i*3+2]))
      assert.fail(nome + ' vértice ' + i + ' parte ' + p.T);
  }
  pessoas++;
}
function pes(l, g, pe, L) {
  const q = l.find(p => p.T === CORPO.PARTE.pe), nome = g+'/'+pe+'/'+L;
  if (pe === 'descalco') return assert.ok(!q);
  assert.ok(q && q.I.length,nome);
  const E=CORPO.esqDe(g), min=[1,1], max=[0,0], abertos=['chinelo','slide'].includes(pe);
  const visiveis = [...new Set(q.I)];
  for (const i of visiveis) {
    const k=i*4, s=q.P[i*3]>0 ? 0:1, y=q.P[i*3+1];
    min[s]=Math.min(y,min[s]);max[s]=Math.max(y,max[s]);
    assert.equal(q.W[k]+q.W[k+1]+q.W[k+2]+q.W[k+3],255,nome);
    assert.equal(q.J[k],s?E.ix.peD:E.ix.peE,nome);
    if(y<.025)assert.equal(q.W[k+2],0,nome);
    if(q.Z)assert.equal(q.Z[i],0,'meia fixa '+nome);
  }
  for(const y of min)assert.ok(y>=0 && y<.006,nome+' sola '+y);
  for(const y of max)assert.ok(y>.045,nome+' altura '+y);
  if(abertos)assert.ok(Math.min(...l[0].P.filter((_,i)=>i%3===1))>=.011,nome);
  for(const [pose,M] of poses[g]){
    // Amostra de cada lado da sola, da biqueira e do cano nas matrizes de animação.
    for(let v=0;v<visiveis.length;v+=Math.max(1,Math.floor(visiveis.length/48))){
      const i=visiveis[v],x=q.P[i*3],y=q.P[i*3+1],z=q.P[i*3+2],e=x>0?E.ix.peE:E.ix.peD;
      const a=E.ossos[e][2];let d=0;
      for(let r=0;r<3;r++){
        let t=0;
        for(let j=4*i;j<4*i+3;j++){
          const o=q.J[j]*12+r;
          t+=q.W[j]/255*(M[o]*x+M[o+3]*y+M[o+6]*z+M[o+9]);
        }
        const o=e*12+r;
        d+=(t-(M[o]*a[0]+M[o+3]*a[1]+M[o+6]*a[2]+M[o+9]))**2;
      }
      if(!(d<.27**2))assert.fail(nome+' '+pose+' vértice fora do pé '+Math.sqrt(d));
    }
    amostras++;
  }
}
(async()=>{
  await GENTE.abre();
  for(const g of ['h','m']){
    const padrao=CORPO.padrao(g), loja=ROUPAS.loja.filter(r=>!r.so||r.so===g);
    const modelos=k=>[...new Set(loja.map(q=>q.set[k]).filter(Boolean))];
    for(const L of [0,1,2]){
      for(const pe of CORPO.PES){
        const l=await CORPO.monta({...padrao,pe,base:['bermuda','jeans','jogger'][L]},L);
        confere(l,g+pe+L);pes(l,g,pe,L);
      }
    }
    for(const q of ROUPAS.colecao.filter(q=>!q.so||q.so===g)){
      const a=q.ids.reduce((a,id)=>ROUPAS.veste(a,id),padrao);
      const l=await CORPO.monta(a,0);
      for(const t of [4,5,6])assert.ok(l.some(p=>p.T===t&&p.I.length),q.nome);
      confere(l,q.nome);
    }
    const casacos=loja.filter(q=>q.set.capuz);
    assert.equal(casacos.length,6);
    const mascaras=loja.filter(q=>['eclipse','confete','fantasma','panda','onca','morcego','guaxinim','palhaco','bandana'].includes(q.set.mascara));
    assert.equal(new Set(mascaras.map(q=>q.set.mascara)).size,9);
    for(const [i,casaco] of casacos.entries()){
      const vestido=ROUPAS.veste({...padrao,fone:'pescoco',brinco:1},casaco.id);
      assert.equal(ROUPAS.veste(vestido,'jqa_1').capuz,0);
      for(const [j,mascara] of [null,...mascaras].entries()){
        const a=mascara ? ROUPAS.veste(vestido,mascara.id) : vestido;
        const l=await CORPO.monta(a,(i+j)%3);
        const cap=l.find(p=>p.T===19 && p.L[0]===232);
        assert.ok(cap && cap.I.length && !l.some(p=>p.T===3 || p.T===7));
        assert.ok(cap.N.every(Number.isFinite));
        for(let k=0;k<cap.n;k++)assert.equal(cap.W[k*4]+cap.W[k*4+1],255);
        if(mascara && MASCDURA.dura(a.mascara)) assert.ok(l.some(p=>p.T===19 && p!==cap));
        confere(l,casaco.nome+' '+a.mascara);
      }
    }
    const campos=['top','base','pe','costas','oculos','cordao','brinco','pulseira','fone','luva','meia'];
    const itens=campos.map(modelos), cab=modelos('chapeu'), mas=modelos('mascara');
    for(let i=0;i<cab.length+mas.length;i++){
      const a={...padrao,f:[]};
      campos.forEach((k,j)=>{const v=itens[j];if(v.length)a[k]=v[i%v.length]});
      if(i<cab.length)a.chapeu=cab[i];else a.mascara=mas[i-cab.length];
      a.f[GENTE.ixE('peso')]=[0,45,-35][i%3];
      a.f[GENTE.ixE('musculo')]=i%2?40:0;
      confere(await CORPO.monta(a,i%3),JSON.stringify([g,i,a.top,a.base,a.mascara,a.chapeu]));
    }
  }
  // Inverte a ordem de carregamento, como ao percorrer a loja rapidamente.
  globalThis.isolar=false;
  const original=GENTE.tex;
  let liberadas=0;
  GENTE.pele=async ()=>({t:{}, larga(){liberadas++}});
  GENTE.tex=async nome=>({nome});
  const padrao=CORPO.padrao('m');
  const ator=await CORPO.criar(padrao);
  const cabelo=Object.keys(GENTE.CAB).find(k=>GENTE.CAB[k].px && GENTE.cabDe({...padrao,cabelo:k})===k);
  assert.ok(cabelo);
  let liberar;
  const lento=new Promise(r=>{liberar=r});
  GENTE.tex=async nome=>nome.startsWith('cab_')?lento:{nome};
  const antiga=ator.vestir({...padrao,cabelo,top:'bomber'});
  GENTE.tex=async nome=>nome.startsWith('tec_')?null:{nome};
  assert.ok(await ator.vestir({...padrao,cabelo:'careca',top:'vestido'}));
  const atual=ator.u.uCabT.value;
  liberar({nome:'atrasado'});
  assert.equal(await antiga,false);
  assert.equal(ator.u.uCabT.value,atual);
  assert.equal(ator.u.uTc.value.x,0);
  assert.equal(ator.u.uTc.value.y,0);
  assert.equal(ator.ms[1].geometry.attributes.position.count>0,true);
  ator.solta(); ator.solta();
  assert.equal(liberadas,3);
  GENTE.tex=original;
  console.log(pessoas+' montagens e '+amostras+' combinações de calçado e pose OK');
  process.exit(0);
})().catch(e=>{console.error(e.stack.slice(-800));process.exit(1)});
