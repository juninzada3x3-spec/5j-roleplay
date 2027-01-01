// Mesma mesa para o servidor e o modo solo. Os arquivos nunca entram no mundo salvo.
var MIDIA5J = (() => {
  const MB = 1024*1024, LIMITE = 20*MB, MAX = 6;
  const cores = ['#1bdac3','#fb8248','#9d87ff','#f3d474','#e6efff','#16181b'];
  const picapes = ['bravo','amazonas','bope_picape','gov_picape'];
  const altos = ['jacaranda','serrano','estancia','fortaleza','sangria','pm_suv','prf_suv','eb_jipe','gov_suv','combate','samu','tv_furgao'];
  function perfil(m,c) {
    if (c.classe !== 'carro') return null;
    if (picapes.includes(m) || c.cacamba) return {nome:'Paredão de caçamba',tipo:'picape',col:4,max:18};
    if (c.pesado || m==='onibus' || m.startsWith('caminhao_')) return {nome:'Módulo de cabine',tipo:'pesado',col:4,max:18};
    if (altos.includes(m)) return {nome:'Rack traseiro',tipo:'alto',col:3,max:15};
    if (['quimera','kitsune','relampago','vendaval','impeto','zumbi','cometa','raio'].includes(m))
      return {nome:'Caixa slim',tipo:'baixo',col:2,max:10};
    return {nome:'Caixa de porta-malas',tipo:'normal',col:2,max:15};
  }
  const modelos=['Compacta','Paredão','Horizontal','Rack premium'], texturas=['Carpete','Madeira','Courvin','Fibra de carbono','Metal escovado','Acrílico'], falantes=['Woofer','Subwoofer','Médio grave'];
  const hex=v=>typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
  const inteiro=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const normaliza=g=>({pol:g.pol,qtd:g.qtd,cor:g.cor,agudos:g.cornetas==null?g.agudos:+(g.cornetas>0),
    cornetas:g.cornetas??(g.agudos?2:0),modelo:g.modelo??0,textura:g.textura??0,falante:g.falante??0,
    pintura:g.pintura??'#282a33',led:g.led??cores[g.cor],
    tweeters:g.tweeters??0,modulo:g.modulo??0,modoLed:g.modoLed??1});
  const modulos=['Sem módulo','Módulo 800 W','Módulo 1600 W','Módulo 3200 W'], modosLed=['Fixo','No ritmo','Arco-íris','Apagado'];
  const aceita = (p,g) => !!p && !!g && [8,10,12,15,18].includes(g.pol) && g.pol<=p.max &&
    [1,2,3,4,5,6,7,8].includes(g.qtd) && g.qtd<=p.col*2 && inteiro(g.cor,cores.length) &&
    [0,1].includes(g.agudos) && (g.cornetas===undefined || inteiro(g.cornetas,7)) &&
    (g.modelo===undefined || inteiro(g.modelo,modelos.length)) &&
    (g.textura===undefined || inteiro(g.textura,texturas.length)) &&
    (g.falante===undefined || inteiro(g.falante,falantes.length)) &&
    (g.tweeters===undefined || [0,2,4].includes(g.tweeters)) &&
    (g.modulo===undefined || inteiro(g.modulo,modulos.length)) &&
    (g.modoLed===undefined || inteiro(g.modoLed,modosLed.length)) &&
    (g.pintura===undefined || hex(g.pintura)) && (g.led===undefined || hex(g.led));
  // Cones, módulo e tweeters projetam o som mais longe, sem elevar o volume interno. O teto evita incomodar a cidade.
  const alcance = g => g ? Math.min(90, 16 + g.pol + 5*g.qtd + 7*(g.modulo||0) + (g.tweeters||0)) : 0;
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
          if(!aceita(p,a.g)) return no('Essa combinação não cabe no veículo.');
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
        const eq=a.eq===undefined?undefined:a.eq, reforco=a.reforco;
        if(eq!==undefined && !(Array.isArray(eq)&&eq.length===5&&eq.every(n=>Number.isInteger(n)&&Math.abs(n)<=8)) || reforco!==undefined && !inteiro(reforco,4))
          return no('Ajuste fora do limite.');
        const antes=m?.ajuste||f.v?.caixa?.ajuste;
        const ajuste={volume,grave,agudo};
        if(eq||antes?.eq) ajuste.eq=[...(eq||antes.eq)];
        if(reforco!==undefined||antes?.reforco!==undefined) ajuste.reforco=reforco??antes.reforco;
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
        // paredão ligado abre a tampa, quando o carro deixa: parado, destrancado e com porta-malas
        if(f.p && f.v.caixa.modelo===1 && !['picape','pesado'].includes(f.p.tipo) && !f.v.tr && !f.v.malaAberta && Math.hypot(f.v.e?.vx||0,f.v.e?.vz||0)<=1) { f.v.malaAberta=1; mudaV(f.v); }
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
            peso:d/raio,placa:m.v?.placa,pol:m.v?.caixa?.pol,cornetas:m.v?.caixa ? normaliza(m.v.caixa).cornetas : undefined, modulo:m.v?.caixa?.modulo||0, tweeters:m.v?.caixa?.tweeters||0, mala:m.v?.malaAberta?1:0, fechada:!!(m.p&&m.p.tipo!=='picape'&&!m.v.malaAberta)});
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
  return {criar,perfil,cores,modelos,texturas,falantes,modulos,modosLed,alcance,normaliza,aceita,tipo,LIMITE,MAX};
})();
if(typeof module!=='undefined') module.exports=MIDIA5J;
