// Mesas de até seis jogadores: pôquer Texas Hold'em e vinte e um. Embaralhar, distribuir, conferir e pagar é só no servidor.
var MESAS = (() => {
  function monta(x) { return { acoes: {}, tique() { }, sai() { } }; }
  return { monta };
})();
if (typeof module !== 'undefined') module.exports = MESAS;
