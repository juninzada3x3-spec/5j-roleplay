// Água: mar, rio, lago e piscina, a onda que sobe na areia, o chão molhado da chuva (debaixo de telhado fica seco), o nível de cada rio e a cor de dentro da água.
var AGUA5J = (() => {
  const R = 64, TOPO = 760, ALTO = 940; // meio lado do mapa do teto, altura de onde ele olha e até onde enxerga (metros)
  // teto: x e z do centro do mapa, escala, nível do efeito (0 nada, 1 molhado, 2 com respingo). umid: quanto o chão está molhado (sobe com a chuva e demora a secar)
  // chove: 1 onde a chuva cai, 0 debaixo de telhado, ponte ou toldo. A beirada do mapa vai sumindo para nada aparecer de repente
  const CHOVE = `uniform sampler2D tT;uniform vec4 teto;uniform float umid;
  float chove(vec3 w){vec2 q=(w.xz-teto.xy)*teto.z;float b=max(abs(q.x),abs(q.y));if(teto.z<=0.||b>.5)return 1.;float y=${TOPO}.-dot(textureLod(tT,vec2(q.x+.5,.5-q.y),0.),vec4(1./16777216.,1./65536.,1./256.,1.)*(255./256.))*${ALTO}.;return max(smoothstep(.9,.4,y-w.y),smoothstep(.40,.5,b));}`;
  // pingo: em cada quadradinho um anel abre e some (xy empurra o reflexo, z é a gota batendo)
  // molhado: escurece o chão, põe poça no baixo e reflete o céu, o sol e os postes. Só no que olha para cima (teto visto por baixo fica seco). Ao secar, a poça encolhe
  // cor, lugar, lado, distância, nível da textura, quanto é terra (terra e grama quase não espelham) e quanto o sol bate
  const PINGO = `vec3 pingo(vec2 p){vec2 c=floor(p),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);float t=tempo*1.6+h.x*7.,k=fract(t);vec2 d=fract(p)-.5-(fract(h*(floor(t)*.37+1.7))-.5)*.5;float r=length(d);return vec3(d/max(r,.001)*smoothstep(.06,0.,abs(r-k*.42))*(1.-k),smoothstep(.09,.02,r)*smoothstep(.20,0.,k));}`;
  const CHAO = CHOVE + PINGO + `
  vec3 molhado(vec3 cor,vec3 w,vec3 n,float dc,float l,float terra,float luz){vec3 v=(w-cameraPosition)/max(dc,.01);if(n.y<.35||dot(n,v)>0.)return cor;
    vec4 a=textureLod(tR,w.xz/11.,max(0.,l-3.46));float u=umid*smoothstep(.35,.75,n.y)*chove(w+vec3(a.g-.5,0.,a.b-.5)*.7);if(u<.01)return cor;
    float po=smoothstep(.515,.585,a.r*.62+textureLod(tR,w.xz/37.+.4,max(0.,l-5.2)).g*.38-.11*(1.-umid))*smoothstep(.95,.99,n.y);po*=mix(1.,.55,terra);
    vec2 rp=(textureLod(tR,w.xz/1.3+tempo*vec2(.21,.17),max(0.,l-.4)).rg-.5)+(textureLod(tR,w.xz/.43-tempo*vec2(.33,.39),max(0.,l+1.2)).gr-.5);rp*=(.2+.8*mol)*(1.-smoothstep(5.,42.,dc))*mix(.16,.045,po);
    float go=0.;if(teto.w>1.5&&dc<16.&&mol>.05){vec3 q=pingo(w.xz/.36)+pingo(w.xz/.23+7.3);float k=mol*smoothstep(16.,6.,dc);rp+=q.xy*k*mix(.08,.42,po);go=q.z*k;}
    vec3 nm=normalize(n+vec3(rp.x,0.,rp.y)),r=reflect(v,nm);r.y=abs(r.y)+.004;r=normalize(r);float fr=.02+.98*pow(1.-max(dot(nm,-v),0.),5.);
    vec3 ref=ceuBase(r)*mix(.55,1.,po)*(1.-noite*.35);vec2 al=r.xz/max(r.y,.09)*7.2;vec3 lz=postes0(vec3(w.x+al.x,w.y,w.z+al.y),vec3(0.,1.,0.))*.6+postes0(vec3(w.x+al.x*.55,w.y,w.z+al.y*.55),vec3(0.,1.,0.))*.4,lp=lz*dot(lz,vec3(.33))*mix(.9,2.2,po);lp*=min(1.,.7/max(max(lp.r,lp.g),max(lp.b,.001)));
    ref+=lp*mix(.10,1.,noite)+corH[12]*pow(max(dot(r,solD),0.),mix(40.,700.,po))*luz*mix(.10,1.2,po);
    cor*=mix(1.,mix(mix(.66,.62,terra),.44,po),u);return mix(cor,ref,clamp(fr*mix(mix(.42,.12,terra),mix(1.,.38,terra),po)*u,0.,.92))+ceuBase(vec3(0.,1.,0.))*go*mix(.55,.25,terra)*u;}`;
  // ---------- praia ----------
  // subida: até que altura a água chega na areia agora, e a força dela (cheia na ida, fraca na volta). renda: espuma cheia na frente da onda (i = 0) que vai abrindo em renda até sumir (i = 1); y é o claro das bolhas
  // o mar e a areia usam as mesmas contas, para a onda passar de um para o outro sem emenda
  const SUBIDA = `vec2 subida(vec2 p,float l){float f=tempo*.55+textureLod(tR,p/27.,max(0.,l-4.75)).r*4.;return vec2(.17+.15*sin(f),.72+.28*cos(f));}
  vec2 renda(vec2 p,float i,float l){vec4 a=textureLod(tR,p/3.7+tempo*vec2(.011,.007),max(0.,l-1.89)),b=textureLod(tR,p/1.3-tempo*vec2(.013,.009),max(0.,l-.38));float w=.80*(1.-clamp(i,0.,1.)),u=abs(a.b*.45+b.b*.35+b.a*.20-.5)*2.,k=smoothstep(w+.001,w*.12,mix(u,.34,smoothstep(2.5,5.,l)))*smoothstep(0.,.12,w);return vec2(k,.62+.30*textureLod(tR,p/.6,max(0.,l+.74)).a+.16*k);}
  vec2 beira(vec2 p,float h,vec2 b,float l){vec2 e=renda(p,1.-(1.-clamp((b.x-h)/.16,0.,1.)*.94)*b.y,l);e.x*=smoothstep(b.x+.004,b.x-.010,h);return e;}`;
  // na areia: película de água que vai e volta com a espuma na frente, areia molhada que espelha o céu e o sol, e no fundo raso a rede de luz que dança. areia é 0 no barro do rio. fy: quanto a altura muda em um ponto da tela (a película acaba no mesmo ponto em que o mar começa, sem risco na emenda)
  const PRAIA = SUBIDA + `
  vec3 praia(vec3 cor,vec3 w,vec3 n,float dc,float l,float areia,float luz,float fy){cor*=mix(1.,mix(.60,.86,smoothstep(-.05,-1.,w.y)),areia*smoothstep(.50,.30,w.y));
    if(w.y<-.5*fy){if(qual.y>1.5&&dc<70.){vec2 a=textureLod(tR,w.xz/5.9+tempo*vec2(.034,.024),max(0.,l-2.56)).ba-textureLod(tR,w.xz/4.7-tempo*vec2(.028,-.037),max(0.,l-2.23)).ba;float k=smoothstep(.22,0.,abs(a.x+a.y*.16));k=k*k*.80+.30*smoothstep(.30,0.,abs(a.x-.30+a.y*.2));cor*=1.+(k-.16)*luz*areia*smoothstep(-.03,-.35,w.y)*smoothstep(-8.,-1.,w.y)*smoothstep(70.,25.,dc)*(1.-mol);}return cor;}
    vec2 b=subida(w.xz,l);float fi=smoothstep(b.x+.006,b.x-.014,w.y)*areia,mo=areia*smoothstep(.46,.30,w.y);if(mo<.004)return cor;
    vec3 v=(w-cameraPosition)/max(dc,.01),m=normalize(mix(n,vec3(0.,1.,0.),fi*.9)+vec3(textureLod(tR,w.xz/2.6+tempo*.02,max(0.,l-1.4)).b-.5,0.,textureLod(tR,w.xz/2.1-tempo*.017,max(0.,l-1.1)).b-.5)*mix(.015,.05,fi)),r=reflect(v,m);r.y=abs(r.y)+.02;r=normalize(r);
    float fr=.02+.98*pow(1.-max(dot(m,-v),0.),5.),k=max(mo*.75,fi)*mix(step(0.,w.y),clamp(w.y/max(fy,1e-5)+.5,0.,1.),step(1.5,qual.y));vec3 cr=qual.y>1.5?ceu(r,.6):ceuBase(r);cr/=1.+max(max(cr.r,cr.g),cr.b)*.28;
    cor=mix(cor,cr,min(fr,.72)*k)*(1.-.30*smoothstep(b.x+.030,b.x+.004,w.y)*step(b.x,w.y)*areia)+corH[12]*pow(max(dot(r,solD),0.),140.)*luz*1.3*k*k;b=beira(w.xz,w.y,b,l);return mix(cor,corH[19]*b.y*mix(.55,1.05,max(luz,1.-min(1.,corH[12].r*1.3))),b.x*areia*.90);}`;
  // ---------- mar, rio, lago e piscina ----------
  // vP: 0 mar, até 2 rio, 10 a 12 lago redondo, 20 ou mais piscina (o que sobra é a profundidade pintada na malha). rK: 1 água doce, 0 mar; o rio vira mar na boca
  const MAR = (CEU, NEVOA, L) => `varying vec3 vW;varying float vP;uniform sampler2D tH;uniform sampler2D tM;uniform sampler2D tO;${CEU}${PINGO}${SUBIDA}
  void main(){vec2 p=vW.xz;float D=distance(cameraPosition,vW),lw=lodR(vW);vec2 q=p/${L}.;float dentro=step(0.,q.x)*step(0.,q.y)*step(q.x,1.)*step(q.y,1.),pis=step(19.,vP),lag=step(9.,vP)-pis,fun=vW.y-texture2D(tH,q).r;
    float pr=vP>0.?(pis>.5?vP-20.:lag>.5?max((vP-10.)*.8,fun):mix(vP,max(vP*.55,fun),dentro)):mix(46.,fun,dentro);if(vP<=0.&&(pr<-.25||cameraPosition.y<0.&&textureLod(tM,q,0.).g*dentro>.6))discard;pr=max(pr,0.);float rK=vP>0.?max(pis+lag,smoothstep(.05,.60,vW.y)):0.,mar=mix(1.,.35,rK);
    if(semL>.5){vec3 c=pis>.5?vec3(.055,.36,.42):rK>.5?vec3(.050,.085,.065):mix(vec3(.060,.215,.215),vec3(.012,.085,.125),smoothstep(.5,12.,pr));gl_FragColor=lisa(c,vec3(0.,1.,0.),vW,1.);return;}
    float qa=vP>0.?qual.z:qual.y,lg=(1.-smoothstep(50.,260.,D))*step(1.5,qa),md=step(.5,qa)*(1.-smoothstep(500.,2600.,D)),lj=smoothstep(700.,3200.,D);
    vec2 a=(texture2D(tR,p/61.+vec2(tempo*.0052,tempo*.0036)).rg-.5)*1.25*(1.-.8*lj)+(texture2D(tR,p/19.-vec2(tempo*.010,-tempo*.007)).gr-.5)*.85*md+(texture2D(tR,p/5.3+vec2(-tempo*.026,tempo*.021)).rg-.5)*.62*lg+(qa>2.5?(textureLod(tR,p/1.7+vec2(tempo*.05,tempo*.034),max(0.,lw-.77)).gr-.5)*.30*lg*lg:vec2(0.))+(texture2D(tR,p/337.+tempo*.0009).rg-.5)*.8*(1.-.45*lj)+(texture2D(tR,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)/1730.+tempo*.0003).rg-.5)*.9*lj;
    vec2 on=a*2.*mix(.05,.15,smoothstep(.2,8.,pr))*mar;if(mol>.05&&qa>1.5&&D<24.){vec3 g=pingo(p/.42)+pingo(p/.26+3.7);on+=g.xy*mol*smoothstep(24.,6.,D)*.40;}
    vec3 n=normalize(vec3(on.x,1.,on.y)),v=normalize(cameraPosition-vW);
    vec3 c=mix(mix(vec3(.105,.330,.300),vec3(.018,.150,.190),smoothstep(.6,6.,pr)),vec3(.006,.040,.082),smoothstep(5.,30.,pr))*corH[20];
    c=mix(c,mix(mix(vec3(.150,.185,.180),vec3(.062,.092,.104),smoothstep(.6,6.,pr)),vec3(.030,.044,.056),smoothstep(5.,30.,pr))*mix(1.,.10,noite),mol*.78);
    c=mix(c,(pis>.5?mix(vec3(.10,.46,.52),vec3(.03,.30,.40),smoothstep(0.,2.4,pr)):mix(vec3(.105,.130,.075),vec3(.030,.070,.055),smoothstep(0.,1.6,pr)))*corH[20],rK);
    float sg=mix(1.,texture2D(tM,q).a,dentro*serr),gr=mix(texture2D(tR,p/140.+tempo*.0011).r,texture2D(tR,vec2(p.x*.6-p.y*.8,p.y*.6+p.x*.8)/2300.).r,lj);
    if(v.y<0.){float y=1.-1.77*(1.-v.y*v.y)+(on.x+on.y)*.9,j=smoothstep(-.06,.24,y);vec3 t=normalize(vec3(-v.x*1.33+on.x,sqrt(max(y,.03)),-v.z*1.33+on.y));t=(qa>1.5?ceu(t,.6):ceuBase(t))+corH[12]*pow(max(dot(t,solD),0.),70.)*1.6;gl_FragColor=vec4(mix(c*1.25,t,j),1.);return;}
    float ros=smoothstep(.0,.35,v.y),fr=min(.02+.98*pow(1.-max(dot(n,v),.02),5.),mix(.58,.80,ros));vec3 r=reflect(-v,n);r.y=abs(r.y)*.9+.07;vec3 cr=qa>1.5?ceu(normalize(r),.6):ceuBase(normalize(r));cr/=1.+max(max(cr.r,cr.g),cr.b)*.28;
    c*=mix(.62,1.06,sg)*(.90+.35*(gr-.3))*(1.+clamp(dot(on,normalize(solD.xz))*mix(2.4,.8,noite),-.22,.34)*lg);c+=vec3(.020,.075,.060)*corH[20]*max(a.x*dot(normalize(solD.xz),vec2(1.,0.))+a.y*solD.z,0.)*smoothstep(.5,3.,pr)*mar*(1.-mol);
    // tin: quanto a cor da água cobre o fundo no caminho da luz; al: isso mais o reflexo
    float tin=1.-exp(-mix(pr*.9,pr/max(v.y,.045)*.34,mar));tin=mix(tin,1.,smoothstep(150.,1100.,D)*smoothstep(.1,.9,pr))*(1.-fr);float al=max(tin+fr,.03);
    float nh=max(dot(n,normalize(v+solD)),0.),br=pow(nh,620.)*5.5*mix(.35,1.,lg+.3)+pow(nh,90.)*.34+pow(nh,18.)*.035;vec3 o=(c*tin+cr*fr+corH[12]*mix(min(br,3.),br*.035,noite*(1.-mar))*sg*mix(.5,1.,mar)*smoothstep(0.,.08,pr))/al;
    vec2 es=vec2(0.,1.);if(rK<.95&&qa>.5&&pr<3.2){float ab=smoothstep(.02,.18,textureLod(tO,q,0.).g),rn=textureLod(tR,p/27.,max(0.,lw-4.75)).r,fa=fract(pr*.55+textureLod(tR,p/83.+.17,max(0.,lw-6.4)).g*.9+rn*.22+tempo*.085),fx=smoothstep(3.1,1.7,pr)*smoothstep(.05,.30,pr)*ab*smoothstep(.36,.60,textureLod(tR,p/37.+tempo*.004,max(0.,lw-5.2)).r+.10*(1.-pr/3.));vec2 b=subida(p,lw);
      if(pr<.4){if(ab>.5)es=beira(p,-pr,b,lw);else{es=renda(p,.25+pr*4.,lw);es.x*=smoothstep(.10+.6*b.x,.02,pr)*.9;}}
      if(fx>.01){float cr2=smoothstep(.87,.925,fa);vec2 e=renda(p,1.-(1.-(fa>.8?.06:fa*2.3+.06))*fx,lw);e.x*=max(cr2,step(fa,.5))*smoothstep(0.,.25,fx);if(e.x>es.x)es=e;o*=1.-.40*smoothstep(.62,.88,fa)*(1.-cr2)*fx;}es.x*=1.-rK;}
    o=mix(o,corH[19]*es.y*mix(.55,1.05,sg),clamp(es.x,0.,.90));al=max(al,es.x*.9);gl_FragColor=vec4(o,al);${NEVOA}}`;
  // ---------- nível dos rios e lagoas ----------
  // cada quadrado de 32 m guarda os trechos de rio que passam nele; o nível e a largura são os do trecho mais perto
  const C = 32; let G = null; function grade() { G = new Map(); for (const r of TERRENO.RIOS) for (let i = 1; i < r.c.length; i++) { const a = r.c[i - 1], b = r.c[i], w = Math.max(a[3], b[3]) + 4; for (let j = Math.floor((Math.min(a[1], b[1]) - w) / C); j <= (Math.max(a[1], b[1]) + w) / C; j++) for (let k = Math.floor((Math.min(a[0], b[0]) - w) / C); k <= (Math.max(a[0], b[0]) + w) / C; k++) { const q = j * 4096 + k, l = G.get(q); if (l) l.push([a, b]); else G.set(q, [[a, b]]); } } }
  const rio = (x, z) => { if (!G) grade(); const l = G.get(Math.floor(z / C) * 4096 + Math.floor(x / C)); if (!l) return null; let d0 = 1e9, n = 0, w = 0; for (const [a, b] of l) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < d0) { d0 = d; n = a[2] + (b[2] - a[2]) * t; w = a[3] + (b[3] - a[3]) * t + 3; } } return d0 < w ? n : null; };
  // altura da água doce nesse lugar (lago ou rio), ou null fora dela
  const nivel = (x, z) => { for (const l of CIDADE.aguas) if (((x - l.x) / l.rx) ** 2 + ((z - l.z) / l.rz) ** 2 < 1.25) return l.y; return rio(x, z); };
  // ---------- dentro da água ----------
  // cor (com a luz da hora), quanto a câmera está mergulhada e quanto a água é turva: 1 mar, menos na piscina, mais no rio e no lago. d: 0 mar, 1 água doce, no meio na boca do rio (igual ao rK do desenho)
  function mergulho(p, cor, uP) { const A = uP.agu.value, q = globalThis.ILHAS5J?.poca(p.x, p.y, p.z), n = q ? q.y : 0; let k = Math.max(0, Math.min(1, (n - p.y + .02) / .12)); if (k && !q && TERRENO.altura(p.x, p.z) > p.y + .5) k = 0; A.w = k; if (!k) return; const f = Math.min(1, (n - p.y) / 14), pis = q && q.a0 !== undefined, s = !q || pis ? 0 : q.rio ? Math.max(0, Math.min(1, (n - .05) / .55)) : 1, d = s * s * (3 - 2 * s), m = (a, b, c, e, i) => (a + (c - a) * d + (b + (e - b) * d - a - (c - a) * d) * f) * cor[60 + i]; A.set(m(.022, .005, .056, .016, 0), m(.112, .044, .104, .040, 1), m(.162, .084, .080, .034, 2), k); uP.cima.value.w = pis ? .45 : 1 + .7 * d; }
  // ---------- mapa do teto ----------
  // a cidade vista de cima em volta da câmera, feita do mesmo jeito que a sombra do sol. Só existe com o chão molhado e só é refeita quando se anda
  let luz = null; const cria = T3 => { luz = new T3.DirectionalLight(); const s = luz.shadow, c = s.camera; s.mapSize.setScalar(768); luz.castShadow = true; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = ALTO + 1; c.up.set(0, 0, -1); c.updateProjectionMatrix(); };
  // devolve a luz a desenhar, ou nada quando o mapa ainda serve
  function teto(T3, uni, p, nivel, ja) { const U = uni.teto.value; U.w = nivel; if (!nivel || uni.umid.value < .01) { U.z = 0; return null; } if (!ja && U.z && Math.hypot(p.x - U.x, p.z - U.y) < 14) return null; if (!luz) cria(T3);
    luz.position.set(p.x, TOPO + 1, p.z); luz.target.position.set(p.x, 0, p.z); luz.updateMatrixWorld(); luz.target.updateMatrixWorld(); luz.shadow.needsUpdate = true; return luz; }
  const pronto = uni => { const p = luz.position; uni.tT.value = luz.shadow.map.texture; uni.teto.value.set(p.x, p.z, .5 / R, uni.teto.value.w); };
  return { CHOVE, CHAO, PRAIA, MAR, nivel, rio, mergulho, teto, pronto };
})();
