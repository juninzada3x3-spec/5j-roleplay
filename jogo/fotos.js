// Câmera do celular, selfie, galeria e imagens sob demanda. Usada pelo Fotograma e pela Vitrine.
var FOTOS = (() => {
  const { sin, cos, min, max, hypot } = Math, T3 = THREE, $ = i => document.getElementById(i), mem = new Map(), espera = new Map(), LARG = 512, ALT = 384, TETO = 43000;
  const F = { on: 0, selfie: 0 }; let zoom = 1, quer = 0, volta = null, modo0 = 1, tiradas = [], ocupado = 0, el = null;
  const limite=(v,lo,hi)=>max(lo,min(v,hi));
  const pose={}, dedos=new Map();
  function centraliza(){
    Object.assign(pose,{giro:-.30,altura:.02,dist:.70,x:0,y:0});
    zoom=1;
  }
  function gira(dx,dy,sens){
    pose.giro=limite(pose.giro-dx*sens,-1.47,1.47);
    pose.altura=limite(pose.altura+dy*sens*(CAMERA.cfg.inverte?-1:1),-.73,1.03);
  }
  function aproxima(fator){zoom=limite(zoom*fator,F.selfie ? .72 : 1,4);}
  function ajuste(k){
    if(!F.selfie) return false;
    switch(k){
      case 'KeyR': centraliza(); break;
      case 'KeyQ': case 'KeyE': pose.dist=limite(pose.dist+(k==='KeyQ'?-.07:.07),.43,1.85);break;
      case 'ArrowLeft': case 'ArrowRight': pose.x=limite(pose.x+(k==='ArrowLeft'?-.05:.05),-.52,.52);break;
      case 'ArrowUp': case 'ArrowDown': pose.y=limite(pose.y+(k==='ArrowUp' ? .05 : -.05),-.95,.38);break;
      default:return false;
    }
    return true;
  }
  // ---------- guarda no computador ----------
  const banco = new Promise(ok => { try { const r = indexedDB.open('5jfotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => { ok(r.result); limpa(r.result); }; r.onerror = () => ok(null); } catch { ok(null); } });
  function limpa(b) { try { const s = b.transaction('f', 'readwrite').objectStore('f'), c = s.count(); c.onsuccess = () => { let k = c.result - 900; if (k > 0) s.index('t').openCursor().onsuccess = e => { const q = e.target.result; if (q && k-- > 0) { q.delete(); q.continue(); } }; }; } catch { } }
  const poeB = async (id, d) => { const b = await banco; if (b) try { b.transaction('f', 'readwrite').objectStore('f').put({ id, d, t: Date.now() }); } catch { } };
  const leB = async id => { const b = await banco; if (!b) return null; return new Promise(ok => { try { const r = b.transaction('f').objectStore('f').get(id); r.onsuccess = () => ok(r.result?.d || null); r.onerror = () => ok(null); } catch { ok(null); } }); };
  const url = d => `data:image/${d[0] == '/' ? 'jpeg' : 'webp'};base64,` + d, chega = (id, d) => { if (mem.size > 160) mem.delete(mem.keys().next().value); mem.set(id, d); poeB(id, d); const l = espera.get(id); espera.delete(id); for (const f of l || []) f(d); };
  // devolve a imagem ou null. Procura aqui, depois no servidor, que pede a quem tiver
  async function pega(id) { if (mem.has(id)) return url(mem.get(id)); const d = await leB(id); if (d) { mem.set(id, d); return url(d); } return new Promise(ok => { const l = espera.get(id), f = d => ok(d ? url(d) : null); if (l) return void l.push(f); espera.set(id, [f]); const fim = () => { const q = espera.get(id); espera.delete(id); for (const g of q || []) g(null); }; REDE.pede('img', { id }).then(r => r.d ? chega(id, r.d) : r.vem ? setTimeout(fim, 6000) : fim()); }); }
  // preenche as imagens que estão na tela: <img data-f="id">
  const olho = 'IntersectionObserver' in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { olho.unobserve(e.target); carrega(e.target); } }, { rootMargin: '200px' }) : null;
  const carrega = async i => { const u = await pega(i.dataset.f); if (u) { i.src = u; i.classList.add('ok'); } else i.classList.add('sem'); };
  function preenche(r) { for (const i of r.querySelectorAll('img[data-f]')) if (!i.src) i.dataset.f ? olho ? olho.observe(i) : carrega(i) : i.classList.add('sem'); }
  function ligaRede() { REDE.quando('img', m => chega(m.id, m.d)); REDE.quando('imgQuer', async m => { const d = mem.get(m.id) || await leB(m.id); if (d) setTimeout(() => REDE.pede('imgTem', { id: m.id, d }), Math.random() * 600); }); }
  // ---------- câmera ----------
  function monta() { el = document.createElement('div'); el.id = 'camFoto'; el.innerHTML = '<div class="q"><i></i><i></i><i></i><i></i></div><div class="b"><span class="n"></span><span class="t"></span></div><div class="fl"></div><div class="gestos"></div><div class="toques"></div>'; const s = document.createElement('style'); s.textContent = `#camFoto{position:fixed;inset:0;z-index:8;pointer-events:none;display:grid;place-items:center}#camFoto[hidden]{display:none}
  #camFoto .gestos,#camFoto .toques{display:none}
  @media(any-pointer:coarse){
    #camFoto .b .t{display:none}
    #camFoto .b{bottom:auto;top:8px;font-size:12px}
    #camFoto .gestos{display:block;position:absolute;inset:0;touch-action:none;pointer-events:auto}
    #camFoto .toques{position:absolute;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;bottom:max(10px,env(safe-area-inset-bottom));pointer-events:auto;max-width:95vw}
    #camFoto .toques button{background:#0a101bd9;color:white;border:1px solid #ffffff59;border-radius:12px;font-size:14px;min-width:42px;min-height:42px;padding:6px;touch-action:manipulation}
    #camFoto .toques [data-f="foto"]{background:#fff;color:#111}
  }
  #camFoto .q{position:relative;height:min(100vh,75vw);aspect-ratio:4/3;max-width:100%;box-shadow:0 0 0 100vmax rgba(5,9,14,.62)}#camFoto .q i{position:absolute;width:44px;height:44px;border:3px solid #fff;opacity:.9}#camFoto .q i:nth-child(1){left:18px;top:18px;border-right:0;border-bottom:0}#camFoto .q i:nth-child(2){right:18px;top:18px;border-left:0;border-bottom:0}#camFoto .q i:nth-child(3){left:18px;bottom:18px;border-right:0;border-top:0}#camFoto .q i:nth-child(4){right:18px;bottom:18px;border-left:0;border-top:0}#camFoto .b{position:absolute;left:0;right:0;bottom:30px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;font-size:15px}#camFoto .b span{background:rgba(5,9,14,.78);border-radius:8px;padding:8px 13px 5px}#camFoto .b kbd{margin:0 5px 0 12px}#camFoto .b kbd:first-child{margin-left:0}#camFoto .fl{position:absolute;inset:0;background:#fff;opacity:0}#camFoto.pisca .fl{animation:camFl .32s}@keyframes camFl{0%{opacity:.9}100%{opacity:0}}body.foto>*:not(#tela):not(#camFoto):not(script):not(style):not(#avisos){visibility:hidden!important}`; document.head.append(s); document.body.append(el);
    el.querySelector('.toques').onclick=e=>{
      const k=e.target.dataset.f;
      if(k==='foto') pede();
      else if(k==='troca') troca();
      else if(k==='fim') fecha();
      else ajuste(k);
    };
    const area=el.querySelector('.gestos');
    const separacao=()=>{const [a,b]=dedos.values();return hypot(a.x-b.x,a.y-b.y);};
    area.onpointerdown=e=>{
      if(dedos.size>=2) return;
      area.setPointerCapture(e.pointerId);
      dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
    };
    area.onpointermove=e=>{
      const t=dedos.get(e.pointerId);
      if(!t || !F.on) return;
      const antes=dedos.size===2?separacao():0;
      const dx=e.clientX-t.x,dy=e.clientY-t.y;
      t.x=e.clientX;t.y=e.clientY;
      if(dedos.size===2){if(antes>10 && separacao()>10) aproxima(separacao()/antes);}
      else if(F.selfie) gira(dx,dy,.006);
      else CAMERA.olhar(dx*2.3,dy*2.3);
    };
    area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>dedos.delete(e.pointerId);
  }
  const pinta = () => { el.querySelector('.n').textContent = tiradas.length ? `${tiradas.length} ${tiradas.length > 1 ? 'fotos tiradas' : 'foto tirada'}` : F.selfie ? 'Selfie' : 'Câmera'; const v = ATORES.EU.A?.vei; el.querySelector('.t').innerHTML = `<kbd>Clique</kbd>Tirar foto${v ? '' : `<kbd>C</kbd>${F.selfie ? 'Câmera de trás' : 'Selfie'}`}<kbd>Roda</kbd>Zoom${F.selfie?'<kbd>Mouse</kbd>Ângulo <kbd>Q/E</kbd>Distância <kbd>Setas</kbd>Enquadrar <kbd>R</kbd>Centralizar':''}<kbd>Backspace</kbd>Pronto`;
    const botoes=[['foto','Foto'],['fim','Pronto']];
    if(!v)botoes.push(['troca',F.selfie?'Traseira':'Selfie']);
    if(F.selfie)botoes.push(['KeyQ','Perto'],['KeyE','Longe'],['ArrowLeft','←'],['ArrowRight','→'],['ArrowUp','↑'],['ArrowDown','↓'],['KeyR','Centro']);
    el.querySelector('.toques').innerHTML=botoes.map(([k,n])=>`<button type="button" data-f="${k}">${n}</button>`).join('');
  };
  // abre a câmera. ao sair chama volta(lista de fotos tiradas)
  function abre(o = {}) { const U = ATORES.EU; if (F.on || !U.A || U.caido) return; if (!el) monta(); volta = o.volta || null; tiradas = []; centraliza(); quer = 0; TELA.fone(false); if (TELA.menuOn) TELA.menu(); if (U.arma) JOGO.equipa('', 1); modo0 = CAMERA.C.modo; F.on = 1; F.selfie = o.selfie && !U.A.vei ? 1 : 0; CAMERA.C.modo = 3; CAMERA.C.pronta = 0; document.body.classList.add('foto'); el.hidden = false; U.acao = F.selfie ? 'selfie' : 'ler'; U.tAcao = 1e9; pinta(); JOGO.foco(); }
  function fecha() { if (!F.on) return; F.on = 0; dedos.clear(); CAMERA.C.modo = modo0; CAMERA.C.pronta = 0; document.body.classList.remove('foto'); el.hidden = true; const U = ATORES.EU; if (U.acao == 'selfie' || U.acao == 'ler') U.acao = ''; if (U.A?.mesh) U.A.mesh.visible = true; const v = volta, l = tiradas; volta = null; v?.(l); }
  function troca() { const U = ATORES.EU; if (U.A?.vei) return; F.selfie = F.selfie ? 0 : 1; U.acao = F.selfie ? 'selfie' : 'ler'; U.tAcao = 1e9; centraliza(); pinta(); }
  const pede = () => { if (!ocupado) quer = 1; };
  // depois da câmera normal: zoom, selfie e nada na frente da lente
  const cab = new T3.Vector3(), p = new T3.Vector3();
  function camera(cam, A) { if (!F.on) return; const U = ATORES.EU, C = CAMERA.C; if (U.caido || U.alg || U.A?.vei && F.selfie || document.body.dataset.modo != 'joga' && !JOGO.ativo) return fecha(); if (A.mesh) A.mesh.visible = false; if (U.acao != 'selfie' && U.acao != 'ler') { U.acao = F.selfie ? 'selfie' : 'ler'; U.tAcao = 1e9; }
    if (F.selfie) { A.at.raiz.visible = true; cab.copy(ANIMA.osso(A.S, 'cab')); cab.y += .07; const y = A.e.yaw + pose.giro, d = pose.dist, h = pose.altura; p.set(sin(y) * cos(h), sin(h), cos(y) * cos(h)); const livre = CAMERA.raio(MORADA.dentro ? MORADA.fis : FISICA, cab.x, cab.y, cab.z, p.x, p.y, p.z, d, .06, 0); const dist=max(.09,min(d,livre-.03));
      cam.position.copy(cab).addScaledVector(p,dist);
      const escala=dist/zoom;
      cam.lookAt(cab.x+cos(y)*pose.x*escala,cab.y+(-.03+pose.y)*escala,cab.z-sin(y)*pose.x*escala); cam.updateMatrixWorld(); C.near = .05; }
    const f = (F.selfie ? 56 : 58) / zoom; C.fov = JOGO.fov = f; JOGO.near = C.near; }
  // logo depois de desenhar o quadro, antes de o navegador limpar a tela
  function quadro(tela) { if (!quer || !F.on) return; quer = 0; ocupado = 1; const W = tela.width, H = tela.height, h = min(H, W * .75), w = h / .75, c = document.createElement('canvas'); c.width = LARG; c.height = ALT; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(tela, (W - w) / 2, (H - h) / 2, w, h, 0, 0, LARG, ALT); el.classList.remove('pisca'); void el.offsetWidth; el.classList.add('pisca'); SOM.toca('foto'); setTimeout(() => guarda(c), 0); }
  async function guarda(c) { try { let d = ''; for (const q of [.82, .72, .62, .5, .38, .25]) { d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); d = d.slice(d.indexOf(',') + 1); if (d.length <= TETO) break; } const E = JOGO.E, r = await REDE.pede('foto', { d, l: LUGAR() }); if (!r.ok) return TELA.resp(r); chega(r.id, d); if (!tiradas.includes(r.id)) tiradas.push(r.id); pinta(); } finally { ocupado = 0; } }
  const LUGAR = () => { try { return MORADA.dentro ? 'Dentro de casa' : String(SALAS.dentro?.n || CENA.ondeEstou()).slice(0, 40); } catch { return ''; } };
  // com a câmera aberta estas teclas são dela
  addEventListener('keydown', e => { if (!F.on) return; const k = e.code; if (/^(KeyW|KeyA|KeyS|KeyD|Shift)/.test(k)) return; e.preventDefault(); e.stopImmediatePropagation(); if (ajuste(k) || e.repeat || TECLAS.des(k).some(q => LIGA.tecla(q))) return; /* atender e desligar valem com a câmera aberta */ if (k == 'Enter') pede(); else if (k == 'KeyC') troca(); else if (k == 'Backspace' || k == 'Escape') fecha(); }, true);
  addEventListener('mousemove',e=>{
    if(!F.on || !F.selfie || e.target?.closest?.('.toques'))return;
    e.stopImmediatePropagation();
    if(Math.abs(e.movementX)<400 && Math.abs(e.movementY)<400)
      gira(e.movementX,e.movementY,.0026*CAMERA.cfg.sens/zoom);
  },true);
  addEventListener('mousedown', e => { if (!F.on || e.target?.closest?.('#camFoto')) return; e.preventDefault(); e.stopImmediatePropagation(); if (!document.pointerLockElement && !globalThis.SETA?.segura?.()) JOGO.foco(); if (e.button == 0) pede(); else if (e.button == 2) fecha(); }, true);
  addEventListener('mouseup', e => { if (F.on) e.stopImmediatePropagation(); }, true); addEventListener('contextmenu', e => { if (F.on) e.preventDefault(); }, true);
  addEventListener('wheel', e => { if (!F.on) return; e.stopImmediatePropagation(); if(e.deltaY) aproxima(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { capture: true, passive: true });
  // foto grande por cima de tudo
  async function amplia(l, i = 0) { let d = $('fotoG'); if (!d) { d = document.createElement('div'); d.id = 'fotoG'; d.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(4,7,11,.93);display:grid;place-items:center;cursor:zoom-out'; document.body.append(d); } const mostra = async () => { d.innerHTML = `<img alt="Foto" style="max-width:min(92vw,1100px);max-height:84vh;width:92vw;object-fit:contain;border-radius:8px">${l.length > 1 ? `<div style="position:absolute;bottom:20px;display:flex;gap:10px;align-items:center"><button data-d="-1">Anterior</button><span>${i + 1} de ${l.length}</span><button data-d="1">Próxima</button></div>` : ''}`; const u = await pega(l[i]); const m = d.querySelector('img'); if (u && m) m.src = u; }; const some = () => { d.remove(); removeEventListener('keydown', tc, true); }, tc = e => { if (e.code == 'Escape' || e.code == 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); some(); } if (l.length > 1 && /^Arrow(Left|Right)$/.test(e.code)) { e.stopImmediatePropagation(); i = (i + (e.code == 'ArrowRight' ? 1 : l.length - 1)) % l.length; mostra(); } }; addEventListener('keydown', tc, true); d.onclick = e => { const b = e.target.closest('button'); if (!b) return some(); i = (i + +b.dataset.d + l.length) % l.length; mostra(); }; await mostra(); }
  return Object.assign(F, { abre, fecha, troca, tira: pede, camera, quadro, pega, preenche, amplia, ligaRede, mem });
})();
