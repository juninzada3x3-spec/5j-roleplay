// Os 18 volumes do menu Sons. Cada som do jogo sai por um canal, cada canal tem o seu controle, e todos passam pelo volume geral.
// Aqui só tem conta e gravação, sem tocar nada, para poder ser testado sozinho (testes/som.js). Quem liga os canais é som.js.
var CANAIS = (() => {
  const CHAVE = '5j.volumes', { min, max } = Math;
  // [nome no menu, o que sai por ele, valor de fábrica, ganho em 100%]. Até a 1.42 voz e rádio não passavam pelo som do jogo, que de fábrica é 70%:
  // o ganho maior devolve o nível de sempre, e 100% na voz vale os 200% de antes
  const C = {
    geral: ['Volume geral', 'Tudo o que o jogo toca', .7, 1],
    veiculos: ['Veículos', 'Portas, travas, pneus, vento e batidas', 1, 1],
    motores: ['Motores', 'Carros, motos, barcos e helicópteros', 1, 1],
    escapamentos: ['Escapamentos', 'Ronco do cano, estalos e troca de marcha', 1, 1],
    buzinas: ['Buzinas', 'A sua e a dos outros', 1, 1],
    sirenes: ['Sirenes', 'Viaturas, ambulâncias e alarme de loja', 1, 1],
    tiros: ['Armas e explosões', 'Tiros, balas, recarga, socos e golpes', 1, 1],
    ambiente: ['Ambiente', 'Mar, cidade, bichos, portas e elevador', .8, 1],
    clima: ['Clima', 'Chuva, vento e trovão', .8, 1],
    passos: ['Passos', 'Passos, roupa, fôlego, pulo, queda e nado', 1, 1],
    musica: ['Música', 'A música de abertura e do jogo', .8, 1],
    somauto: ['Som automotivo', 'O som dos carros, o seu e o dos outros', .8, 1],
    festas: ['Boates e festas', 'Boates, cassinos, iate e caixas de som', .8, 1],
    radio: ['Rádio comunicador', 'As vozes e os bipes do rádio', 1, 1 / .7],
    voz: ['Chat de voz', 'Quem está perto e quem está na ligação', .5, 2 / .7],
    celular: ['Celular', 'Toque, mensagens e botões do aparelho', 1, 1],
    interface: ['Interface', 'Cliques, mochila e mesas do cassino', 1, 1],
    notificacoes: ['Notificações', 'Avisos e mensagens do jogo', 1, 1]
  };
  // por onde sai cada som de som.js. Som novo que não estiver aqui faz testes/som.js falhar
  const S = {}; for (const [c, l] of Object.entries({
    veiculos: 'suspensao ferramenta vidroEletrico lataria vidraca raspa raspaPlastico cone porta trava furou murcho batida',
    sirenes: 'alarme sirene',
    tiros: 'tiro acerto bala corpo seco lata vidro zunido soco golpe saca guarda pente luneta blindado',
    passos: 'passo roupa equip puxa respira gemido respingo bolha pulo pouso agua coracao',
    ambiente: 'mar batePorta chave desmonta lixa elevador',
    clima: 'trovao',
    radio: 'aparelho',
    celular: 'recado toque avisoC teclaC foto chama ocupa desliga',
    notificacoes: 'aviso erro msg',
    interface: 'clique dinheiro mexe gazua ficha alavanca rolo trava2 ganhou ganhouG jackpot perdeu bolinha catraca carta cartaM viraM fichasM toqueM vezM'
  })) for (const n of l.split(' ')) S[n] = c;
  // vozR: as vozes do rádio seguiam o volume da voz; quem mexeu nele guarda aqui o quanto, para o rádio não mudar. mus: já escolheu o volume da música (a abertura usa)
  // controles que nasceram de outro: quem já jogava herda a altura que tinha, nada muda sozinho
  const HERDA = { escapamentos: 'motores', clima: 'ambiente', somauto: 'musica', festas: 'musica', notificacoes: 'interface' }, herda = j => { for (const [k, de] of Object.entries(HERDA)) if (!j || j[k] === undefined) V[k] = V[de]; };
  const V = {}, extra = { vozR: 1, mus: 0 }, num = (v, a, b, p) => { if (typeof v == 'string' && !v.trim() || typeof v != 'string' && typeof v != 'number') return p; v = +v; return v !== v ? p : min(b, max(a, v)); };
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } };
  function guarda() { const j = { v: 1 }; for (const k in C) j[k] = +V[k].toFixed(4); try { localStorage.setItem(CHAVE, JSON.stringify({ ...j, ...extra })); } catch { } }
  function fabrica() { for (const k in C) V[k] = C[k][2]; extra.vozR = 1; extra.mus = 0; }
  // quem já jogava: os quatro volumes antigos viram os novos sem mudar a altura de nada. Voz e rádio não passavam pelo som do jogo; se ele estava abaixo de 70%, o geral fica em 70% e são os outros que descem
  function antigas() { const som = num(le('5j.som'), 0, 1, .7), g = max(som, .7), k = som / g, m = le('5j.musica'), voz = num(le('5j.voz'), 0, 2, 1); for (const c in C) V[c] = k; V.geral = g; V.musica = num(m, 0, 1, .8) * k; V.ambiente = num(le('5j.ambiente'), 0, 1, .8) * k; V.radio = .7 / g; V.voz = voz * .35 / g; extra.vozR = voz; extra.mus = num(m, 0, 1, -1) >= 0 ? 1 : 0; herda(); }
  function abre() { fabrica(); let j = null; try { j = JSON.parse(le(CHAVE)); } catch { } if (j && typeof j == 'object' && !Array.isArray(j)) { for (const k in C) V[k] = num(j[k], 0, 1, V[k]); herda(j); extra.vozR = num(j.vozR, 0, 2, 1); extra.mus = num(j.mus, 0, 1, 0) ? 1 : 0; return; } antigas(); guarda(); }
  function poe(c, v) { if (!C[c]) return; V[c] = num(v, 0, 1, V[c]); if (c == 'musica') extra.mus = 1; guarda(); }
  abre(); return { C, S, V, CHAVE, extra, abre, poe, padrao() { fabrica(); guarda(); }, de: n => S[n] || 'interface', ganho: c => V[c] * C[c][3] };
})();
if (typeof module !== 'undefined') module.exports = CANAIS;
