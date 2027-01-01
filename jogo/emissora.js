// TV 5J: equipe, transmissão ao vivo, reportagens, notícias e pronunciamentos. Só regras do servidor.
var EMISSORA = (() => {
  function monta(x) { const A = {}; return { acoes: A, tique() { }, sai() { }, periodo() { }, eu: () => ({}) }; }
  function junta(A, B) { }
  return { monta, junta };
})();
if (typeof module !== 'undefined') module.exports = EMISSORA;
