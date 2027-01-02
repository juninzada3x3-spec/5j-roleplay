// DIREÇÃO: como carro e moto respondem. Cada eixo tem o seu pneu (gruda, chega no limite e escorrega aos poucos), o peso vai para trás ao acelerar e para a frente ao frear,
// e o carro tem inércia para girar. Por cima disso há uma ajuda leve para o teclado: o volante não passa do ponto e acompanha a traseira quando ela sai.
// Só contas, sem desenho nem som, para poder ser testado sozinho (testes/direcao.js). Velocidades em m/s, ângulos em radianos.
var DIRECAO = (() => {
  const { tan, atan, min, max, abs, sign, exp, pow } = Math, G = 9.8, lim = (v, a, b) => v < a ? a : v > b ? b : v, mis = (a, b, t) => a + (b - a) * t, sua = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, apr = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
  // jeito de cada categoria. tr: tração (F frente, R trás, A quatro rodas); wf: peso na frente; h: altura do peso; g: quanto o pneu segura de lado; sub: quanto a frente larga antes da traseira;
  // vira: volante no fim (rad); giro: preguiça para girar; tc: ajuda na aceleração (1 = não deixa patinar); mola: rapidez da carroceria; rola e merg: quanto deita na curva e mergulha na freada; troca: tempo de cada marcha
  // A aderência limita o giro. Só o comando de drift solta a traseira.
  // g: força de lado no limite (em gravidades); gira: rapidez para começar e parar de virar; vira: ângulo máximo da roda; vc: velocidade (km/h) em que a curva fechada é feita com o pé no fundo;
  // mola, am, rola, merg: carroceria em cima das molas; troca: tempo de cada marcha
  const J = {
    base: { g: 3.10, gira: 11, vira: .70, vc: 52, mola: 11, zr: .50, zm: .64, rola: .0028, merg: .0050, troca: .16 },
    Popular: { g: 3.00, gira: 11, vc: 50, mola: 9.5, zr: .44, zm: .60, rola: .0031, merg: .0060, troca: .18 }, Hatch: { g: 3.20, gira: 12.5, vc: 54, troca: .13 }, 'Sedã': { g: 3.10, gira: 11, vc: 53 }, 'Táxi': { g: 3.10, gira: 11, vc: 53 },
    SUV: { g: 2.85, gira: 9.5, vc: 50, mola: 8.5, zr: .45, zm: .62, rola: .0041, merg: .0070 }, 'SUV compacto': { g: 3.00, gira: 10.5, vc: 52, mola: 10, rola: .0034, merg: .0060 }, 'SUV de luxo': { g: 2.95, gira: 9.5, vc: 52, mola: 8.5, rola: .0038, merg: .0072, troca: .10 },
    Caminhonete: { g: 2.75, gira: 9, vc: 48, mola: 8, zr: .42, zm: .60, rola: .0042, merg: .0075 }, Van: { g: 2.60, gira: 8.5, vc: 46, mola: 8, zr: .45, zm: .62, rola: .0046, merg: .0068 },
    Esportivo: { g: 3.55, gira: 14, vc: 60, mola: 14, zr: .60, zm: .72, rola: .0019, merg: .0044, troca: .09 }, Superesportivo: { g: 3.90, gira: 15, vc: 66, mola: 17, zr: .70, zm: .80, rola: .0012, merg: .0032, troca: .055 },
    Luxo: { g: 3.20, gira: 11, vc: 56, mola: 9.5, rola: .0029, merg: .0058, troca: .10 }, Viatura: { g: 3.25, gira: 12, vc: 56, rola: .0028 }, 'Ambulância': { g: 2.70, gira: 9, vc: 48, mola: 8, rola: .0043 },
    pesado: { g: 1.80, gira: 5.5, vira: .78, vc: 32, mola: 6.5, rola: .0085, merg: .0055, troca: .28 }
  };
  // quem puxa: F dianteira, R traseira, A as quatro. K.tr no catálogo manda; senão vale a categoria
  const TR = { Popular: 'F', Hatch: 'F', 'Sedã': 'F', 'Táxi': 'F', 'SUV compacto': 'F', Van: 'R', Esportivo: 'R', Superesportivo: 'R', Luxo: 'R', SUV: 'A', 'SUV de luxo': 'A', Caminhonete: 'A', Viatura: 'F', 'Ambulância': 'R' };
  // patina: quanto do chão ruim ela sente; larga: arrancada no seco; forca: quanto o acelerador fecha (ou abre) a curva; sai: quanto a traseira escorrega acelerando
  const TRACAO = { F: { patina: 1, larga: .95, forca: .85, sai: 0 }, R: { patina: 1.4, larga: 1, forca: 1.15, sai: 1 }, A: { patina: .5, larga: 1.05, forca: 1, sai: .15 } };
  const tracaoDe = K => K.tr || (K.pesado ? 'R' : TR[K.cat]) || 'F';
  const jeito = K => K.jeito_ || (K.jeito_ = { ...J.base, ...(K.pesado ? J.pesado : J[K.cat] || {}), ...(K.serv && !K.pesado && J[K.cat] == undefined ? J.Viatura : {}), ...K.dir });

  // Aceleração e frenagem dividem aderência com a curva. O limite seco
  // mantém a resposta de teclado do catálogo. No barro a trilha leva vantagem.
  function tracao(v, a, A, moto) {
    const solo = lim(A.ade / A.K.ader, .35, 1), freia = a * v.v < 0, T = moto || A.K.pesado ? null : TRACAO[tracaoDe(A.K)];
    const curva = sua(2, 16, abs(v.ay || 0)), ruim = 1 - solo;
    const carga = moto ? .32 : A.K.pesado ? .26 : .20;
    const lateral = carga * curva * (freia ? .65 : .30) * (freia ? 1 : ruim);
    const escala = (1 - ruim * (freia ? .95 : .78 * (T ? T.patina : 1))) * (1 - lateral);
    v.perda = lim((1 - escala) * abs(a) / 9, 0, 1);
    return a * escala;
  }
  // Variação de altura que sobra depois de descontar a inclinação da estrada.
  // Integra em passos curtos quando o quadro demora. Não injeta ruído no repouso.
  function suspensao(v, K, dt, altura, subida, rua) {
    const moto = K.classe == 'moto', trilha = moto && K.terra >= .85;
    const w = moto ? (trilha ? 13 : 19) : 10 + jeito(K).mola * .55;
    const z = K.pesado ? .94 : trilha ? .62 : moto ? .71 : .96;
    const curso = K.pesado || trilha ? .125 : moto ? .068 : .09;
    const salto = altura - (v.altRoda ?? altura) - subida * dt;
    v.altRoda = altura;
    const move = v.chao ? sua(.5, 6, abs(v.v)) : 0;
    const degrau = abs(salto) < .65 ? lim(salto, -curso, curso) * move : 0;
    const piso = rua ? 0 : move * min(1,abs(v.v)/18);
    const textura = piso * (.006 * Math.sin(v.x*2.7+v.z*1.8) + .004 * Math.sin(v.z*4.1-v.x));
    v.vsus = lim((v.vsus || 0) - w * degrau * .58, -3, 3);
    let y = v.sus || 0;
    for (let t=min(dt,.1); t>0; t-=1/120) {
      const h=min(t,1/120);
      v.vsus += ((textura-y)*w*w-2*z*w*v.vsus)*h;
      y = lim(y+v.vsus*h,-curso,curso*.78);
    }
    v.sus = y;
    v.trepida = apr(v.trepida || 0, min(1,abs(v.vsus)*.9+piso*.19),12,dt);
  }
  // MOTO NO CHÃO IRREGULAR. A roda é redonda: ela começa a subir a guia antes de o eixo chegar nela.
  // piso(dx) = altura do chão a dx metros do eixo, no rumo da moto. Nada mais alto que 30 cm conta (é parede, não degrau).
  function rodaNoChao(piso, R) {
    const h0 = piso(0); let h = h0;
    for (const d of [.07, .14, .2, .25, .28]) { const desce = R - Math.sqrt(max(0, R * R - d * d)); for (const s of [d, -d]) { const q = piso(s); if (q - h0 < .30) h = max(h, q - desce); } }
    return h;
  }
  // altura e inclinação do chassi seguem o chão por uma mola sem rebote, sem salto de um quadro para o outro.
  // sobe: quanto o chão sobe por segundo (na ladeira o chassi não fica para trás)
  function assentaMoto(v, chao, ang, sobe, dt) {
    v.sb = apr(v.sb || 0, sobe, 14, dt); v.vp = v.vp || 0; v.vy = v.vy || 0;
    const w = 15, wp = 13;
    for (let t = min(dt, .1); t > 1e-9; t -= 1/240) {
      const h = min(t, 1/240);
      v.vy += (w * w * (chao - v.y) + 2 * w * (v.sb - v.vy)) * h; v.y += v.vy * h;
      v.vp += (wp * wp * (ang - v.pitch) - 2 * wp * v.vp) * h; v.pitch += v.vp * h;
    }
    if (v.y < chao - .11) { v.y = chao - .11; v.vy = max(v.vy, v.sb); } // o pneu nunca afunda mais que o curso
  }
  // volante pelo teclado: entra rápido e volta mais rápido ainda; correndo entra com um pouco mais de calma
  function volante(v, alvo, dt, pesado, moto = false) {
    const c0 = v.curva || 0, ab = abs(v.v), solta = abs(alvo) < .01, troca = alvo * c0 < 0;
    // Manobra rápida na vaga, resposta progressiva na estrada. A troca de lado
    // não injeta um pico de volante e o retorno ao centro não deixa ângulo residual.
    alvo = lim(alvo, -1, 1);
    const taxa = (troca ? mis(15, 10, sua(10, 45, ab)) : solta ? 14 : mis(moto ? 13 : 11, moto ? 7 : 5.3, sua(5, 45, ab))) * (pesado ? .68 : 1);
    const novo = apr(c0, alvo, taxa * 1.6, dt);
    return v.curva = abs(novo) < .001 && solta ? 0 : novo;
  }

  // motor: força do motor em m/s² nesta velocidade, com o buraco de cada troca de marcha
  const FX = [0, .14, .28, .46, .68, 1.01], FREIO_MOTOR = [1.5, 1.5, 1.05, .8, .62, .5];
  function motor(v, pot, vm, gas, Q, dt) { const s = max(0, v.v), r = s / vm; let g = v.mch || 1; if (g < 5 && r > FX[g] * 1.0 + .004) { g++; v.tTr = Q.troca * (v.troca ?? 1); } else if (g > 1 && r < FX[g - 1] * .86) { g--; v.tTr = Q.troca * .35 * (v.troca ?? 1); } v.mch = g; v.tTr = max(0, (v.tTr || 0) - dt); const corta = v.tTr > 0 && gas > .1 ? .48 : 1; return (pot * max(0, 1 - Math.pow(r, 2.4)) * corta + (.34 + s * .018 + s * s * .0006) * min(1, r * 3)) * gas; } // a segunda parte vence o vento e o atrito: a velocidade máxima do catálogo é alcançada de verdade

  /* carro. c: {gas -1..1, est -1..1, mao, drift}; A: { K, ent (distância entre eixos), ade (aderência do carro neste chão), pot, vm, fre, resto (m/s² de ladeira e atrito), chao }
     muda em v: v (para a frente), vl (de lado), wy (giro), est (roda), curva, slip, ax, ay */
  function carro(v, c, dt, A) {
    v.troca = A.troca ?? 1; const Q = jeito(A.K), L = A.ent, est = volante(v, c.est + (v.d?.am && abs(v.v) > 3 ? AMASSA.puxa(v) : 0), dt, A.K.pesado), s = v.v, ab = abs(s), para = c.mao ? 1 : 0;
    if (!A.chao) { v.drift = v.patina = 0; v.v += (A.resto || 0) * dt; v.wy *= exp(-.15 * dt); v.vl *= exp(-.5 * dt); v.ax = v.ay = 0; v.slip = 0; v.est = apr(v.est, est * .35, 10, dt); return; }
    const chao = lim(A.ade / A.K.ader, .45, 1), ayM = Q.g * G * chao * (.92 + A.K.ader * .009), gas = v.gas; let a = 0, patina = 0;
    // pneu furado: segura menos, puxa para o lado dele e não deixa correr
    const fu = A.fu, seg = fu ? 1 - min(.55, fu.f * .16 + fu.t * .10) : 1, ayP = ayM * seg;
    // o quanto dá para virar nesta velocidade: a roda no fim quando devagar, o limite do pneu quando correndo
    /* volante a mais e drift fácil: carros de drift (dir.dft) e o Kit de drift da oficina */ const vira = Q.vira + (A.kit ? .08 : 0), df = (Q.dft || 1) * (A.kit ? 1.15 : 1), geo = s * tan(est * vira) / L, lmt = ayP / max(ab, 1), wT = (abs(geo) > lmt ? sign(geo) * lmt * mis(1, pow(abs(est), .35), .6) : geo) + (fu ? fu.puxa * .085 * sua(2, 12, ab) * sign(s) : 0);
    if (para) a = -sign(s) * min((A.K.pesado ? 16.5 : 21) * mis(1, seg, .7), ab / dt); // espaço: freio forte, reto, sem travar roda
    else if (gas > .02 && s > -.6) {
      a = A.pot ? motor(v, A.pot, A.vm, gas, Q, dt) : 0;
      if (A.pot > 9 && ab < 7) patina = .5 * gas;
    }
    else if (gas < -.02) a = s > .6 ? A.fre * 1.25 * gas : A.pot * .60 * gas * max(0, 1 - ab / 10); else if (gas > .02) a = A.fre * 1.25 * gas;
    else if (A.pot && s > .5) { // tirou o pé: o motor segura, mais forte nas marchas baixas, e o câmbio vai reduzindo junto
      let g = 1; while (g < 5 && s / A.vm > FX[g]) g++; v.mch = g; a = -min(1.3, A.pot * .11 * FREIO_MOTOR[g]) * sua(.5, 5, s); } if (!(gas > .02 && s > -.6) || para) v.tTr = 0;
    a = tracao(v, a, A, false);
    const T = TRACAO[tracaoDe(A.K)];
    if (!A.K.pesado && a > 0 && gas > 0) a *= mis(T.larga, 1, sua(4, 22, ab)); // arrancando, cada tração gruda de um jeito
    if (fu) { const lm = limFuro(fu.n); a -= sign(s) * (max(0, ab - lm) * 1.5 + min(ab, 6) * .10 * fu.n); }
    // O volante não corta o motor nem aciona o freio. Ao soltar o drift
    // a traseira recupera a aderência, sem inverter o giro de uma vez.
    const pode = A.K.classe === 'carro' && !A.K.pesado && A.pot > 0 && !para && gas >= -.02 && s >= 0;
    const alvo = pode && c.drift ? 1 : 0;
    v.drift = pode ? apr(v.drift || 0, alvo, alvo ? 8 * df : 6, dt) : 0;
    if (v.drift < .001) v.drift = 0;
    const carga = lim(gas,0,1), roda = v.drift * carga;
    const solta = v.drift * sua(2,9,s) * (1 - .54 * sua(28,53,s));
    if (roda > 0) {
      patina = max(patina, roda * min(1,.92 - .50 * sua(4,20,s) + .35 * abs(est)));
      if (a > 0) {
        a *= 1 - roda * (.33 - .19 * sua(2,12,s)) / df;
        // Com a traseira de lado, o limite considera a velocidade total.
        a *= 1 - sua(.97,1,Math.hypot(s,v.vl)/A.vm);
      }
    }
    v.v += (a + (A.resto || 0)) * dt; if (para && (abs(v.v) < .25 || s * v.v <= 0)) v.v = 0;
    // Compensa a abertura da trajetória sob potência apenas quando o
    // volante está bem virado. Toques curtos mantêm a direção normal.
    const apoio = sua(.45,.96,abs(est))*sua(10,21,s)*chao*seg;
    const ganho = A.K.pesado ? 0 : apoio * carga * lim(.15 + .025*A.pot,.34,.75) * T.forca;
    // no limite com o pé embaixo: quem puxa pela frente abre a curva; quem empurra por trás solta a traseira (mais na chuva e na terra)
    const empurra = tracaoDe(A.K) === 'F' && !A.K.pesado ? apoio * carga * (.045 * lim(2 - A.K.vmax / 56, 0, 1) + .18 * (1 - chao)) : 0;
    const giro = wT * (1 + ganho + solta * (.12 + .17 * carga)) * (1 - empurra);
    v.wy = apr(v.wy, giro, abs(giro)<abs(v.wy)*.9 || giro*v.wy<0 ? Q.gira*1.35 : Q.gira, dt);
    if (ab < 5) v.wy = apr(v.wy, geo, 26 * (1 - ab / 5), dt);
    const normal = v.wy * L * .5 * (A.K.pesado ? mis(.54,-.1,sua(6,30,ab)) : .8-sua(6,30,ab)*.9);
    if (solta && v.v>0) {
      // Gira o vetor de velocidade sem criar energia. Contraesterço
      // recolhe a traseira mais rápido que simplesmente soltar o volante.
      const angulo = -est * solta * (.29 + .30*carga + .13*(1-chao)) * seg * df;
      const vel = Math.hypot(v.v,v.vl); // módulo antes da mudança de direção
      const beta = apr(Math.atan2(v.vl,v.v),angulo,v.vl*est>0 ? 6 : 3.8,dt);
      v.v = vel * Math.cos(beta);
      v.vl = vel * Math.sin(beta);
      patina = max(patina,lim(abs(beta)*1.8,0,1));
    } else {
      // traseira acelerando em curva sai um pouco (bem mais na chuva e na terra); as outras seguem a linha
      const sai = A.K.pesado ? 0 : T.sai * apoio * carga * (.065 + .22 * (1 - chao)) * s;
      v.vl = apr(v.vl, normal - sign(est) * sai, 12, dt);
    }
    v.est = apr(v.est, ab < 3 ? est * vira : est * mis(vira, .16, sua(4, 38, ab)), 22, dt); v.patina = patina;
    v.ax = apr(v.ax || 0, a, 14, dt); v.ay = apr(v.ay || 0, v.wy * v.v, 16, dt); v.slip = lim(max(v.perda * sua(3,10,ab), (abs(v.ay) / ayM - .86) * 2.6 * sua(9, 18, ab), patina * .9, para && ab > 5 ? .55 : 0), 0, 1) * (abs(est) > .55 || para || patina ? 1 : .3);
  }
  // velocidade máxima (m/s) com pneu furado: um 72 km/h, dois 50, três ou quatro 32
  const limFuro = n => n <= 1 ? mis(60, 20, n) : n <= 2 ? mis(20, 14, n - 1) : max(9, mis(14, 9, (n - 2) / 2));
  // moto: primeiro deita, depois faz a curva. w: rapidez para deitar; emp: tendência de empinar na arrancada
  const M = { base: { vira: .62, vc: 54, g: 1.92, w: 13.0, z: .96, emp: 0, troca: .10 }, moto_popular: { w: 13.6, g: 1.90 }, moto_trilha: { w: 13.0, vira: .64, emp: .10 }, moto_esportiva: { w: 14.9, g: 1.98, vira: .52, emp: .30, troca: .055 }, moto_alta: { w: 15.5, z: 1.0, g: 1.86, emp: .10 }, moto_policial: { w: 12.4, emp: .08 }, gov_moto: { w: 12.4, emp: .08 }, moto_carioca: { w: 14.3, vira: .60, g: 1.94 }, moto_noturna7: { w: 14.9, emp: .22, troca: .08 }, moto_noturna9: { w: 15.1, emp: .38, troca: .06, g: 1.95 }, moto_centauro: { w: 15.6, g: 2.0, vira: .50, emp: .32, troca: .045 }, moto_sertao: { w: 14.8, vira: .64, emp: .16, g: 1.90 }, moto_classica: { w: 12.8, vira: .66, emp: .06, g: 1.82, troca: .11 }, moto_arara: { w: 15.8, vira: .72, emp: .18, g: 1.91, troca: .08 }, moto_vesper: { w: 16.8, vira: .54, emp: .25, g: 2.02, troca: .055 } };
  // INCLINAÇÃO que aparece (graus no máximo, por tipo) é separada da força na curva: a moto obedece ao teclado sem deitar no chão.
  const INC = { moto_popular: 28, moto_carioca: 28, moto_classica: 28, moto_trilha: 28, moto_sertao: 28, moto_arara: 28, moto_esportiva: 38, moto_centauro: 38, moto_vesper: 38 };
  // teto da inclinação na velocidade v (m/s): cidade até 22°, o máximo do tipo só na estrada
  const tetoIncl = (Q, v) => v < 13.9 ? mis(.297, .384, sua(5, 13.9, v)) : mis(.384, Q.inc * Math.PI / 180, sua(13.9, 27, v));
  // teclado da moto: a curva cresce enquanto a tecla está apertada (toque curto corrige pouco) e desfaz depressa ao soltar
  function guidao(v, alvo, dt) {
    alvo = lim(alvo, -1, 1); let c = v.curva || 0; const ab = abs(v.v);
    for (let t = min(dt, .1); t > 1e-9; t -= 1/120) { const h = min(t, 1/120), taxa = abs(alvo) < .01 ? mis(22, 16, sua(11.5, 18, ab)) /* em baixa a volta é bem mais rápida que a ida */ : alvo * c < 0 ? 15 : abs(alvo) < abs(c) ? 16 : mis(7, 4.4, sua(8, 40, ab)); c += lim(alvo - c, -taxa * h, taxa * h); }
    return v.curva = abs(c) < .001 ? 0 : c;
  }
  const jeitoM = K => K.jeito_ || (K.jeito_ = { ...M.base, ...M[K.id], inc: INC[K.id] || 32, ...K.dir });
  function moto(v, c, dt, A) {
    const Q = jeitoM(A.K), L = A.ent, est = guidao(v, c.est, dt), s = v.v, ab = abs(s), fuM = A.fu, ayM = A.ade * Q.g * (fuM ? 1 - min(.5, fuM.f * .16 + fuM.t * .09) : 1), hand = c.mao && A.chao ? 1 : 0; v.tomb = v.tomb || 0; v.wt = v.wt || 0;
    if (!A.chao) { v.v += (A.resto || 0) * dt; v.wy *= exp(-.3 * dt); v.ax = 0; v.slip = 0; v.wt *= exp(-4 * dt); v.tomb = apr(v.tomb, 0, 2.2, dt); v.emp = apr(v.emp || 0, 0, 2, dt); return; }
    const gas = v.gas; let a = 0; if (gas > .02 && s > -.6) a = A.pot ? min(ayM * .95, motor(v, A.pot, A.vm, gas, Q, dt)) : 0; else if (gas < -.02) a = s > .6 ? -min(A.fre * -gas, ayM * .82) : A.pot * .55 * gas * max(0, 1 - ab / 5); else if (gas > .02) a = A.fre * gas; if (!(gas > .02 && s > -.6)) v.tTr = 0; if (hand) a = -sign(s) * min(18, ab / dt); a = tracao(v, a, A, true);
    if (fuM) a -= sign(s) * (max(0, ab - limFuro(min(4, fuM.f * .8 + fuM.t * .6))) * 1.6 + min(ab, 6) * .08 * fuM.n);
    v.v += (a + (A.resto || 0)) * dt; if (hand && (abs(v.v) < .25 || s * v.v <= 0)) v.v = 0; const kFr = 1 - .35 * min(1, abs(min(0, a)) / (ayM * .8)); // freando forte sobra menos pneu para a curva
    // Força na curva (1.54.1): cresce com a velocidade, sem depender do acelerador, para não dar tranco ao retomar o motor.
    // Ela decide o raio; a inclinação DESENHADA é separada (o piloto não deita no chão).
    const fk = 1.32 + 1.00 * sua(11, 29, ab), latM = fk * ayM * kFr;
    // manobra pela geometria da frente; o giro acompanha a inclinação e para no que o pneu e o guidão permitem
    const q = sua(2.5, 8.5, ab), ang = est * Q.vira, manobra = tan(ang) / L;
    const teto = tetoIncl(Q, ab) * mis(.25, 1, q), al = lim(est, -1, 1) * teto * sua(.3, 1.5, ab);
    // Inclinação equilibrada: amortecimento crítico, integração estável mesmo a 30 FPS,
    // menos atraso ao trocar de lado e volta plana em manobras/quando se solta o guidão.
    const w = Q.w * 1.35 * mis(1, .86, min(1, ab / 50)), Z = max(1, Q.z);
    const solto = abs(c.est) < .01, devagar = 1 - sua(11.5, 18, ab); // devagar: até uns 40 km/h
    const wv = solto ? w * (1.25 + .35 * devagar) : al * v.tomb < 0 ? w * 1.7 : w; // soltou ou trocou de lado: a moto levanta mais depressa, ainda sem balançar
    for (let t = min(dt, .1); t > 0; t -= 1/120) {
      const h = min(t, 1/120);
      v.wt += (wv * wv * (al - v.tomb) - 2 * Z * wv * v.wt) * h;
      v.tomb += v.wt * h;
    }
    v.tomb = lim(v.tomb, -.70, .70);
    const wk = s * manobra, wb = lim(v.tomb / teto, -1, 1) * min(latM, ab * ab * tan(Q.vira) / L) / max(ab, 4) * sign(s);
    const giroM = min(ab * tan(Q.vira) / L, latM / max(ab, 1)), giro = lim(mis(wk, wb, q), -giroM, giroM);
    // soltou em baixa: o rumo para de girar quase na hora, sem esperar a moto terminar de levantar
    v.wy = apr(v.wy, solto ? giro * (1 - devagar) : giro, solto ? mis(23, 25, devagar) : 23, dt);
    if (abs(v.v) < .03 || s * v.v <= 0) { v.wy = 0; v.vl = 0; }
    v.vl = apr(v.vl, 0, 9, dt);
    // a roda da frente mostra o arco que a moto está fazendo
    const guia = atan(L * v.wy / (ab > .5 ? s : 1));
    v.est = apr(v.est, mis(ang, guia - lim(v.wt * .015, -.06, .06), q), 18, dt);
    /* no asfalto a frente só alivia (2°), não empina sozinha */ const e = Q.emp && gas > .85 && ab > 1.2 && abs(v.tomb) < .25 ? min(.035, Q.emp) * lim((a / G - .55) * 1.6, 0, 1) * max(0, 1 - ab / 27) : a < -8 && ab > 6 ? -.05 : 0; v.emp = apr(v.emp || 0, e, e > (v.emp || 0) ? 4.2 : 7, dt);
    v.ax = apr(v.ax || 0, a, 14, dt); v.ay = v.wy * v.v; v.slip = max(hand && ab > 5 ? .5 : 0, v.perda * sua(3,10,ab)); }
  // guia, buraco ou lombada de um lado só: o degrau entre as rodas da esquerda e da direita dá um tranco de rolagem na carroceria
  function solavanco(v, lados) { const d = lados - (v.lados ?? lados); v.lados = lados; if (v.chao && Math.abs(d) < .25) v.vZ = lim((v.vZ || 0) + d * 3 * sua(.5, 5, Math.abs(v.v)), -.7, .7); }
  // carroceria em cima das molas: deita, mergulha e balança um pouco antes de parar
  function corpo(v,K,dt) {
    // o peso passa e a carroceria assenta em um ou dois balanços: mergulha na freada, agacha na arrancada (menos) e deita na curva
    const Q=jeito(K),w=Q.mola,zr=Q.zr,zm=Q.zm,tz=lim((v.ay||0)*Q.rola*.72,-.085,.085),
      cap=min(.0312,Q.merg*6),ax=v.ax||0,tx=lim(-ax*Q.merg*(ax>0?.55:.40),-cap,cap);
    let x=v.inX||0,y=v.inZ||0,vx=v.vX||0,vy=v.vZ||0;
    // Passos curtos: igual em qualquer quantidade de quadros por segundo.
    for(let t=min(dt,.1);t>0;t-=1/120){const h=min(t,1/120);
      vx+=(w*w*(tx-x)-2*zm*w*vx)*h;vy+=(w*w*(tz-y)-2*zr*w*vy)*h;
      x+=vx*h;y+=vy*h;
    }
    v.inX=lim(x,-.055,.055);v.inZ=lim(y,-.11,.11);
    v.vX=v.inX!==x?0:vx;v.vZ=v.inZ!==y?0:vy;
  }
  // conta-giros: sobe dentro de cada marcha e cai na troca
  function giros(v, vm, lig, dt) { const r = abs(v.v) / vm, g = v.v < -.3 ? 0 : v.mch || 1, alvo = !lig ? 0 : g ? lim(.18 + .82 * r / FX[g], .16, 1) : lim(.2 + abs(v.v) / 11, .2, .9); v.marcha = g; v.rpm = apr(v.rpm, lig ? max(alvo, abs(v.v) < 1.5 && v.gas > .1 ? .30 + .28 * v.gas : .13, (v.patina || 0) * .9) : 0, v.tTr > 0 ? 16 : 9, dt); }
  return { J, M, TR, TRACAO, tracaoDe, suspensao, solavanco, rodaNoChao, assentaMoto, tracao, limFuro, jeito, jeitoM, carro, moto, corpo, giros, volante, motor, sua, apr, lim, mis };
})();
if (typeof module !== 'undefined') module.exports = DIRECAO;


