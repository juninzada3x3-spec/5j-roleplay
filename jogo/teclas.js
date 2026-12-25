// Teclas que o jogador pode trocar. O jogo inteiro pensa nas teclas originais; aqui a tecla apertada vira a original.
var TECLAS = (() => {
  const L = [
    ['Andar', [['KeyW', 'Para a frente'], ['KeyS', 'Para trás'], ['KeyA', 'Para a esquerda'], ['KeyD', 'Para a direita'], ['ShiftLeft', 'Correr'], ['AltLeft', 'Andar devagar'], ['Space', 'Pular, subir em muro; mirando, rolar'], ['KeyC', 'Agachar; com Correr, corre agachado; na água, mergulhar'], ['CapsLock', 'Andar devagar (liga e desliga)']]],
    ['Ações', [['KeyE', 'Interagir'], ['KeyF', 'Entrar e sair do veículo'], ['KeyU', 'Trancar veículo ou casa'], ['KeyI', 'Mochila'], ['KeyP', 'Celular'], ['KeyM', 'Mapa'], ['KeyG', 'Gestos; no carro, liga o motor'], ['KeyX', 'Mãos para cima; no carro, seta direita'], ['KeyQ', 'Encostar na cobertura; no helicóptero, girar para a esquerda']]],
    ['Armas', [['Mouse0', 'Atirar, usar o que está na mão'], ['Mouse2', 'Mirar'], ['Tab', 'Roda de armas (segure e mexa o mouse)'], ['KeyR', 'Recarregar; no carro, sirene'], ['Digit1', 'Guardar a arma'], ['Digit2', 'Primeira arma'], ['Digit3', 'Segunda arma'], ['Digit4', 'Terceira arma'], ['Digit5', 'Quarta arma'], ['KeyH', 'Usar bandagem; no carro, buzina']]],
    ['Veículo', [['KeyL', 'Farol'], ['KeyZ', 'Seta esquerda'], ['KeyB', 'Pisca-alerta']]],
    ['Conversa', [['KeyT', 'Escrever no chat'], ['KeyN', 'Falar perto'], ['KeyK', 'Falar no rádio (segure)'], ['KeyJ', 'Abrir o rádio']]],
    ['Câmera e menus', [['KeyV', 'Trocar a câmera'], ['KeyO', 'Trocar o ombro da câmera'], ['Mouse1', 'Olhar em volta sem mudar o rumo (segure)'], ['F1', 'Lista de comandos'], ['F2', 'Configurações'], ['F6', 'Painel de desempenho']]],
    ['Equipe', [['F9', 'Painel de administrador'], ['F4', 'Voar'], ['F7', 'Ir até a marca do mapa']]],
  ], PAD = L.flatMap(g => g[1].map(q => q[0])), NOME = { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift direito', AltLeft: 'Alt', AltRight: 'Alt Gr', ControlLeft: 'Ctrl', ControlRight: 'Ctrl direito', Tab: 'Tab', Enter: 'Enter', Backspace: 'Apagar', CapsLock: 'Caps Lock', Mouse0: 'Botão esquerdo', Mouse1: 'Botão do meio', Mouse2: 'Botão direito', Mouse3: 'Botão lateral 1', Mouse4: 'Botão lateral 2', ArrowUp: 'Seta para cima', ArrowDown: 'Seta para baixo', ArrowLeft: 'Seta para a esquerda', ArrowRight: 'Seta para a direita', Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down', Semicolon: 'Ç', Quote: '~', Comma: ',', Period: '.', Slash: ';', Minus: '-', Equal: '=', Backquote: '\'', BracketLeft: '´', BracketRight: '[', Backslash: ']', IntlBackslash: '\\', IntlRo: '/' };
  let mapa = {}, letra = {}, volta = new Map(); // mapa: original → tecla de verdade
  const conta = () => { volta = new Map(); for (const o of PAD) if (mapa[o]) volta.set(mapa[o], o); };
  try { const s = JSON.parse(localStorage.getItem('5j.teclas') || '{}'); mapa = s.mapa || {}; letra = s.letra || {}; } catch { } for (const k in mapa) if (!PAD.includes(k)) delete mapa[k]; conta();
  const salva = () => { conta(); try { localStorage.setItem('5j.teclas', JSON.stringify({ mapa, letra })); } catch { } };
  // tecla apertada → tecla que o jogo entende ('' quando ela ficou sem função)
  const de = c => volta.get(c) || (mapa[c] ? '' : c), atual = o => mapa[o] || o;
  const rot = c => letra[c] || NOME[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
  const nome = o => rot(atual(o));
  // texto curto usado nas dicas da tela: 'E', 'Espaço', 'F'
  const dica = t => /^[A-Z]$/.test(t) ? nome('Key' + t) : t == 'Espaço' ? nome('Space') : t == 'Shift' ? nome('ShiftLeft') : /^F\d$/.test(t) ? nome(t) : t;
  // troca: se a tecla já era de outra ação, as duas trocam de lugar
  function poe(o, c, l) { const antes = atual(o), dono = PAD.find(q => q != o && atual(q) == c); if (l && l.length == 1 && /\S/.test(l) && /^(Key|Semi|Quote|Comma|Period|Slash|Minus|Equal|Back|Brack|Intl)/.test(c)) letra[c] = l.toUpperCase(); const por = (q, t) => { if (t == q) delete mapa[q]; else mapa[q] = t; }; if (dono) por(dono, antes); por(o, c); salva(); return dono; }
  function padrao() { mapa = {}; salva(); }
  return { L, de, nome, dica, poe, padrao, atual, get mudou() { return Object.keys(mapa).length; } };
})();
