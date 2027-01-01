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
    const analise=x.createAnalyser(),g=x.createGain(),pan=x.createStereoPanner?.();
    g.gain.value=0; analise.fftSize=512; analise.smoothingTimeConstant=.45;
    const nodes=[x.createMediaElementSource(a),low,high,lp,analise,pan,g].filter(Boolean);
    nodes.reduce((a,b)=>{a.connect(b); return b;}).connect(SOM.canal(q.placa ? 'somauto' : 'festas'));
    const o={q,a,nodes,local,g,low,high,lp,analise,pan,bins:new Uint8Array(16),t:agora(),pulso:0};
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
      o.low.gain.setTargetAtTime(q.grave+((q.pol||10)-10)*.4,SOM.ctx.currentTime,.06);
      o.high.gain.setTargetAtTime(q.agudo+(q.cornetas===0?-4:0),SOM.ctx.currentTime,.06);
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
      const ganho=k*k*fade*(fora?.31:.76)*q.volume/100;
      o.g.gain.setTargetAtTime(ganho,t,.055);
      o.lp.frequency.setTargetAtTime(fora?640:1200+16500*k,t,.09);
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
    if(file.size<32 || file.size>MIDIA5J.LIMITE) throw Error('Escolha um áudio de até 12 MB.');
    if(!MIDIA5J.tipo(new Uint8Array(await file.slice(0,64).arrayBuffer()))) throw Error('Formato inválido. Use MP3, OGG ou WAV.');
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
  const pedir=(k,op,d)=>REDE.pede('multimidia',{k,op,...d});
  async function importa(s,file) {
    const d=await duracao(file);
    if(sessao!==s) return;
    const r=await pedir(s.k,'enviar',{bytes:file.size,n:file.name,d});
    if(!r.ok) throw Error(r.msg);
    let fim;
    if(REDE.modo==='local') fim=REDE.nucleo.midia.recebe(r.token,new Uint8Array(await file.arrayBuffer()));
    else {
      const resp=await fetch(endereco(r.token),{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file,signal:s.cancelar.signal});
      if(!resp.headers.get('content-type')?.includes('application/json')) throw Error('Envio interrompido. Confirme o tamanho e a conexão.');
      fim=await resp.json();
    }
    if(!fim.ok) throw Error(fim.msg);
    pasta.set(fim.importada,{k:s.k,file});
    while(pasta.size>18) pasta.delete(pasta.keys().next().value);
    if(sessao===s) s.atualiza(fim);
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
  #menu .mix5 .kit select{flex:1}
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
      <div class="grade"><button data-cmd="pausa">Pausar</button><button data-cmd="proxima">Próxima</button><button class="vermelho" data-cmd="parar">Limpar fila</button></div>
      <button class="main" data-importar>＋ Importar áudio</button>
      <input type="file" accept=".mp3,.ogg,.wav,audio/mpeg,audio/ogg,audio/wav" multiple hidden data-arquivos>
      <small data-info role="status"></small>
      ${sliders.map(([k,n,de,ate])=>'<label><span>'+n+'</span><input type="range" data-som="'+k+'" min="'+de+'" max="'+ate+'"><output></output></label>').join('')}
      ${p?`<details><summary>Caixa de som · ${p.nome}</summary><div class="kit">
        <div class="previa" aria-hidden="true"></div>
        ${escolha('pol','Falante',[8,10,12,15].filter(n=>n<=p.max).map(n=>[n,n+' polegadas']))}
        ${escolha('qtd','Unidades',[1,2,4,6].filter(n=>n<=p.col*2).map(n=>[n,n+' × woofer']))}
        ${escolha('agudos','Cornetas',[[1,'Com par de cornetas'],[0,'Só woofers']])}
        ${escolha('cor','Acabamento',['Menta','Laranja','Violeta','Ouro','Gelo','Preto'].map((s,i)=>[i,s]))}
        <div class="grade dois"><button class="main" data-instalar>Instalar</button><button data-remover>Remover</button></div>
        <div class="grade dois"><button data-salvar>Exportar projeto</button><button data-abrir>Importar projeto</button></div>
        <input hidden type="file" accept=".json" data-projeto>
      </div></details>`:''}
      <div class="meta">FILA <span data-total></span></div><div data-fila></div>
      <small>MP3, WAV ou OGG · 12 MB e 15 min por faixa · 32 MB por jogador. Use apenas áudio que você pode compartilhar. A fila é temporária e termina ao sair ou se afastar. Exporte seus originais antes de limpar.</small>
    </section>`;
  }
  const mm=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  function monta(s,e,r,p) {
    const $=sel=>e.querySelector(sel), todos=sel=>[...e.querySelectorAll(sel)];
    const caixa=$('details'), arq=$('[data-arquivos]'), tempo=$('[data-tempo]'), info=$('[data-info]');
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
    function mostraValores() {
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
      comandos.forEach(b=>b.disabled=!f);
      comandos[0].textContent=a.pausa?'Retomar':'Pausar';
      $('[data-importar]').disabled=!liberado||envio||a.fila.length>=MIDIA5J.MAX;
      for(const b of barras) {
        b.disabled=!f&&!a.caixa;
        if(document.activeElement!==b) b.value=a.ajuste[b.dataset.som];
      }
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
    tempo.oninput=()=>arrasta=true;
    tempo.onchange=()=>{arrasta=false; acao('buscar',{seg:+tempo.value});};
    for(const b of barras) {
      b.oninput=mostraValores;
      b.onchange=()=>acao('ajuste',Object.fromEntries(barras.map(x=>[x.dataset.som,+x.value])));
    }
    $('[data-importar]').onclick=()=>{SOM.liga();arq.click();};
    arq.onchange=async()=>{
      const itens=Array.from(arq.files); arq.value='';
      if(!itens.length || envio) return;
      if(itens.length+estado.fila.length>MIDIA5J.MAX) return s.aviso('A fila comporta até seis faixas.');
      envio=true; $('[data-importar]').disabled=true;
      try {
        for(const [i,file] of itens.entries()) {
          if(sessao!==s) return;
          s.aviso('Enviando '+(i+1)+' de '+itens.length+' · '+file.name);
          await importa(s,file);
        }
        s.aviso('Importação concluída.');
      } catch(err) { s.aviso(err.message||'Falha ao enviar.'); }
      finally { envio=false; $('[data-importar]').disabled=estado.fila.length>=MIDIA5J.MAX; }
    };
    if(p) {
      const campos=todos('[data-kit]'), projeto=$('[data-projeto]');
      const config=()=>Object.fromEntries(campos.map(b=>[b.dataset.kit,+b.value]));
      function previa() {
        const g=config(), el=$('.previa');
        el.replaceChildren(); el.style.color=MIDIA5J.cores[g.cor];
        el.style.display='grid'; el.style.gridTemplateColumns='repeat('+Math.min(g.qtd,g.qtd>2?g.qtd/2:2)+',max-content)';
        for(let i=0;i<g.qtd;i++) {
          const a=document.createElement('i'); a.style.width=a.style.height=(g.pol*3.2)+'px';el.append(a);
        }
      }
      function edita(g) { for(const b of campos) b.value=g[b.dataset.kit]; previa(); }
      edita(r.caixa||{pol:10,qtd:2,cor:0,agudos:1});
      campos.forEach(b=>b.onchange=previa);
      caixa.open=!r.caixa;
      $('[data-instalar]').onclick=()=>acao('caixa',{g:config()});
      $('[data-remover]').onclick=()=>acao('caixa',{g:null});
      $('[data-salvar]').onclick=()=>baixar(new Blob([JSON.stringify(config())],{type:'application/json'}),'5J-caixa.json');
      $('[data-abrir]').onclick=()=>projeto.click();
      projeto.onchange=async()=>{
        const f=projeto.files[0]; projeto.value=''; if(!f) return;
        try {
          if(f.size>2048) throw Error();
          const g=JSON.parse(await f.text()); if(!MIDIA5J.aceita(p,g)) throw Error();
          edita(g); s.aviso('Projeto carregado. Confirme a instalação.');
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
      aoFechar:()=>{ clearInterval(s.anim); clearInterval(s.refresh); s.cancelar.abort(); if(sessao===s) sessao=null; },
      itens:[{html:html(p),liga:e=>{sessao=s;monta(s,e,r,p);}}]});
  }
  function item(v) {
    if(!v || v.cat.classe!=='carro') return null;
    const c=JOGO.E?.cpf;
    if(!c || ![v.d.dono,v.d.operador].includes(c) && v.d.dono!=='serv:'+c) return null;
    return {n:'Som automotivo',d:v.d.caixa?'Multimídia e configuração':'Instalar caixa e escolher falantes',f:()=>abre('v:'+v.placa,v.cat.nome,v)};
  }
  return {abre,item,quadro,pulso,substitui,luzFesta};
})();
