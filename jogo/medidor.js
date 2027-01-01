// Medidas de verdade do servidor, para o painel da equipe: quanto cada volta do relógio custa, memória e há quanto tempo está ligado.
var MEDIDOR = (() => {
  const ag = () => typeof performance !== 'undefined' ? performance.now() : Date.now(), GUARDA = 750; // cerca de um minuto
  function criar() {
    const custo = [], passo = [], ini = Date.now(); let ult = 0, voltas = 0;
    const poe = (l, v) => { l.push(v); if (l.length > GUARDA) l.shift(); }, media = l => l.length ? l.reduce((s, v) => s + v, 0) / l.length : 0, arred = v => Math.round(v * 100) / 100;
    return {
      mede: tique => dt => { const a = ag(); if (ult) poe(passo, a - ult); ult = a; tique(dt); poe(custo, ag() - a); voltas++; },
      ler() {
        const P = typeof process !== 'undefined' && process.memoryUsage ? process : null;
        return { servidor: typeof window === 'undefined' ? 1 : 0, ligado: Math.round((Date.now() - ini) / 1000), voltas, medio: arred(media(custo)), pior: arred(custo.reduce((m, v) => v > m ? v : m, 0)), passo: Math.round(media(passo)), mem: P ? Math.round(P.memoryUsage().rss / 1048576) : 0 };
      }
    };
  }
  return { criar };
})();
if (typeof module !== 'undefined') module.exports = MEDIDOR;
