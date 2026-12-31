const {spawn} = require('node:child_process');
const inicio = require.resolve('../../servidor/inicio.js');
const windows = process.platform === 'win32';
exports.iniciar = op => {
  const args = windows ? ['-e', `
    process.stdin.once('data', () => process.emit('SIGTERM'));
    require(process.argv[1]);
  `, inicio] : [inicio];
  return spawn(process.execPath, args, op);
};
exports.encerrar = p => {
  if (p.exitCode !== null || p.signalCode !== null) return;
  if (windows) p.stdin.end('fechar');
  else p.kill('SIGTERM');
};
