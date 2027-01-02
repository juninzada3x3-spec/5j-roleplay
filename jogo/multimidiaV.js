// Fontes próximas compartilham posição e relógio. As faixas usam o canal Música do jogo.
var MULTIMIDIA = (() => {
  const ativos=new Map(), pasta=new Map();
  const agora=()=>performance.now()/1000, limite=(n,a,b)=>Math.max(a,Math.min(b,n));
  const endereco=id=>(window.APP5J?.servidor||location.origin)+'/som5j/'+id;
  let sessao=null, ultimo=0, relogio=0;
  function descarta(o) {
    ativos.delete(o.q.k);
    o.a.onloadedmetadata=o.a.onerror=null;
    o.a.pause(); o.a.removeAttribute('src'); o.a.load();
    for(const n of o.nodes) n.disconnect();
    if(o.local) URL.revokeObjectURL(o.local);
  }
  function limpar() { for(const o of ativos.values()) descarta(o); }
  REDE.quando('rede',m=>{ if(!m.ok) { limpar(); pasta.clear(); } });
  function toca(o) {
    if(o.q.pausa || o.tentando || !o.a.paused || o.falhou || o.bloqueado) return;
    o.tentando=true;
    o.a.play().catch(e=>{
      if(e.name==='NotAllowedError') o.bloqueado=true;
    }).finally(()=>o.tentando=false);
  }
  function libera() {
    for(const o of ativos.values()) if(o.bloqueado) { o.bloqueado=false; toca(o); }
  }
  window.addEventListener('pointerdown',libera);
  window.addEventListener('keydown',libera);
  window.addEventListener('pagehide',limpar);
  const pos=o=>Math.min(o.q.d,o.q.s+(o.q.pausa?0:agora()-o.t));
  function sincroniza(o) {
    const a=o.a;
    if(o.q.pausa) a.pause();
    if(a.readyState<1) return;
    const s=pos(o);
    if(Math.abs(a.currentTime-s)>.42 && s<o.q.d) a.currentTime=s;
    if(!o.q.pausa && s<o.q.d-.04) toca(o);
  }
  const FAIXAS=[60,230,910,3600,12000];
  const PREDEF=[['Funk / grave',[7,4,-1,0,2],2],['Voz',[-3,-1,4,3,0],0],['Equilibrado',[0,0,0,0,0],0],['Agudo',[-2,-1,0,4,6],0],['Paredão',[8,5,1,3,4],3]];
  function inicia(q) {
    const x=SOM.ctx, a=new Audio();
    a.crossOrigin='anonymous'; a.preload='auto'; a.playsInline=true;
    const f=REDE.modo==='local'?REDE.nucleo.midia.arquivo(q.id):null;
    if(REDE.modo==='local'&&!f) return;
    const local=f?URL.createObjectURL(new Blob([f.dados],{type:f.tipo})):null;
    const low=x.createBiquadFilter(),high=x.createBiquadFilter(),lp=x.createBiquadFilter();
    low.type='lowshelf'; low.frequency.value=125;
    high.type='highshelf'; high.frequency.value=4500;
    lp.type='lowpass'; lp.Q.value=.4;
    const eq=FAIXAS.map(f=>{const n=x.createBiquadFilter();n.type='peaking';n.frequency.value=f;n.Q.value=1;return n;});
    // limitador: módulo, reforço e equalizador nunca estouram o alto-falante de quem ouve
    const teto=x.createDynamicsCompressor(); teto.threshold.value=-6; teto.knee.value=4; teto.ratio.value=14; teto.attack.value=.004; teto.release.value=.18;
    const analise=x.createAnalyser(),g=x.createGain(),pan=x.createStereoPanner?.();
    g.gain.value=0; analise.fftSize=512; analise.smoothingTimeConstant=.45;
    const nodes=[x.createMediaElementSource(a),low,...eq,high,lp,teto,analise,pan,g].filter(Boolean);
    nodes.reduce((a,b)=>{a.connect(b); return b;}).connect(SOM.canal(q.placa ? 'somauto' : 'festas'));
    const o={q,a,nodes,local,g,low,eq,high,lp,analise,pan,bins:new Uint8Array(16),t:agora(),pulso:0};
    ativos.set(q.k,o);
    a.onloadedmetadata=()=>sincroniza(o);
    a.onerror=()=>{ o.falhou=true; if(sessao?.k===q.k) sessao.aviso('Falha na leitura. Tente outro arquivo ou avance.'); };
    a.src=local||endereco(q.id);
    toca(o);
    return o;
  }
  REDE.quando('multimidia',m=>{
    ultimo=agora();
    for(const o of ativos.values()) if(!m.l.some(q=>q.id===o.q.id)) descarta(o);
    if(!SOM.ctx || !(SOM.vol('somauto') || SOM.vol('festas')) || !SOM.volume) return limpar();
    for(const q of m.l) {
      const o=ativos.get(q.k)||inicia(q);
      if(!o) continue;
      o.t=ultimo; o.q=q;
      // Cones grandes estendem o grave. Sem cornetas o conjunto realça menos os agudos.
      o.low.frequency.setTargetAtTime(q.pol ? 185-6*q.pol : 125,SOM.ctx.currentTime,.06);
      o.low.gain.setTargetAtTime(limite(q.grave+((q.pol||10)-10)*.4+(q.modulo||0)*1.5+(q.reforco||0)*2.5,-12,14),SOM.ctx.currentTime,.06);
      o.eq.forEach((n,i)=>n.gain.setTargetAtTime(q.eq?.[i]||0,SOM.ctx.currentTime,.06));
      o.high.gain.setTargetAtTime(q.agudo+(q.cornetas===0?-4:Math.min(3,Math.max(0,(q.cornetas||2)-2)*.75))+(q.tweeters||0)*.8,SOM.ctx.currentTime,.06);
      sincroniza(o);
    }
  });
  function luzFesta(v,base) {
    const o=ativos.get(v.fixo?'p:'+v.n+':som1':'v:'+v.placa);
    return o ? Math.max(base*.25,o.pulso) : base;
  }
  const pulso=k=>ativos.get(k)?.pulso||0;
  const substitui=n=>ativos.has('s:'+n);
  function quadro(dt,p,cam) {
    if(!ativos.size) return;
    if(agora()-ultimo>4 || !(SOM.vol('somauto') || SOM.vol('festas')) || !SOM.volume) return limpar();
    if((relogio-=dt)>0) return;
    relogio=.04;
    const t=SOM.ctx.currentTime, dentro=globalThis.SALAS?.dentro?.p?.n;
    for(const o of ativos.values()) {
      const q=o.q, v=q.placa && VEICULOS.L.get(q.placa), f=v||q;
      const dx=f.x-p[0], dz=f.z-p[2], d=Math.hypot(dx,dz,f.y-p[1]);
      const sala=!!q.sala && dentro===q.sala, carro=v && JOGO.E?.vei===q.placa;
      const fora=(!sala && !!(q.sala||dentro)), k=sala||carro?1:Math.max(0,1-d/q.raio);
      const s=pos(o), fade=limite(Math.min(s*4,(q.d-s)*3),0,1);
      const abafado=!carro&&q.fechada;
      const ganho=k*k*fade*(fora?.31:abafado?.52:.76)*q.volume/100;
      o.g.gain.setTargetAtTime(ganho,t,.055);
      o.lp.frequency.setTargetAtTime(fora?640:abafado?650+2400*k:1200+16500*k,t,.09);
      const r=cam?.matrixWorld?.elements;
      if(o.pan && r) o.pan.pan.setTargetAtTime(carro||sala?0:limite((dx*r[0]+dz*r[2])/Math.max(4,d),-.86,.86),t,.07);
      o.analise.getByteFrequencyData(o.bins);
      o.pulso=o.a.paused?0:Math.pow(Math.max(o.bins[1],o.bins[2],o.bins[3])/255,3)*fade;
    }
  }
  // Só o jogador que importou o original pode exportá-lo pelo painel.
  function baixar(blob,nome) {
    const link=document.createElement('a'), u=URL.createObjectURL(blob);
    link.href=u; link.download=nome; document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(u),30000);
  }
  async function duracao(file) {
    if(file.size<32) throw Error('Esse arquivo está vazio.');
    if(file.size>MIDIA5J.LIMITE) throw Error('Essa música passa de 20 MB. Use uma menor, em MP3 ou M4A.');
    if(!MIDIA5J.tipo(new Uint8Array(await file.slice(0,64).arrayBuffer()))) throw Error('Esse arquivo não é música. Use MP3, M4A, MP4, WAV, OGG, FLAC ou WEBM.');
    const a=new Audio(), url=URL.createObjectURL(file);
    try {
      return await new Promise((resolve,reject)=>{
        const falha=()=>reject(Error('Arquivo incompatível ou com mais de 15 minutos.'));
        const t=setTimeout(falha,12000);
        a.onloadedmetadata=()=>{clearTimeout(t); a.duration>=.5 && a.duration<=900?resolve(a.duration):falha();};
        a.onerror=()=>{clearTimeout(t);falha();};
        a.preload='metadata'; a.src=url;
      });
    } finally { a.removeAttribute('src'); URL.revokeObjectURL(url); }
  }
  // ---------- música grande ou em formato que o servidor não lê: vira Opus dentro de um Ogg, aqui no aparelho ----------
  const ENTRADA=100*1024*1024;
  const CRC=Uint32Array.from({length:256},(_,i)=>{let c=i<<24;for(let k=0;k<8;k++) c=c&0x80000000?(c<<1)^0x04c11db7:c<<1;return c>>>0;});
  function pagina(pacotes,granulo,serie,ordem,tipo) {
    const lados=[]; for(const p of pacotes) { for(let n=p.length;n>=255;n-=255) lados.push(255); lados.push(p.length%255); }
    const b=new Uint8Array(27+lados.length+pacotes.reduce((a,p)=>a+p.length,0)), v=new DataView(b.buffer);
    b.set([79,103,103,83,0,tipo]); v.setBigUint64(6,BigInt(granulo),true); v.setUint32(14,serie,true); v.setUint32(18,ordem,true); b[26]=lados.length; b.set(lados,27);
    let o=27+lados.length; for(const p of pacotes) { b.set(p,o); o+=p.length; }
    let c=0; for(const x of b) c=((c<<8)^CRC[(c>>>24)^x])>>>0;
    v.setUint32(22,c,true); return b;
  }
  function ogg(pacotes,cabeca,amostras) {
    const serie=Math.random()*4294967295>>>0, txt=t=>[...t].map(c=>c.charCodeAt(0));
    const pular=cabeca[10]|cabeca[11]<<8, fim=pular+amostras;
    const sai=[pagina([cabeca],0,serie,0,2),pagina([new Uint8Array([...txt('OpusTags'),2,0,0,0,...txt('5J'),0,0,0,0])],0,serie,1,0)];
    for(let i=0;i<pacotes.length;i+=50) {
      const ultimo=i+50>=pacotes.length, grupo=pacotes.slice(i,i+50);
      sai.push(pagina(grupo,ultimo?Math.min(fim,(i+grupo.length)*960):(i+50)*960,serie,sai.length,ultimo?4:0));
    }
    return sai;
  }
  async function converte(file,diz) {
    const cfg={codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:128000};
    if(!window.AudioEncoder || !(await AudioEncoder.isConfigSupported(cfg)).supported) throw Error('Este aparelho não consegue converter a música. Use MP3 ou M4A de até 20 MB.');
    diz('Preparando '+file.name+'…');
    let som;
    try { som=await new OfflineAudioContext(2,1,48000).decodeAudioData(await file.arrayBuffer()); }
    catch { throw Error('Não consegui ler o som desse arquivo. Tente MP3 ou M4A.'); }
    if(som.duration<.5||som.duration>900) throw Error('A música precisa ter até 15 minutos.');
    const pacotes=[]; let cabeca=null, falha=null;
    const enc=new AudioEncoder({
      output:(c,meta)=>{ const b=new Uint8Array(c.byteLength); c.copyTo(b); pacotes.push(b); const d=meta?.decoderConfig?.description; if(d&&!cabeca) cabeca=new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0)); },
      error:e=>falha=e});
    enc.configure(cfg);
    const L=som.getChannelData(0), R=som.getChannelData(Math.min(1,som.numberOfChannels-1)), total=som.length;
    for(let i=0;i<total&&!falha;i+=48000) {
      const n=Math.min(48000,total-i), dados=new Float32Array(n*2);
      dados.set(L.subarray(i,i+n)); dados.set(R.subarray(i,i+n),n);
      const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:dados});
      enc.encode(a); a.close();
      diz('Preparando '+file.name+'… '+Math.round(100*(i+n)/total)+'%');
      while(enc.encodeQueueSize>4&&!falha) await new Promise(r=>setTimeout(r,8));
    }
    if(!falha) await enc.flush().catch(e=>falha=e);
    if(enc.state!=='closed') enc.close();
    if(falha||!pacotes.length) throw Error('A conversão da música falhou. Tente MP3 ou M4A.');
    if(!cabeca||cabeca.length<19) cabeca=new Uint8Array([79,112,117,115,72,101,97,100,1,2,56,1,128,187,0,0,0,0,0]);
    const out=new File(ogg(pacotes,cabeca,total),file.name.replace(/\.[^.]*$/,'')+'.ogg',{type:'audio/ogg'});
    if(out.size>MIDIA5J.LIMITE) throw Error('Essa música é longa demais para o som do carro.');
    return {arq:out,d:som.duration};
  }
  // devolve o arquivo que o servidor aceita e a duração dele
  async function prepara(file,diz) {
    if(file.size<32) throw Error('Esse arquivo está vazio.');
    if(file.size>ENTRADA) throw Error('Esse arquivo passa de 100 MB.');
    const serve=file.size<=MIDIA5J.LIMITE&&MIDIA5J.tipo(new Uint8Array(await file.slice(0,64).arrayBuffer()));
    if(serve) try { return {arq:file,d:await duracao(file)}; } catch(e) { if(!window.AudioEncoder) throw e; }
    return converte(file,diz);
  }
  const pedir=(k,op,d)=>REDE.pede('multimidia',{k,op,...d});
  // ---------- Minhas músicas: o pendrive do jogador. Fica neste aparelho e vale em todo som que ele puder mexer ----------
  const CHEIO=600*1024*1024;
  let banco=null, minhas=[], lidas=false, toca5=null, enchendo=false;
  const conta=()=>String(JOGO.E?.cpf||'eu');
  const abreBanco=()=>banco||(banco=new Promise((ok,erro)=>{
    const q=indexedDB.open('5j-musicas',1);
    q.onupgradeneeded=()=>q.result.createObjectStore('m',{keyPath:'id',autoIncrement:true});
    q.onsuccess=()=>ok(q.result); q.onerror=()=>{banco=null;erro(Error('Este aparelho não deixou salvar músicas.'));};
  }));
  const faz=async(modo,f)=>{const b=await abreBanco();return new Promise((ok,erro)=>{const t=b.transaction('m',modo),q=f(t.objectStore('m'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>erro(Error('Sem espaço para salvar a música neste aparelho.'));});};
  async function leMinhas() { const l=await faz('readonly',o=>o.getAll()); minhas=l.filter(m=>m.c===conta()).map(({id,n,d,t,o,f})=>({id,n,d,t,o,f})); lidas=true; return minhas; }
  async function salva(file,diz) {
    await leMinhas();
    const ja=minhas.find(m=>(m.n===file.name||m.f===file.name)&&(m.o||m.t)===file.size); if(ja) return ja;
    const {arq,d}=await prepara(file,diz);
    if(minhas.reduce((a,m)=>a+m.t,0)+arq.size>CHEIO) throw Error('Minhas músicas está cheio. Remova alguma.');
    const id=await faz('readwrite',o=>o.add({c:conta(),n:arq.name,f:file.name,o:file.size,d,t:arq.size,dados:arq}));
    navigator.storage?.persist?.().catch(()=>{});
    await leMinhas(); return minhas.find(m=>m.id===id);
  }
  const renomeia=async(id,n)=>{ const m=await faz('readonly',o=>o.get(id)); if(m&&n) await faz('readwrite',o=>o.put({...m,n})); await leMinhas(); };
  async function arquivoDe(id) { const m=await faz('readonly',o=>o.get(id)); if(!m) throw Error('Essa música não está mais salva.'); return new File([m.dados],m.n); }
  const apaga=async id=>{ await faz('readwrite',o=>o.delete(id)); if(toca5) { const j=toca5.l.indexOf(id); if(j>=0) { toca5.l.splice(j,1); if(j<toca5.i%(toca5.l.length+1)) toca5.i--; } } await leMinhas(); };
  // tocar todas: a fila do carro tem seis vagas, então vai repondo sozinho, com a tela aberta ou fechada
  async function enche() {
    if(!toca5||enchendo) return;
    enchendo=true; const p=toca5;
    try {
      const a=await pedir(p.k,'ver');
      if(toca5!==p) return;
      if(!a.ok) { if(++p.erros>4) toca5=null; return; }
      p.erros=0;
      if(a.fila.length<2) { if(!p.l.length) { toca5=null; return; } const id=p.l[p.i%p.l.length]; await importa({k:p.k},await arquivoDe(id)); p.i++; }
    } catch(e) { if(++p.erros>4) { toca5=null; TELA.aviso(e.message,'mau'); } }
    finally { enchendo=false; }
  }
  setInterval(enche,5000);
  async function importa(s,file) {
    const d=await duracao(file);
    const r=await pedir(s.k,'enviar',{bytes:file.size,n:file.name,d});
    if(!r.ok) throw Error(r.msg);
    let fim;
    if(REDE.modo==='local') fim=REDE.nucleo.midia.recebe(r.token,new Uint8Array(await file.arrayBuffer()));
    else {
      const resp=await fetch(endereco(r.token),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file});
      if(!resp.headers.get('content-type')?.includes('application/json')) throw Error('O envio caiu no meio ('+resp.status+'). Tente de novo.');
      fim=await resp.json();
    }
    if(!fim.ok) throw Error(fim.msg);
    pasta.set(fim.importada,{k:s.k,file});
    while(pasta.size>18) pasta.delete(pasta.keys().next().value);
    if(sessao?.k===s.k) sessao.atualiza(fim);
  }
  const estilo=`
  #menu .mix5{--ac:#55ebc5;display:grid;gap:12px;color:#f1f6fa;background:#0d111a;border:1px solid #333d4e;border-radius:16px;padding:14px;text-align:left;min-width:0;font:14px system-ui}
  #menu .mix5 *{box-sizing:border-box;min-width:0}
  #menu .mix5 .frente{background:linear-gradient(120deg,#18333a,#151b2b 64%,#211c36);border:1px solid #354458;padding:14px;border-radius:12px}
  #menu .mix5 .meta,#menu .mix5 .trilha,#menu .mix5 label{display:flex;flex-direction:row;align-items:center;gap:9px;justify-content:space-between}
  #menu .mix5 .meta{letter-spacing:1.6px;color:var(--ac);font-size:10px;font-weight:800}
  #menu .mix5 [data-nome]{font-weight:720;font-size:18px;margin:10px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #menu .mix5 .grade{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  #menu .mix5 .dois{grid-template-columns:repeat(2,1fr)}
  #menu .mix5 small,#menu .mix5 output{color:#b1bfd5;font-size:12px;line-height:1.4}
  #menu .mix5 output{flex:0 0 46px;text-align:right;font-variant-numeric:tabular-nums}
  #menu .mix5 button,#menu .mix5 select{color:#ecf1ff;border:1px solid #38445b;background:#202938;font:600 13px system-ui;line-height:1.2;border-radius:9px;min-height:38px;cursor:pointer;padding:7px 9px;margin:0;white-space:normal}
  #menu .mix5 button:hover,#menu .mix5 button:focus-visible{border-color:var(--ac)}
  #menu .mix5 button:disabled{opacity:.45;cursor:default}
  #menu .mix5 button.main{background:var(--ac);color:#0b2825;border-color:transparent}
  #menu .mix5 .vermelho{color:#ffa19d}
  #menu .mix5 input[type=range]{flex:1;min-width:40px;width:100%;height:22px;padding:0;margin:0;accent-color:var(--ac);cursor:pointer;touch-action:pan-y}
  #menu .mix5 label>span{flex:0 0 65px}
  #menu .mix5 .trilha{border-top:1px solid #2c3749;padding:7px 0;font-size:13px}
  #menu .mix5 .trilha span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #menu .mix5 .trilha button{min-height:28px;font-size:12px}
  #menu .mix5 details{padding:10px;border:1px solid #374459;border-radius:11px}
  #menu .mix5 summary{cursor:pointer;font-weight:700;list-style:revert}
  #menu .mix5 .kit{display:grid;gap:9px;margin-top:10px}
  #menu .mix5 .kit select{flex:1;min-width:0}
  #menu .mix5 .kit input[type=color]{flex:1;min-width:65px;height:36px;border:1px solid #38445b;border-radius:8px;background:#202938;padding:4px;cursor:pointer}
  #menu .mix5 .cabine{border:1px solid #566174;border-radius:10px;padding:12px;box-shadow:inset 0 2px 12px #0a0b10,0 8px 0 #11141b;display:grid;place-content:center;gap:5px;max-width:100%}
  #menu .mix5 .horn{height:17px;width:30px;background:radial-gradient(ellipse,#050608 24%,#4c5260 27%,#181b21 58%,#07080b 66%);border:1px solid currentColor;border-radius:5px}
  #menu .mix5 .horns{display:flex;justify-content:center;flex-wrap:wrap;gap:4px;grid-column:1/-1}
  #menu .mix5 .previa{overflow:hidden;min-height:120px;padding:16px 8px 20px}
  #menu .mix5 .previa canvas{display:block;width:100%;height:210px;touch-action:pan-y;cursor:grab}
  #menu .mix5 .previa canvas:active{cursor:grabbing}
  #menu .mix5 .previa{display:flex;align-items:center;justify-content:center;min-height:60px;gap:6px;background:repeating-linear-gradient(45deg,#10131a,#10131a 2px,#151a21 2px,#151a21 4px);border-radius:8px;padding:8px}
  #menu .mix5 .previa i{border:2px solid currentColor;border-radius:100%;background:radial-gradient(circle,#20202a 18%,#06070b 23%,#3c4351 48%,#0a0b10 58%,#222631 68%,black 70%);box-shadow:0 0 9px #000}
  #menu .mix5 [data-info]{color:var(--ac);overflow-wrap:anywhere}
  #menu .mix5 canvas{width:100%;height:32px;display:block}
  #menu .mix5 [hidden]{display:none!important}
  @media(max-width:480px){#menu .mix5{padding:9px;gap:9px}#menu .mix5 .frente{padding:10px}#menu .mix5 button{font-size:12px;padding:6px}#menu .mix5 .grade{gap:4px}}
  `;
  const sliders=[['volume','Volume',0,100],['grave','Graves',-8,8],['agudo','Agudos',-8,8]];
  function html(p) {
    const escolha=(k,n,op)=>'<label><span>'+n+'</span><select data-kit="'+k+'">'+op.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label>';
    return `<style>${estilo}</style><section class="mix5">
      <div class="frente"><div class="meta">5J / AUDIO <span data-estado></span></div>
        <div data-nome>Sem faixa</div><canvas width="490" height="36" aria-hidden="true"></canvas>
        <input aria-label="Posição da faixa" data-tempo type="range" min="0" max="1" step=".1" value="0">
        <div class="meta"><span data-corrido>0:00</span><span data-duracao>0:00</span></div>
      </div>
      <div class="grade" style="grid-template-columns:repeat(4,1fr)"><button data-anterior>Anterior</button><button data-cmd="pausa">Pausar</button><button data-cmd="proxima">Próxima</button><button class="vermelho" data-cmd="parar">Limpar fila</button></div>
      <button class="main" data-importar>＋ Importar música</button>
      <input type="file" accept="audio/*,video/mp4,video/webm,.mp3,.m4a,.mp4,.aac,.ogg,.opus,.wav,.flac,.webm" multiple hidden data-arquivos>
      <small data-info role="status"></small>
      <div class="meta">MINHAS MÚSICAS <span data-salvas></span></div>
      <div class="grade dois"><button class="main" data-todas>▶ Tocar todas</button><button data-mistura>Aleatório</button></div>
      <div data-minhas style="max-height:230px;overflow:auto"></div>
      ${sliders.map(([k,n,de,ate])=>'<label><span>'+n+'</span><input type="range" data-som="'+k+'" min="'+de+'" max="'+ate+'"><output></output></label>').join('')}
      <details data-equalizador><summary>Equalizador</summary><div class="kit">
        <label><span>Pronto</span><select data-predef><option value="">Do meu jeito</option>${PREDEF.map((x,i)=>'<option value="'+i+'">'+x[0]+'</option>').join('')}</select></label>
        ${FAIXAS.map((f,i)=>'<label><span>'+(f<1000?f+' Hz':f/1000+' kHz')+'</span><input type="range" data-eq="'+i+'" min="-8" max="8" value="0"><output></output></label>').join('')}
        <label><span>Reforço</span><select data-reforco>${['Sem reforço de grave','Grave +','Grave ++','Grave +++'].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select></label>
      </div></details>
      ${p?`<details data-caixa><summary>Caixa de som · ${p.nome}</summary><div class="kit">
        <div class="previa" aria-hidden="true"></div><small data-medida></small>
        ${escolha('pol','Falante',[8,10,12,15,18].filter(n=>n<=p.max).map(n=>[n,n+' polegadas']))}
        ${escolha('qtd','Unidades',[1,2,3,4,5,6,7,8].filter(n=>n<=p.col*2).map(n=>[n,n+' × woofer']))}
        ${escolha('cornetas','Cornetas',Array.from({length:7},(_,i)=>[i,i?i+' × corneta':'Sem cornetas']))}
        ${escolha('tweeters','Tweeters',[[0,'Sem tweeters'],[2,'1 par'],[4,'2 pares']])}
        ${escolha('modulo','Potência',MIDIA5J.modulos.map((s,i)=>[i,s]))}
        ${escolha('modoLed','Luz LED',MIDIA5J.modosLed.map((s,i)=>[i,s]))}
        ${escolha('modelo','Modelo',[[1,MIDIA5J.modelos[1]],[2,MIDIA5J.modelos[2]]])}
        ${escolha('arranjo','Fileiras de graves',['Automática','Uma fileira','Empilhados','1 por fileira','2 por fileira','3 por fileira','4 por fileira','5 por fileira','6 por fileira'].map((x,i)=>[i,x]))}
        ${escolha('posCorn','Posição da corneteira',['Automática','Em cima','Lateral esquerda','Lateral direita'].map((x,i)=>[i,x]))}
        ${escolha('arranjoCorn','Fileiras de cornetas',['Automática','Uma fileira','Empilhadas'].map((x,i)=>[i,x]))}
        ${escolha('largCaixa','Largura dos graves',['Automática','Compacta','Máxima disponível'].map((x,i)=>[i,x]))}
        ${escolha('largCorn','Largura da corneteira',['Automática','Compacta','Máxima disponível'].map((x,i)=>[i,x]))}
        ${escolha('texturaCorn','Acabamento corneteira',MIDIA5J.texturas.map((x,i)=>[i,x]))}
        <label><span>Cor da corneteira</span><input type="color" data-kit="pinturaCorn" value="#282a33"></label>
        ${escolha('falante','Tipo',MIDIA5J.falantes.map((s,i)=>[i,s]))}
        ${escolha('textura','Textura',MIDIA5J.texturas.map((s,i)=>[i,s]))}
        ${escolha('cor','LED pronto',['Menta','Laranja','Violeta','Ouro','Gelo','Preto'].map((s,i)=>[i,s]))}
        <label><span>Cor da caixa</span><input type="color" data-kit="pintura" value="#282a33"></label>
        <label><span>Cor do LED</span><input type="color" data-kit="led" value="#1bdac3"></label>
        <div class="grade dois"><button class="main" data-instalar>Instalar</button><button data-remover>Remover</button></div>
        <div class="grade dois"><button data-guardar>Guardar projeto</button><select data-projetos aria-label="Meus projetos"></select></div>
        <div class="grade dois"><button data-salvar>Exportar projeto</button><button data-abrir>Importar projeto</button></div>
        <input hidden type="file" accept=".json" data-projeto>
      </div></details>`:''}
      <div class="meta">FILA <span data-total></span></div><div data-fila></div>
      <small>Aceita MP3, M4A, MP4, WAV, OGG, FLAC e WEBM, até 100 MB e 15 min cada (o que passar de 20 MB é convertido aqui antes de enviar). O que você importa fica salvo neste aparelho e aparece em todo carro com som. Use apenas música que você pode compartilhar.</small>
    </section>`;
  }
  const mm=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  function monta(s,e,r,p,v) {
    const $=sel=>e.querySelector(sel), todos=sel=>[...e.querySelectorAll(sel)];
    const caixa=$('[data-caixa]'), arq=$('[data-arquivos]'), tempo=$('[data-tempo]'), info=$('[data-info]');
    const tela=$('canvas').getContext('2d'), faixa=$('[data-fila]');
    const barras=todos('[data-som]'), comandos=todos('[data-cmd]');
    let arrasta=false, marca=0, estado=null, lista='', envio=false, ocupado=false;
    s.aviso=t=>{ info.textContent=t; };
    function desenha() {
      if(!estado) return;
      const o=ativos.get(s.k), d=estado.fila[0]?.d||0;
      const n=Math.min(d,estado.tempo+(estado.pausa?0:agora()-marca));
      if(!arrasta) tempo.value=n;
      $('[data-corrido]').textContent=mm(+tempo.value);
      tela.clearRect(0,0,490,36);
      for(let i=0;i<70;i++) {
        const h=Math.max(2,((o && !o.a.paused?o.bins[Math.floor(i*16/70)]:0)||0)/255*35);
        tela.fillStyle=d && i/70<=n/d?'#55ebc5':'#5a7189'; tela.fillRect(i*7,(36-h)/2,4,h);
      }
    }
    const faixasEq=todos('[data-eq]'), predef=$('[data-predef]'), reforco=$('[data-reforco]');
    const som=()=>({...Object.fromEntries(barras.map(x=>[x.dataset.som,+x.value])),eq:faixasEq.map(x=>+x.value),reforco:+reforco.value});
    const manda5=()=>acao('ajuste',som());
    for(const b of faixasEq) { b.oninput=()=>{predef.value='';mostraValores();}; b.onchange=manda5; }
    reforco.onchange=manda5;
    predef.onchange=()=>{ const x=PREDEF[predef.value]; if(!x) return; x[1].forEach((n,i)=>faixasEq[i].value=n); reforco.value=x[2]; mostraValores(); manda5(); };
    function mostraValores() {
      for(const b of faixasEq) b.nextElementSibling.textContent=b.value+' dB';
      for(const b of barras) b.nextElementSibling.textContent=b.value+(b.dataset.som==='volume'?'%':' dB');
    }
    s.atualiza=a=>{
      if(!a.ok) return s.aviso(a.msg);
      marca=agora(); estado=a;
      for(const [id,it] of pasta) if(it.k===s.k && !a.fila.some(q=>q.id===id)) pasta.delete(id);
      const f=a.fila[0], liberado=!p||a.caixa;
      $('[data-nome]').textContent=f?.n||(!liberado?'Monte sua caixa':'Escolha uma faixa');
      $('[data-estado]').textContent=f?(a.pausa?'PAUSA':'TOCANDO'):'EM ESPERA';
      $('[data-duracao]').textContent=mm(f?.d||0);
      $('[data-total]').textContent=a.fila.length+' / '+MIDIA5J.MAX;
      tempo.disabled=!f; tempo.max=f?.d||1;
      comandos.forEach(b=>b.disabled=!f); $('[data-anterior]').disabled=!f;
      comandos[0].textContent=a.pausa?'Retomar':'Pausar';
      $('[data-importar]').disabled=envio;
      for(const b of barras) {
        b.disabled=!f&&!a.caixa;
        if(document.activeElement!==b) b.value=a.ajuste[b.dataset.som];
      }
      for(const b of [...faixasEq,predef,reforco]) {
        b.disabled=!f&&!a.caixa;
        if(b.dataset.eq!==undefined && document.activeElement!==b) b.value=a.ajuste.eq?.[+b.dataset.eq]||0;
      }
      if(document.activeElement!==reforco) reforco.value=a.ajuste.reforco||0;
      mostraValores();
      if(p) { $('[data-remover]').disabled=!a.caixa; $('[data-instalar]').textContent=a.caixa?'Aplicar':'Instalar'; }
      const chave=JSON.stringify(a.fila);
      if(chave!==lista) {
        lista=chave; faixa.replaceChildren();
        a.fila.forEach((q,i)=>{
          const l=document.createElement('div'), nome=document.createElement('span');
          l.className='trilha'; nome.textContent=(i?i+1+' · ':'▶ ')+q.n;
          l.append(nome,mm(q.d));
          const file=pasta.get(q.id)?.file;
          if(file) {
            const b=document.createElement('button'); b.textContent='Exportar'; b.onclick=()=>baixar(file,file.name); l.append(b);
          }
          faixa.append(l);
        });
      }
      desenha();
    };
    async function acao(op,d={}) {
      if(op==='parar') toca5=null;
      if(ocupado || sessao!==s) return;
      ocupado=true;
      try {
        const a=await pedir(s.k,op,{faixa:estado?.faixa,...d});
        if(sessao!==s) return;
        if(!a.ok) { s.aviso(a.msg); return; }
        s.atualiza(a);
        if(op==='caixa') { caixa.open=!a.caixa; s.aviso(a.caixa?'Caixa instalada. Importe suas faixas.':'Caixa removida.'); }
      } finally { ocupado=false; }
    }
    comandos.forEach(b=>b.onclick=()=>acao(b.dataset.cmd));
    // na sequência, volta uma música; fora dela, recomeça a que está tocando
    $('[data-anterior]').onclick=async()=>{
      const p=toca5;
      if(!p||p.k!==s.k||!p.l.length||(estado?.tempo||0)+agora()-marca>4) return acao('buscar',{seg:0});
      if(enchendo) return;
      const atual=p.i-(estado?.fila.length||0); toca5=null;
      await acao('parar'); p.i=((atual-1)%p.l.length+p.l.length)%p.l.length; toca5=p; enche();
    };
    tempo.oninput=()=>arrasta=true;
    tempo.onchange=()=>{arrasta=false; acao('buscar',{seg:+tempo.value});};
    for(const b of barras) {
      b.oninput=mostraValores;
      b.onchange=manda5;
    }
    const liberado=()=>!p||estado?.caixa;
    function lista5() {
      const el=$('[data-minhas]'); el.replaceChildren();
      $('[data-salvas]').textContent=minhas.length+' · '+Math.round(minhas.reduce((a,m)=>a+m.t,0)/1048576)+' MB';
      for(const b of todos('[data-todas],[data-mistura]')) b.disabled=!minhas.length;
      if(!minhas.length) { el.textContent='Nada salvo ainda. Importe uma vez e ela fica aqui.'; return; }
      for(const m of minhas) {
        const l=document.createElement('div'),n=document.createElement('span'),t=document.createElement('button'),x=document.createElement('button');
        l.className='trilha'; n.textContent=m.n; t.textContent='Tocar'; x.textContent='Remover'; x.className='vermelho';
        const r=document.createElement('button'); r.textContent='Nome'; r.title='Renomear';
        r.onclick=()=>{ const c=document.createElement('input'); c.value=m.n; c.maxLength=72; c.style.flex='1'; n.replaceWith(c); c.focus(); let foi=false; const ok=async()=>{ if(foi) return; foi=true; try { await renomeia(m.id,c.value.trim()); } catch(e) { s.aviso(e.message); } lista5(); }; c.onchange=c.onblur=ok; c.onkeydown=e=>{ e.stopPropagation(); if(e.key==='Enter') ok(); }; };
        t.onclick=()=>tocaJa(m.id); x.onclick=async()=>{ try { await apaga(m.id); } catch(e) { s.aviso(e.message); } lista5(); };
        l.append(n,mm(m.d),t,r,x); el.append(l);
      }
    }
    async function manda(file) { if((estado?.fila.length||0)>=MIDIA5J.MAX) throw Error('A fila do carro está cheia.'); await importa(s,file); }
    async function tocaJa(id) {
      if(envio) return; if(!liberado()) return s.aviso('Primeiro instale a caixa de som neste carro, aqui embaixo.');
      SOM.liga(); envio=true; toca5=null; s.aviso('Colocando a música no carro…');
      try { await manda(await arquivoDe(id)); s.aviso(estado.fila.length>1?'Entrou na fila.':'Tocando.'); } catch(e) { s.aviso(e.message); } finally { envio=false; }
    }
    async function todas(mistura) {
      if(!liberado()) return s.aviso('Primeiro instale a caixa de som neste carro, aqui embaixo.');
      SOM.liga(); const l=minhas.map(m=>m.id); if(mistura) for(let i=l.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; }
      toca5={k:s.k,l,i:0,erros:0}; s.aviso('Tocando suas músicas em sequência.'); enche();
    }
    $('[data-todas]').onclick=()=>todas(false); $('[data-mistura]').onclick=()=>todas(true);
    lista5(); leMinhas().then(lista5,e=>s.aviso(e.message));
    $('[data-importar]').onclick=()=>{SOM.liga();arq.click();};
    arq.onchange=async()=>{
      const itens=Array.from(arq.files); arq.value='';
      if(!itens.length || envio) return;
      envio=true; $('[data-importar]').disabled=true;
      const diz=(t,mau)=>{ s.aviso(t); if(sessao!==s) TELA.aviso(t,mau?'mau':'bom'); };
      let salvas=0; const ruins=[];
      try {
        for(const [i,file] of itens.entries()) {
          s.aviso('Salvando '+(i+1)+' de '+itens.length+' · '+file.name);
          let m; try { m=await salva(file,t=>s.aviso(t)); salvas++; } catch(err) { ruins.push(file.name+': '+(err.message||'falhou')); continue; }
          if(liberado() && (estado?.fila.length||0)<MIDIA5J.MAX) {
            s.aviso('Enviando '+(i+1)+' de '+itens.length+' · '+file.name);
            try { await importa(s,await arquivoDe(m.id)); } catch(err) { ruins.push(file.name+' ficou salva, mas não tocou: '+(err.message||'falhou')); }
          }
        }
        diz(ruins.length?ruins.join(' | '):salvas+(salvas>1?' músicas salvas':' música salva')+' em Minhas músicas.'+(liberado()?'':' Instale a caixa de som para tocar.'),ruins.length>0);
      } finally { envio=false; $('[data-importar]').disabled=false; lista5(); }
    };
    if(p) {
      const campos=todos('[data-kit]'), projeto=$('[data-projeto]');
      const config=()=>{
        const g=Object.fromEntries(campos.map(b=>[b.dataset.kit,b.type==='color'?b.value:+b.value]));
        return {...g,agudos:+(g.cornetas>0)};
      };
      // Prévia 3D da mesma malha instalada no carro. Sem loop de renderização:
      // redesenha só quando muda a configuração ou o usuário gira o gabinete.
      let preview3,mesh3,angulo=-.34,drag=null,previewFalhou=false;
      function descarte3() {
        if(mesh3){mesh3.parent?.remove(mesh3);for(const o of mesh3.children){o.geometry.dispose();o.material.dispose();}mesh3=null;}
      }
      s.limpaPrev=()=>{
        descarte3();
        if(preview3){preview3.renderer.dispose();preview3.renderer.forceContextLoss?.();preview3=null;}
      };
      function desenha3(el,a,g) {
        if(previewFalhou) return false;
        try {
          if(!preview3){
            const canvas=document.createElement('canvas'), renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
            renderer.setPixelRatio(Math.min(1.25,window.devicePixelRatio||1));renderer.setSize(360,210,false);
            const cena=new THREE.Scene(), camera=new THREE.PerspectiveCamera(37,360/210,.01,30);
            preview3={canvas,renderer,cena,camera};
            const render=()=>{ if(!mesh3)return;mesh3.rotation.y=angulo;renderer.render(cena,camera);};
            canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);};
            canvas.onpointermove=e=>{if(drag===null)return;angulo+=(e.clientX-drag)*.012;drag=e.clientX;render();};
            canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
            canvas.onwebglcontextlost=()=>{previewFalhou=true;};
          }
          descarte3();
          const p=preview3, kit=CAIXAS.fabrica({...a,base:0,z:0},g,false);
          mesh3=kit.obj;mesh3.position.set(0,-a.altura/2,-a.fundo/2);mesh3.rotation.y=angulo;p.cena.add(mesh3); if(mesh3.children[1]) CAIXAS.pinta(mesh3.children[1].material.color,g.modoLed,.35);
          const d=Math.max(a.largura*.80,a.altura,a.fundo)*2.25;
          p.camera.position.set(0,d*.23,-d);p.camera.lookAt(0,0,0);
          el.append(p.canvas);p.renderer.render(p.cena,p.camera);return true;
        } catch { s.limpaPrev();previewFalhou=true;return false; }
      }
      function previa() {
        const g=config(),el=$('.previa'),a=CAIXAS.medidas(v.m,v.cat,v.M,g);
        el.replaceChildren();el.style.color=g.led;
        if(!a){descarte3();$('[data-medida]').textContent='Não cabe mantendo '+g.pol+' polegadas. Altere a posição, fileiras ou quantidade.';$('[data-instalar]').disabled=true;return;}
        if(!desenha3(el,a,g)){
          const frente=document.createElement('div'),k=Math.min(280/a.largura,185/a.altura);
          Object.assign(frente.style,{position:'relative',width:a.largura*k+'px',height:a.altura*k+'px',flexShrink:'0'});el.append(frente);
          function gabinete(b,cor,list){
            const caixa=document.createElement('div');caixa.className='cabine';Object.assign(caixa.style,{position:'absolute',display:'block',width:b.w*k+'px',height:b.h*k+'px',left:(a.largura/2+b.x-b.w/2)*k+'px',bottom:b.y*k+'px',backgroundColor:cor,padding:'0',borderRadius:'3px',boxSizing:'border-box'});frente.append(caixa);
            for(const [o,t] of list){const f=document.createElement(t==='grave'?'i':'span');Object.assign(f.style,{position:'absolute',borderRadius:'50%',boxSizing:'border-box',transform:'translate(-50%,50%)',left:(o.x-b.x+b.w/2)*k+'px',bottom:(o.y-b.y)*k+'px',width:2*o.r*k+'px',height:2*o.r*k+'px'});if(t!=='grave')f.style.background='radial-gradient(circle,#060709 15%,#222326 35%,#68696a 66%,#202124 70%,#999 88%,#333 94%)';caixa.append(f);}
          }
          gabinete(a.grave,g.pintura,[...a.falantes.map(o=>[o,'grave']),...a.dutos.map(o=>[o,'duto'])]);
          if(a.corn)gabinete(a.corn,g.pinturaCorn,[...a.bocas.map(o=>[o,'corneta']),...a.tweeters.map(o=>[o,'tweeter'])]);
        }
        const cm=b=>[b.w,b.h,b.f].map(x=>Math.round(x*100)).join(' × ')+' cm';
        $('[data-medida]').textContent='Graves: '+g.pol+'″ ('+(a.d*100).toFixed(1)+' cm) • caixa '+cm(a.grave)+' • '+a.col+' por fileira, '+a.lin+' fileira(s)'+(a.corn?' • corneteira '+['','em cima','à esquerda','à direita'][a.pos]+': '+cm(a.corn):'')+' • alcance '+MIDIA5J.alcance(g)+' m';
        $('[data-instalar]').disabled=false;
      }
      function edita(g) { const n=MIDIA5J.normaliza(g);if(n.modelo!==1&&n.modelo!==2)n.modelo=n.modelo===3?1:2;for(const b of campos) b.value=n[b.dataset.kit];previa(); }
      edita(r.caixa||MIDIA5J.padraoCaixa(p));
      campos.forEach(b=>{b.oninput=()=>{if(b.dataset.kit==='cor') $('[data-kit=led]').value=MIDIA5J.cores[+b.value];
        if(b.dataset.kit==='qtd') {const g=config();if(g.arranjo===1&&!MIDIA5J.aceita(p,g)&&MIDIA5J.aceita(p,{...g,arranjo:0})){$('[data-kit=arranjo]').value=0;s.aviso('A caixa foi reorganizada em fileiras para manter os falantes no tamanho escolhido.');}}
        previa();};b.onchange=previa;});
      caixa.open=!r.caixa||!MIDIA5J.aceita(p,r.caixa);
      $('[data-instalar]').onclick=()=>acao('caixa',{g:config()});
      $('[data-remover]').onclick=()=>acao('caixa',{g:null});
      $('[data-salvar]').onclick=()=>baixar(new Blob([JSON.stringify(config())],{type:'application/json'}),'5J-caixa.json');
      $('[data-abrir]').onclick=()=>projeto.click();
      // projetos guardados neste aparelho, por conta: valem em qualquer carro em que couberem
      const CHAVE='5j-caixas-'+conta(), meus=$('[data-projetos]');
      const guardados=()=>{ try { const l=JSON.parse(localStorage.getItem(CHAVE)); return Array.isArray(l)?l:[]; } catch { return []; } };
      const mostraProjetos=()=>{ const l=guardados(); meus.replaceChildren(new Option(l.length?'Carregar projeto…':'Nenhum projeto guardado',''),...l.map((x,i)=>new Option(x.g?.modelo===4?x.n.replace(/Trio BH/gi,'Paredão'):x.n,i))); };
      $('[data-guardar]').onclick=()=>{
        const l=guardados(), g=config(), n=(l.length?+(/\d+$/.exec(l.at(-1).n)?.[0]||l.length):0)+1;
        l.push({n:g.qtd+'× '+g.pol+'" '+MIDIA5J.modelos[g.modelo]+' '+n,g}); while(l.length>8) l.shift();
        try { localStorage.setItem(CHAVE,JSON.stringify(l)); mostraProjetos(); s.aviso('Projeto guardado.'); } catch { s.aviso('Este aparelho não deixou guardar o projeto.'); }
      };
      meus.onchange=()=>{ const x=guardados()[meus.value]; meus.value=''; if(!x) return; if(!MIDIA5J.validaCampos(p,x.g)) return s.aviso('Este projeto usa componentes incompatíveis com o veículo.'); edita(x.g); s.aviso(MIDIA5J.aceita(p,x.g)?'Projeto carregado. Toque em Aplicar.':'Projeto carregado. Ajuste o encaixe antes de aplicar.'); };
      mostraProjetos();
      projeto.onchange=async()=>{
        const f=projeto.files[0]; projeto.value=''; if(!f) return;
        try {
          if(f.size>2048) throw Error();
          const g=JSON.parse(await f.text()); if(!MIDIA5J.validaCampos(p,g)) throw Error();
          edita(g); s.aviso(MIDIA5J.aceita(p,g)?'Projeto carregado. Confirme a instalação.':'Projeto carregado. Ajuste o encaixe antes de aplicar.');
        } catch { s.aviso('Projeto inválido ou incompatível com o carro.'); }
      };
    }
    s.atualiza(r); s.aviso(p&&!r.caixa?'Pare o veículo e escolha os falantes.':'O som acompanha a distância. Ajuste seu volume pessoal em Sons → Música.');
    s.anim=setInterval(desenha,100);
    s.refresh=setInterval(()=>{ if(!envio && !arrasta && !ocupado) acao('ver'); },2500);
  }
  async function abre(k,n,v) {
    SOM.liga();
    const r=await pedir(k,'ver');
    if(!r.ok) return TELA.resp(r);
    const p=v && MIDIA5J.perfil(v.m,v.cat);
    const s={k,cancelar:new AbortController()};
    TELA.menu({id:'mix5'+k,t:p?'Som automotivo':'Multimídia',sub:n,
      aoFechar:()=>{ clearInterval(s.anim); clearInterval(s.refresh); s.limpaPrev?.(); s.cancelar.abort(); if(sessao===s) sessao=null; },
      itens:[{html:html(p),liga:e=>{sessao=s;monta(s,e,r,p,v);}}]});
  }
  function item(v) {
    if(!v?.M || v.cat.classe!=='carro') return null;
    const c=JOGO.E?.cpf;
    if(!c || ![v.d.dono,v.d.operador].includes(c) && v.d.dono!=='serv:'+c) return null;
    return {n:'Som automotivo',d:v.d.caixa?'Multimídia e configuração':'Instalar caixa e escolher falantes',f:()=>abre('v:'+v.placa,v.cat.nome,v)};
  }
  return {abre,item,quadro,pulso,substitui,luzFesta};
})();
