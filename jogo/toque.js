// Celular e tablet: arruma a tela para o dedo e põe na mão tudo o que no computador é tecla.
// Só liga em tela de toque. Os botões fazem o mesmo que a tecla (JOGO.aperta e JOGO.larga).
var TOQUE5J = (() => {
  if (typeof matchMedia != 'function' || !matchMedia('(pointer:coarse)').matches) return null;
  const css = document.createElement('style'); css.textContent = `
body.jogo #j #tq{grid-template-columns:repeat(4,56px);gap:8px;right:calc(10px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom))}
body.jogo #j #tq button{width:56px;height:52px;min-height:44px;border-radius:14px!important;font-size:11.5px!important;line-height:1.15;touch-action:none}
#tq button[data-x=atira]{order:-4}#tq button[data-x=mira]{order:-3}#tq button[data-x=recarrega]{order:-2}#tq button[data-x=mais]{order:-1}
#tq button.ligado{outline:2px solid #ffb800}
body.jogo #joy,body.jogo #j #joy{left:calc(16px + env(safe-area-inset-left))!important;bottom:calc(14px + env(safe-area-inset-bottom))!important}
body.jogo #j #toque{right:calc(270px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom))}
body.jogo #j #toque button{min-height:44px}
#j #dicas{left:calc(50% - 60px);bottom:calc(8px + env(safe-area-inset-bottom));max-width:calc(100% - 430px);pointer-events:none}
#j #dicas div{pointer-events:auto;cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:14px;white-space:normal}
#j #dicas kbd{display:none}
#j #acao{bottom:calc(112px + env(safe-area-inset-bottom));left:calc(50% - 60px);min-height:48px}
#j #hudv{--u:5.6px}
#j #ruaH b,#j #ruaH time,#j #ruaH span,#j #barras b{font-size:11px}
#j #vozH em{display:none}
#j #mapaH{pointer-events:auto;cursor:pointer}
#j #avisos{top:calc(40px + env(safe-area-inset-top));bottom:auto;left:calc(50% - 40px);right:auto;transform:translateX(-50%);width:min(340px,42%);max-height:150px;overflow:hidden;font-size:13px}
#j #vel{left:50%;right:auto;bottom:calc(168px + env(safe-area-inset-bottom));transform:translateX(-50%) scale(.6);transform-origin:center bottom}
#j #muni{right:calc(270px + env(safe-area-inset-right));bottom:calc(70px + env(safe-area-inset-bottom))}
#j #chat{bottom:calc(178px + env(safe-area-inset-bottom));max-width:min(320px,40%)}
body.tq-fora #tq,body.jogo.tq-fora #joy,body.jogo.tq-fora #j #joy,body.tq-fora #toque,body.tq-fora #j #dicas,body.tq-fora #j #acao{display:none!important}
#j #fecha5j{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(4px + env(safe-area-inset-bottom));z-index:12;min-height:44px!important;min-width:130px;border-radius:12px;pointer-events:auto}
#j #inv button,#j #inv input{min-height:40px!important;min-width:40px;font-size:12.5px!important}
#j #inv small,#j #inv footer,#j #inv .pn span,#j #inv b,#j #inv em{font-size:max(11px,1em)!important}
#j #inv header p,#j #inv .orgF{font-size:12px!important}
#j #inv footer{display:none}
#j #inv{padding-bottom:calc(52px + env(safe-area-inset-bottom))!important}
#j #inv input{min-width:0;width:100%}#j #inv header button{padding:4px 8px!important}
#j #mapaJ .mjB,#mapaJ .mjB,#mapaJ button{min-height:40px!important}
body.tq-fora #j #mapaH{pointer-events:none}
#j #mapaJ #mjD{top:8px;bottom:auto;left:8px;transform:none;font-size:13px;white-space:normal;max-width:60%;pointer-events:none}
#j #fone .apps button{min-height:46px}
#j #mapaJ button{min-height:40px!important}#j #mapaJ .olho,#j #mapaJ button[aria-label]{min-width:40px}
#j #menu button,#j #menu .cs button,#j #menu.lado .nav button,#j #tabl button,#j #cria button,#j #rad button,#j #con button,#j #cas button{min-height:40px!important;min-width:40px}
#j #menu input,#j #menu select,#j #tabl input,#j #tabl select{min-height:40px}
body.tq-fora #j #avisos{top:auto;bottom:calc(6px + env(safe-area-inset-bottom));left:8px;transform:none;width:min(300px,38%)}
#vire5j{display:none;position:fixed;inset:0;z-index:40;background:#0c1119;color:#eef2f7;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font:600 18px/1.4 Overpass,"Segoe UI",sans-serif;pointer-events:auto}
#vire5j svg{width:72px;height:72px;fill:none;stroke:#f5b932;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#vire5j button{min-height:48px;padding:12px 20px;border-radius:12px;border:1px solid #ffffff30;background:transparent;color:inherit;font:600 15px Overpass,"Segoe UI",sans-serif}
@media (orientation:portrait) and (max-width:600px){body.jogo #j #tq{grid-template-columns:repeat(4,50px);gap:6px}body.jogo #j #tq button{width:50px;font-size:10.5px!important}#vire5j{display:flex}#vire5j.nao{display:none}}
`; document.head.append(css);
  const vire = document.createElement('div'); vire.id = 'vire5j'; vire.setAttribute('role', 'alertdialog');
  vire.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M7 6a8 8 0 0 1 10 0M17 2.5V6h-3.5"/></svg><b>Vire o celular de lado para jogar</b><button type="button">Continuar em pé</button>';
  vire.querySelector('button').onclick = () => vire.classList.add('nao'); document.body.append(vire);
  const J = () => window.JOGO, EU = () => globalThis.ATORES?.EU, vei = () => EU()?.A?.vei, armado = () => !!EU()?.arma && !vei();
  const tocar = k => { J().aperta?.(k); J().larga?.(k); }, comando = t => globalThis.CMD?.roda(t, 1);
  // tudo o que não cabe na tela fica em "Mais": [nome, explicação, o que faz]
  function lista() {
    const v = vei(), t = (n, k, d) => ({ n, d, f: () => { TELA.menu(); tocar(k); } }), c = (n, cmd, d) => ({ n, d, f: () => { TELA.menu(); comando(cmd); } });
    return (v ? [t('Ligar ou desligar o motor', 'KeyG'), t('Farol', 'KeyL'), t('Buzina ou bandagem', 'KeyH'), v.cat?.serv ? t('Sirene', 'KeyR') : null, t('Seta para a esquerda', 'KeyZ'), t('Seta para a direita', 'KeyX'), t('Pisca-alerta', 'KeyB'), t('Vidros', 'Home'), c('Porta-malas', '/malas'), t('Trocar de lugar', 'KeyY'), t('Trancar ou destrancar', 'KeyU')]
      : [{ n: 'Trocar de arma', d: 'Passa para a próxima arma da mochila', f: () => { TELA.menu(); globalThis.ARMAS5J?.troca() || globalThis.RODA?.gira(1); } }, armado() ? t('Recarregar', 'KeyR') : null, t('Usar bandagem', 'KeyH'), t('Encostar para se proteger', 'KeyQ'), t('Mãos para cima', 'KeyX'), t('Gestos e animações', 'KeyG'), t('Trancar ou destrancar', 'KeyU'), c('Camisa', '/camisa', 'Tirar ou vestir'), c('Capuz', '/capuz', 'Levantar ou abaixar'), c('Máscara', '/mascara', 'Tirar ou colocar')])
      .concat([{ h: 'Conversa e jogo' }, t('Escrever no chat', 'KeyT'), t('Rádio', 'KeyJ'), t('Trocar o ombro da câmera', 'KeyO'), { n: 'Configurações', f: () => { TELA.menu(); J().pausa('video'); } }, { n: 'Comandos do jogo', f: () => { TELA.menu(); J().comandos(); } }, J().E?.vip && globalThis.VIP ? { n: 'Painel VIP', f: () => { TELA.menu(); VIP.abre(); } } : null, globalThis.ADM?.nivel() >= 30 ? { n: 'Painel da equipe', f: () => { TELA.menu(); ADM.abre(); } } : null]).filter(Boolean);
  }
  const mais = () => TELA.menu({ id: 'mais', t: 'Mais ações', sub: vei() ? 'No veículo' : 'A pé', itens: lista() });
  function monta() {
    const tq = document.getElementById('tq'); if (!tq || !tq.children.length || tq.dataset.meu) return; tq.dataset.meu = 1;
    for (const [x, n, k, segura] of [['atira', 'Atirar', 'Mouse0', 1], ['mira', 'Mirar', 'Mouse2'], ['recarrega', 'Trocar arma'], ['mais', 'Mais']]) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.x = x; b.textContent = n; tq.append(b);
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (!J()?.ativo) return;
        if (x == 'mais') return mais(); if (x == 'recarrega') return void (globalThis.ARMAS5J?.troca() || globalThis.RODA?.gira(1));
        if (x == 'mira') { const on = b.classList.toggle('ligado'); return J()[on ? 'aperta' : 'larga']?.(k); }
        if (segura) return J().aperta?.(k); tocar(k); });
      if (segura) for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, () => J()?.larga?.(k));
    }
  }
  // o que aparece depende do que a pessoa está fazendo
  function quadro() {
    const aberto = J()?.modo != 'joga' || !!(globalThis.TELA?.menuOn || TELA?.fone() || globalThis.INV?.on || globalThis.RADIO?.aberto || globalThis.CMD?.on || globalThis.CASSINO?.on || globalThis.CENA?.estado.painel || globalThis.TABLET?.on);
    document.body.classList.toggle('tq-fora', aberto); fecha.style.display = globalThis.INV?.on ? 'block' : 'none';
    monta(); const m = document.getElementById('mapaH'); if (m && !m.onclick) { m.setAttribute('role', 'button'); m.setAttribute('aria-label', 'Abrir o mapa'); m.onclick = () => J()?.ativo && tocar('KeyM'); }
    const tq = document.getElementById('tq'); if (!tq?.dataset.meu) return; const v = vei(), a = armado();
    for (const b of tq.children) { const x = b.dataset.x;
      if (x == 'atira' || x == 'mira') { b.style.visibility = a ? '' : 'hidden'; if (x == 'mira' && !a && b.classList.contains('ligado')) { b.classList.remove('ligado'); J()?.larga?.('Mouse2'); } }
      if (x == 'recarrega') b.style.visibility = v ? 'hidden' : '';
      if (b.dataset.k == 'KeyF') { const n = v ? 'Sair' : 'Entrar'; if (b.textContent != n) b.textContent = n; } }
  }
  const fecha = document.createElement('button'); fecha.type = 'button'; fecha.id = 'fecha5j'; fecha.textContent = 'Fechar'; fecha.onclick = () => { if (globalThis.INV?.on) INV.fecha(); quadro(); }; (document.getElementById('j') || document.body).append(fecha);
  setInterval(quadro, 200);
  return { quadro, lista, mais };
})();
