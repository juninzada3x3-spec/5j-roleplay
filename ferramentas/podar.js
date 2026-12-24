// Junta o resultado de arvores.js (e a conferência dos prédios do jogo) em cidade/podas.js. Uso: node ferramentas/podar.js /tmp/arv.json [/tmp/predios.json]
const fs = require('fs'), d = JSON.parse(fs.readFileSync(process.argv[2])), P = {}, k = a => Math.round(a.x * 5) + ',' + Math.round(a.z * 5), ESC = [1, .86, .74, .62, .52]; let tira = 0, corta = 0;
const poda = (a, f) => { const q = k(a); if (P[q] === undefined || f < P[q]) P[q] = f; };
for (const a of d.T) poda(a, 0); for (const a of d.C) { const i = a.cs.findIndex(v => v < 1.8); poda(a, i < 0 || a.s * ESC[i] < .42 ? 0 : ESC[i]); } for (const b of d.caixas) if (/^ponto/.test(b.nome) && b.com != '') poda(b, 0);
if (process.argv[3]) for (const a of JSON.parse(fs.readFileSync(process.argv[3]))) poda(a, a.f);
const A = require(__dirname + '/../cidade/podas.js'); for (const q in A) if (process.argv[4] == 'soma') P[q] = P[q] === undefined ? A[q] : +(P[q] * A[q]).toFixed(3);
for (const q in P) P[q] ? corta++ : tira++; fs.writeFileSync(__dirname + '/../cidade/podas.js', '// Gerado por ferramentas/podar.js: chave "x*5,z*5"; 0 tira, outro número é o tamanho\nvar PODAS = ' + JSON.stringify(P) + ';\nif (typeof module !== \'undefined\') module.exports = PODAS;\n'); console.log('tirou', tira, 'diminuiu', corta);
