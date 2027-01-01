// Governo municipal: prefeito, cofre da cidade, solicitações, aprovações, segurança e acesso ao palácio. Só regras do servidor.
var GOVERNO = (() => {
  function monta(x) { const A = {}; return { acoes: A, tique() { }, sai() { }, periodo() { }, eu: () => ({}) }; }
  function junta(A, B) { }
  return { monta, junta };
})();
if (typeof module !== 'undefined') module.exports = GOVERNO;
