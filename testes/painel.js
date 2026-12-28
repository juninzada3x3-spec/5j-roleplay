// F9 e Insert usam o cargo atual, mesmo com as preferências do dono já salvas.
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const NUCLEO = require('../jogo/nucleo.js');
let tela, tecla;
const pessoa = { nome: 'Teste', cpf: '123', papel: 'jogador' };
const ctx = vm.createContext({
  NUCLEO, CATALOGO: globalThis.CATALOGO, THREE: {}, ATORES: { EU: {} },
  JOGO: { E: {}, modo: 'joga', arma: 'fuzil' },
  localStorage: { getItem: () => JSON.stringify({ esp: 1, aim: 1, sil: 1, aQuando: 'sempre' }) },
  addEventListener: (ev, f) => { if (ev === 'keydown') tecla = f; },
  TELA: { menu: q => { tela = q; }, aviso() {}, esc: s => s },
  REDE: { pede: async () => ({ ok: true, nivel: ctx.ADM.nivel(), jog: [pessoa] }) }
});
for (const nome of ['adm', 'dono']) {
  const arquivo = __dirname + '/../jogo/' + nome + '.js';
  vm.runInContext(fs.readFileSync(arquivo, 'utf8'), ctx, { filename: arquivo });
}

(async () => {
  for (const papel of ['dono', 'moderador', 'admin', 'suporte', 'jogador']) {
    ctx.JOGO.E.papel = papel;
    const dono = papel === 'dono';
    tela = null;
    await ctx.ADM.abre('eu');
    assert.equal(!!tela?.itens.some(i => /Painel do dono/.test(i.n)), dono, papel);
    if (dono || papel === 'moderador') {
      await ctx.ADM.abre('jog', pessoa.cpf);
      const cargos = tela.itens.find(i => i?.abas).abas;
      assert.ok(cargos.some(([k]) => k === 'moderador'));
      assert.equal(cargos.some(([k]) => k === 'dono'), dono);
    }
    tela = null;
    tecla({ code: 'Insert', target: {}, preventDefault() {} });
    assert.equal(!!tela, dono, papel);
    if (dono) {
      assert.deepEqual(Array.from(tela.itens[0].abas, i => i[0]), ['esp', 'aim', 'sil', 'ger']);
    } else {
      for (const aba of ['esp', 'aim', 'sil']) {
        ctx.DONO.abre(aba);
        assert.equal(tela, null);
      }
      ctx.DONO.quadro({}, 1/60);
      ctx.DONO.mira({}, 1/60, 1);
      assert.equal(ctx.DONO.silent({}, { muni: 'municao556' }), null);
    }
  }
  console.log('Permissões do painel nos cinco cargos OK');
})();
