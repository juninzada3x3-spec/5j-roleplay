// Mesma mesa para o servidor e o modo solo. Os arquivos nunca entram no mundo salvo.
var MIDIA5J = (() => {
  const MB = 1024*1024, LIMITE = 20*MB, MAX = 6;
  const cores = ['#1bdac3','#fb8248','#9d87ff','#f3d474','#e6efff','#16181b'];
  const picapes = ['bravo','amazonas','bope_picape','gov_picape'];
  const altos = ['jacaranda','serrano','estancia','fortaleza','sangria','pm_suv','prf_suv','eb_jipe','gov_suv','combate','samu','tv_furgao'];
  // Medidas uteis dos modelos 3D, em metros: largura, altura, profundidade.
  // Geradas de M.bagagem (a partir do mesmo piso e teto usados pelo cliente).
  // O servidor nao precisa carregar malhas para rejeitar um projeto que nao cabe.
  const dimensoes={pinhal:[1.0384,.83,.1149],faisca:[1.0895,.82,.1149],aurora:[1.1024,.495,.485],jacaranda:[1.1664,.92,.1149],bravo:[1.3776,.94,1.475],zumbi:[1.1792,.4749,.445],relampago:[1.2432,.355,.365],imperador:[1.2047,.4949,.565],combate:[1.1792,.9999,.115],vila:[1.064,.505,.505],cordial:[1.128,.49,.4049],caicara:[1.1152,.865,.1149],nimbo:[1.1152,.8399,.1149],serrano:[1.1792,.94,.115],estancia:[1.2944,.9799,.115],fortaleza:[1.192,1.045,.1149],kitsune:[1.2047,.45,.625],raio:[1.2304,.433,.365],cometa:[1.2367,.405,.385],vendaval:[1.256,.375,.485],impeto:[1.2944,.3249,.825],gaivota:[1.1344,.768,.1149],amazonas:[1.4067,.895,1.385],quimera:[1.2816,.38,.565],sangria:[1.2688,.86,.245],taxi:[1.1024,.495,.485],onibus:[1.5508,.575,.615],caminhao_bau:[1.4887,.575,.6149],caminhao_tanque:[1.4887,.575,.6149],caminhao_fac:[1.4887,.575,.6149],caminhao_lixo:[1.4887,.575,.6149],caminhao_guincho:[1.4887,.575,.6149],caminhao_bomb:[1.4887,.575,.6149],pm_suv:[1.1664,.92,.1149],pc_sedan:[1.1024,.495,.485],prf_suv:[1.1664,.92,.1149],bope_picape:[1.3776,.94,1.475],samu:[1.1792,.9999,.115],eb_jipe:[1.192,1.045,.1149],tv_furgao:[1.1792,.9999,.115],tv_carro:[1.1664,.92,.1149],eb_caminhao:[1.4887,.575,.6149],gov_suv:[1.192,1.045,.1149],gov_seda:[1.2047,.4949,.565],gov_picape:[1.4067,.895,1.385]};
  function perfil(m,c) {
    if (c.classe !== 'carro' || !Object.hasOwn(dimensoes,m)) return null;
    const [largura,altura,profundidade]=dimensoes[m],base={col:3,max:15,espaco:{largura,altura,profundidade}};
    if (picapes.includes(m) || c.cacamba) return {...base,nome:'Paredão de caçamba',tipo:'picape'};
    if (c.pesado || m==='onibus' || m.startsWith('caminhao_')) return {...base,nome:'Módulo de cabine',tipo:'pesado'};
    if (altos.includes(m)) return {...base,nome:'Rack traseiro',tipo:'alto'};
    if (['quimera','kitsune','relampago','vendaval','impeto','zumbi','cometa','raio'].includes(m))
      return {...base,nome:'Caixa slim',tipo:'baixo'};
    return {...base,nome:'Caixa de porta-malas',tipo:'normal'};
  }
  const modelos=['Compacta','Paredão','Horizontal','Rack premium','Trio BH'], texturas=['Carpete','Madeira','Courvin','Fibra de carbono','Metal escovado'], falantes=['Woofer','Subwoofer','Médio grave'];
  const hex=v=>typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
  const inteiro=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const normaliza=g=>({pol:g.pol,qtd:g.qtd,cor:g.cor,agudos:g.cornetas==null?g.agudos:+(g.cornetas>0),
    cornetas:g.cornetas??(g.agudos?2:0),modelo:g.modelo??0,textura:g.textura??0,falante:g.falante??0,
    pintura:g.pintura??'#282a33',led:g.led??cores[g.cor],arranjo:g.arranjo??0,posCorn:g.posCorn??0,largCaixa:g.largCaixa??0,altCaixa:g.altCaixa??0});
  const validaCampos = (p,g) => !!p && !!g && [8,10,12,15].includes(g.pol) && g.pol<=p.max &&
    [1,2,3,4,5,6].includes(g.qtd) && g.qtd<=p.col*2 && inteiro(g.cor,cores.length) &&
    [0,1].includes(g.agudos) && (g.cornetas===undefined || inteiro(g.cornetas,7)) &&
    (g.modelo===undefined || inteiro(g.modelo,modelos.length)) &&
    (g.textura===undefined || inteiro(g.textura,texturas.length)) &&
    (g.falante===undefined || inteiro(g.falante,falantes.length)) &&
    (g.pintura===undefined || hex(g.pintura)) && (g.led===undefined || hex(g.led)) &&
    (g.arranjo===undefined || inteiro(g.arranjo,3)) && (g.posCorn===undefined || inteiro(g.posCorn,3)) &&
    (g.largCaixa===undefined || inteiro(g.largCaixa,3)) && (g.altCaixa===undefined || inteiro(g.altCaixa,3));
  // Um falante de 15" tem 38,1 cm SEMPRE. Testa alternativas de linhas,
  // colunas e posicao das cornetas, sem nenhuma escala de reducao.
  function layout(p,g,espaco=p?.espaco) {
    if(!validaCampos(p,g)||!espaco)return null;g=normaliza(g);
    const {largura:W,altura:H,profundidade:F}=espaco;
    if(![W,H,F].every(n=>Number.isFinite(n)&&n>0))return null;
    const bh=g.modelo===4,pick=p.tipo==='picape',trio=bh&&g.qtd===2&&g.cornetas===4&&g.posCorn===1&&g.arranjo===1;
    const preferida=g.modelo===2?g.qtd:g.modelo===1?Math.min(2,g.qtd):g.qtd<3?g.qtd:Math.ceil(g.qtd/2);
    const borda=.030,d=g.pol*.0254,p0=d+.028,px=.215,py=.216,cornetas=g.cornetas;
    const f0=pick?(bh||g.modelo===1?.48:.39):bh?.36:g.modelo===1?.35:g.modelo===3?.30:g.modelo===2?.22:.28;
    let melhor=null;
    for(let col=1;col<=g.qtd;col++){
      if((g.arranjo===1&&col!==g.qtd)||(g.arranjo===2&&g.qtd>1&&col===g.qtd))continue;
      const lin=Math.ceil(g.qtd/col),sw=col*p0+2*borda,sh=lin*p0+2*borda;
      for(let hc=cornetas?1:0;hc<=cornetas;hc++){
        if(trio&&hc!==4)continue;
        const hr=hc?Math.ceil(cornetas/hc):0,hw=hc*px,hh=hr*py;
        for(const lado of cornetas?[false,true]:[false]){
          if(cornetas&&((g.posCorn===1&&lado)||(g.posCorn===2&&!lado)))continue;
          const w0=lado?sw+hw+borda:Math.max(sw,hw+2*borda),h0=lado?Math.max(sh,hh+2*borda):sh+hh;
          if(w0>W+1e-7||h0>H+1e-7)continue;
          const nota=-.018*Math.abs(col-preferida)-.035*(lado?1:0)-.026*Math.max(0,hr-1)-.012*(w0/W+h0/H);
          if(!melhor||nota>melhor.nota)melhor={nota,col,lin,hornCols:hc,hornRows:hr,hw,hh,sw,sh,w0,h0,lado};
        }
      }
    }
    if(!melhor)return null;
    const {col,lin,hornCols,hornRows,sw,sh,hw,hh,w0,h0,lado}=melhor;
    const largura=g.largCaixa===1?w0:g.largCaixa===2?W:Math.min(W,Math.max(w0,W*(bh||g.modelo===1?.97:g.modelo===3?.92:g.modelo===2?.92:g.qtd===1?.65:.86)));
    const altura=g.altCaixa===1?h0:g.altCaixa===2?H:Math.min(H,Math.max(h0+(bh&&pick?.06:0),g.modelo===1?H*.90:0)),fundo=Math.min(f0,F);
    const dividido=!lado&&cornetas>0,divisao=dividido?altura-hh-borda*.5:altura;
    const passo=lado?p0:Math.max(p0,(largura-2*borda)/col);
    const falantesX=lado?-w0/2+sw/2:0,falantesY=(divisao-sh)/2;
    const cornetasX=lado?w0/2-hw/2:0,cornetasY=lado?(altura-hh)/2:divisao+(altura-divisao-hh)/2;
    const passoCornetaX=lado?px:hornCols?(largura-2*borda)/hornCols:0;
    const boca=.202,falantes=[],bocas=[],dutos=[];
    for(let j=0;j<lin;j++)for(let i=0,n=Math.min(col,g.qtd-j*col);i<n;i++)falantes.push({x:falantesX+(i-(n-1)/2)*passo,y:falantesY+borda+p0*(j+.5),r:d/2});
    for(let j=0;j<hornRows;j++)for(let i=0,n=Math.min(hornCols,cornetas-j*hornCols);i<n;i++)bocas.push({x:cornetasX+(i-(n-1)/2)*passoCornetaX,y:cornetasY+py*(j+.5),r:boca/2});
    const dd=.046;
    for(const x of [-(largura/2-dd-.025),largura/2-dd-.025,0]){
      const y=dd+.025;
      if(dutos.length===2||divisao<2*y||Math.abs(x)+dd>largura/2)continue;
      if([...falantes,...bocas,...dutos].every(o=>Math.hypot(x-o.x,y-o.y)>dd+o.r+.012))dutos.push({x,y,r:dd});
    }
    return {col,lin,d,passo,largura,altura,fundo,borda,dividido,divisao,lado,falantes,bocas,dutos,escala:1,
      falantesX,falantesY,cornetasX,cornetasY,passoCornetaX,corneta:py,hornCols,hornRows,agudos:cornetas,slim:fundo<f0-.005};
  }
  const aceita=(p,g)=>!!layout(p,g);
  const trioBH=p=>{
    const g={pol:15,qtd:2,cor:5,agudos:1,cornetas:4,modelo:4,textura:0,falante:0,pintura:'#343438',led:'#16181b',arranjo:1,posCorn:1};
    for(const pol of [15,12,10,8])if(aceita(p,{...g,pol}))return {...g,pol};
    return {...g,pol:8};
  };
  const padraoCaixa=p=>{const g=trioBH(p);if(aceita(p,g))return g;for(const pol of [15,12,10,8]){const q={...g,pol,cornetas:0,agudos:0,modelo:2,arranjo:0,posCorn:0};if(aceita(p,q))return q;}return g;};
  // Aumentar a área dos cones projeta o som mais longe, sem elevar o volume interno.
  const alcance = g => g ? 16 + g.pol + 5*g.qtd : 0;
  const padrao = () => ({volume:55,grave:0,agudo:0});
  function tipo(b) {
    const le = (p,t) => [...t].every((c,i)=>b[p+i]===c.charCodeAt(0));
    if (le(0,'RIFF') && le(8,'WAVE')) return 'audio/wav';
    if (le(0,'OggS') && (le(28,'OpusHead') || le(29,'vorbis'))) return 'audio/ogg';
    if (le(4,'ftyp')) return 'audio/mp4';
    if (le(0,'fLaC')) return 'audio/flac';
    if (b[0]===0x1a && b[1]===0x45 && b[2]===0xdf && b[3]===0xa3) return 'audio/webm';
    if (b[0]===255 && (b[1]&246)===240) return 'audio/aac';
    if (le(0,'ID3') || b[0]===255 && (b[1]&230)===226) return 'audio/mpeg';
    return '';
  }
  function criar(x, chave) {
    const {veics,C,on,pts,agora,ok,no,env,mudaV,txt,EM,E} = x;
    const mesas=new Map(), pendentes=new Map(), arquivos=new Map(), ouvindo=new Map();
    let seq=0, proximo=0;
    const id=()=>chave ? chave() : 'solo'+(++seq);
    const clubes = new Map([...pts.values()].filter(p=>p.t==='painel' && ['boate','cassino'].includes(p.k)).map(p=>[p.lugar,p]));
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
    function fonte(J,k) {
      if(!J?.p || J.caido || J.alg || J.p.preso || J.gelo || typeof k!=='string') return;
      const nome=k.slice(2);
      if(k.startsWith('p:')) {
        const q=pts.get(nome);
        if(q?.t!=='som' || dist(J,q)>5 || q.ilha!=null && E.imov['i'+q.ilha]?.dono && !x.donoIlha(J,q)) return;
        return {k,q,pos:q,raio:130};
      }
      if(k.startsWith('s:')) {
        const q=clubes.get(nome);
        if(!q || EM.dono(nome)!==J.p.cpf || dist(J,q)>3) return;
        const [a,y,z]=x.L.pontos[q.n].pos;
        return {k,q,pos:{x:a,y,z},raio:60,sala:nome};
      }
      const v=k.startsWith('v:') && Object.hasOwn(veics,nome) && veics[nome];
      if(!v || v.local!=='rua' || v.desm || v.teste) return;
      const c=C.veiculos[v.m];
      if(c.festa && dist(J,v)<=45 && (x.temChave(J,v) || x.papel(J)>=50)) return {k,pos:v,v,raio:130};
      const p=perfil(v.m,c);
      if(!p || v.dono!==J.p.cpf && !(v.org && v.quem===J.p.cpf && x.temChave(J,v)) &&
         v.dono!=='serv:'+J.p.cpf || J.vei!==v.placa && dist(J,v)>5 || J.vei && (J.vei!==v.placa || v.dir!==J.sid)) return;
      return {k,v,pos:v,p,raio:alcance(v.caixa)};
    }
    const tempo=(m,t)=>m.ponto+(m.pausa?0:Math.max(0,t-m.inicio)/1000);
    function luz(m,ligar) {
      if(m.p || m.sala) return;
      if(m.v) { m.v.festa=ligar?3:0; mudaV(m.v); }
      else x.luzes(m.q.n,ligar?3:0);
    }
    function limpar(k,apagar=true) {
      const m=mesas.get(k);
      if(m) {
        for(const f of m.fila) arquivos.delete(f.id);
        mesas.delete(k);
        if(apagar) luz(m,false);
      }
      for(const [a,p] of pendentes) if(p.k===k) pendentes.delete(a);
      proximo=0;
    }
    function avanca(m,t) {
      arquivos.delete(m.fila.shift().id);
      if(!m.fila.length) return limpar(m.k);
      m.inicio=t; m.ponto=0; m.pausa=false; proximo=0;
    }
    function situacao(f,t) {
      const m=mesas.get(f.k);
      return ok('',{faixa:m?.fila[0]?.id,fila:m?.fila.map(a=>({id:a.id,n:a.n,d:a.d}))||[],tempo:m?tempo(m,t):0,
        pausa:!!m?.pausa,ajuste:m?.ajuste||f.v?.caixa?.ajuste||padrao(),
        caixa:f.p?f.v.caixa||null:undefined});
    }
    function acao(J,a) {
      const f=fonte(J,a.k);
      if(!f) return no('Aproxime-se do som e confira sua permissão.');
      const {k,v,p}=f, t=agora(), m=mesas.get(k);
      if(a.op==='ver') return situacao(f,t);
      if(m && m.dj!==J && x.papel(J)<80 && !(f.sala || v?.dono===J.p.cpf)) return no('Outra pessoa está usando a mesa.');
      if(a.op==='caixa' && p) {
        if(Math.hypot(v.e?.vx||0,v.e?.vz||0)>1 && v.dir) return no('Pare o carro para modificar o som.');
        if(a.g===null) { limpar(k); delete v.caixa; }
        else {
          if(!aceita(p,a.g)) return no('Essa combinação não cabe no veículo sem reduzir os falantes. Mude o arranjo, o tamanho ou a quantidade.');
          v.caixa={...normaliza(a.g),ajuste:v.caixa?.ajuste||padrao()};
        }
        v.uso=t; mudaV(v);
      } else if(p && !v.caixa) return no('Instale a caixa de som primeiro.');
      else if(a.op==='enviar') {
        if(!Number.isInteger(a.bytes)||a.bytes<32||a.bytes>LIMITE||!Number.isFinite(a.d)||a.d<.5||a.d>900)
          return no('Use um áudio de até 20 MB e 15 minutos.');
        if((m?.fila.length||0)>=MAX) return no('A fila já tem seis faixas.');
        J.enviosSom=(J.enviosSom||[]).filter(i=>t-i<30000);
        if(J.enviosSom.length>=12) return no('Aguarde um instante antes do próximo arquivo.');
        let total=0, meu=0;
        for(const q of [...arquivos.values(),...pendentes.values()]) {
          if(q.dj===J && !q.dados) return no('Já há um envio em andamento.');
          total+=q.bytes; if(q.dj===J) meu+=q.bytes;
        }
        if(total+a.bytes>100*MB || meu+a.bytes>48*MB) return no('Limite de áudio atingido. Remova faixas da fila.');
        const token=id();
        J.enviosSom.push(t);
        pendentes.set(token,{k,dj:J,cpf:J.p.cpf,vence:t+90000,bytes:a.bytes,d:a.d,n:txt(a.n,72)||'Áudio'});
        return ok('',{token});
      } else if(a.op==='ajuste') {
        if(!m && !p) return no('Importe uma faixa primeiro.');
        const {volume,grave,agudo}=a;
        if(![volume,grave,agudo].every(Number.isInteger)||volume<0||volume>100||Math.abs(grave)>8||Math.abs(agudo)>8)
          return no('Ajuste fora do limite.');
        const ajuste={volume,grave,agudo};
        if(m) m.ajuste=ajuste;
        if(p) { v.caixa.ajuste=ajuste; mudaV(v); }
      } else if(a.op==='parar') limpar(k);
      else if(!m || a.faixa!==m.fila[0].id) return no('A faixa mudou. Atualize a mesa.');
      else if(a.op==='proxima') avanca(m,t);
      else if(a.op==='pausa') { m.ponto=tempo(m,t); m.inicio=t; m.pausa=!m.pausa; m.alterada=t; }
      else if(a.op==='buscar' && Number.isFinite(a.seg)) { m.ponto=Math.max(0,Math.min(a.seg,m.fila[0].d)); m.inicio=t; }
      else return no('Comando de som inválido.');
      proximo=0;
      return situacao(f,t);
    }
    function reserva(token) {
      const q=pendentes.get(token);
      if(!q || q.recebendo || q.vence<=agora()) return null;
      q.recebendo=true;
      return q.bytes;
    }
    function recebe(token,dados) {
      const q=pendentes.get(token), t=agora();
      pendentes.delete(token);
      if(!q || t>=q.vence || !dados || dados.length!==q.bytes || !tipo(dados)) return no('Envio expirado ou formato inválido.');
      const J=q.dj, f=fonte(J,q.k);
      let m=mesas.get(q.k);
      if(!f || on.get(J.sid)!==J || J.p.cpf!==q.cpf || f.p && !f.v.caixa || m && (m.dj!==J || m.fila.length>=MAX))
        return no('O acesso ao som mudou durante o envio.');
      if(!m) {
        m={...f,dj:J,cpf:q.cpf,fila:[],ajuste:f.v?.caixa?.ajuste||padrao(),inicio:t,ponto:0,pausa:false};
        mesas.set(q.k,m); luz(m,true);
      }
      const faixa={...q,dados,id:id(),tipo:tipo(dados)};
      arquivos.set(faixa.id,faixa); m.fila.push(faixa); proximo=0;
      if(f.p) f.v.uso=t;
      return {...situacao(f,t),importada:faixa.id};
    }
    function tique(t) {
      if(t<proximo) return;
      proximo=t+600;
      for(const [a,q] of pendentes) if(t>=q.vence) pendentes.delete(a);
      if(!mesas.size && !ouvindo.size) return;
      for(const m of mesas.values()) {
        const J=m.dj,v=m.v;
        if(m.p) m.raio=alcance(v.caixa);
        if(!J.p || J.p.cpf!==m.cpf || on.get(J.sid)!==J || dist(J,m.pos)>m.raio+35 ||
            (v && (veics[v.placa]!==v || v.local!=='rua' || v.desm || (m.p ? !v.caixa ||
             (v.dono!==m.cpf && v.quem!==m.cpf && v.dono!=='serv:'+m.cpf) : !x.temChave(J,v) && x.papel(J)<50))) ||
            (m.sala && EM.dono(m.sala)!==m.cpf) ||
            (m.q?.ilha!=null && E.imov['i'+m.q.ilha]?.dono && !x.donoIlha(J,m.q)) ||
            (m.pausa && t-m.alterada>600000)) { limpar(m.k); continue; }
        if(tempo(m,t)>=m.fila[0].d) avanca(m,t);
      }
      for(const J of on.values()) {
        if(!J.p || J.bot) continue;
        const l=[];
        for(const m of mesas.values()) {
          const {k,pos,raio,sala,ajuste}=m, d=dist(J,pos);
          if(d>raio+6) continue;
          const a=m.fila[0];
          l.push({k,x:pos.x,y:pos.y,z:pos.z,raio,sala,id:a.id,d:a.d,s:tempo(m,t),pausa:m.pausa,...ajuste,
            peso:d/raio,placa:m.v?.placa,pol:m.v?.caixa?.pol,cornetas:m.v?.caixa ? normaliza(m.v.caixa).cornetas : undefined, mala:m.v?.malaAberta?1:0, fechada:!!(m.p&&m.p.tipo!=='picape'&&!m.v.malaAberta)});
        }
        if(!l.length && !ouvindo.has(J)) continue;
        if(l.length) ouvindo.set(J,1); else ouvindo.delete(J);
        env(J,{t:'multimidia',l:l.sort((a,b)=>a.peso-b.peso).slice(0,3)});
      }
    }
    function sai(J) {
      ouvindo.delete(J);
      for(const m of mesas.values()) if(m.dj===J) limpar(m.k);
      for(const [a,q] of pendentes) if(q.dj===J) pendentes.delete(a);
    }
    return {acao,tique,sai,limpar,reserva,recebe,arquivo:k=>arquivos.get(k)};
  }
  return {criar,perfil,cores,modelos,texturas,falantes,normaliza,trioBH,padraoCaixa,layout,aceita,tipo,LIMITE,MAX};
})();
if(typeof module!=='undefined') module.exports=MIDIA5J;
