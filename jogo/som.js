// Amostras e síntese Web Audio: passos, tiros, batidas, portas, cliques e avisos. Cada um sai pelo seu canal de volume (canais.js). Motor, buzina e sirene moram em ronco.js.
var SOM = (() => {
  let X = null, sai, fala, alvo, ruido, idS = ''; const K = {}, E = {}; // K: o ganho de cada canal. E: a entrada dos sons soltos, quando não é o próprio canal
  function liga() { if (X) { X.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; X = new A(); sai = g(CANAIS.ganho('geral')); const c = X.createDynamicsCompressor(); sai.connect(c); c.connect(X.destination); canais(); if (idS && X.setSinkId) X.setSinkId(idS).catch(() => { }); const b = X.createBuffer(1, X.sampleRate * 2, X.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b; }
  const g = v => { const k = X.createGain(); k.gain.value = v; return k; };
  // canais: todos caem no volume geral. Voz e rádio vão por fora do compressor, como sempre foram. Som solto de carro toca 40% mais baixo (pedido do dono); o do lugar e o do rádio entram já acertados para ficar na altura de antes com os volumes de fábrica
  const BAIXO = .6; function canais() { fala = g(CANAIS.ganho('geral')); fala.connect(X.destination); for (const k in CANAIS.C) if (k != 'geral') { K[k] = g(CANAIS.ganho(k)); K[k].connect(k == 'voz' || k == 'radio' ? fala : sai); } for (const [k, v] of [['veiculos', BAIXO], ['ambiente', 1.25], ['radio', 1.067] /* na 1.42 ele passava pelo compressor da saída, que levanta som baixo 1,52 vez */]) { E[k] = g(v); E[k].connect(K[k]); }
    // Um único limitador para os disparos, inclusive quando vários jogadores atiram juntos.
    const curva = new Float32Array(1025);
    for(let i=0;i<curva.length;i++){
      const x=i/512-1, a=Math.abs(x);
      curva[i]=Math.sign(x)*(a<.50?a:.50+.30*Math.tanh((a-.50)/.30));
    }
    const limite=X.createWaveShaper();
    limite.curve=curva;
    E.tiros=g(1);
    E.tiros.connect(limite);
    limite.connect(K.tiros);
    alvo = K.interface; }
  const entra = c => E[c] || K[c], acerta = c => { if (X) for (const q of c == 'geral' ? [sai, fala] : [K[c]]) q.gain.setTargetAtTime(CANAIS.ganho(c), X.currentTime, .015); };
  // muda um volume na hora, sem estalo, e já fica guardado
  function muda(c, v) { CANAIS.poe(c, v); acerta(c); }
  function chiado(t, d, f, q, v, tipo = 'bandpass', dest = alvo, f2) { const s = X.createBufferSource(); s.buffer = ruido; s.loop = true; const b = X.createBiquadFilter(); b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; const k = g(0); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .004); k.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(k); k.connect(dest); s.start(t, Math.random()); s.stop(t + d + .02); }
  function tom(t, d, f, v, tipo = 'sine', f2) { const o = X.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); const k = g(0); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .005); k.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(k); k.connect(alvo); o.start(t); o.stop(t + d + .02); }
  const al = (a, b) => a + Math.random() * (b - a);
  // passo em cada piso: 0 asfalto, 1 areia, 2 grama e terra, 3 madeira, 4 metal, 5 água, 6 piso duro e escada. Cada batida sai um pouco diferente da outra
  const PISO = [
    v => { const t = X.currentTime; chiado(t, al(.07, .10), al(400, 580), .8, .17 * v, 'lowpass'); chiado(t + .010, .04, al(2300, 3300), .7, .040 * v); if (Math.random() < .3) chiado(t + al(.03, .05), .05, al(3600, 4800), 1, .014 * v); },
    v => { const t = X.currentTime; chiado(t, al(.13, .18), al(700, 1000), .45, .085 * v, 'bandpass', alvo, 420); chiado(t + .03, al(.08, .12), al(2600, 3600), .4, .022 * v); },
    v => { const t = X.currentTime; chiado(t, .10, al(230, 330), .8, .20 * v, 'lowpass'); chiado(t + .008, al(.08, .13), al(2700, 4200), .5, .034 * v); chiado(t + al(.04, .07), .05, al(4200, 6000), .8, .014 * v); },
    v => { const t = X.currentTime; tom(t, .085, al(125, 170), .16 * v, 'triangle', 84); chiado(t, .05, al(700, 1000), 1, .13 * v, 'lowpass'); chiado(t + .006, .022, al(1900, 2500), 2, .05 * v); },
    v => { const t = X.currentTime, f = al(430, 560); tom(t, .13, f, .045 * v, 'triangle', f * .93); tom(t, .09, f * 2.35, .020 * v, 'sine'); chiado(t, .05, al(1500, 2100), 1.4, .13 * v); tom(t, .05, 120, .12 * v, 'sine', 70); },
    v => { const t = X.currentTime; chiado(t, al(.18, .26), al(1000, 1500), .5, .16 * v, 'bandpass', alvo, 380); for (let i = 0; i < 3; i++) tom(t + al(.03, .16), .05, al(500, 1100), .018 * v, 'sine', al(900, 1700)); },
    v => { const t = X.currentTime; chiado(t, .055, al(620, 820), .9, .16 * v, 'lowpass'); chiado(t + .004, .022, al(2100, 2900), 1.6, .070 * v); chiado(t + .055, .05, 900, .7, .022 * v, 'lowpass'); }];
  // batida da bala em cada chão, na mesma ordem dos passos. Pedra e asfalto às vezes devolvem a bala, que sai assobiando
  const PEDRA = v => { const t = X.currentTime; chiado(t, .030, al(3000, 4400), 1.1, .60 * v); chiado(t, .10, al(1200, 1700), .8, .34 * v, 'bandpass', alvo, 520); for (let i = 0; i < 3; i++) chiado(t + al(.05, .20), .020, al(3400, 5600), 3, .07 * v); if (Math.random() < .16) tom(t + .012, .30, al(2300, 3100), .055 * v, 'sine', al(700, 1000)); }, BATE = [
    PEDRA,
    v => { const t = X.currentTime; chiado(t, .12, 760, .6, .60 * v, 'lowpass', alvo, 210); chiado(t + .015, .15, al(2600, 3600), .4, .11 * v); },
    v => { const t = X.currentTime; chiado(t, .10, 440, .8, .80 * v, 'lowpass'); tom(t, .08, 118, .28 * v, 'sine', 58); chiado(t + .02, .09, 2700, .5, .06 * v); },
    v => { const t = X.currentTime; tom(t, .09, al(240, 330), .38 * v, 'triangle', 128); chiado(t, .04, 1900, 1.4, .42 * v); chiado(t + .03, .05, al(3000, 4200), 2.5, .10 * v); },
    v => { const t = X.currentTime, f = al(1500, 2300); tom(t, .24, f, .17 * v, 'triangle', f * .94); tom(t, .13, f * 2.37, .07 * v, 'sine'); chiado(t, .03, 4300, 1.6, .50 * v); },
    v => { const t = X.currentTime; chiado(t, .24, 1700, .5, .46 * v, 'bandpass', alvo, 420); tom(t + .04, .09, 380, .10 * v, 'sine', 900); },
    PEDRA];
  function amostra(nome,t,ganho,taxa=1,offset=0) {
    const b=globalThis.AMOSTRAS5J?.pega(X,nome);
    if (!b) return false;
    if (ganho<.0002) return true;
    const s=X.createBufferSource(), vol=g(ganho);
    s.buffer=b;
    s.playbackRate.value=taxa;
    s.connect(vol);
    vol.connect(alvo);
    s.start(t,offset);
    return true;
  }
  let passoAnterior=-1;
  const timbrePiso=[1,.84,1.07,.78,1.14,1,.96];
  function recarga(fase=1,arma='') {
    const t=X.currentTime, perfil=ARMAS5J.SOM_A[arma];
    const taxa=al(.96,1.04)*(perfil ? .58+perfil[5]/350 : 1);
    const som=['trava','carregador','ferro'][fase];
    if (!amostra(som,t,[.19,.29,.25][fase],taxa)) chiado(t,.08,2800,2,.25);
    if (fase===1) tom(t+.042,.085,153*taxa,.078,'sine',80);
  }
  const C5L = a => !!ARMAS5J.LUNETA[a]; // ferrolho dos rifles de precisão
  const S = { lataria: (v = 1) => { const t = X.currentTime; for (let i = 0; i < 4; i++) { chiado(t + i * al(.03, .06), .10, al(1400, 3000), 3, .16 * v); tom(t + i * .045, .16, al(180, 420), .10 * v, 'square', 90); } }, vidraca: (v = 1) => { const t = X.currentTime; chiado(t, .09, 6200, .8, .30 * v, 'highpass'); for (let i = 0; i < 9; i++) tom(t + .02 + Math.random() * .42, .05, al(3200, 7200), .035 * v * (1 - i / 12), 'sine'); }, raspa: (v = 1, d = .16) => { const t = X.currentTime; chiado(t, d, al(2200, 3600), 2.2, .09 * v); if (v > .45) tom(t, d * .8, al(1500, 2100), .012 * v, 'sawtooth'); }, raspaPlastico: (v = 1, d = .16) => { const t = X.currentTime; chiado(t, d, al(520, 950), 1.4, .13 * v); chiado(t + d * .2, d * .6, al(1400, 2000), 3, .04 * v); }, cone: (v = 1) => { const t = X.currentTime; tom(t, .10, al(150, 190), .10 * v, 'triangle'); chiado(t, .05, 900, 1.2, .14 * v); chiado(t + al(.10, .16), .04, 1500, 1.4, .05 * v); chiado(t + al(.24, .34), .05, 1300, 1.2, .03 * v); }, passo: (v = 1, p = 0, pe, vel=3) => {
      const aberto=pe=='chinelo'||pe=='slide', duro=pe=='bota'||pe=='sapato'||pe=='mocassim';
      const intensidade=v*(pe==='descalco'?.56:aberto?.74:duro?1.09:1);
      passoAnterior=(passoAnterior+1+Math.floor(Math.random()*3))%4;
      const taxa=timbrePiso[p]*al(.94,1.055)*(.91+.028*Math.min(8,vel));
      const tem=amostra((p===5?'agua':p===1||p===2?'terra':'sola')+passoAnterior,X.currentTime,
        intensidade*(duro?.32:.26),taxa);
      (PISO[p] || PISO[0])(intensidade*(tem?(p===3||p===4?.74:.36):1));
      // Segunda fase da passada: a ponta sai do chão antes no sprint.
      if (p!==5 && vel>1.5) {
        const f=[1410,750,3120,410,2200,0,1820][p] || 1100;
        const s=Math.min(1,vel/7), pisoSolto=p===1||p===2;
        chiado(X.currentTime+.112-.061*s,pisoSolto?.103:.049,f*al(.88,1.12),p===4?2:.74,
          (.018+.035*s)*v*(pe==='descalco'?.5:1),'bandpass',alvo,f*.58);
      }
      if (!pe || p==5) return;
      const t=X.currentTime, eco=p==6?1.2:1;
      if (aberto) chiado(t+.074-Math.min(7,vel)*.005,.055,al(1200,1900),1.3,.065*v*eco);
      else if (duro) tom(t,.068*eco,pe=='bota'?116:235,.082*v,'triangle',75);
      else if(pe!='descalco'&&p!=1&&p!=2) chiado(t+.016,.05,al(760,990),.8,.039*v);
    }, roupa: (v=1,tecido) => {
      const f=tecido=='casaco'?4700:tecido=='jeans'?1750:3200;
      chiado(X.currentTime,al(.09,.16),f*al(.91,1.14),.55,.019*v,'bandpass',alvo,f*.57);
    }, equip: (v = 1, tipo) => { const t = X.currentTime;
      if(tipo=='bolsa') tom(t,.09,al(190,235),.041*v,'triangle',85);
      if(tipo=='metal') tom(t+.02,.08,al(2900,3400),.014*v);
       chiado(t, .022, al(3000, 4400), 4, .035 * v); tom(t + al(.01, .03), .03, al(1500, 2300), .010 * v, 'triangle'); }, saca: () => { const t = X.currentTime; amostra('carregador',t,.13,al(1.09,1.15)); chiado(t, .10, 2400, .8, .06); chiado(t + .09, .03, 3100, 3, .16); tom(t + .10, .035, 1350, .05, 'triangle', 900); }, guarda: () => { const t = X.currentTime; chiado(t, .12, 1500, .8, .07); chiado(t + .08, .04, 900, 1.5, .10, 'lowpass'); }, puxa: (v = 1) => { const t = X.currentTime; chiado(t, .20, 520, .7, .16 * v, 'lowpass'); chiado(t + .05, .18, 2600, .5, .035 * v); }, respira: (v = 1, sai_ = 0) => { const t = X.currentTime; chiado(t, sai_ ? .42 : .34, sai_ ? 950 : 1500, .8, .050 * v, 'bandpass', alvo, sai_ ? 520 : 2100); }, gemido: (v = 1) => { const t = X.currentTime; tom(t, .22, 168, .07 * v, 'sawtooth', 118); chiado(t, .20, 700, 1.2, .09 * v, 'bandpass', alvo, 380); }, respingo: (v = 1) => { const t = X.currentTime; chiado(t, .55, 1300, .5, .30 * v, 'bandpass', alvo, 260); chiado(t + .06, .35, 3200, .6, .08 * v); }, bolha: (v = 1) => { for (let i = 0; i < 4; i++) tom(X.currentTime + i * al(.05, .09), .07, al(260, 520), .05 * v, 'sine', al(700, 1300)); }, pulo: () => { chiado(X.currentTime, .14, al(620, 780), .7, .12); chiado(X.currentTime + .02, .12, 3800, .5, .014); }, pouso: (v = 1, p = 0) => { chiado(X.currentTime, .20, 240, .8, .5 * v, 'lowpass'); tom(X.currentTime, .12, 90, .3 * v, 'sine', 50); if (p) (PISO[p] || PISO[0])(1.6 * v); }, porta: () => { chiado(X.currentTime, .05, 1800, 2, .18); chiado(X.currentTime + .02, .16, 260, 1, .5, 'lowpass'); }, trava: () => { tom(X.currentTime, .07, 1900, .10, 'square'); tom(X.currentTime + .12, .07, 1900, .10, 'square'); }, furou: (v = 1) => { const t = X.currentTime; chiado(t, .07, 900, .8, .75 * v, 'lowpass'); tom(t, .10, 150, .42 * v, 'triangle', 60); chiado(t + .03, 1.7, 5200, .9, .17 * v, 'bandpass', alvo, 2600); chiado(t + .03, 1.2, 8200, .8, .07 * v, 'highpass'); }, murcho: (v = 1) => { const t = X.currentTime; tom(t, .07, 74 + Math.random() * 10, .30 * v, 'triangle', 44); chiado(t, .05, 420, .9, .20 * v, 'lowpass'); }, batida: (v = 1, massa = 1) => {
      if (v>.28 && amostra('batida',X.currentTime,Math.min(.84,v*.82),al(.92,1.06)*Math.sqrt(massa))) {
        tom(X.currentTime,.17,99*massa,.22*v,'sine',39);
        return;
      }
      chiado(X.currentTime, .5, 900*massa, .5, Math.min(1, .9 * v), 'lowpass', alvo, 120); chiado(X.currentTime + .03, .35, 3400, 1.2, .25 * v); tom(X.currentTime, .22, 110*massa, .5 * v, 'triangle', 40*massa); tom(X.currentTime, .30, 58, .55 * v, 'sine', 32); }, vidroEletrico: (v=1,sobe=false)=>{
      const t=X.currentTime;
      tom(t,.46,sobe?182:242,.062*v,'triangle',sobe?258:158);
      chiado(t,.42,630,1.3,.10*v,'bandpass',alvo,385);
      tom(t+.36,.06,125,.11*v,'triangle',66);
    }, clique: () => tom(X.currentTime, .04, 880, .05, 'triangle'), aviso: () => { tom(X.currentTime, .10, 740, .07, 'triangle'); tom(X.currentTime + .09, .16, 990, .07, 'triangle'); }, erro: () => tom(X.currentTime, .16, 210, .10, 'square', 160), dinheiro: () => { tom(X.currentTime, .08, 1320, .08, 'triangle'); tom(X.currentTime + .07, .18, 1760, .08, 'triangle'); }, msg: () => { tom(X.currentTime, .12, 1050, .09); tom(X.currentTime + .13, .18, 1400, .09); }, tiro: (v=1,arma='',d=0) => {
      const t=X.currentTime;
      if (arma==='spray') {
        chiado(t,.035,1800,2,.20*v);
        chiado(t+.012,.39,6100,.6,.22*v,'bandpass',alvo,3100);
        return;
      }
      if (arma==='choque') {
        for (let i=0;i<4;i++) {
          const a=t+i*.048;
          chiado(a,.027,4700,.75,.43*v,'highpass');
          tom(a,.033,al(960,1080),.12*v,'square',140);
        }
        return;
      }
      const perfil=ARMAS5J.SOM_A[arma] || ARMAS5J.SOM_A.pistola;
      if (!perfil || !globalThis.AMOSTRAS5J) {
        chiado(t,.16,2850,.65,.75*v,'lowpass',alvo,245);
        tom(t,.12,142,.33*v,'triangle',52);
        return;
      }
      const [som,taxa,forca,ataque,pico,grave,eco,ret]=perfil;
      const fechado=globalThis.MORADA?.dentro || globalThis.SALAS?.dentro;
      const perto=Math.max(0,1-d/62), variacao=al(.971,1.029);
      const ganho=v*al(.94,1.03);
      // As camadas passam pelo mesmo posicionamento 3D e controle de tiros.
      amostra(som,t,forca*ganho,taxa*variacao);
      if (perto>0) amostra(ataque,t+.001,pico*ganho*perto,variacao*al(.91,1.05));
      tom(t+.006,.083+eco,grave*variacao,forca*.35*ganho,'sine',grave*.38);
      if (d<36) {
        if (C5L(arma)) amostra('ferro',t+ret,.136*ganho,variacao*.84);
        else if (ret>.06) amostra('trava',t+ret,.066*ganho,variacao*1.14);
      }
      if (fechado && d<45) {
        amostra('curta',t+.028,.14*ganho,.72);
        chiado(t+.041,.205,1570,.7,.16*ganho,'bandpass',alvo,405);
      } else if (eco>.055 || d>20) {
        amostra('eco',t+al(.077,.105),ganho*eco*(1.15-.35*perto),variacao*(.71+grave/460),.018);
      }
    }, acerto: (v = 1) => { const t = X.currentTime + .045; if (v > 1.5) { tom(t, .07, 1250, .34, 'triangle', 900); tom(t + .085, .20, 1870, .30, 'triangle', 1800); chiado(t, .02, 3600, 1.5, .30); return; } chiado(t, .016, v > 1.2 ? 5600 : 4200, 1.6, .42); tom(t, .055, v > 1.2 ? 3100 : 2300, .34, 'triangle', v > 1.2 ? 2500 : 1700); if (v > 1.2) tom(t + .05, .07, 3900, .20, 'triangle', 3300); }, bala: (v = 1, p = 6) => (BATE[p] || PEDRA)(v), corpo: (v = 1) => { const t = X.currentTime; chiado(t, .07, 620, .9, .75 * v, 'lowpass', alvo, 240); tom(t, .08, 155, .45 * v, 'sine', 66); chiado(t + .004, .028, 2500, 1.2, .20 * v); }, seco: () => { const t = X.currentTime; if(amostra('trava',t,.18,al(.89,1.08))) return; chiado(t, .014, 3600, 3, .95); tom(t, .035, 1250, .20, 'square', 700); chiado(t + .055, .02, 2100, 3, .40); }, coracao: (v = 1) => { const t = X.currentTime; tom(t, .13, 66, .85 * v, 'sine', 40); chiado(t, .05, 170, .8, .30 * v, 'lowpass'); tom(t + .19, .15, 56, .62 * v, 'sine', 34); }, lata: (v = 1) => { const t = X.currentTime; tom(t, .09, 1900 + Math.random() * 500, .16 * v, 'square', 900); chiado(t, .06, 3600, 3, .30 * v); }, vidro: (v = 1) => { const t = X.currentTime; chiado(t, .05, 5200, 2, .32 * v); for (let i = 0; i < 4; i++) tom(t + .02 + i * .022, .05, 3200 + Math.random() * 2600, .04 * v, 'triangle'); }, zunido: () => { const t = X.currentTime; chiado(t, .11, 5200, 5, .30, 'bandpass', alvo, 1700); }, soco: (v = 1, k = '') => { const t = X.currentTime, g = k == 'taco' || k == 'cassetete'; chiado(t, g ? .10 : .075, g ? 620 : 900, .9, .62 * v, 'lowpass', alvo, 230); tom(t, g ? .13 : .09, g ? 105 : 132, .55 * v, 'sine', g ? 46 : 58); chiado(t, .018, 2500, 1.4, .24 * v); if (g) tom(t, .06, k == 'taco' ? 410 : 560, .20 * v, 'triangle', 290); if (k == 'faca') chiado(t + .008, .09, 3600, 1.2, .26 * v, 'bandpass', alvo, 1300); }, golpe: (v = 1, k = '') => { if(k==='cassetete') { chiado(X.currentTime,.176,1140,2.8,.19*v,'bandpass',alvo,390); return; }
      if(k==='faca') tom(X.currentTime+.03,.074,2430,.023*v,'sine',1660);
      const g = k == 'taco'; chiado(X.currentTime, g ? .24 : .16, k == 'faca' ? 1700 : g ? 620 : 900, 1.4, (g ? .24 : .17) * v, 'bandpass', alvo, k == 'faca' ? 700 : 260); }, agua: () => chiado(X.currentTime, .4, 800, .5, .18, 'lowpass', alvo, 300), mar: () => chiado(X.currentTime, 2.4, 420, .4, .03, 'lowpass'), ficha: (v = 1) => { chiado(X.currentTime, .035, 5200, 3, .20 * v); tom(X.currentTime, .05, 2900, .05 * v, 'triangle', 2200); chiado(X.currentTime + .045, .03, 4300, 3, .12 * v); }, alavanca: () => { chiado(X.currentTime, .10, 700, 1, .30, 'lowpass'); tom(X.currentTime + .05, .10, 240, .12, 'triangle', 150); }, rolo: (v = 1) => { chiado(X.currentTime, .018, 2400, 2.5, .07 * v); }, trava2: () => { chiado(X.currentTime, .05, 900, 1, .32, 'lowpass'); tom(X.currentTime, .06, 330, .10, 'square', 180); }, ganhou: () => { [784, 988, 1175, 1568].forEach((f, i) => tom(X.currentTime + i * .075, .22, f, .09, 'triangle')); }, ganhouG: () => { for (let k = 0; k < 3; k++) [784, 988, 1175, 1568, 1976].forEach((f, i) => tom(X.currentTime + k * .42 + i * .07, .24, f, .09, 'triangle')); for (let i = 0; i < 16; i++) tom(X.currentTime + .2 + i * .07, .05, 2300 + Math.random() * 1400, .035, 'triangle'); }, jackpot: () => { for (let k = 0; k < 8; k++) [1046, 1318, 1568, 2093].forEach((f, i) => tom(X.currentTime + k * .32 + i * .06, .2, f, .09, 'square')); for (let i = 0; i < 60; i++) tom(X.currentTime + i * .045, .05, 2200 + Math.random() * 1700, .035, 'triangle'); }, perdeu: () => { tom(X.currentTime, .20, 330, .07, 'triangle', 262); tom(X.currentTime + .18, .30, 262, .07, 'triangle', 196); }, bolinha: (v = 1) => chiado(X.currentTime, .02, 3600 + Math.random() * 900, 4, .10 * v), catraca: (v = 1) => { chiado(X.currentTime, .022, 1900, 3, .30 * v); tom(X.currentTime, .025, 1300, .05 * v, 'square'); }, alarme: (v = 1) => { for (let i = 0; i < 9; i++) tom(X.currentTime + i * .28, .18, i % 2 ? 960 : 1260, .07 * v, 'square'); }, sirene: (v = 1) => { for (let i = 0; i < 6; i++) tom(X.currentTime + i * .34, .30, i % 2 ? 690 : 930, .08 * v, 'triangle'); }, carta: () => chiado(X.currentTime, .07, 3000, .8, .13, 'bandpass', alvo, 1500), /* mesas de pôquer e vinte e um: carta que desliza, carta que vira, fichas, dois toques na mesa e o aviso da sua vez */ cartaM: (v = 1) => chiado(X.currentTime, al(.055, .08), al(2700, 3500), .8, .075 * v, 'bandpass', alvo, 1500), viraM: (v = 1) => { const t = X.currentTime; chiado(t, .035, 3600, 1, .07 * v); chiado(t + .06, .022, 1700, 1.6, .09 * v); }, fichasM: (v = 1) => { const t = X.currentTime; for (let i = 0; i < 4; i++) { const a = t + i * al(.028, .05); chiado(a, .022, al(4300, 5600), 3.4, .075 * v * (1 - i * .16)); tom(a, .035, al(2500, 3100), .016 * v, 'triangle', 2100); } }, toqueM: (v = 1) => { const t = X.currentTime; for (const a of [0, .13]) { tom(t + a, .05, 165, .075 * v, 'sine', 105); chiado(t + a, .018, 700, 1.2, .05 * v, 'lowpass'); } }, vezM: (v = 1) => { const t = X.currentTime; tom(t, .16, 880, .045 * v, 'sine'); tom(t + .09, .22, 1174, .038 * v, 'sine'); }, trovao: () => chiado(X.currentTime, al(2.4, 3.4), al(130, 200), .4, .7, 'lowpass', alvo, 50),
    // elevador: motor subindo e o sino na chegada
    elevador: (v = 1) => { const t = X.currentTime, f = al(68, 80); tom(t, 1.5, f, .10 * v, 'triangle', f * 1.9); chiado(t, 1.5, al(300, 380), 1.2, .05 * v, 'bandpass', alvo, 700); tom(t + 1.55, .5, al(1180, 1230), .07 * v, 'sine'); tom(t + 1.55, .35, 1840, .025 * v, 'sine'); },
    // oficina: parafusadeira de ar em rajadas, metal batendo e a furadeira
    ferramenta: (v = 1) => { const t = X.currentTime; for (let r = 0; r < 3; r++) { const a = t + r * al(.34, .42); for (let i = 0; i < 7; i++) chiado(a + i * .028, .022, al(1900, 2600), 2.2, .20 * v); tom(a, .2, al(190, 230), .05 * v, 'square', 150); } tom(t + 1.3, .1, al(900, 1200), .08 * v, 'triangle', 700); chiado(t + 1.3, .05, 3800, 3, .14 * v); const f = al(420, 520); tom(t + 1.55, .55, f, .045 * v, 'sawtooth', f * 1.5); },
    // suspensão: pancada surda da mola e o rangido da volta
    suspensao: (v = 1) => { const t = X.currentTime; tom(t, .14, al(70, 92), .30 * v, 'sine', 42); chiado(t, .08, al(280, 360), .9, .24 * v, 'lowpass'); tom(t + .09, .12, al(520, 700), .020 * v, 'triangle', 340); } };
  // o mesmo som com outro nome, para sair por outro canal: recarga e bala no blindado (disparos), porta e chave de casa e carro sendo desmontado (ambiente), aparelho do rádio, celular, mochila e jogo da fechadura
  // telefone: o toque vem nota por nota (ligacao.js marca o tempo), para calar no instante em que a pessoa atende. chama(0) corta o tuuu de quem liga
  let tuu = null; const liso = (t, d, f, v) => { const o = X.createOscillator(), k = g(0); o.frequency.value = f; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .02); k.gain.setValueAtTime(v, t + d - .03); k.gain.linearRampToValueAtTime(0, t + d); o.connect(k); k.connect(alvo); o.start(t); o.stop(t + d + .02); return { o, k }; };
  Object.assign(S, { toque: (i = 0) => { const t = X.currentTime, f = [784, 988, 1175, 1568][i] || 784; tom(t, .22, f, .13, 'triangle'); tom(t, .15, f * 2, .03); }, chama: (on = 1) => { if (tuu) { try { tuu.k.gain.cancelScheduledValues(0); tuu.k.gain.setTargetAtTime(0, X.currentTime, .01); tuu.o.stop(X.currentTime + .06); } catch { } tuu = null; } if (on) tuu = liso(X.currentTime, 1, 425, .06); }, ocupa: () => { for (let i = 0; i < 4; i++) liso(X.currentTime + i * .5, .25, 425, .06); }, desliga: () => { const t = X.currentTime; tom(t, .10, 520, .09); tom(t + .12, .17, 390, .09); } });
  Object.assign(S, { pente: recarga, luneta: S.clique, blindado: S.trava, batePorta: S.porta, chave: S.trava, aparelho: S.equip, recado: S.msg, avisoC: S.aviso, teclaC: S.clique, foto: S.clique, mexe: S.equip, gazua: S.trava, desmonta: S.lata, lixa: S.raspa });
  const mudo = n => !CANAIS.V.geral || !CANAIS.V[CANAIS.de(n)]; // canal no zero: nem cria o som
  // há parede entre quem ouve e o som? usa o mesmo raio da câmera contra a física da cidade
  function tapado(x, y, z) { const C = globalThis.CAMERA, F = globalThis.MORADA?.dentro ? globalThis.MORADA.fis : globalThis.FISICA; if (!C?.raio || !F) return false; const dx = x - OUV.x, dy = y - OUV.y, dz = z - OUV.z, d = Math.hypot(dx, dy, dz); return d > 2.5 && d < 90 && C.raio(F, OUV.x, OUV.y, OUV.z, dx / d, dy / d, dz / d, d - .8, .02) < d - 1.6; }
  // eco: dentro de casa ou salão volta rápido e abafado; na rua só o som forte devolve uma vez, bem atrás
  let eco = null; const dentroDe = () => !!(globalThis.MORADA?.dentro || globalThis.SALAS?.dentro);
  function ecos() { if (eco || !X.createDelay) return eco; const faz = (tempos, volta, corte) => { const e = g(1), f = X.createBiquadFilter(), v = g(volta); f.type = 'lowpass'; f.frequency.value = corte; for (const t of tempos) { const a = X.createDelay(1); a.delayTime.value = t; e.connect(a); a.connect(f); } f.connect(sai); f.connect(v); for (const t of tempos) { const a = X.createDelay(1); a.delayTime.value = t * 1.31; v.connect(a); a.connect(f); } return e; }; return eco = { dentro: faz([.023, .041], .16, 2400), fora: faz([.19], .10, 1500) }; }
  const FORTE = { tiro: 1, batida: 1, trovao: 1 };
  function ecoa(no, n, forte) { const c = CANAIS.de(n), d = dentroDe(); if (!d && !forte || !['tiros', 'passos', 'veiculos', 'ambiente'].includes(c) || !ecos()) return; const k = g((d ? .30 : .09) * CANAIS.V[c]); no.connect(k); k.connect(d ? eco.dentro : eco.fora); }
  function toca(n, ...v) { if (!X || X.state != 'running' || mudo(n)) return; alvo = entra(CANAIS.de(n)); if (dentroDe() && X.createDelay) { const e = g(1); e.connect(alvo); ecoa(e, n); alvo = e; } try { S[n]?.(...v); } catch { } alvo = K.interface; }
  // som num lugar do mapa: mais baixo de longe, no lado certo do fone e abafado quando vem de trás
  const OUV = { x: 0, y: 0, z: 0, yaw: 0 }; function ouvinte(x, y, z, yaw) { OUV.x = x; OUV.y = y; OUV.z = z; OUV.yaw = yaw; }
  function onde(x, y, z, alc, n, ...v) { if (!X || X.state != 'running' || mudo(n)) return; const dx = x - OUV.x, dy = y - OUV.y, dz = z - OUV.z, d = Math.hypot(dx, dy, dz); if (d > alc) return; const at = Math.pow(1 - d / alc, 1.7) / (1 + d * .07), lado = d < .8 ? 0 : (dx * Math.cos(OUV.yaw) - dz * Math.sin(OUV.yaw)) / d, tras = d < .8 ? 0 : (dx * Math.sin(OUV.yaw) + dz * Math.cos(OUV.yaw)) / d, k = X.createGain(), lp = X.createBiquadFilter(); k.gain.value = at; lp.type = 'lowpass'; lp.frequency.value = Math.max(500, 15000 / (1 + d * .10) * (tras > 0 ? 1 - .5 * tras : 1)); if (tapado(x, y, z)) { k.gain.value = at * .5; lp.frequency.value = Math.min(lp.frequency.value, 620); } lp.connect(k); ecoa(k, n, FORTE[n]); if (X.createStereoPanner) { const p = X.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, lado * .9)); k.connect(p); p.connect(entra(CANAIS.de(n))); } else k.connect(entra(CANAIS.de(n))); alvo = lp; try { S[n]?.(...v); } catch { } alvo = K.interface; }
  // tiro dos outros: vem do rumo de quem atirou, e o volume é o que quem chama diz (tiro se ouve de muito mais longe que o resto)
  function rumo(x, y, z, n, ...v) { if (!X || X.state != 'running' || mudo(n)) return; const dx = x - OUV.x, dz = z - OUV.z, d = Math.hypot(dx, y - OUV.y, dz), lado = d < .8 ? 0 : (dx * Math.cos(OUV.yaw) - dz * Math.sin(OUV.yaw)) / d, tras = d < .8 ? 0 : (dx * Math.sin(OUV.yaw) + dz * Math.cos(OUV.yaw)) / d, lp = X.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(900, 18000 / (1 + d * .012) * (tras > 0 ? 1 - .55 * tras : 1)); if (tapado(x, y, z)) lp.frequency.value = Math.min(lp.frequency.value, 900); ecoa(lp, n, FORTE[n]); if (X.createStereoPanner) { const p = X.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, lado * .9)); lp.connect(p); p.connect(entra(CANAIS.de(n))); } else lp.connect(entra(CANAIS.de(n))); alvo = lp; try { S[n]?.(...v); } catch { } alvo = K.interface; }
  async function saida(id) { idS = id || ''; const A = window.AudioContext; if (!A || !('setSinkId' in A.prototype)) return !id; if (!X) return true; try { await X.setSinkId(idS); return true; } catch { return false; } }
  // um pedacinho do que cada controle comanda, tocado ao mexer nele no menu
  function exemplo(c) { liga(); if (!X || X.state != 'running') return; const t = X.currentTime; alvo = entra(c); try { ({ geral: () => toca('msg'), veiculos: () => toca('porta'), motores: () => RONCO.exemplo('motores'), buzinas: () => RONCO.exemplo('buzinas'), sirenes: () => RONCO.exemplo('sirenes'), tiros: () => toca('tiro', .6, 'pistola'), clima: () => { chiado(t, .9, 3000, .4, .14, 'highpass'); }, somauto: () => { tom(t, .24, 90, .6, 'sine', 40); tom(t + .22, .24, 90, .5, 'sine', 40); }, festas: () => { tom(t, .20, 150, .55, 'sine', 42); chiado(t + .18, .05, 8800, .8, .12, 'highpass'); }, escapamentos: () => RONCO.exemplo('escapamentos'), notificacoes: () => toca('aviso'), ambiente: () => { chiado(t, .9, 1100, .5, .16, 'bandpass', alvo, 300); chiado(t + .1, .8, 2600, .5, .04); }, passos: () => { toca('passo', 1, 0); }, musica: () => { tom(t, .20, 165, .6, 'sine', 45); [220, 277, 330].forEach(f => tom(t, .34, f, .10, 'triangle')); }, radio: () => { if (RADIO.ligado) RADIO.som('ini'); else tom(t, .10, 1320, .12); }, celular: () => toca('recado'), interface: () => toca('clique'),
    voz: () => { const o = X.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(116, t + .34); for (const [f, v] of [[680, .60], [1150, .34], [2500, .12]]) { const b = X.createBiquadFilter(), k = g(0); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 6; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .04); k.gain.setValueAtTime(v, t + .22); k.gain.linearRampToValueAtTime(0, t + .35); o.connect(b); b.connect(k); k.connect(K.voz); } o.start(t); o.stop(t + .37); } })[c]?.(); } catch { } }
  return { liga, toca, tapado, onde, rumo, ouvinte, OUV, S, trocaSaida: saida, muda, exemplo, BAIXO, canal: c => K[c], entra, vol: c => CANAIS.V[c], padrao() { CANAIS.padrao(); for (const c in CANAIS.C) acerta(c); }, get volume() { return CANAIS.V.geral; }, set volume(v) { muda('geral', v); }, get ctx() { return X; }, get saida() { return sai; }, get ruido() { return ruido; } };
})();
