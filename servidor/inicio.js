// Início do servidor na hospedagem: primeiro busca o mundo no cofre, depois abre o jogo.
const fs = require('fs'), path = require('path'), cofre = require('./cofre.js'), diz = (...a) => console.log('[' + new Date().toLocaleTimeString('pt-BR') + ']', ...a);
(async () => {
  if (cofre.ligado) { const D = process.env.DADOS || path.join(__dirname, 'dados'); fs.mkdirSync(D, { recursive: true }); const e = await cofre.abre(diz); if (e) { fs.writeFileSync(path.join(D, 'mundo.json'), JSON.stringify(e)); diz('Mundo carregado do cofre:', Object.keys(e.pers).length, 'personagens.'); } else diz('Cofre vazio. Começando um mundo novo.'); }
  else if (process.env.RENDER) diz('ATENÇÃO: sem SUPABASE_URL e SUPABASE_CHAVE o progresso some quando a hospedagem reinicia.');
  require('./servidor.js');
})().catch(e => { diz('Não consegui ler o cofre, então não vou abrir para não perder o progresso:', e.message); process.exit(1); });
