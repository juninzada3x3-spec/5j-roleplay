// DIREÇÃO: como carro e moto respondem. Cada eixo tem o seu pneu (gruda, chega no limite e escorrega aos poucos), o peso vai para trás ao acelerar e para a frente ao frear,
// e o carro tem inércia para girar. Por cima disso há uma ajuda leve para o teclado: o volante não passa do ponto e acompanha a traseira quando ela sai.
// Só contas, sem desenho nem som, para poder ser testado sozinho (testes/direcao.js). Velocidades em m/s, ângulos em radianos.
var DIRECAO = (() => {
  const { sin, cos, tan, atan, atan2, min, max, abs, sqrt, sign, exp, PI } = Math, G = 9.8, lim = (v, a, b) => v < a ? a : v > b ? b : v, mis = (a, b, t) => a + (b - a) * t, sua = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, apr = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
  // jeito de cada categoria. tr: tração (F frente, R trás, A quatro rodas); wf: peso na frente; h: altura do peso; g: quanto o pneu segura de lado; sub: quanto a frente larga antes da traseira;
  // vira: volante no fim (rad); giro: preguiça para girar; tc: ajuda na aceleração (1 = não deixa patinar); mola: rapidez da carroceria; rola e merg: quanto deita na curva e mergulha na freada; troca: tempo de cada marcha
  const J = {
    base: { tr: 'F', wf: .60, h: .55, g: 2.16, solta: 1, sub: .035, vira: .66, giro: 1.10, tc: .9, mola: 11, am: .42, rola: .0085, merg: .0060, troca: .16 },
    Popular: { wf: .61, g: 2.16, rola: .0100, merg: .0072, troca: .18 }, Hatch: { wf: .60, g: 2.22, sub: .025, giro: 1.02, troca: .13 }, 'Sedã': { wf: .59, g: 2.18, giro: 1.15 }, 'Táxi': { wf: .59, giro: 1.15 },
    SUV: { tr: 'A', wf: .56, h: .72, g: 2.10, sub: .045, giro: 1.25, mola: 8.5, rola: .0128, merg: .0082 }, 'SUV compacto': { wf: .59, h: .64, g: 2.14, giro: 1.12, mola: 10, rola: .0105, merg: .0070 }, 'SUV de luxo': { tr: 'A', wf: .53, h: .74, g: 2.12, sub: .04, giro: 1.25, mola: 8.5, rola: .0120, merg: .0085, troca: .10 },
    Caminhonete: { tr: 'A', wf: .57, h: .76, g: 2.06, sub: .045, giro: 1.32, mola: 8, rola: .0130, merg: .0088 }, Van: { tr: 'R', wf: .53, h: .82, g: 2.04, sub: .05, giro: 1.4, mola: 8, rola: .0135, merg: .0080 },
    Esportivo: { tr: 'R', wf: .52, h: .46, g: 2.24, sub: .012, giro: .98, tc: .50, solta: 1.40, mola: 14, am: .5, rola: .0062, merg: .0052, troca: .09 }, Superesportivo: { tr: 'A', wf: .44, h: .40, g: 2.24, sub: .015, giro: .95, tc: .70, solta: 1.15, mola: 17, am: .55, rola: .0040, merg: .0036, troca: .055 },
    Luxo: { tr: 'R', wf: .52, h: .52, g: 2.18, sub: .02, giro: 1.15, tc: .8, solta: 1.15, mola: 9.5, rola: .0088, merg: .0068, troca: .10 }, Viatura: { wf: .57, h: .60, g: 2.22, sub: .02, giro: 1.12, rola: .0085 }, 'Ambulância': { tr: 'R', wf: .53, h: .82, g: 2.08, sub: .045, giro: 1.4, mola: 8, rola: .0125 },
    pesado: { tr: 'R', wf: .45, h: 1.05, g: 1.62, sub: .06, vira: .74, giro: 1.6, mola: 6.5, rola: .0120, merg: .0060, troca: .28 }
  };
  const jeito = K => K.jeito_ || (K.jeito_ = { ...J.base, ...(K.pesado ? J.pesado : J[K.cat] || {}), ...(K.serv && !K.pesado && J[K.cat] == undefined ? J.Viatura : {}), ...K.dir });

  // pneu: força de lado conforme o ângulo em que ele escorrega. Sobe rápido, chega no topo perto de 7 graus e cai um pouco depois
  const B = 14, C = 1.42, TOPO = .125, pneu = a => sin(C * atan(B * a));

  // volante pelo teclado: entra rápido devagar, mais calmo correndo; volta e troca de lado depressa
  function volante(v, alvo, dt, pesado) { const c0 = v.curva || 0, ab = abs(v.v), solta = abs(alvo) < .01, troca = alvo * c0 < 0, taxa = (troca ? 9.5 : solta ? 7.5 : mis(6.2, 3.3, min(1, ab / 42))) * (pesado ? .62 : 1); return v.curva = c0 + lim(alvo - c0, -taxa * dt, taxa * dt); }

  // motor: força do motor em m/s² nesta velocidade, com o buraco de cada troca de marcha
  const FX = [0, .14, .28, .46, .68, 1.01];
  function motor(v, pot, vm, gas, Q, dt) { const s = max(0, v.v), r = s / vm; let g = v.mch || 1; if (g < 5 && r > FX[g] * 1.0 + .004) { g++; v.tTr = Q.troca; } else if (g > 1 && r < FX[g - 1] * .86) { g--; v.tTr = Q.troca * .35; } v.mch = g; v.tTr = max(0, (v.tTr || 0) - dt); const corta = v.tTr > 0 && gas > .1 ? .28 : 1; return (pot * max(0, 1 - Math.pow(r, 2.4)) * corta + (.34 + s * .018 + s * s * .0006) * min(1, r * 3)) * gas; } // a segunda parte vence o vento e o atrito: a velocidade máxima do catálogo é alcançada de verdade

  /* carro. c: {gas -1..1, est -1..1, mao}; A: { K, ent (distância entre eixos), ade (aderência do chão), pot, vm, fre, resto (m/s² de ladeira e atrito), chao }
     muda em v: v (para a frente), vl (de lado), wy (giro), est (roda), curva, slip, ax, ay */
  function carro(v, c, dt, A) {
    const Q = jeito(A.K), L = A.ent, lf = L * .5, lr = L * .5, est = volante(v, c.est, dt, A.K.pesado), hand = c.mao && A.chao ? 1 : 0; let s = v.v;
    if (!A.chao) { v.v += (A.resto || 0) * dt; v.wy *= exp(-.15 * dt); v.ax = v.ay = 0; v.slip = 0; v.est = apr(v.est, est * .35, 10, dt); return; }
    const mu = A.ade * Q.g / G, ab0 = abs(s), ayM = mu * G;
    // até onde o volante vai nesta velocidade: a curva mais fechada que o pneu aguenta, mais o ângulo que o próprio pneu precisa
    const geo = atan(min(tan(Q.vira), L * ayM * .97 / max(ab0 * ab0, 1))), fim = min(Q.vira, geo + TOPO * mis(.94, .74, sua(14, 40, ab0)) * sua(4, 13, ab0)), beta = ab0 > 3 && s > 0 ? atan2(v.vl, ab0) : 0, foge = abs(beta) > .05 ? (beta - sign(beta) * .05) * .92 * sua(4, 9, ab0) : 0, de = lim(est * fim + foge, -Q.vira, Q.vira); v.est = de;
    // acelerador, freio e ré
    const gas = v.gas; let am = 0, fr = 0; if (gas > .02 && s > -.6) am = A.pot ? motor(v, A.pot, A.vm, gas, Q, dt) : 0; else if (gas < -.02) { if (s > .6) fr = A.fre * -gas; else am = A.pot * .55 * gas * max(0, 1 - ab0 / 9); } else if (gas > .02) fr = A.fre * gas; if (!(gas > .02 && s > -.6)) v.tTr = 0;
    const ax0 = v.ax || 0, dN = lim(ax0 * Q.h / L, -G * .32, G * .32), Nf = max(1.2, G * Q.wf - dN), Nr = max(1.2, G * (1 - Q.wf) + dN), Df = mu * (1 - Q.sub) * Nf * (.5 / Q.wf) ** .75, Dr = mu * (1 + Q.sub) * Nr * (.5 / (1 - Q.wf)) ** .75; // a potência .75 compensa: carro de frente pesada tem pneu acertado para isso
    const kf = Q.tr == 'F' ? 1 : Q.tr == 'A' ? .42 : 0, n = ab0 < 9 ? 3 : 2, h = dt / n, sg = sign(s) || 1; const kw = s < 0 ? sua(6, 12, ab0) : sua(1.2, 5.5, ab0); const calma = (hand ? 0 : 1) * 2.2 * sua(14, 36, ab0); /* correndo, o carro gira com mais calma e não dá aquela chicotada */ let patina = 0, som = 0, FY = 0, FX_ = 0;
    for (let i = 0; i < n; i++) { s = v.v; const ab = abs(s), vx = max(ab, 2.2), af = atan2(v.vl + lf * v.wy, vx) - de * (s < -.3 ? -1 : 1), ar = atan2(v.vl - lr * v.wy, vx);
      // força para a frente em cada eixo, sem passar do que o pneu tem
      const seg = am > 0 ? 1 - Q.tc * sua(.13, .42, abs(ar)) * (hand ? .3 : 1) : 1; let xf = am * seg * kf, xr = am * seg * (1 - kf); if (fr) { const f = min(fr, (Df + Dr) * .9); xf -= sg * min(f * .62, Df * .92); xr -= sg * min(f * .38, Dr * .80); } if (hand && ab > .3) xr -= sg * Dr * .50;
      const cf = Df * .97, cr = Dr * (hand ? .60 : .97); if (abs(xf) > cf) { if (am > 0) patina = max(patina, (abs(xf) - cf) / cf); xf = sign(xf) * cf; } if (abs(xr) > cr) { if (am > 0) patina = max(patina, (abs(xr) - cr) / cr); xr = sign(xr) * cr; }
      const uf = xf * (am > 0 ? Q.solta : 1), ur = xr * (am > 0 ? Q.solta : 1), Yf = sqrt(max(Df * Df * .16, Df * Df - uf * uf)), Yr = sqrt(max(Dr * Dr * .20, Dr * Dr - ur * ur)) * (hand ? .46 : 1), fyf = -Yf * pneu(af), fyr = -Yr * pneu(ar), cd = cos(de), sd = sin(de);
      const FY_ = fyf * cd + fyr + xf * sd, ax = xf * cd + xr - fyf * sd * .55 * kw, Iz = lf * lr * Q.giro;
      v.v += (ax + v.wy * v.vl + (A.resto || 0)) * h; v.vl += (FY_ - v.wy * s) * h; v.wy += ((lf * (fyf * cd + xf * sd) - lr * fyr) / Iz - v.wy * calma) * h; FY += FY_ / n; FX_ += ax / n; som = max(som, abs(ar) - .16, (abs(af) - .20) * .8); }
    // devagar ou de ré o carro simplesmente segue as rodas, sem escorregar
    { const ab = abs(v.v), w = v.v < 0 ? sua(6, 12, ab) : sua(1.2, 5.5, ab), wk = v.v * tan(lim(est * Q.vira * (v.v < -.3 ? 1 : 1), -Q.vira, Q.vira)) / L; if (w < 1) { const cap = ayM * .8 / max(ab, 1), wq = lim(wk, -cap, cap); v.wy = mis(apr(v.wy, wq, 14, dt), v.wy, w); v.vl = mis(apr(v.vl, wq * lr * .9, 14, dt), v.vl, w); if (ab < 4) v.est = apr(v.est, est * Q.vira, 20, dt); } }
    // ajuda contra rodar: sem freio de mão, giro acima do que a curva pede é cortado aos poucos
    if (!hand) { const ab = abs(v.v), wl = ayM * 1.12 / max(ab, 5), ex = abs(v.wy) - wl; if (ex > 0) v.wy -= sign(v.wy) * ex * min(1, 5 * dt); const b = ab > 4 && v.v > 0 ? abs(atan2(v.vl, ab)) : 0; if (b > .55) v.wy *= exp(-(b - .55) * 5 * dt); }
    v.ax = apr(ax0, FX_, 16, dt); v.ay = apr(v.ay || 0, FY, 18, dt); v.slip = lim(max(som / .26, min(1, patina * 1.6)) + (hand && abs(v.v) > 4 ? .35 : 0), 0, 1);
  }
  // moto: primeiro deita, depois faz a curva. w: rapidez para deitar; emp: tendência de empinar na arrancada
  const M = { base: { vira: .58, g: 1.92, w: 10.5, z: .90, emp: 0, troca: .10 }, moto_popular: { w: 11, g: 1.90 }, moto_trilha: { w: 10.5, vira: .64, emp: .10 }, moto_esportiva: { w: 12, g: 1.98, vira: .52, emp: .30, troca: .055 }, moto_alta: { w: 12.5, z: 1.0, g: 1.86, emp: .10 }, moto_policial: { w: 10, emp: .08 }, moto_carioca: { w: 11.5, vira: .60, g: 1.94 }, moto_noturna7: { w: 12, emp: .22, troca: .08 }, moto_noturna9: { w: 12.2, emp: .38, troca: .06, g: 1.95 }, moto_centauro: { w: 12.6, g: 2.0, vira: .50, emp: .32, troca: .045 }, moto_sertao: { w: 11.9, vira: .64, emp: .16, g: 1.90 } };
  const jeitoM = K => K.jeito_ || (K.jeito_ = { ...M.base, ...M[K.id], ...K.dir });
  function moto(v, c, dt, A) {
    const Q = jeitoM(A.K), L = A.ent, est = volante(v, c.est, dt, 0), s = v.v, ab = abs(s), ayM = A.ade * Q.g, hand = c.mao && A.chao ? 1 : 0; v.tomb = v.tomb || 0; v.wt = v.wt || 0;
    if (!A.chao) { v.v += (A.resto || 0) * dt; v.wy *= exp(-.3 * dt); v.ax = 0; v.slip = 0; v.wt *= exp(-2 * dt); v.emp = apr(v.emp || 0, 0, 2, dt); return; }
    const gas = v.gas; let a = 0; if (gas > .02 && s > -.6) a = A.pot ? min(ayM * .95, motor(v, A.pot, A.vm, gas, Q, dt)) : 0; else if (gas < -.02) a = s > .6 ? -min(A.fre * -gas, ayM * .82) : A.pot * .55 * gas * max(0, 1 - ab / 5); else if (gas > .02) a = A.fre * gas; if (!(gas > .02 && s > -.6)) v.tTr = 0; if (hand && ab > .3) a -= sign(s) * A.ade * .62;
    v.v += (a + (A.resto || 0)) * dt; const kFr = 1 - .35 * min(1, abs(min(0, a)) / (ayM * .8)); // freando forte sobra menos pneu para a curva
    const lat = est * min(ayM * kFr, ab * ab * tan(Q.vira) / L), al = atan(lat / G), w = Q.w * mis(1, .80, min(1, ab / 50)); v.wt += (w * w * (al - v.tomb) - 2 * Q.z * w * v.wt) * dt; v.tomb += v.wt * dt;
    const q = sua(2.2, 7.5, ab), wk = s * tan(est * Q.vira) / L, wb = G * tan(lim(v.tomb, -1.06, 1.06)) / max(ab, 3) * (s < 0 ? -1 : 1); v.wy = apr(v.wy, mis(wk, wb, q), 20, dt); if (hand && ab > 5) v.wy += est * 1.5 * dt * 8 * .12;
    v.vl = apr(v.vl, hand && ab > 5 ? -v.wy * 1.1 : 0, 7, dt); v.est = apr(v.est, est * Q.vira * mis(1, .10, q) - v.wt * .035 * q, 18, dt);
    const e = Q.emp && gas > .85 && ab > 1.2 && abs(v.tomb) < .45 ? Q.emp * lim((a / G - .55) * 1.6, 0, 1) * max(0, 1 - ab / 27) : a < -8 && ab > 6 ? -.05 : 0; v.emp = apr(v.emp || 0, e, e > (v.emp || 0) ? 4.2 : 7, dt);
    v.ax = apr(v.ax || 0, a, 14, dt); v.ay = v.wy * v.v; v.slip = hand && ab > 4 ? min(1, ab / 14) : 0; }
  // carroceria em cima das molas: deita, mergulha e balança um pouco antes de parar
  function corpo(v, K, dt) { const Q = jeito(K), w = Q.mola, z = Q.am, tz = lim((v.ay || 0) * Q.rola, -.125, .125), tx = lim(-(v.ax || 0) * Q.merg, -.075, .075); v.vZ = (v.vZ || 0) + (w * w * (tz - v.inZ) - 2 * z * w * (v.vZ || 0)) * dt; v.inZ += v.vZ * dt; v.vX = (v.vX || 0) + (w * w * (tx - v.inX) - 2 * z * w * (v.vX || 0)) * dt; v.inX += v.vX * dt; }
  // conta-giros: sobe dentro de cada marcha e cai na troca
  function giros(v, vm, lig, dt) { const r = abs(v.v) / vm, g = v.v < -.3 ? 0 : v.mch || 1, alvo = !lig ? 0 : g ? lim(.18 + .82 * r / FX[g], .16, 1) : lim(.2 + abs(v.v) / 11, .2, .9); v.marcha = g; v.rpm = apr(v.rpm, lig ? max(alvo, abs(v.v) < 1.5 && v.gas > .1 ? .30 + .28 * v.gas : .13, (v.patina || 0) * .9) : 0, v.tTr > 0 ? 16 : 9, dt); }
  return { J, M, jeito, jeitoM, carro, moto, corpo, giros, volante, motor, pneu, sua, apr, lim, mis };
})();
if (typeof module !== 'undefined') module.exports = DIRECAO;
