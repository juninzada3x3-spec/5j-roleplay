// Som dos veículos: motor, escape, vento, pneu, buzina e sirene do seu carro e dos que estão por perto. Tudo feito na hora, sem arquivo de som.
// O motor é um pedacinho de giro desenhado estouro por estouro e tocado mais depressa ou mais devagar, com o giro, a marcha e o acelerador de verdade (direcao.js).
// Cada parte sai pelo seu canal de volume (canais.js), cai com a distância até sumir, fica abafada de longe e vem do lado certo no fone.
var RONCO = (() => {
  const { min, max, abs, hypot, sin, cos, exp, random, round, sqrt, tanh, sign, PI } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, al = (a, b) => a + random() * (b - a), apr = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
  // até onde se ouve cada parte, em metros; a distância em que ela já caiu pela metade; e quanto dela se ouve de longe (sirene se espalha pela cidade)
  const ALC = { motores: [90, 13, 0], escapamentos: [90, 13, 0], veiculos: [60, 10, 0], buzinas: [140, 12, .05], sirenes: [260, 13, .20] }, cai = (d, q) => (d = max(0, d)) < q[0] ? (1 - (d / q[0]) ** 2) ** 1.5 * ((1 - q[2]) / (1 + (d / q[1]) ** 1.5) + q[2] / (1 + d / q[0] * 2.8)) : 0;
  const MAXM = 5, MAXV = 8, JUNTOS = 1.35; // motores dos outros ao mesmo tempo; vozes no total, contando sirene de longe; vários juntos somam no máximo 1,35 vez o mais alto
  // b: nota parado (a de sempre). p: força de cada estouro da volta: desigual é o que dá o jeito do ronco. h: atraso de cada um. r: quanto o cano ressoa. s: chiado do estouro. f: abafado parado e o quanto abre com o giro
  // e: tom do escape em Hz. x: força do escape. v: volume. est: estala ao tirar o pé em giro alto. alc: alcance próprio. O v de cada um foi medido: uma acelerada inteira dá 0,6 da altura da 1.42
  const TIPO = {
    compacto: { b:36, p:[1,.74,.89], r:2.45, s:.13, f:[285,1850], e:143, x:.69, v:.76 },
    utilitario: { b:31, p:[1,.72,.85,.76], h:[0,.025,0,-.024], r:1.85, s:.21, f:[236,1330], e:94, x:1.08, v:.8, sopra:1 },
    mono: { b:32, p:[1,.69], h:[0,-.26], r:2.12, s:.18, f:[385,2120], e:162, x:.96, v:.73 },
    trilha: { b:38, p:[1,.54], h:[0,.23], r:2.08, s:.19, f:[420,2250], e:145, x:1.15, v:.76, est:1 },
    carro: { b: 40, p: [1, .80, .94, .74], r: 2.1, s: .10, f: [260, 1500], e: 118, x: .8, v: .81 },
    turbo: { b: 42, p: [1, .82, .95, .78], r: 2.2, s: .12, f: [280, 1700], e: 125, x: 1, v: .76, est: 1, sopra: 1 },
    // seis em linha turbo: estouros quase iguais (liso), assobio e o espirro da válvula ao tirar o pé (espirro)
    seis: { b: 39, p: [1, .90, .96, .88, .98, .92], r: 2.4, s: .09, f: [310, 2050], e: 134, x: 1.05, v: .72, est: 1, sopra: 1, espirro: 1 },
    v8: { b: 30, p: [1, .60, .92, 1.06, .52, .98, .70, .90], h: [0, .05, -.03, 0, .06, 0, -.04, .02], r: 1.7, s: .10, f: [300, 1500], e: 84, x: 1.3, v: .88, est: 1 },
    v12: { b: 50, p: [1, .93, .98, .91, .99, .95], r: 2.7, s: .06, f: [420, 2700], e: 168, x: .9, v: .61, est: 1 },
    superbike: { b: 74, p: [1, .90, .97, .86], r: 2.5, s: .07, f: [420, 2600], e: 230, x: .9, v: .57, est: 1 },
    bicilindro: { b: 40, p: [1, .82], h: [0, -.17], r: 1.8, s: .12, f: [300, 1500], e: 92, x: 1.2, v: .85 },
    moto: { b: 62, p: [1, .90], h: [0, .04], r: 2.3, s: .10, f: [320, 1900], e: 200, x: .8, v: .79 },
    pesado: { b: 26, p: [1, .88, .97, .84, 1.02, .90], r: 2.6, s: .30, f: [240, 1150], e: 72, x: 1.2, v: .79, alc: [110, 15, 0], sopra: 1 },
    barco: { b: 38, p: [1, .78, .92, .84], r: 1.8, s: .14, f: [260, 1300], e: 88, x: 1.1, v: .76, alc: [120, 15, 0] },
    jet: { b: 58, p: [1, .88], r: 2.2, s: .16, f: [280, 1700], e: 150, x: .9, v: .81 },
    heli: { b: 34, p: [1, .97, 1, .95], r: 3.2, s: .16, f: [300, 1500], e: 140, x: .5, v: .49, alc: [220, 20, .06], pas: 1 },
    eletrico: { b: 120, tom: [[1, .22], [2, .07], [4, .035], [9, .012]], f: [900, 2600], e: 400, x: 0, v: .30 }
  };
  let X = null, BUS = null; const ondas = new Map(), G = v => { const k = X.createGain(); k.gain.value = v; return k; }, F = (t, f, q = .7) => { const b = X.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; };
  // muda um valor devagar, e só quando ele mudou mesmo: carro parado não dá trabalho
  const P = q => { let a = NaN; return (v, t) => { if (abs(v - a) <= .004 * abs(a)) return; a = v; q.setTargetAtTime(v, X.currentTime, t); }; };
  // cada canal de veículo tem a saída do seu carro, a dos outros (que baixa quando são muitos) e um limitador só dele, antes do volume do menu
  function prepara() { if (BUS && X == SOM.ctx) return true; X = SOM.ctx; if (!X) return false; ondas.clear(); BUS = {}; const cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1, a = abs(x); cv[i] = sign(x) * (a < .5 ? a : .5 + .25 * tanh((a - .5) / .25)); }
    for (const c in ALC) { const l = X.createWaveShaper(), s = G(SOM.BAIXO), o = G(1); l.curve = cv; o.connect(l); l.connect(s); s.connect(SOM.canal(c)); BUS[c] = { eu: l, outros: o, junta: P(o.gain), sai: s }; } return true; }
  // o pedacinho de giro: cada estouro bate, ressoa no cano e morre, com força e hora um pouco diferentes. O fim emenda no começo
  function onda(k, Z) {
    let b = ondas.get(k); if (b) return b; const T = X.sampleRate / (Z.b * 2), n = Z.tom ? 32 : Z.p.length * max(2, round(48 / Z.p.length)), N = round(T * n), d = new Float32Array(N);
    if (Z.tom) for (let i = 0; i < N; i++) for (const [m, v] of Z.tom) d[i] += v * sin(i / N * n * m * 2 * PI);
    else for (let i = 0; i < n; i++) { const c = i % Z.p.length, a = Z.p[c] * al(.93, 1.07), t0 = round((i + (Z.h?.[c] || 0) + al(-.010, .010)) * T) + N, w = 2 * PI * Z.r / T, m = round(T * 1.8); let s = 0; for (let j = 0; j < m; j++) { const u = j / T; s += (random() * 2 - 1 - s) * .4; d[(t0 + j) % N] += a * min(1, u / .035) * (exp(-u / .30) * (sin(w * j) + .45 * sin(w * 2.03 * j + .5)) + Z.s * 3 * s * exp(-u / .14)); } }
    let md = 0, r = 0; for (const x of d) md += x; md /= N; for (const x of d) r += (x - md) ** 2; r = .30 / sqrt(r / N || 1); for (let i = 0; i < N; i++) d[i] = (d[i] - md) * r; b = X.createBuffer(1, N, X.sampleRate); b.getChannelData(0).set(d); ondas.set(k, b); return b; }
  // uma voz para cada veículo. Cada parte (motor, chão, buzina, sirene) só existe enquanto faz barulho
  function voz(tipo, eu, cat = {}) {
    // Ajuste estável por modelo. Compartilha o mesmo buffer de cada família.
    const moto=cat.classe=='moto', pesado=cat.pesado||tipo=='pesado';
    const motor=lim((cat.vmax || 50)/50,.45,1.8);
    let modelo=0;
    for (const c of cat.id || '') modelo=(modelo*31+c.charCodeAt(0))%997;
    const perfil=cat.id?modelo/997-.5:0;
    const afinacao=1+(motor-1)*.07+lim(((cat.acel||6)-6)*.007,-.04,.04)+perfil*.074;
    const caixa=1+perfil*.34;
    const buzPadrao=moto?[542,671]:pesado?[234,287]:tipo=='v8'?[348,436]:[415,520];
    const ressonancia=moto?1.23:pesado?.71:1;
    const sirene=cat.cat=='Ambulância'?765:moto?1060:pesado?690:950;
    const Z = TIPO[tipo] || TIPO.carro, L = {}, alc = c => c == 'motores' && Z.alc || ALC[c], nv = { motores: 0, escapamentos: 0, veiculos: 0, buzinas: 0, sirenes: 0 }; let rs = .13, cs = 0, tT = 0, tC = 9, cA = 0, t = random() * 50, dA = null, vr = 0; const af = eu ? 1 : al(.972, 1.028); /* afinação da buzina e da sirene dos outros: iguais e juntas elas se somariam inteiras */
    function parte(c, faz) { let q = L[c]; if (q) { q.fim = 0; return q; } q = L[c] = { fim: 0, src: [], g: G(0) }; if (eu) q.g.connect(BUS[c].eu); else { q.lp = F('lowpass', 9000, .5); q.pan = X.createStereoPanner?.(); q.g.connect(q.lp); if (q.pan) { q.lp.connect(q.pan); q.pan.connect(BUS[c].outros); } else q.lp.connect(BUS[c].outros); q.pl = P(q.lp.frequency); q.pp = q.pan && P(q.pan.pan); } q.pg = P(q.g.gain); q.solto = q.lp || BUS[c].eu; faz(q); for (const s of q.src) s.start(0, s.buffer ? random() * s.buffer.duration : undefined); return q; }
    function tira(c, ja) { const q = L[c]; if (!q) return; delete L[c]; q.g.gain.setTargetAtTime(0, X.currentTime, .05); setTimeout(() => { for (const s of q.src) try { s.stop(); } catch { } for (const n of [q.g, q.lp, q.pan]) n?.disconnect(); }, ja ? 60 : 350); }
    const chia = () => { const s = X.createBufferSource(); s.buffer = SOM.ruido; s.loop = true; return s; }, osc = (ty, f) => { const o = X.createOscillator(); o.type = ty; o.frequency.value = f; return o; };
    // Duas faixas por motor a combustão. Os veículos compartilham os buffers,
    // mas têm rotações, carga e filtros próprios. Elétricos, barcos e aeronaves
    // conservam os osciladores e os perfis que já tinham.
    function camada(q,nome,destino) {
      const b=globalThis.AMOSTRAS5J?.pega(X,nome);
      if (!b) return null;
      const s=X.createBufferSource(), vol=G(0);
      s.buffer=b; s.loop=true;
      s.connect(vol); vol.connect(destino);
      q.src.push(s);
      return { taxa:P(s.playbackRate), ganho:P(vol.gain) };
    }
    const esportivo=tipo==='v12'||tipo==='turbo'||tipo==='seis'||tipo==='v8';
    const rapido=tipo==='superbike'||tipo==='moto';
    const fator=({v8:.88,v12:1.17,compacto:1.09,utilitario:.88,pesado:.67,
      mono:.76,trilha:.89,bicilindro:.76,superbike:1.14})[tipo]||1;
    const fMotor = q => {
      const a=F('lowpass',Z.f[0]), e=F('bandpass',Z.e*caixa,.9+perfil*.42), ge=G(0);
      const rua=!cat.classe || moto || cat.classe==='carro';
      if (rua && !Z.tom && !Z.pas && tipo!=='barco' && tipo!=='jet') {
        const lenta=camada(q,moto?'motoBaixa':'lenta',a);
        const carga=camada(q,moto?'motoAlta':esportivo?'alto':'medio',a);
        if (lenta && carga) q.mistura=(rpm,gas,doppler)=>{
          const giro=lim(rpm,0,1), f=doppler*afinacao*fator;
          const x=lim((giro-.12)*1.35+.23*gas,0,1), mistura=x*x*(3-2*x);
          lenta.taxa(f*(moto?.38+1.25*giro:.54+1.94*giro),.048);
          carga.taxa(f*(moto?.24+(rapido?1.19:.89)*giro:esportivo?.23+.96*giro:.41+1.04*giro),.035);
          lenta.ganho(1.32*sqrt(1-mistura),.056);
          carga.ganho((1.02+.22*gas)*sqrt(mistura),.052);
        };
      }
      // O ciclo sintético preenche o grave e preserva o pulso de cada família.
      const s=X.createBufferSource(), base=G(q.mistura?.24:1);
      s.buffer=onda(tipo in TIPO?tipo:'carro',Z);
      s.loop=true;
      s.connect(base); base.connect(a); base.connect(e);
      q.esc = parte('escapamentos', () => { });
      a.connect(q.g); e.connect(ge); ge.connect(q.esc.g);
      s.playbackRate.value=.72;
      q.src.push(s); q.taxa=P(s.playbackRate); q.abre=P(a.frequency);
      q.cano=P(ge.gain); q.ressonancia=P(e.frequency);
      if (Z.pas) { const r = chia(), b = F('bandpass', 180, .5), m = G(.5), o = osc('sine', 5), p = G(.5), g = G(0); r.connect(b); b.connect(m); o.connect(p); p.connect(m.gain); m.connect(g); g.connect(q.g); q.src.push(r, o); q.pa = P(g.gain); q.giro = P(o.frequency); } };
    const fChao = q => { const s = chia(), v = F('bandpass', 700, .5), gv = G(0), p = F('bandpass', 1500, 3), gp = G(0); s.connect(v); v.connect(gv); gv.connect(q.g); s.connect(p); p.connect(gp); gp.connect(q.g); q.src.push(s); q.vento = P(gv.gain); q.tom = P(v.frequency); q.pneu = P(gp.gain); q.banda = P(p.frequency); q.largura = P(p.Q);
      if (cat.classe==='carro' || moto) q.borracha=camada(q,'pneu',q.g);
    };
    const fSirene = q => { const s = osc('triangle', sirene * af), o = osc('sine', .4), p = G(330); o.connect(p); p.connect(s.frequency); s.connect(q.g); q.src.push(s, o); q.uiva = o.frequency; q.tomSirene=P(s.frequency); };
    const fBuzina = q => {
      q.corneta=camada(q,'buzina',q.g);
      const corpo=G(q.corneta?.12:.82), a=osc('triangle',415), b=osc('triangle',520);
      a.connect(corpo); b.connect(corpo); corpo.connect(q.g);
      q.src.push(a,b); q.a=a.frequency; q.b=b.frequency;
      q.sintese=P(corpo.gain);
    };
    // estalinhos do escape e o "tchuf" da troca: chiados curtos e soltos, na saída do motor
    function estala(q, v, n) { let h = X.currentTime + .03; while (n-- > 0) { const s = X.createBufferSource(), b = F('bandpass', al(210, 620), 1.2), k = G(0), d = al(.030, .060); s.buffer = SOM.ruido; k.gain.setValueAtTime(0, h); k.gain.linearRampToValueAtTime(v * al(.5, 1), h + .0025); k.gain.exponentialRampToValueAtTime(.0005, h + d); s.connect(b); b.connect(k); k.connect(q.solto); s.start(h, random()); s.stop(h + d + .02); h += al(.045, .15); } }
    function tchuf(q, v, d) { const h = X.currentTime, s = X.createBufferSource(), b = F('bandpass', 1700, .7), k = G(0); s.buffer = SOM.ruido; b.frequency.setValueAtTime(1700, h); b.frequency.exponentialRampToValueAtTime(520, h + d); k.gain.setValueAtTime(0, h); k.gain.linearRampToValueAtTime(v, h + .012); k.gain.exponentialRampToValueAtTime(.0005, h + d); s.connect(b); b.connect(k); k.connect(q.solto); s.start(h, random()); s.stop(h + d + .02); }
    // partida: o motor de arranque gira e o motor pega. Elétrico só assobia; moto é curta e aguda; pesado é lento e solta ar
    let ligado = null;
    function tique(q, v) { const h = X.currentTime, s = X.createBufferSource(), b = F('bandpass', al(2600, 3400), 2), k = G(0); s.buffer = SOM.ruido; k.gain.setValueAtTime(0, h); k.gain.linearRampToValueAtTime(v, h + .002); k.gain.exponentialRampToValueAtTime(.0005, h + .022); s.connect(b); b.connect(k); k.connect(q.solto); s.start(h, random()); s.stop(h + .04); }
    function arranca(q, v) { const h = X.currentTime; if (Z.pas) return; if (Z.tom) { const o = osc('sine', 300), k = G(0); o.frequency.setValueAtTime(300, h); o.frequency.exponentialRampToValueAtTime(1250, h + .6); k.gain.setValueAtTime(0, h); k.gain.linearRampToValueAtTime(.12 * v, h + .1); k.gain.linearRampToValueAtTime(0, h + .65); o.connect(k); k.connect(q.solto); o.start(h); o.stop(h + .7); return; }
      const n = moto ? 4 : pesado ? 6 : 5, passo = (moto ? .065 : pesado ? .17 : .105) * al(.92, 1.08);
      for (let i = 0; i < n; i++) { const t0 = h + i * passo, o = osc('sawtooth', (moto ? 150 : pesado ? 52 : 88) * al(.9, 1.12)), f = F('lowpass', moto ? 1400 : 700), k = G(0); k.gain.setValueAtTime(0, t0); k.gain.linearRampToValueAtTime(.20 * v, t0 + passo * .25); k.gain.exponentialRampToValueAtTime(.0005, t0 + passo * .9); o.connect(f); f.connect(k); k.connect(q.solto); o.start(t0); o.stop(t0 + passo); }
      if (pesado) tchuf(q, .10 * v, .5); }
    // q: { rpm, carga (0 a 1), vel, lig, sirene, buzina, pneu, d (distância), lado e tras (-1 a 1), troca (acabou de subir a marcha), esp (carro esportivo) }
    function som(q, dt) {
      const n = X.currentTime, d = eu ? 0 : q.d; t += dt; if (!eu) { if (dA != null) vr = apr(vr, lim((d - dA) / max(dt, .001), -70, 70), 8, dt); dA = d; }
      const dop = eu ? 1 : 1 - lim(vr / 340, -.16, .16), some = max(350, 15000 / (1 + d * .10) * (q.tras > 0 ? 1 - .5 * q.tras : 1)), onde = o => { if (!eu) { o.pl(q.muro ? min(some, 620) : some, .1); o.pp?.(lim(q.lado * .9, -1, 1), .08); } };
      // motor
      const aM = cai(q.muro ? d * 1.7 + 2 : d, alc('motores')); nv.motores = 0; nv.escapamentos = 0; const partida = ligado === false && q.lig; ligado = !!q.lig; if (q.lig && aM > .0006) {
        const o = parte('motores', fMotor), c = lim(q.carga, 0, 1); rs = apr(rs, max(.08, q.rpm), 22, dt); cs = apr(cs, c, c > cs ? 13 : 9, dt); if (c > .6) { tC = 0; cA = 1; } else tC += dt; if (partida) arranca(o, aM * Z.v);
        if (q.troca && !Z.tom) { tT = .15; /* cada categoria troca de um jeito: moto estala seco, pesado solta ar, carro assopra */ if (moto) tique(o, .09 * aM * Z.v); else if (rs > .3) tchuf(o.esc, (Z.sopra ? .11 : .060) * aM * Z.v * (pesado ? 1.5 : 1), pesado ? .42 : Z.sopra ? .24 : .13); if ((Z.est || q.esp) && rs > .66) estala(o.esc, .20 * aM * Z.v, 1); }
        if (cA && c < .15 && tC > .02) { cA = 0; if (Z.espirro && rs > .34) { /* válvula de alívio: sopro alto que desce, em dois tempos */ tchuf(o.esc, .20 * aM, .22); tchuf(o.esc, .09 * aM, .40); } if ((Z.est || q.esp) && rs > .58 && tC < .4) { estala(o.esc, .30 * aM * Z.v, 2 + round(random() * 3)); if (Z.sopra) tchuf(o.esc, .10 * aM, .26); } }
        tT = max(0, tT - dt); const para = lim((.32 - rs) / .15, 0, 1) * (1 - cs), dip = tT > 0 ? 1 : 0, tr = 1 + para * (.011 * sin(t * 5.3) + .008 * sin(t * 12.1 + 1)), R = rs + .05 * cs * (1 - rs) - .05 * dip;
        o.mistura?.(R,cs,tr*dop);
        o.taxa((1 + 3.4 * R) / 2 * tr * dop * afinacao, dip ? .02 : .035); o.abre((o.mistura ? 760 + rs * 3800 + cs * 1640 : Z.f[0] + rs * Z.f[1] + cs * 900) * (q.cabine?.74:1) * afinacao * (dip ? .65 : 1), .06); o.ressonancia(Z.e*caixa*(.84+rs*.52+cs*.22)*dop,.06); o.cano(Z.x * (.32 + .58 * cs) * (dip ? .5 : 1), .05); const v = (.095 + rs * .095 + cs * .065) * Z.v * (1 + para * .06 * sin(t * 8.7)) * (dip ? .72 : 1); nv.motores = v * aM; nv.escapamentos = v * aM; o.pg(v * aM, .05); o.esc?.pg(v * aM, .05); if (o.pa) { o.pa(.5 * rs / max(.02, v), .2); o.giro(4 + rs * 11, .3); } onde(o); if (o.esc) onde(o.esc);
      } else if (L.motores) { L.motores.pg(0, .08); L.escapamentos?.pg(0, .08); if ((L.motores.fim += dt) > .7) { tira('motores'); tira('escapamentos'); } if (!q.lig) { rs = .13; cs = 0; } }
      // vento e pneu
      const aC = cai(d, ALC.veiculos), ve = Z.pas ? 0 : min(.20, q.vel * .0035), terra=!!q.terra, chuva=lim(+q.chuva||0,0,1),
        rola=q.solo ? min(1,q.vel/26) : 0,
        pn = min(.16,(q.pneu||0)*.14 + rola*(terra?.068:.014+chuva*.044) + min(.045,(q.trepida||0)*.05)); nv.veiculos = 0; if ((ve > .008 || pn > .004) && aC > .003) { const o = parte('veiculos', fChao); o.vento(ve, .15); o.tom(400 + q.vel * 18, .2); const derrapa=lim(q.pneu||0,0,1);
        o.banda(((terra?380:790+chuva*1500)+q.vel*10+derrapa*760)*ressonancia*dop,.065);
        o.largura(terra?.65:.72+derrapa*2.4,.09);
        if (o.borracha) {
          o.borracha.taxa((.77+derrapa*.24+min(55,q.vel)*.0025+perfil*.11)*dop,.06);
          o.borracha.ganho(terra?0:.28*derrapa*(1-.54*chuva)*lim(q.vel/5+.25,0,1),.065);
        }
        o.pneu(pn*(terra?1+.18*sin(t*41):o.borracha?1-.68*derrapa:1),.05); o.pg(aC, .08); nv.veiculos = hypot(ve, pn) * aC; onde(o); } else if (L.veiculos) { L.veiculos.pg(0, .08); if ((L.veiculos.fim += dt) > .7) tira('veiculos'); }
      // sirene
      const aS = q.sirene ? cai(d, ALC.sirenes) : 0; nv.sirenes = .11 * aS; if (aS > .0006) { const o = parte('sirenes', fSirene); o.tomSirene(sirene*af*dop,.07); o.uiva.value = (q.sirene == 2 ? 3.2 : .4) * (1 + (af - 1) * 5); o.pg(.11 * aS, .05); onde(o); } else if (L.sirenes) { L.sirenes.pg(0, .05); if ((L.sirenes.fim += dt) > .5) tira('sirenes'); }
      // buzina: a comum e as do VIP (caminhão, dois tons e uma sequência curta de notas)
      const bz = q.buzina | 0, aB = bz ? cai(d, ALC.buzinas) : 0; nv.buzinas = (bz == 2 ? .13 : .08) * aB; if (aB > .0006) { const o = parte('buzinas', fBuzina), k = Math.floor(n * (bz == 4 ? 7 : 3)), N4 = [392, 523, 659, 784, 659, 523, 587, 494], f = bz == 2 ? [174, 220] : bz == 3 ? (k % 2 ? [440, 554] : [349, 440]) : bz == 4 ? [N4[k % 8], N4[k % 8] / 2] : buzPadrao; if (o.k != bz * 100 + (bz > 2 ? k % 8 : 0)) { o.k = bz * 100 + (bz > 2 ? k % 8 : 0); o.a.setValueAtTime(f[0]*af*(bz==1?afinacao:1),n); o.b.setValueAtTime(f[1]*af*(bz==1?afinacao:1),n); } if(o.corneta){
        const natural=bz===1 || bz===2;
        o.corneta.taxa(f[0]/385*af*dop*(bz===1?afinacao:1),.025);
        o.corneta.ganho(natural?2.8:0,.012);
        o.sintese(natural?.22:.86,.012);
      }
      o.pg(nv.buzinas, .02); onde(o); } else if (L.buzinas) { L.buzinas.pg(0, .02); if ((L.buzinas.fim += dt) > .5) tira('buzinas'); }
    }
    return { som, nv, partes: L, fim(ja) { for (const c in L) tira(c, ja); } };
  }
  function tipoDe(v) {
    const c=v.cat;
    if (c.som) return c.som;
    if (c.pesado) return 'pesado';
    if (c.classe==='moto') return c.id==='moto_trilha'?'trilha':c.vmax>65?'superbike':c.vmax<40?'mono':'moto';
    if (c.classe==='carro') return c.massa<1.15?'compacto':c.massa>=1.7?'utilitario':'carro';
    return c.classe;
  }
  const esporte = v => /esportivo/i.test(v.cat.cat || '');
  // ---------- quem faz barulho perto de mim ----------
  const VZ = new Map(); let tE = 0;
  const longe = (v, O) => { const a = v.alvo && !v.g?.visible ? v.alvo : v; return [a.x - O.x, a.y + .6 - O.y, a.z - O.z]; };
  function quadro(dt, L, eu) {
    if (!SOM.ctx || SOM.ctx.state != 'running' || !prepara()) return; const O = SOM.OUV;
    // escolhe os que mais se ouvem, umas sete vezes por segundo; quem já toca tem preferência, para não ficar trocando
    if ((tE -= dt) <= 0) { tE = .14; const l = []; for (const v of L.values()) { if (v == eu || !v.d.lig || !v.alvo && !v.d.giro) continue; const [x, y, z] = longe(v, O); if (abs(x) > 262 || abs(z) > 262) continue; const d = hypot(x, y, z), m = cai(d, TIPO[tipoDe(v)]?.alc || ALC.motores) * (.6 + .5 * (v.rpm || .2)), n = max(m, v.d.giro ? cai(d, ALC.sirenes) * .5 : 0, v.buz ? cai(d, ALC.buzinas) * .7 : 0) * (VZ.has(v) ? 1.3 : 1); if (n > .0008) l.push([n, v, m]); } l.sort((a, b) => b[0] - a[0]); l.length = min(l.length, MAXV); const fica = new Map(l.map(q => [q[1], q])), com = new Set([...l].sort((a, b) => b[2] - a[2]).slice(0, MAXM).map(q => q[1]));
      for (const [v, z] of VZ) if (z.eu ? v != eu : !fica.has(v)) { z.z.fim(); VZ.delete(v); } for (const v of fica.keys()) { let z = VZ.get(v); if (!z) VZ.set(v, z = { z: voz(tipoDe(v), 0, v.cat), eu: 0, t: 0, n: v.alvo?.n || 0 }); z.mudo = !com.has(v); const a = v.alvo && !v.g?.visible ? v.alvo : v; z.muro = SOM.tapado?.(a.x, a.y + 1, a.z) ? 1 : 0; } }
    if (eu && !VZ.get(eu)?.eu) { VZ.get(eu)?.z.fim(); VZ.set(eu, { z: voz(tipoDe(eu), 1, eu.cat), eu: 1, t: 0, g: eu.mch || 1 }); } for (const [v, z] of VZ) if (z.eu && v != eu) { z.z.fim(); VZ.delete(v); }
    let mexeu = 0; for (const [v, z] of VZ) { z.t += dt; if (z.t < (z.eu ? .015 : .03)) continue; const h = min(.1, z.t); z.t = 0; mexeu = 1;
      if (z.eu) { /* caiu de um pulo ou meio-fio: a suspensão bate */ if (v.chao && z.ar > .18) SOM.toca('suspensao', min(1, .3 + z.ar * .8)); z.ar = v.chao === false ? (z.ar || 0) + h : 0; const g = v.mch || 1; z.z.som({ rpm: v.rpm, carga: abs(v.gas || 0), vel: abs(v.v), cabine: v.cat.classe==='carro' && !v.d.vidrosBaixos && !v.d.janelas?.length, lig: v.d.lig, sirene: v.d.giro, buzina: v.buz ? 1 + (v.d.vip?.buz || 0) : 0, solo: v.chao && (v.cat.classe=='carro'||v.cat.classe=='moto'), terra:v.foraVia, chuva:v.chuva, trepida:v.trepida, pneu: v.cat.classe == 'carro' || v.cat.classe == 'moto' ? max(0, v.slip - .2) : 0, troca: g > z.g && v.tTr > 0, esp: esporte(v) }, h); z.g = g; }
      else { const [x, y, w] = longe(v, O), d = hypot(x, y, w), a = v.alvo, s = sin(O.yaw), c = cos(O.yaw), n = a ? a.n : 0; z.z.som({ rpm: v.d.dir ? v.rpm || .15 : min(v.rpm || .15, .15) /* largaram o carro ligado: marcha lenta */, carga: a && v.d.dir ? abs(a.g) : 0, vel: abs(v.v), lig: v.d.lig && !z.mudo, sirene: v.d.giro, buzina: a && v.buz ? 1 + (v.d.vip?.buz || 0) : 0, solo: a && (v.cat.classe=='carro'||v.cat.classe=='moto'), chuva: globalThis.MUNDO?.chuva, pneu: a && v.slip ? .5 : 0, d, muro: z.muro, lado: d < .8 ? 0 : (x * c - w * s) / d, tras: d < .8 ? 0 : (x * s + w * c) / d, troca: a && z.n - n > .14 && a.g > .3, esp: esporte(v) }, h); z.n = n; } }
    if (mexeu) junta(VZ.values()); }
  // vários perto: o seu carro fica como está e a soma dos outros baixa até o conjunto passar pouco do mais alto
  function junta(l) { const s = {}; for (const c in ALC) s[c] = [0, 0, 0]; for (const { z, eu } of l) for (const c in ALC) { const v = z.nv[c]; s[c][0] = max(s[c][0], v); if (eu) s[c][1] = v; else s[c][2] += v * v; } for (const c in ALC) { const [m, a, o] = s[c]; BUS[c].junta(o > 1e-9 ? min(1, sqrt(max(0, (JUNTOS * m) ** 2 - a * a) / o)) : 1, .10); } }
  // amostra para o menu de som: meio segundo de acelerador, de buzina ou de sirene
  let ex = null; function exemplo(c) { if (!prepara()) return; if (ex) { ex.t = min(ex.t, ex.c == c ? .12 : 9); if (ex.c == c) return; } const e = ex = { c, t: 0, z: voz('carro', 1) }, dur = c == 'sirenes' ? 1.3 : c == 'motores' || c == 'escapamentos' ? .75 : .35, roda = c == 'motores' || c == 'escapamentos'; e.r = setInterval(() => { e.t += .03; if (e.t > dur) { clearInterval(e.r); e.z.fim(); if (ex == e) ex = null; return; } e.z.som({ rpm: roda ? .25 + min(.55, e.t * .9) : 0, carga: e.t < dur - .15 ? 1 : 0, vel: 0, lig: roda, sirene: c == 'sirenes' ? 2 : 0, buzina: c == 'buzinas' ? 1 : 0 }, .03); }, 30); }
  // janela minimizada: o jogo para de desenhar e ninguém atualizaria os motores. Calam na hora e voltam sozinhos no primeiro quadro
  globalThis.document?.addEventListener?.('visibilitychange', () => { if (!document.hidden) return; for (const z of VZ.values()) z.z.fim(1); VZ.clear(); });
  return { TIPO, ALC, cai, MAXM, MAXV, JUNTOS, voz, onda, quadro, junta, prepara, exemplo, VZ, get BUS() { return BUS; } };
})();
if (typeof module !== 'undefined') module.exports = RONCO;
