// Em que piso cada um está pisando e os sons do corpo: passos, roupa, equipamento e respiração.
var PASSOS = (() => {
  const { abs, min, max, hypot } = Math, NOMES = ['asfalto', 'areia', 'grama', 'madeira', 'metal', 'água', 'piso duro'];
  // devolve 0 asfalto, 1 areia, 2 grama e terra, 3 madeira, 4 metal, 5 água, 6 piso duro ou escada
  function tipo(x, y, z) {
    if (globalThis.SALAS?.dentro || MORADA.dentro) return 6; if (ILHAS5J.naAgua(x, y, z)) return 5; const t = TERRENO.altura(x, z); if (y < .12 && t < -.06) return 5;
    if (y > t + .22) for (const v of VEICULOS.L.values()) { if (!v.M || abs(v.x - x) + abs(v.z - z) > 12) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.x, dz = z - v.z; if (abs(dx * c - dz * s) < v.M.W / 2 + .1 && abs(dx * s + dz * c - v.M.zc) < v.M.L / 2 + .1 && y > v.y + .25) return v.cat.classe == 'barco' ? 3 : 4; }
    const vi = FISICA.via(x, z, y + .25); if (vi > y - .30) { if (t < -.3 && y < 4.5) return 3; const k = .35, d = max(abs(FISICA.via(x + k, z, y + .6) - FISICA.via(x - k, z, y + .6)), abs(FISICA.via(x, z + k, y + .6) - FISICA.via(x, z - k, y + .6))); return d > .28 && d < 2 ? 6 : 0; }
    if (FISICA.chaoT(x, z, y + .25) > y - .30 || y > t + .22) return 6; return y < 3.1 && TERRENO.costa(x, z) < 100 ? 1 : 2; }
  // um pé encostou no chão. eu = 1 quando é o seu personagem
  function pisa(x, y, z, vel, op = {}) { const p = tipo(x, y, z), v = min(1.25, max(.18, vel / 5)) * (op.agach ? .32 : 1) * (op.fraco || 1); const a=op.ap || {}, pesado=a.colete || a.costas, metal=a.relogio || a.cordao;
    const roupa = /^(jaqueta|cortavento|puffer|bomber)$/.test(a.top) ? 'casaco' : a.base=='jeans' ? 'jeans' : '';
    const perto = op.eu || !SOM.OUV || hypot(x-SOM.OUV.x,y-SOM.OUV.y,z-SOM.OUV.z)<12;
    if (op.eu) SOM.toca('passo', v, p, a.pe, vel);
    else SOM.onde(x,y+.1,z,op.agach?9:vel>4.4?34:22,'passo',v*1.5,p,perto?a.pe:null,vel);
    if (perto && vel>1.2) {
      const toca = (nome,volume,tipo) => op.eu ? SOM.toca(nome,volume,tipo) : SOM.onde(x,y+1,z,14,nome,volume,tipo);
      if (vel>4 || roupa || pesado) toca('roupa',v*(pesado?1.28:.97),roupa);
      if ((op.arma || pesado || metal) && Math.random()<(vel>4?.82:.38))
        toca('equip',v*(pesado?1.14:op.arma?.9:.38),pesado?'bolsa':metal?'metal':'');
    }
    return p;
  }
  // respiração: só aparece correndo ou cansado, e cada vez mais forte
  let fr = 0, dentro = 0; function folego(dt, can, corre) { const f = max(can, corre ? .22 : 0); if (f < .10) { fr = .3; return; } fr -= dt; if (fr > 0) return; dentro = 1 - dentro; fr = (dentro ? .42 : .55) * (1.55 - .75 * f) + Math.random() * .06; SOM.toca('respira', .35 + 1.25 * f, dentro ? 0 : 1); }
  return { tipo, pisa, folego, NOMES };
})();
