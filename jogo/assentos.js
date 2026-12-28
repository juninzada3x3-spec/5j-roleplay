// Quem está em cada lugar de sentar. Uma pessoa por lugar, decidido pelo servidor.
var ASSENTOS = (() => {
  function monta(x) { return { acoes: {}, tique() { }, sai() { }, poe: () => null, solta() { }, quem: () => 0 }; }
  return { monta };
})();
if (typeof module !== 'undefined') module.exports = ASSENTOS;
