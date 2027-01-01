// Empresas: conta própria, equipe, cargos, salários, estoque e relatórios de todo estabelecimento da cidade. Só regras do servidor.
var FIRMA = (() => {
  function monta(x) { const A = {}; return { acoes: A, tique() { }, sai() { }, periodo() { }, eu: () => ({}) }; }
  function junta(A, B) { }
  return { monta, junta };
})();
if (typeof module !== 'undefined') module.exports = FIRMA;
