// Roda de armas: a rodinha do mouse (ou Tab segurado) abre um círculo no meio da tela com o que está na mochila.
var RODA = (() => {
  const { PI, sin, cos, min, max, hypot, atan2, round } = Math, C = CATALOGO, ORD = ['', 'faca', 'taco', 'cassetete', 'spray', 'choque', 'pistola', 'm9', 'aguia', 'submetralhadora', 'mp5', 'mini', 'fuzil', 'm4', 'ak', 'm24', 'awm', 'barrett'];
  // desenhos feitos aqui, em 64 x 36, com o centro no meio
  const FIG = {
    '': '<path d="M-15 -3c0-4 5-5 6-1v-5c0-4 6-4 6 0v-1c0-4 6-4 6 0v2c0-3 6-3 6 1v10c0 7-4 11-11 11h-3c-5 0-7-2-10-7z"/><path d="M-3 -4v7M3 -4v7M-9 -2v5" fill="none" stroke="var(--fu)" stroke-width="1.6"/>',
    faca: '<path d="M-30 3h20v-6h-20c-2 0-3 1.500-3 3s1 3 3 3z"/><path d="M-9 -7h3V7h-3z"/><path d="M-5 -5h30c4 0 7 3 9 6-10 3-24 4-39 3z"/>',
    taco: '<g transform="rotate(-28)"><path d="M-33 -2.200h24c10 0 18-3.800 30-3.800 8 0 12 2.500 12 6s-4 6-12 6c-12 0-20-3.800-30-3.800h-24z"/><rect x="-36" y="-4" width="4" height="8" rx="1.500"/></g>',
    cassetete: '<g transform="rotate(-24)"><rect x="-33" y="-3.500" width="66" height="7" rx="3.500"/><rect x="-17" y="2" width="6" height="14" rx="3"/></g>',
    spray: '<rect x="-9" y="-7" width="18" height="24" rx="3"/><path d="M-6 -9h12l-2-6h-8z"/><path d="M8 -15l14-5M8 -12.500h15M8 -10l14 5" stroke="currentColor" stroke-width="2" fill="none"/>',
    choque: '<path d="M-24 -10h38v9h-17l-4 5 3 12h-12l-4-14h-4z"/><path d="M15 -9h7v2.500h-7zM15 -4.500h7V-2h-7z"/><path d="M26 -14l-3 7h5l-3 8" fill="none" stroke="currentColor" stroke-width="2"/>',
    pistola: '<path d="M-26 -10h50c1.500 0 2 1 2 2v7H2l-3 3c-1 5-4 6-10 5l4 10h-13l-6-17c-1-3 0-10 0-10z"/><path d="M-6 0c0 4-1 5-5 5" fill="none" stroke="var(--fu)" stroke-width="1.600"/>',
    submetralhadora: '<path d="M-34 -6h10v3h-7v13h-4v-13z"/><path d="M-24 -8h34v2h12v2h9v3h-9v3H4l3 14H0l-4-14h-5l-3 11h-8l2-11h-6z"/><path d="M-8 -11h12v2.500h-12z"/>',
    fuzil: '<path d="M-36 -5h12l4-3h30v3h24v2.500h-24v3h-14l3 13h-8l-4-13h-5l-3 8h-6l2-9h-5l-9 6h-4z"/><path d="M-9 -12h14v3h-14z"/>',
  };
  let el = null, ab = 0, sel = 0, l = [], some = 0, preso = 0, mx = 0, my = 0, tEq = 0;
  const itens = () => { const inv = JOGO.E?.inv || []; return ORD.filter(i => !i || inv.some(q => q.i == i)); };
  function pinta() {
    if (!el) { el = document.createElement('div'); el.id = 'roda'; document.getElementById('j').append(el); }
    const n = l.length, R = 176, r = 88, g = 2 * PI / n, p = (a, d) => `${(sin(a) * d).toFixed(1)} ${(-cos(a) * d).toFixed(1)}`, i = l[sel], w = C.itens[i]?.arma, b = JOGO.balas?.(i);
    el.innerHTML = `<svg viewBox="-200 -200 400 400"><circle r="${r - 3}" style="fill:rgba(14,17,23,.62);stroke:none"/>${l.map((k, q) => { const a = q * g - g / 2 + .012, z = q * g + g / 2 - .012, big = g > PI ? 1 : 0, m = q * g, on = q == sel; return `<g class="${on ? 'on' : ''}">${n == 1 ? `<circle r="${(R + r) / 2}" fill="none" stroke-width="${R - r}"/>` : `<path class="f" d="M${p(a, r)}L${p(a, R)}A${R} ${R} 0 ${big} 1 ${p(z, R)}L${p(z, r)}A${r} ${r} 0 ${big} 0 ${p(a, r)}Z"/>`}<g class="i" transform="translate(${p(m, (R + r) / 2).replace(' ', ',')}) scale(${on ? 1.12 : .98})">${FIG[k] || ARMAS5J.FIG[k] || ''}</g></g>`; }).join('')}</svg><div><b>${i ? TELA.esc(C.itens[i].nome) : 'Desarmado'}</b><span>${w?.muni ? (b?.fim ? 'Munição sem fim' : `${b?.pente ?? 0} no pente, ${b?.resto ?? 0} na mochila`) : i ? `Dano ${w?.dano ?? 0}` : 'Guardar a arma'}</span></div>`;
    el.className = 'on';
  }
  function abre() { l = itens(); if (!ab) sel = max(0, l.indexOf(JOGO.arma || '')); ab = 1; }
  function pega() { const i = l[sel] || ''; if (i != (JOGO.arma || '')) { JOGO.equipa(i, 1); SOM.toca(i ? 'saca' : 'guarda'); } }
  function fecha() { clearTimeout(tEq); ab = 0; preso = 0; clearTimeout(some); if (el) el.className = ''; }
  // rodinha: cada passo vai para a próxima e a arma já troca na mão
  function gira(d) { if (!JOGO.E) return; const era = ab; abre(); if (l.length < 2) { pinta(); } else { sel = (sel + d + l.length) % l.length; pinta(); if (!era || 1) SOM.toca('clique'); clearTimeout(tEq); /* com o Tab segurado a rodinha só muda o destaque */ if (!preso) tEq = setTimeout(pega, 70); } if (!preso) { clearTimeout(some); some = setTimeout(fecha, 1100); } }
  // Tab segurado: o mouse aponta a fatia; soltar pega a arma
  function segura(on) { if (on) { if (!JOGO.E) return; abre(); preso = 1; mx = my = 0; clearTimeout(some); pinta(); } else if (preso) { pega(); fecha(); } }
  function mouse(dx, dy) { mx += dx; my += dy; const d = hypot(mx, my); if (d > 90) { mx *= 90 / d; my *= 90 / d; } if (d < 26) return; const n = l.length, a = atan2(mx, -my), s = ((round(a / (2 * PI / n)) % n) + n) % n; if (s != sel) { sel = s; SOM.toca('clique'); pinta(); } }
  return { gira, segura, mouse, fecha, get preso() { return preso; }, get aberta() { return ab; } };
})();
