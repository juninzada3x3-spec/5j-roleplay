// node testes/multimidia.js — núcleo, HTTP, dois jogadores, WAV de silêncio.
const assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto');
const N=require('../jogo/nucleo.js'), audio=require('../servidor/audio.js'), M=require('../jogo/multimidia.js');
let t=1700000000000;
const msgs=[];
const w=N.criar({agora:()=>t,civis:0,chaveMidia:()=>crypto.randomBytes(24).toString('hex'),
  enviar:(sid,m)=>{if(m.t==='multimidia') msgs.push([sid,m.l]);},erro:e=>{throw e;}});
function faz(s,k,d={}) { t+=125;return w.age(s,k,d); }
function sim(r) {assert(r.ok,r.msg);return r;}
function novo(s,nome) {
  w.conecta(s);
  sim(faz(s,'registrar',{usuario:'som'+s,senha:'segredo1'}));
  const r=sim(faz(s,'criarPers',{nome,ap:{g:'h'}}));
  sim(faz(s,'jogar',{cpf:r.cpf}));
  return w.on.get(s);
}
const j=novo(1,'Ana Lima'), b=novo(2,'Pedro Dias');
j.p.papel='dono';b.p.papel='jogador';
const vai=(j,p)=>Object.assign(j,{x:p.x,y:p.y,z:p.z});
const v=w.E.veic.AAA={placa:'AAA',m:'pinhal',mods:{},local:'rua',x:j.x,y:j.y,z:j.z,yaw:0,comb:30,dano:0,oc:{},lig:1,chaves:[b.p.cpf],dono:j.p.cpf};
const som=(k,op,d={},s=1)=>faz(s,'multimidia',{k,op,...d});
const k='v:AAA',g={qtd:2,pol:10,cor:1,agudos:1};
function ti(ms=700){ t+=ms; w.tique(.1); }
const ultimo=s=>msgs.filter(q=>q[0]===s).at(-1)?.[1]||[];
const wav=Buffer.alloc(16044);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);
wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);
wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000,40);
const info={bytes:wav.length,n:'teste.wav',d:1};
const srv=http.createServer((q,r)=>audio(q,r,w.midia));
async function testa() {
  // Renderiza o HTML real da multimidia, inclusive controles de montagem no painel.
  const vm=require('node:vm'),fs=require('node:fs');let menu;
  const cx=vm.createContext({MIDIA5J:M,REDE:{quando(){},pede:async()=>({ok:true})},window:{addEventListener(){}},SOM:{liga(){}},TELA:{menu(m){menu=m;}},AbortController,setInterval:()=>0,console});
  vm.runInContext(fs.readFileSync(__dirname+'/../jogo/multimidiaV.js','utf8'),cx);
  await cx.MULTIMIDIA.abre('v:BBB','Picape',{m:'bravo',cat:{classe:'carro'}});
  const html=menu.itens[0].html;
  for(const k of ['arranjo','posCorn','arranjoCorn','largCaixa','largCorn','texturaCorn','pinturaCorn'])assert(html.includes('data-kit="'+k+'"'),k+' ausente no painel');
  assert(html.includes('<option value="5">3 por fileira</option>'));assert(html.includes('<option value="3">Lateral direita</option>'));
  const modelos=html.split('<select data-kit="modelo">')[1]?.split('</select>')[0];
  assert(modelos&&modelos.includes('Paredão')&&modelos.includes('Horizontal')&&!modelos.includes('Compacta')&&!modelos.includes('Rack premium'));
  assert(!html.includes('Trio BH')&&!html.includes('data-trio-bh'));
  const base='http://127.0.0.1:'+srv.address().port+'/som5j/';
  const envia=(token,body=wav)=>fetch(base+token,{method:'POST',body,headers:{Origin:'app5j://jogo'}});
  const importa=(s,d=1)=>{const {token}=sim(som(s,'enviar',{...info,d})); return sim(w.midia.recebe(token,wav));};
  assert(!som(k,'enviar',info).ok);
  assert(!som(k,'caixa',{g},2).ok);
  assert(!som(k,'caixa',{g:{...g,qtd:6}}).ok);
  sim(som(k,'caixa',{g}));
  // O layout de picape pode alternar a corneteira sem encolher os graves, e recusa impossiveis sem apagar o anterior.
  const pic=w.E.veic.BBB={...v,placa:'BBB',m:'bravo',mods:{},oc:{},chaves:[]};
  const p=M.perfil('bravo',{classe:'carro'}),bh={pol:15,qtd:2,agudos:1,cornetas:4,cor:5,modelo:1,posCorn:1,arranjo:0,arranjoCorn:0},bk='v:BBB';
  for(const posCorn of [1,2,3]){
    const cfg={...bh,posCorn,pinturaCorn:'#aa0022',texturaCorn:5,tweeters:2,modulo:2,modoLed:2};
    const a=M.layout(p,cfg);assert(a&&a.d===.381&&a.pos===posCorn);sim(som(bk,'caixa',{g:cfg}));assert.equal(pic.caixa.posCorn,posCorn);assert.equal(pic.caixa.pinturaCorn,cfg.pinturaCorn);
  }
  const seis={...bh,qtd:6,posCorn:1,tweeters:4,modulo:3,arranjo:5};
  const a=M.layout(p,seis);assert(a&&a.col===3&&a.lin===2&&a.d===.381&&a.corn.y>a.grave.h);
  sim(som(bk,'caixa',{g:seis}));assert.equal(pic.caixa.pol,15);assert.equal(pic.caixa.qtd,6);
  assert.equal(pic.caixa.arranjo,5);
  sim(som(bk,'caixa',{g:{...seis,modelo:4}}));assert.equal(pic.caixa.modelo,1);
  const salvo=JSON.stringify(pic.caixa);
  assert(!som(bk,'caixa',{g:{...bh,pol:18,qtd:8,cornetas:6,posCorn:1}}).ok);assert.equal(JSON.stringify(pic.caixa),salvo);
  assert(!som(bk,'caixa',{g:{...bh,posCorn:4}}).ok);
  delete w.E.veic.BBB;

  assert(!som(k,'enviar',{...info,bytes:M.LIMITE+1}).ok);
  const ruim=sim(som(k,'enviar',info));
  assert.equal((await envia(ruim.token,Buffer.alloc(wav.length))).status,400);
  const exp=sim(som(k,'enviar',info)); ti(91000);
  assert.equal((await envia(exp.token)).status,403);
  const longe=sim(som(k,'enviar',info)); j.x+=15;
  assert.equal((await envia(longe.token)).status,400);
  vai(j,v);vai(b,v);
  const req=sim(som(k,'enviar',{...info,d:10}));
  const r=await envia(req.token);assert.equal(r.status,200);
  assert.equal(r.headers.get('access-control-allow-origin'),'app5j://jogo');
  const f=await r.json();
  assert.equal((await envia(req.token)).status,403);
  assert.equal((await fetch(base+f.faixa,{headers:{Origin:'https://invalid.example'}})).status,403);
  const parte=await fetch(base+f.faixa,{headers:{Range:'bytes=5-30'}});
  assert.equal(parte.status,206);assert.deepEqual(Buffer.from(await parte.arrayBuffer()),wav.subarray(5,31));
  assert.equal((await fetch(base+f.faixa,{headers:{Range:'bytes=50000-'}})).status,416);
  const cfg=sim(som(k,'ajuste',{volume:72,grave:4,agudo:-2}));
  assert(!som(k,'ajuste',{volume:193,grave:4,agudo:-2}).ok);
  assert.equal(cfg.caixa.ajuste.volume,72);
  ti();
  assert.equal(ultimo(1)[0].s,ultimo(2)[0].s);
  assert.equal(ultimo(2)[0].volume,72);
  assert.equal(ultimo(2)[0].raio,36);
  sim(som(k,'caixa',{g:{...g,pol:12,qtd:4,agudos:0}}));ti();
  assert.equal(ultimo(2)[0].raio,48);
  assert.equal(ultimo(2)[0].cornetas,0);
  assert.equal(ultimo(2)[0].pol,12);
  assert.equal(ultimo(2)[0].volume,72);
  b.x+=193; ti();assert.equal(ultimo(2).length,0);
  vai(b,v); ti();assert(ultimo(2)[0].s>1);
  sim(som(k,'pausa',f));ti(5000);assert(ultimo(2)[0].pausa);
  sim(som(k,'buscar',{faixa:f.faixa,seg:5}));
  sim(som(k,'pausa',{faixa:f.faixa}));
  const prox=importa(k,20);
  ti(5100);assert.equal(ultimo(1)[0].id,prox.importada);
  assert.equal((await fetch(base+f.faixa)).status,404);
  assert(!JSON.stringify(w.E).includes(prox.importada));
  assert(!som(k,'proxima',{faixa:f.faixa}).ok);
  sim(som(k,'parar'));ti();assert(!ultimo(1).length);
  importa(k,20);
  // 1.50.x: equalizador, reforço, módulo, tweeters, LED e os limites
  const eq=[7,4,-1,0,2];
  sim(som(k,'ajuste',{volume:72,grave:4,agudo:-2,eq,reforco:2}));ti();
  assert.deepEqual(ultimo(2)[0].eq,eq);assert.equal(ultimo(2)[0].reforco,2);
  sim(som(k,'ajuste',{volume:60,grave:0,agudo:0}));assert.deepEqual(v.caixa.ajuste.eq,eq);assert.equal(v.caixa.ajuste.reforco,2);
  for(const ruimEq of [[9,0,0,0,0],[0,0,0,0],'alto',[0.5,0,0,0,0]]) assert(!som(k,'ajuste',{volume:60,grave:0,agudo:0,eq:ruimEq}).ok);
  assert(!som(k,'ajuste',{volume:60,grave:0,agudo:0,reforco:9}).ok);
  sim(som(k,'ajuste',{volume:72,grave:4,agudo:-2}));
  sim(som(k,'caixa',{g:{...g,pol:10,qtd:2,modulo:3,tweeters:4,modoLed:2,textura:5}}));ti();
  assert.equal(ultimo(2)[0].raio,61);assert.equal(ultimo(2)[0].modulo,3);assert.equal(ultimo(2)[0].tweeters,4);
  assert.equal(M.alcance({pol:18,qtd:8,modulo:3,tweeters:4}),90);
  for(const ruimG of [{modulo:4},{tweeters:3},{modoLed:4},{qtd:9},{pol:20}]) assert(!som(k,'caixa',{g:{...g,...ruimG}}).ok);
  sim(som(k,'caixa',{g:{...g,pol:12,qtd:4,agudos:0}}));ti();
  // paredão ligado abre a tampa; os outros modelos não mexem nela
  const toca=()=>{sim(som(k,'parar'));importa(k,20);};
  v.malaAberta=0;toca();assert(!v.malaAberta);
  sim(som(k,'caixa',{g:{...g,modelo:1}}));toca();assert.equal(v.malaAberta,1);
  v.malaAberta=0;v.tr=1;toca();assert(!v.malaAberta);v.tr=0;
  sim(som(k,'caixa',{g:{...g,pol:12,qtd:4,agudos:0}}));
  sim(som(k,'parar'));ti();
  sim(faz(1,'entrarVeic',{placa:v.placa,as:0}));
  v.e={vx:4};assert(!som(k,'caixa',{g}).ok);
  sim(faz(1,'sairVeic'));
  assert.equal(N.criar({estado:JSON.parse(JSON.stringify(w.E)),enviar(){}}).E.veic.AAA.caixa.ajuste.volume,72);
  const pontos=[...w.pts.values()].filter(p=>p.t==='som'||p.t==='painel');
  for(const p of pontos) {
    vai(j,p);vai(b,p);
    const local=p.t==='painel', fonte=local?'s:'+p.lugar:'p:'+p.id;
    if(local) {
      if(pontos.find(q=>q.lugar===p.lugar&&q.t==='painel')===p) sim(faz(1,'firma',{op:'adm',k:'nomeia',u:p.lugar,q:j.p.cpf})); // a casa pode ter dois painéis, o dono é um só
      assert(!som(fonte,'ver',{},2).ok);
    }
    if(p.ilha!=null) w.E.imov['i'+p.ilha]={dono:j.p.cpf,chaves:[],bau:[]};
    if(p.ilha!=null) assert(!som(fonte,'ver',{},2).ok);
    const a=importa(fonte,10); ti();
    assert(ultimo(1).some(h=>h.id===a.faixa),p.lugar);
    if(!local) sim(faz(1,'somFesta',{pt:p.id,on:0}));
    else sim(som(fonte,'parar'));
    assert(!w.midia.arquivo(a.faixa));
    ti(3000);
  }
  v.m='super_iate';vai(j,v);const iate=importa(k,10);
  assert.equal(v.festa,3);
  w.sai(1);assert(!w.midia.arquivo(iate.faixa));assert.equal(v.festa,0);
  console.log('Multimídia OK em '+pontos.length+' locais, carro e iate, fila, volume, permissões, sincronização, expiração e áudio parcial HTTP.');
}
srv.listen(0,'127.0.0.1',()=>testa().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>srv.close()));
