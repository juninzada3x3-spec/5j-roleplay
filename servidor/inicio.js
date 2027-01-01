// Início do servidor na hospedagem: primeiro busca o mundo no cofre, depois abre o jogo.
const fs = require('fs'), path = require('path'), cofre = require('./cofre.js'), mundo = require('./mundo.js');
const diz = (...a) => console.log('[' + new Date().toLocaleTimeString('pt-BR') + ']', ...a);
(async () => {
  if (cofre.ligado) {
    const dir = process.env.DADOS || path.join(__dirname, 'dados');
    fs.mkdirSync(dir, {recursive:true});
    const e = await cofre.abre(diz);
    if (e) {
      if (!mundo.valido(e)) throw new Error('Mundo incompleto ou incompatível no cofre.');
      await mundo.grava(dir, JSON.stringify(e));
      diz('Mundo carregado do cofre:', Object.keys(e.pers).length, 'personagens.');
    } else diz('Cofre vazio. Verificando o disco local.');
  } else if (process.env.RENDER) {
    diz('ATENÇÃO: sem SUPABASE_URL e SUPABASE_CHAVE o disco da hospedagem não é permanente.');
  }
  require('./servidor.js');
})().catch(e => { diz('Não consegui abrir o servidor. Inicialização interrompida para preservar o progresso:', e.message); process.exit(1); });
