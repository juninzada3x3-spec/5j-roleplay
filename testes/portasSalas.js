// node testes/portasSalas.js — usa o construtor de malhas e a colisão do jogo, sem WebGL.
const assert = require('node:assert/strict'), fs = require('node:fs'), G = globalThis;
G.window = G;
G.THREE = require('../cidade/three.min.js');
G.PLANTA = require('../jogo/planta.js');
G.MODELOS = require('../jogo/modelos.js');
G.TERRENO = {L:5800, altura:()=>.12, lim:(v,a,b)=>Math.max(a,Math.min(v,b))};
G.FISICA = require('../cidade/fisica.js').nova(() => .12);
G.DADOS = { pontos: ['Cassino Imperial','Cassino Maré Alta','Boate Neblina','Boate Cais 9'].map((n,i) => ({
  k: i<2 ? 'cassino' : 'boate', n, pos: [500+i*250, 0, 500, i*1.17]
})) };
let porta;
G.REDE = { quando(t, f) { if (t === 'porta') porta = f; } };
G.SOM = {};
G.VISUAL = {
  uniforme: () => ({}), mat: () => new THREE.MeshBasicMaterial(),
  letreiro: () => ({prop: 3, u0:0, v0:0, u1:1, v1:1}),
  geo(m) {
    assert(m.n > 0 && m.P.every(Number.isFinite));
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(m.P.slice(0,3*m.n), 3));
  }
};
for (const nome of ['predios','empresasV']) (0,eval)(fs.readFileSync(__dirname+'/../jogo/'+nome+'.js','utf8'));
const E = EMPRESASV, cena = new THREE.Scene();
E.liga(cena);
E.liga(cena);
assert.equal(cena.children.length,4);
for (const g of E.G) {
  const v = PLANTA.camarins[g.cas?'cassino':'boate'];
  const p = [g.x+v.x*g.c+v.z*g.s,v.h,g.z-v.x*g.s+v.z*g.c];
  assert(Math.abs(FISICA.piso(p[0],p[1]+.2,p[2])-v.h)<.01, 'piso do camarim '+g.n);
  const j = {p:p.slice(),vy:0,chao:true,rampa:0};
  for (let i=0;i<110;i++) FISICA.mover(j,g.s*.05,g.c*.05,1/60);
  const passo = (j.p[0]-p[0])*g.s+(j.p[2]-p[2])*g.c;
  assert(passo>.4 && passo<v.fundo/2, 'parede do camarim '+g.n+' '+passo);
  const pos = z => [g.x+(g.Z+z)*g.s, .12, g.z+(g.Z+z)*g.c];
  const avanca = z => { for (let i=0;i<30;i++) E.quadro(1/60,pos(z)); };
  function atravessa() {
    const j = {p:pos(1), vy:0, chao:true, rampa:0};
    for(let i=0;i<40;i++) FISICA.mover(j,-g.s*.05,-g.c*.05,1/60);
    return (j.p[0]-g.x)*g.s+(j.p[2]-g.z)*g.c < g.Z-.5;
  }
  avanca(6);
  assert(!atravessa(), g.n+' fechada');
  avanca(2);
  if (!g.cas) {
    assert(!atravessa(), 'Sem ingresso');
    porta({u:g.n,ok:1});
    avanca(2);
  }
  assert(atravessa(), g.n+' liberada');
  if (!g.cas) porta({u:g.n,ok:0});
  avanca(0);
  assert.equal(g.p,1,'não fechar em cima do jogador');
  avanca(-6);
  assert.equal(g.p,0);
  avanca(-1);
  assert(atravessa(), 'saída livre');
  avanca(7);
  assert(!atravessa() && g.folhas.every(q=>q.mesh.visible));
}
function altura(n) {
  const {op} = PREDIOS.faz({n,t:'banco',w:20,d:18});
  assert(op.n>0 && op.P.every(Number.isFinite));
  let h = 0;
  for(let i=1;i<op.n*3;i+=3) h = Math.max(h,op.P[i]);
  return h;
}
assert(altura(PLANTA.MASTER)>90);
assert(altura('Banco da Serra, Orla')<12);
console.log('Banco Master, agência comum, portas, bilheterias e colisões dos quatro camarins verificados.');
