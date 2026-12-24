// gera.js [peça...]: esculpe tudo em três detalhes e grava em saida/<nome>.bin. Depois rode empacota.py
const fs=require('fs'),zlib=require('zlib'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads'),{modelo,malhar,lim,suave}=require('./corpo'),{roupas,cab}=require('./roupas');const SA=__dirname+'/saida/';
const SEG=['tronco','ombro','antebraco','quadril','canela','pe','mao','cabeca'];
function pecas(){const l=[];for(const g of ['h','m']){l.push([g,'cabeca'],[g,'corpo'],[g,'mao']);for(const k of Object.keys(roupas(modelo(g))))l.push([g,k])}for(const k of Object.keys(cab))l.push(['c',k]);return l}
function faz([g,k]){const o=modelo(g=='c'?'h':g),R=roupas(o),LOD=[1,1.9,3.6],sai=[];const c=o.C,nu=(x,y,z)=>o.corpo(x,y,z);let fn,cx,h,rig=null,seg=null,ocl=nu;
 if(g=='c'){fn=cab[k];cx=[-.18,-.29,-.22,.18,.20,.20];h=k=='capacete'?.0062:.0044;rig='cab';ocl=(x,y,z)=>1}
 else if(k=='cabeca'){fn=nu;cx=[-.105,c[1]-.165,-.125,.105,c[1]+.145,.135];h=.0034}
 else if(k=='corpo'){fn=nu;cx=[-.76,-.012,-.22,.76,c[1]-.10,.24];h=.0120}
 else if(k=='mao'){const u=o.u2,W=o.W;fn=nu;const e=[W[0]+u[0]*.2,W[1]+u[1]*.2];cx=[W[0]-.05,e[1]-.03,W[2]-.07,e[0]+.03,W[1]+.05,W[2]+.12];h=.0045}
 else{const q=R[k];fn=q.fn;cx=q.cx;h=q.h||.0112;if(q.cab)rig='cab';if(q.cab||/cordao|corrente|crucifixo|relogio/.test(k))ocl=()=>1}
 for(const s of LOD){const hh=h*s;let m=malhar(fn,cx,hh,{eps:Math.min(.006,hh*.42)});
  // pés e mãos: metade esculpida, a outra é o espelho
  if(k=='mao'||(R[k]&&R[k].lado)){const n=m.P.length;m={P:[...m.P,...m.P.map(p=>[-p[0],p[1],p[2]])],N:[...m.N,...m.N.map(p=>[-p[0],p[1],p[2]])],I:[...m.I,...Array.from({length:m.I.length/3},(_,i)=>[m.I[i*3]+n,m.I[i*3+2]+n,m.I[i*3+1]+n]).flat()]}}
  // recorte das emendas: cabeça, corpo e mão se encontram com folga pequena
  const pu=(p)=>{const x=Math.abs(p[0]);return o.at([x,p[1],p[2]],o.W,o.P(.1,0,0))},cor=p=>k=='cabeca'?p[1]>c[1]-.150:k=='mao'?pu(p)>-.012:k=='corpo'?p[1]<c[1]-.140&&(Math.abs(p[0])<.25||pu(p)<.004):true;
  const perna_=/jeans|cargo|bermuda|short|legging|tactel|jogger|social/.test(k);const ma=new Int32Array(m.P.length).fill(-1),P=[],N=[],I=[];for(let i=0;i<m.I.length;i+=3){const t=[m.I[i],m.I[i+1],m.I[i+2]];if(!t.some(v=>cor(m.P[v])))continue;if(perna_&&t.some(v=>m.P[v][1]<.782*o.ks)&&t.some(v=>m.P[v][0]>0)&&t.some(v=>m.P[v][0]<0))continue;for(const v of t){if(ma[v]<0){ma[v]=P.length;P.push(m.P[v]);N.push(m.N[v])}I.push(ma[v])}}
  const ao=[],W4=[],sg=[];for(let i=0;i<P.length;i++){const p=P[i],n=N[i];let a=0,w=1;for(const d of [.006,.014,.030,.060]){const q=[p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d];const v=Math.min(fn(...q),g=='c'?1:(k=='cabeca'||k=='mao'||k=='corpo')?1:Math.max(ocl(...q),.0));a+=w*lim(1-Math.max(v,0)/d,0,1);w*=.72}let A=1-lim(a/(1+.72+.5184+.373)*1.05-.02,0,1);
   ao.push(A);
   if(rig){const y=p[1];const l=k=='longo'?suave(-.07,-.17,y)*.55:k=='rabo'?suave(-.10,-.24,y)*.35:0;W4.push(l>0?[[o.ix.cab,1-l],[o.ix.col3,l]]:[[o.ix.cab,1]])}else if(k=='colete'){const y=p[1]/o.ks,t=suave(1.10,1.24,y),u=suave(1.28,1.40,y);W4.push([[o.ix.col1,1-t],[o.ix.col2,t*(1-u)],[o.ix.col3,t*u]].filter(e=>e[1]>.001))}
   else W4.push(o.pesos(...p,{perna:0,saia:R[k]&&R[k].saia,tau:R[k]?.030:.022}));
   if(k=='corpo'){const x=Math.abs(p[0]),y=p[1];const w=W4[i].slice().sort((a,b)=>b[1]-a[1])[0][0],nm=o.ossos[w][0].replace(/[ED]$/,'');let s=nm=='bra'?1:nm=='ant'||nm=='mao'?2:nm=='coxa'?3:nm=='perna'?4:nm=='pe'||nm=='dedo'?5:0;if(s==0&&y<1.0*o.ks)s=3;if(s==4&&y<.115)s=5;sg.push(s)}else sg.push(k=='mao'?6:7)}
  // grava: cabeçalho, posições 16 bits, normais 2x8, oclusão, segmento, ossos 4x8, pesos 4x8, índices em delta
  const mn=[0,1,2].map(e=>Math.min(...P.map(p=>p[e]))),mx=[0,1,2].map(e=>Math.max(...P.map(p=>p[e])));
  // ordena os vértices pela ordem de uso, para comprimir
  const ord=new Int32Array(P.length).fill(-1),nv=[];for(const v of I)if(ord[v]<0){ord[v]=nv.length;nv.push(v)}const n=nv.length,pp=[Buffer.alloc(n*2),Buffer.alloc(n*2),Buffer.alloc(n*2)],no=[Buffer.alloc(n),Buffer.alloc(n)],oa=Buffer.alloc(n),os=Buffer.alloc(n),oi=[0,1,2,3].map(()=>Buffer.alloc(n)),ow=[0,1,2].map(()=>Buffer.alloc(n));
  const an=[0,0,0];nv.forEach((v,i)=>{for(let e=0;e<3;e++){const q=Math.round((P[v][e]-mn[e])/2e-4),d=(q-an[e])&65535;an[e]=q;const z=((d<<1)^((d<<16)>>31))&65535;pp[e][i]=z&255;pp[e][n+i]=z>>8}const a=N[v],s=Math.abs(a[0])+Math.abs(a[1])+Math.abs(a[2]);let u=a[0]/s,w=a[1]/s;if(a[2]<0){const U=(1-Math.abs(w))*(u>=0?1:-1),V=(1-Math.abs(u))*(w>=0?1:-1);u=U;w=V}no[0][i]=Math.round((u*.5+.5)*100);no[1][i]=Math.round((w*.5+.5)*100);oa[i]=Math.round(ao[v]*32);os[i]=sg[v];const W=W4[v].slice().sort((a,b)=>b[1]-a[1]);let r=255;for(let e=0;e<4;e++){oi[e][i]=W[e]?W[e][0]:0;if(e){const q=W[e]?Math.round(W[e][1]*20):0;ow[e-1][i]=q}}});
  const id=[];let mt=0;for(const v of I){const q=ord[v];let d=mt-q;if(d<0)throw 1;if(q==mt)mt++;/* 0 = vértice novo */while(d>127){id.push(d&127|128);d>>=7}id.push(d)}
  const hd=Buffer.alloc(36);hd.writeUInt32LE(n,0);hd.writeUInt32LE(I.length,4);hd.writeUInt32LE(id.length,8);for(let e=0;e<3;e++){hd.writeFloatLE(mn[e],12+e*4);hd.writeFloatLE(mx[e],24+e*4)}
  sai.push(Buffer.concat([hd,...pp,...no,oa,os,...oi,...ow,Buffer.from(id)]))}
 const z=zlib.deflateRawSync(Buffer.concat(sai),{level:9});fs.writeFileSync(SA+g+'_'+k+'.bin',z);return [g+'_'+k,sai.map(b=>b.readUInt32LE(0)),z.length>>10]}
if(isMainThread){fs.mkdirSync(SA,{recursive:true});const f=process.argv.slice(2),l=pecas().filter(p=>!f.length||f.includes(p[1])||f.includes(p.join('_')));let i=0,t=Date.now(),kb=0;const prox=w=>{if(i<l.length)w.postMessage(l[i++]);else w.terminate()};for(let q=0;q<2;q++){const w=new Worker(__filename);w.on('message',r=>{kb+=r[2];console.log(...r);prox(w)});w.on('error',e=>console.log('ERRO',e));prox(w)}process.on('exit',()=>console.log('total KB',kb,'seg',(Date.now()-t)/1000|0));
 const es={};for(const g of ['h','m']){const o=modelo(g);es[g]={ossos:o.ossos.map(b=>[b[0],b[1]?o.ix[b[1]]:-1,b[2].map(v=>+v.toFixed(5))]),C:o.C,ec:o.ec,olho:o.olho.map(v=>+v.toFixed(5)),esconde:Object.fromEntries(Object.entries(roupas(o)).map(([k,r])=>[k,r.esconde.map(s=>SEG.indexOf(s))]))}}fs.writeFileSync(SA+'esqueleto.json',JSON.stringify(es))}
else parentPort.on('message',p=>parentPort.postMessage(faz(p)));
