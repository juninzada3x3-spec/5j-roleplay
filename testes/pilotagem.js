// Gera as mesmas malhas do cliente e testa física, pivôs e limites de geometria.
const assert = require('node:assert/strict');
const D = require('../jogo/direcao.js');
global.THREE = require('../cidade/three.min.js');
global.MOVEIS = require('../cidade/moveis.js');
global.MODELOS = require('../jogo/modelos.js');
global.FROTA = require('../jogo/frota.js');
global.FROTA2 = require('../jogo/frota2.js');
global.FROTA3 = require('../jogo/frota3.js');
const C = require('../jogo/catalogo.js');
const motos = Object.values(C.veiculos).filter(k => k.classe === 'moto');
for (const K of motos) {
  const M = K.faz(), { partes } = M;
  assert.equal(M.assentos.length, 2, K.id);
  assert.ok(M.assentos.every(a => a.p.every(Number.isFinite)), K.id);
  assert.ok(partes.guidao && partes.rodaT && partes.rodaF, K.id);
  assert.equal(partes.rodaF.piv[2], M.eixos[1], K.id);
  assert.equal(partes.rodaT.piv[2], M.eixos[0], K.id);
  assert.ok(M.eixos[1] - M.eixos[0] > 1.2, K.id);
  if(K.id==='moto_popular') assert.ok(Math.abs(M.eixos[1]-M.eixos[0]-1.311)<1e-5);
  if(!M.medio && K.id!=='moto_sertao') for(const roda of [partes.rodaF,partes.rodaT]){
    const {P,G,n}=roda.op;
    let raio=0, tala=Infinity;
    for(let i=0;i<n;i++) if(G[i*4]===4){
      const r=Math.hypot(P[3*i+1],P[3*i+2]);
      raio=Math.max(raio,r);
      tala=Math.min(tala,r);
    }
    assert.ok(Math.abs(raio-roda.piv[1])<.003,K.id+' contato do pneu');
    assert.ok(tala>.207 && tala<.271,K.id+' encaixe no aro');
  }
  if (K.id === 'moto_vesper') assert.ok(K.preco > 0 && !K.vip && !K.serv, K.id + ' modelo');
  let vertices = 0;
  for (const p of Object.values(partes)) for (const q of [p.op, p.vi]) {
    vertices += q.n;
    assert.ok(q.P.every(Number.isFinite), K.id + ' geometria');
    assert.ok(q.I.every(i => Number.isInteger(i) && i >= 0 && i < q.n), K.id + ' índices');
  }
  // as motos esculpidas (hd_*.js) têm 45–70 mil triângulos de perto (pedido do dono), com versões leves para longe
  const esculpida = !!M.medio;
  if(!esculpida && K.id!=='moto_sertao') assert.ok(vertices<22000,K.id+' custo do modelo');
  assert.ok(vertices < (esculpida ? 90000 : 60000), K.id + ' limite HD');
  if (esculpida) assert.ok(M.medio.op.I.length / 3 < 11000 && M.leve.op.I.length / 3 < 2500, K.id + ' níveis de longe');
  if (['moto_classica','moto_arara'].includes(K.id))
    assert.ok(vertices < 22000 && K.preco > 0 && !K.vip && !K.serv, K.id + ' orçamento/modelo');
  for (const fps of [30,60,120]) for (const piso of [1,.8,.55]) {
    const v = {v:14,vl:0,wy:0,est:0,gas:1,ax:0,ay:0}, dt=1/fps;
    const A={K,ent:M.eixos[1]-M.eixos[0],ade:K.ader*piso,pot:K.acel,vm:K.vmax,fre:K.freio,resto:0,chao:true};
    const roda = (est,n,mao=0) => { for(let i=0;i<n;i++){
      A.resto=-(v.v*.018+Math.sign(v.v)*.32+v.v*Math.abs(v.v)*.0006);
      D.moto(v,{gas:v.gas,est,mao},dt,A);
      assert.ok([v.v,v.wy,v.est,v.tomb,v.wt,v.slip].every(Number.isFinite),K.id);
      assert.ok(Math.abs(v.tomb)<=.93,K.id+' inclinacao');
    }};
    // Mesmo guidão, mesma velocidade inicial. Retomar o motor não pode
    // aplicar ganho instantâneo de curva durante a transição.
    const inicio={...v,v:27,gas:0};
    for(let i=0;i<fps;i++) D.moto(inicio,{est:1},dt,A);
    const livre={...inicio,gas:0}, acelerando={...inicio,gas:1};
    D.moto(livre,{est:1},dt,A);
    D.moto(acelerando,{est:1},dt,A);
    assert.ok(Math.abs(livre.wy-acelerando.wy)<.012,K.id+' tranco ao acelerar');
    assert.ok(acelerando.v>livre.v,K.id+' aceleração em curva');
    roda(1,fps); assert.ok(v.wy>0,K.id);
    roda(-1,fps); assert.ok(v.wy<0,K.id);
    roda(0,fps*2); assert.ok(Math.abs(v.tomb)<.015 && Math.abs(v.wy)<.02,K.id+' centro');
    v.gas=0; roda(1,fps*5,1); assert.equal(v.v,0,K.id+' freio'); assert.equal(v.wy,0,K.id+' giro parado');
    A.chao=false; roda(1,fps); assert.ok(Math.abs(v.tomb)<.02,K.id+' salto');
  }
}
// inclinação desenhada: nunca passa do teto do tipo, na cidade fica até 22°, e o toque curto corrige pouco (em qualquer taxa de quadros)
for (const K of motos) for (const kmh of [20, 50, 90, 200]) {
  const vel = Math.min(kmh / 3.6, K.vmax), A = { K, ent: 1.4, ade: K.ader, pot: K.acel, vm: K.vmax, fre: K.freio, resto: 0, chao: true }, giros = [];
  for (const fps of [30, 144]) { const v = { v: vel, vl: 0, wy: 0, est: 0, gas: 1, ax: 0, ay: 0 }; let yaw = 0, maior = 0;
    for (let i = 0; i < fps * 2; i++) { D.moto(v, { gas: 1, est: 1, mao: 0 }, 1 / fps, A); v.v = vel; yaw += v.wy / fps; maior = Math.max(maior, Math.abs(v.tomb) * 180 / Math.PI); }
    assert.ok(maior <= (kmh <= 50 ? 23 : 38.5), `${K.id} ${kmh} km/h inclinou ${maior.toFixed(1)}°`); giros.push(yaw); }
  assert.ok(Math.abs(giros[0] - giros[1]) < Math.abs(giros[1]) * .03 + .01, K.id + ' igual em 30 e 144 quadros');
}
// soltou a tecla até 40 km/h: o rumo gira no máximo 10°; trocar de lado leva até meio segundo
for (const K of motos) for (const kmh of [10, 20, 30, 40, 90, 200]) for (const fps of [30, 60, 144]) {
  const vel = Math.min(kmh / 3.6, K.vmax), A = { K, ent: 1.4, ade: K.ader, pot: K.acel, vm: K.vmax, fre: K.freio, resto: 0, chao: true }, v = { v: vel, vl: 0, wy: 0, est: 0, gas: 1, ax: 0, ay: 0 };
  const roda = (est, T, cada) => { for (let i = 0; i < fps * T; i++) { D.moto(v, { gas: 1, est, mao: 0 }, 1 / fps, A); v.v = vel; cada((i + 1) / fps); } };
  if (kmh <= 40) { roda(1, 3, () => {}); let gira = 0; roda(0, 2, () => gira += v.wy / fps); assert.ok(Math.abs(gira) * 180 / Math.PI <= 10, `${K.id} ${kmh} km/h ${fps} q/s: girou ${(gira * 180 / Math.PI).toFixed(1)}° depois de soltar`); }
  roda(1, 3, () => {}); const w = v.wy; let troca = null; roda(-1, 2, t => { if (troca === null && v.wy <= -.9 * w) troca = t; });
  assert.ok(troca !== null && troca <= .52, `${K.id} ${kmh} km/h ${fps} q/s: troca de lado em ${troca}`);
}
// degrau de 15 cm (guia, entrada de garagem): o chassi sobe e desce sem tranco, sem voar, igual em 30 e 144 quadros
for (const fps of [30, 60, 144]) for (const sentido of [1, -1]) for (const kmh of [15, 40]) {
  const vel = kmh / 3.6, dt = 1 / fps, chao = z => (z > 0) === (sentido > 0) ? .15 : 0, v = { v: vel, y: chao(-3), vy: 0, pitch: 0 };
  let z = -3, y1 = v.y, y2 = v.y, pico = 0, alto = 0;
  while (z < 4) { z += vel * dt; const e = e0 => D.rodaNoChao(d => chao(z + e0 + d), .3), f = e(.68), t = e(-.68);
    D.assentaMoto(v, (f + t) / 2, -Math.atan2(f - t, 1.36), (f - t) / 1.36 * vel, dt); pico = Math.max(pico, Math.abs(v.y - 2 * y1 + y2) / dt / dt / 9.8); alto = Math.max(alto, v.y - .15); y2 = y1; y1 = v.y; }
  assert.ok(pico < 4.5, `degrau ${kmh} km/h ${fps} q/s: pico ${pico.toFixed(1)} g`); assert.ok(alto < .04, 'não voa: ' + alto);
  assert.ok(Math.abs(v.y - chao(4)) < .02, 'assenta: ' + v.y);
}
console.log(motos.length+' motos: geometria válida, assentos, rodas, três pisos e 30/60/120 Hz OK');
