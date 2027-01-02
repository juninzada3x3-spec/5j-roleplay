// Aparência dos veículos: pintura com reflexo do céu, vidro, faróis, painel e placa. Junta as peças dos modelos em malhas.
var VISUAL = (() => {
  const T3 = THREE, geos = new Map(); let A, tTxt, tLet;
  // Um único mapa linear para toda a frota. R = projetor, G = matriz de LEDs,
  // B = difusor do neon. Os mipmaps suavizam a grade ao longe.
  let emissao;
  function mapaLuz() {
    if (emissao) return emissao;
    const n=64, dados=new Uint8Array(n*n*4);
    for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
      const i=(y*n+x)*4, u=(x+.5)/n, v=(y+.5)/n;
      const raio=Math.hypot(u-.5,v-.5), led=Math.hypot((u*4)%1-.5,(v*2)%1-.5);
      dados[i]=Math.round(45+170*Math.exp(-raio*raio*18)+40*Math.exp(-((raio-.39)**2)*950));
      dados[i+1]=Math.round(38+217*Math.exp(-led*led*9));
      dados[i+2]=Math.round(255*Math.exp(-Math.pow((raio-.35)*5,2)));
      dados[i+3]=255;
    }
    const t=new T3.DataTexture(dados,n,n,T3.RGBAFormat);
    t.wrapS=t.wrapT=T3.RepeatWrapping;
    t.magFilter=T3.LinearFilter; t.minFilter=T3.LinearMipmapLinearFilter;
    t.generateMipmaps=true; t.needsUpdate=true;
    return emissao=t;
  }
  const VERT = s => s.replace('#include <common>', '#include <common>\nattribute vec2 aU;attribute vec4 aC;attribute vec4 aG;varying vec2 vU;varying float vBanda;varying vec3 vC;varying vec4 vG;varying float vId;varying vec3 vW;varying vec3 vNW;varying vec3 vB;varying vec3 vNL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNL=objectNormal;vU=aU;vBanda=aC.a;vC=pow(aC.rgb,vec3(2.2));vG=aG;vId=aG.x*255.;vB=position;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vNW=inverseTransformDirection(transformedNormal,viewMatrix);');
  const CAB = () => `varying vec2 vU;varying float vBanda;varying vec3 vC;varying vec4 vG;varying float vId;varying vec3 vW;varying vec3 vNW;varying vec3 vB;varying vec3 vNL;uniform sampler2D uEmissao;uniform sampler2D uLet;uniform sampler2D tM;uniform sampler2D tL;uniform sampler2D uTxt;uniform sampler2D uPlaca;uniform vec3 uPint;uniform vec3 uSeg;uniform vec3 uLiga;uniform vec4 uLz;uniform vec4 uPn;uniform vec4 uEst;uniform vec4 uDentro;uniform vec3 uTcor;uniform float uCarro;uniform vec4 uVip;uniform float uBlack;uniform vec3 uFar;uniform vec3 uLan;uniform vec4 uFil;uniform vec3 uInt;${CORPO.TX}${A.CEU}${A.RECORTE}${A.POSTES}
    vec3 trilho(float w){float q=254.-floor(w*255.+.5),k=floor(q/8.),s=floor(mod(q,8.)/2.);return q<0.||w<.8?vec3(3.3,4.4,0.):vec3(s<.5?2.87:s<1.5?3.08:s<2.5?3.3:3.6,k<.5?3.12:k<1.5?3.6:k<2.5?4.1:k<3.5?4.4:5.1,.5*mod(q,2.));} // vão entre os trilhos de lâmpada da loja, altura do teto e fase: predios.js escreve no aG.w
    // luz de loja: a de cada trilho cai com a distância e com o ângulo; teto só com o que volta do chão, e o pé de tudo mais escuro
    vec3 luzLoja(vec3 p,vec3 n,float w){vec3 t=trilho(w);float x0=(fract(p.x/t.x+t.z+.5)-.5)*t.x,dy=max(.34,t.y-p.y),e=0.;for(int i=-1;i<2;i++){float dx=float(i)*t.x-x0,r=length(vec2(dx,dy));e+=(max(0.,dot(n.xy,vec2(dx,dy)))/r+.42*abs(n.z))*(.45+.55*dy/r)/r;}
      return vec3(1.06,1.,.90)*(.27+1.12*e+.27*max(0.,-n.y)*step(t.y-.3,p.y))*(n.y>.5?mix(.80,1.,step(.3,p.y)):n.y<-.5?1.:mix(.58,1.,smoothstep(-.1,1.,p.y)));}
    float lR=0.;vec2 gx=vec2(0.),gy=vec2(0.);vec4 ru(vec2 u,float k){return textureLod(tR,u,max(0.,lR+k));}
    vec3 mundo(vec3 r,float rug){vec3 c=vec3(0.);if(vId>29.5&&vG.w>.004){vec3 tl=trilho(vG.w);float y=max(r.y,.03);float ht=tl.y-vB.y;ht+=4.2*step(ht,.3);vec2 p=vB.xz+r.xz/y*ht;float l=(1.-smoothstep(.0,.10+rug*.3,abs(fract(p.x/tl.x+tl.z+.5)-.5)))*.45*step(abs(p.y),max(13.,abs(vB.z)+9.))*(1.-smoothstep(9.,26.,length(r.xz)/y));return mix(vec3(.040,.042,.048),vec3(.10,.10,.105),smoothstep(-.1,.6,r.y))*(1.+rug*3.)+vec3(1.5,1.55,1.6)*l*step(0.,r.y)*(1.-rug*.8);}if(uDentro.w>.5){vec2 pl=(vW.xz+r.xz/max(r.y,.06)*5.)/3.1;float ll=(1.-smoothstep(.04,.20+rug*.4,length(fract(pl)-.5)))*step(.02,r.y)*(1.-smoothstep(3.,9.,length(r.xz)/max(r.y,.06)));return uDentro.rgb*(.22+.55*smoothstep(-.2,.9,r.y)+5.*ll*(1.-min(.9,rug*1.4)));}vec3 cs=mix(ceuBase(normalize(vec3(r.x,abs(r.y)+.02+rug*.35,r.z))),vec3(.02),0.);if(rug<.35)cs=ceu(normalize(vec3(r.x,abs(r.y)+.02,r.z)),.75);vec3 chao=mix(vec3(.17,.16,.15),vec3(.012,.013,.018),noite)*(.7+.5*textureLod(tR,vW.xz*.05+r.xz*2.,2.5).g);if(rug<.3){float az=atan(r.z,r.x+1e-7)*7.,k=floor(az*2.),q=fract(sin(k*12.9898)*43758.5),q2=fract(sin(k*78.233)*9341.7),alt=mix(.035+.115*q*q,.05+.02*sin(az*3.1)+.012*sin(az*11.),.45);float s=1.-smoothstep(alt-.006-rug*.15,alt+.010+rug*.15,r.y);cs=mix(cs,mix(vec3(.24,.235,.22)*(.45+.75*q2),vec3(.020,.022,.030)+vec3(.30,.19,.07)*step(.55,q2)*step(.5,fract(az*26.))*step(.45,fract(r.y*70.)),noite),s*.88);}c=mix(chao,cs,smoothstep(-.02-rug*.4,.012+rug*.4,r.y));if(noite>.05&&r.y>.04&&rug<.35){vec3 p=postes0(vec3(vW.x+r.x/r.y*6.5,vW.y,vW.z+r.z/r.y*6.5),vec3(0.,1.,0.));c+=p*smoothstep(.62,.95,dot(p,vec3(.52)))*4.*(1.-rug*2.4);}return c;}`;
  function mat(u, vidro) { const m = new T3.MeshLambertMaterial(vidro ? { transparent: true, depthWrite: false, side: T3.DoubleSide, forceSinglePass: true } : { side: T3.DoubleSide, shadowSide: T3.BackSide }); m.fog = false; m.onBeforeCompile = s => { Object.assign(s.uniforms, A.uni, A.uniJ, u); s.uniforms.uEmissao = {value:mapaLuz()}; s.vertexShader = VERT(s.vertexShader); const luz = `
        #include <lights_fragment_end>
        float sg=mix(1.,texture2D(tM,vW.xz/5800.).a,serr*(1.-uDentro.w));vec3 v=normalize(vW-cameraPosition),n0=normalize(vNW);bool costas=dot(n0,v)>0.;vec3 nw=costas?-n0:n0;`;
      if (vidro) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CAB()).replace('#include <color_fragment>', 'if(corta(vW)&&uDentro.w<.5)discard;lR=lodR(vB);diffuseColor.rgb=vec3(.02);if(semL>.5){gl_FragColor=vec4(mix(vec3(.16,.19,.22),vec3(.03,.035,.05),noite),max(uEst.x,.35));return;}').replace('#include <lights_fragment_end>', luz).replace('#include <opaque_fragment>', `vec3 r=reflect(v,nw);float fr=mix(.085+.915*pow(1.-clamp(dot(nw,-v),0.,1.),5.),.72,uFil.w);vec3 c=mundo(r,.03);vec3 h=normalize(solD-v);c+=corH[12]*9.*pow(max(dot(nw,h),0.),900.)*sg*(1.-noite)*2.;float tinta=uEst.x;float a=mix(tinta,1.,fr);if(vG.z>.5){fr*=2.-a;a*=2.-a;}if(costas)a=min(tinta*.55,.46);gl_FragColor=vec4(costas?uFil.rgb*.10:c*fr/max(a,.02)+uFil.rgb*(1.-fr)*(mix(.10,.55,sg)*(1.-noite*.85)),a);if(uDentro.w<.5){${A.NEVOA}}`);
      else s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CAB()).replace('#include <color_fragment>', `if(corta(vW)&&uDentro.w<.5)discard;lR=lodR(vB);gx=dFdx(vU);gy=dFdy(vU);int g=int(vId+.5);vec3 c=vC;float rug=vG.y,met=vG.z,verniz=0.;vec3 em=vec3(0.);float dc=distance(cameraPosition,vW);bool atras=abs(uCarro-1.)<.5&&dot(normalize(vNW),normalize(vW-cameraPosition))>0.;
        if(g==1||g==2){c=g==1?uPint:uSeg*vC;verniz=uEst.z>.5?0.:1.;if(verniz>.5)c*=.66+.46*pow(abs(dot(normalize(vNW),normalize(vW-cameraPosition))),1.4);rug=uEst.z>.5?.62:.26;met=.25;if(uVip.x>.5&&!atras){float nf=1.-min(1.,abs(dot(normalize(vNW),normalize(vW-cameraPosition))));verniz=1.;if(uVip.x<1.5){c=mix(c,c.brg*.8+vec3(.18),pow(nf,1.6)*.75);c+=vec3(.05)*step(.80,ru(vB.zy*60.+vB.x*37.,3.).g);rug=.22;met=.35;}else if(uVip.x<2.5){c=mix(vec3(.86),c,.42);met=1.;rug=.06;}else if(uVip.x<3.5){vec3 k2=.5+.5*cos(6.28318*(nf*1.15+vec3(.0,.33,.67))+atan(c.g-c.b,c.r)*2.);c=mix(c,k2*.75,.35+.65*smoothstep(.08,.75,nf));rug=.18;met=.55;}else if(uVip.x<4.5){vec2 q=(abs(vNL.y)>.6?vB.xz:abs(vNL.x)>.5?vB.zy:vB.xy)*46.;float tr=step(.5,fract((floor(q.x)+floor(q.y))*.5));float o=tr>.5?fract(q.x):fract(q.y);c=mix(vec3(.018),vec3(.085),smoothstep(.0,.5,o)*smoothstep(1.,.5,o))*(.75+.5*tr);c=mix(c,uPint*.35,.12);rug=.24;met=.3;}else{float fl=ru(vB.zy*140.+vB.x*83.,2.).g,fl2=ru(vB.xz*190.+vB.y*57.,2.).r;c*=mix(.42,1.5,pow(1.-nf,2.2));c+=uPint*smoothstep(.70,.92,fl*.6+fl2*.4)*.55*(1.-smoothstep(3.,14.,dc))+.012;rug=.17;met=.72;}}c*=1.+(ru(vB.zy*90.+vB.x*41.,6.49).g-.5)*.16*(1.-smoothstep(1.,5.,dc));if(atras){c=vec3(.030);verniz=0.;rug=.9;met=0.;}float sj=uEst.w*((1.-smoothstep(.15,.95,vB.y))*.75+.25)*ru(vB.zy*.9+vB.x,-.15).g;c=mix(c,vec3(.24,.17,.11),clamp(sj*1.4,0.,.85));verniz*=1.-clamp(sj*1.6,0.,.9);if(uEst.y>.25){float t=ru(vB.zy*2.3+vB.x*1.3,1.2).g,t2=ru(vB.yz*9.,3.17).r;float a=smoothstep(.60-uEst.y*.16,.72-uEst.y*.16,t);c=mix(c,vec3(.10,.09,.085)*(.6+t2),a*.75);verniz*=1.-a*.9;}}
        else if(g==4){
          rug=.88;
          if(dc<14. && semL<.5 && dot(vU,vU)>.01){
            float raio=length(vU), x=abs(2.*vBanda-1.);
            float detalhe=(1.-smoothstep(6.,14.,dc))*(1.-smoothstep(.018,.072,length(gx)+length(gy)));
            float sulco=1.-smoothstep(.022,.065,min(abs(x-.19),abs(x-.54)));
            float fase=atan(vU.y,vU.x)*9.549297+x*.86;
            float recorte=(1.-smoothstep(.045,.14,abs(fract(fase)-.5)))*smoothstep(.24,.7,x);
            float piso=smoothstep(.91,.985,raio)*(1.-smoothstep(.78,.97,x));
            float friso=1.-smoothstep(.005,.018,abs(raio-.875));
            float canal=max(sulco,recorte)*piso;
            c*=1.+detalhe*(.36+.22*piso+.46*friso-1.10*canal);
            rug-=detalhe*(.14*piso+.06*friso)*(1.-canal);
          }
          rug-=.20*mol*(1.-uDentro.w);
        }
        else if(g==18){rug=.88;}else if(g==5){met=1.;}else if(g==13){c=uLiga*vC;met=.64;rug=.28;}
        else if(g==7){c=mix(vec3(.55),vec3(.92),step(.5,fract(vB.x*46.)));met=.6;rug=.08;verniz=1.;em=mix(vec3(1.,.95,.84),uFar,step(.5,uVip.y))*uLz.x*2.6;if(uVip.y>.9){c=mix(c,uFar,.35);em+=uFar*.12;}}
        else if(g==20){c=vec3(.8);em=mix(vC,uFar,step(.5,uVip.y))*(.10+uLz.x*1.6);}
        else if(g==8){c=vC*.55*(.8+.35*step(.5,fract(vB.x*60.)));verniz=1.;rug=.1;em=vec3(1.,.03,.02)*(uLz.x*.42+uLz.y*2.6);if(uVip.z>.5){if(uVip.z<1.5){c=vec3(.012,.010,.011);em=vec3(1.,.03,.02)*(uLz.x*.07+uLz.y*1.7);}else if(uVip.z<3.5){c=uLan*.42*(.8+.35*step(.5,fract(vB.x*60.)));em=uLan*(.06+uLz.x*.55)+mix(uLan,vec3(1.,.05,.03),.35)*uLz.y*2.6;}else c=vec3(.72)*(.75+.35*step(.5,fract(vB.x*60.)));}}
        else if(g==9){c=vC*.6;verniz=1.;float ld=vB.x>0.?mod(uLz.z,2.):step(1.5,uLz.z);float ps=fract(tempo*1.5),on=uVip.w<.5?step(.5,ps):uVip.w<1.5?step((abs(vB.x)-.55)/.40,ps*1.5)*step(ps,.9):step(.4,ps)*step(.5,fract(tempo*11.));em=vec3(1.,.42,.03)*ld*on*2.6;}
        else if(g==19){c=vC*.7;verniz=1.;em=vec3(1.)*uLz.w*1.6;}
        else if(g==14||g==15){float gi=uPn.w;float a=step(.5,fract(tempo*2.2+(g==15?.5:0.))),b=step(.5,fract(tempo*13.));c=vC*.6;verniz=1.;em=vC*(gi>.5?a*b*9.:0.);}
        else if(g==11){vec2 q=vU;c=vec3(.006);rug=.2;verniz=.6;float lig=max(uPn.z*.0+.18,uLz.x);for(int i=0;i<2;i++){vec2 p=(q-vec2(i==0?.27:.73,.5))*vec2(3.3,1.1);float r=length(p),an=atan(p.x,-p.y);if(r<.46){float t=(an+3.14159)/6.28318;t=(t-.5)*1.3+.5;c=vec3(.010);float tk=step(.40,r)*step(r,.45)*step(.84,fract(t*20.))*step(.0,t)*step(t,1.);em+=vec3(.9,.95,1.)*tk*(.5+lig);float alvo=i==0?uPn.x:uPn.y;float d=abs(t-alvo)*r*5.;em+=vec3(1.,.16,.05)*(1.-smoothstep(.006,.016,d))*step(r,.38)*1.6;em+=vec3(.2,.45,1.)*(1.-smoothstep(.0,.02,abs(r-.46)))*.5;}}vec2 f=q-vec2(.46,.18);if(f.x>0.&&f.x<.08&&f.y>0.&&f.y<.06)em+=mix(vec3(1.,.15,.05),vec3(.2,1.,.4),step(.2,uPn.z))*step(f.x/.08,uPn.z)*.9;}
        else if(g==21){c=vec3(.01);rug=.12;verniz=.7;vec2 q=vU;float av=step(.93,fract(q.x*5.+q.y*1.2))+step(.93,fract(q.y*4.-q.x*.8));em=(vC.r>.9&&vC.b<.6)?vC*step(.45,letraG(uTxt,q.x,15.+q.y,gx,gy))*1.9:mix(vec3(.05,.10,.16),vec3(.75,.70,.50),clamp(av,0.,1.))*(.35+uLz.x*.4);}
        else if(g==12){vec4 t=textureGrad(uPlaca,vU,gx,gy);c=t.rgb;rug=.4;}
        else if(g==16){float a=letraG(uTxt,vU.x,vU.y,gx,gy);if(a<.5)discard;c=uTcor;rug=.35;verniz=.6;}
        else if(g==17){c*=.8+.4*ru(vec2(vB.x*9.,vB.z*.8),3.17).g;c*=mix(.45,1.,smoothstep(.0,.06,abs(fract(vB.x*9.)-.5)*2.-.0+.0));verniz=.5;}
        else if(g==10){c*=.92+.16*ru(vB.xz*21.+vB.y*17.,4.39).g;rug=max(rug,.6);em+=uInt*step(.42,vB.y)*(.16+.25*ru(vB.xz*.7,.0).g);}
        if(g>=30){vec3 nl=abs(vNL);vec2 q=nl.y>.6?vB.xz:nl.x>nl.z?vB.zy:vB.xy;float gr=ru(q*.35,-1.51).g,gf=ru(q*1.37+.31,.45).r;
        if(g==30){vec2 j=abs(fract(q/1.2)-.5);float fr=smoothstep(.496,.490,max(j.x,j.y));c*=(.86+.28*gr)*mix(.45,1.,fr);rug=vG.y+gf*.05;verniz=.85;}
        else if(g==31){c*=.72+.5*gr+.12*(gf-.5);vec2 j=abs(fract(q/vec2(2.4,1.2))-.5);c*=mix(.8,1.,smoothstep(.497,.488,max(j.x,j.y)));rug=.9;if(vG.z>.3){float m=smoothstep(.63,.80,ru(q*.31+.3,-1.7).b*.7+ru(q*1.9,.3).g*.3)*.55;c=mix(c,vec3(.02,.018,.015),m*.8);rug=mix(.9,.25,m);met=0.;}}
        else if(g==32){float sj=vG.z;met=0.;c*=.92+.14*gr;c=mix(c,vec3(.20,.15,.11),sj*(smoothstep(1.1,.0,vB.y)*.55+smoothstep(.55,.8,ru(q*vec2(.5,.07),-1.).g)*.7));rug=.85;}
        else if(g==33){vec2 k=q/vec2(.105,.30);vec2 id=floor(k);vec3 h=fract(sin(vec3(dot(floor(id/vec2(3.,1.)),vec2(12.9,78.2)),dot(id,vec2(39.3,11.1)),dot(id,vec2(73.1,52.2))))*43758.5);vec2 f=fract(k);float alt=.55+.35*h.x,la=mix(.42,.30,h.x);float sob=smoothstep(alt*.75,alt,f.y);float w=mix(la,h.x>.5?la*.45:la,sob);float m=step(abs(f.x-.5),w)*step(f.y,alt);vec3 k1=h.x<.2?vec3(.62,.06,.05):h.x<.35?vec3(.80,.52,.06):h.x<.5?vec3(.08,.30,.10):h.x<.62?vec3(.05,.14,.42):h.x<.72?vec3(.30,.15,.07):vec3(.7),k2=h.x<.3?vec3(.85,.75,.30):h.x<.55?vec3(.82):h.x<.8?vec3(.70,.12,.08):vec3(.10,.28,.50);vec3 pr=mix(k1*.8,vec3(.85),step(.72,h.x));pr=mix(pr,k2*.9,step(.22,f.y/alt)*step(f.y/alt,.55));pr*=.55+.6*sqrt(max(0.,1.-pow((f.x-.5)/la,2.)));c=mix(vec3(.02),pr*vC,m*step(nl.y,.6));rug=.35;verniz=m*.5;}
        else if(g==34){float o=sin(q.x*42.);c*=.78+.22*o;float fe=smoothstep(.66-vG.z*.3,.86-vG.z*.3,ru(q*vec2(.23,.071)+.2,-2.12).g*.75+.25*gf+.10*smoothstep(1.2,0.,vB.y));c=mix(c,vec3(.23,.085,.03)*(.6+gf),fe);rug=mix(.45,.95,fe);met=mix(.35,0.,fe);}
        else if(g==35){float a=textureGrad(uLet,vU,gx,gy).r;if(a<.45)discard;em=vC*(.35+1.7*noite);rug=.3;}
        else if(g==36){em=vC*(1.1+1.2*noite);c*=.3;}
        else if(g==39){vec2 j=abs(fract(q/.30)-.5);c*=mix(.62,1.,smoothstep(.49,.47,max(j.x,j.y)))*(.95+.1*gr);verniz=.7;rug=.18;}
        else if(g==40){c*=.55+.6*ru(q*vec2(.12,1.9),.93).g;vec2 j=abs(fract(q/vec2(.14,2.6))-.5);c*=mix(.5,1.,smoothstep(.495,.47,j.x));rug=.5;verniz=.35;}
        else if(g==41){c=vec3(.06,.10,.04)*(1.+2.2*gf*gr);rug=.95;}}
        // Escurece inclusive frisos e pinças com cor gravada na malha.
        // Mantém as emissões de segurança, os instrumentos e a placa.
        if(uBlack>.5 && g<30 && g!=11 && g!=12 && g!=21){
          float tom=dot(c,vec3(.2126,.7152,.0722));
          c=vec3(.002+.012*clamp(tom,0.,1.));
          if(g==5||g==13){rug=max(.34,rug);met=.48;}
          // Fumê inclusive nos projetores e LEDs diurnos. Sem luz residual.
          if(g==7||g==8||g==9||g==19||g==20||g==14||g==15){
            c=vec3(.002);met=.02;rug=.46;verniz=.12;
            if(g==7||g==20) em=vec3(uLz.x*(g==7?2.6:1.6));
          }
        }
        if((g==7||g==8||g==9||g==14||g==15||g==19||g==20)&&dc<45.&&semL<.5){
          vec2 uvLuz=vec2(abs(vB.x)+vB.z*.45,vB.y)*vec2(8.,11.);
          float nivel=max(0.,lR+2.);
          // Os modelos de pano() têm UV da lente. Os importados usam a projeção local.
          if(g==7 && dot(vU,vU)>.000001){
            uvLuz=vec2(vU.x*2.,vU.y);
            vec2 pegada=max(abs(gx),abs(gy))*vec2(128.,64.);
            nivel=log2(max(1.,max(pegada.x,pegada.y)));
          }
          vec2 leds=textureLod(uEmissao,uvLuz,nivel).rg;
          float mascara=g==7?leds.r:leds.g;
          float pertoL=1.-smoothstep(16.,45.,dc);
          em*=mix(1.,g==7?.025+1.18*mascara*mascara:.47+mascara*1.12,pertoL);
          c*=mix(1.,g==7?.14+.80*mascara:.76+mascara*.38,pertoL);
        }
        // Película de chuva na pintura, preservando sujeira e acabamento fosco.
        if((g==1||g==2) && !atras && mol>.01 && uDentro.w<.5 && semL<.5){
          float agua=mol*(.42+.58*max(0.,normalize(vNW).y))*(1.-.55*clamp(uEst.w,0.,1.));
          if(dc<10.){
            vec2 q=vec2(vB.x+vB.z*.73,vB.y+vB.z*.53);
            float gotas=smoothstep(.61,.82,ru(q*2.8,1.49).r)*(1.-smoothstep(3.,10.,dc));
            agua=mix(agua,1.,gotas*agua);
            c*=1.+gotas*.15*agua;
          }
          c*=1.-.12*agua;
          rug=mix(rug,.105,agua);
          verniz=mix(verniz,1.,agua*.7);
        }
        diffuseColor.rgb=c*(1.-met);if(semL>.5){vec3 ns=normalize(vNW);if(dot(ns,vW-cameraPosition)>0.)ns=-ns;vec3 k=c*(1.-met*.45)+em*.35;gl_FragColor=uDentro.w>.5||vG.w>.004&&uCarro<1.5?vec4(k*(max(uDentro.rgb,vec3(vG.w*1.6))*(.75+.25*ns.y)+.12),1.):lisa(k,ns,vW,1.);if(uCarro>1.5)gl_FragColor.rgb+=k*vG.w*vec3(1.6,1.4,1.1)*noite*uLz.x;return;}`).replace('#include <lights_fragment_end>', luz + `
        reflectedLight.directDiffuse*=mix(.07,1.,sg);if(costas){float nl=max(dot(-n0,solD),0.);}float ao=mix(1.,smoothstep(-.1,.55,vB.y),(g==1||g==2||g==4||g==6)?.55:0.);if(uDentro.w>.5)reflectedLight.indirectDiffuse=diffuseColor.rgb*uDentro.rgb*(.55+.45*nw.y);else{reflectedLight.indirectDiffuse*=mix(vec3(.98,1.02,1.10),vec3(1.),sg)*ao;reflectedLight.directDiffuse+=diffuseColor.rgb*postes(vW,nw)*mix(.30,1.30,noite);if(vG.w>.8&&uCarro<1.5){reflectedLight.directDiffuse*=mix(1.,.30,noite);reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.35+diffuseColor.rgb*luzLoja(vB,costas?-vNL:vNL,vG.w)*.85;}else if(vG.w>.004)reflectedLight.indirectDiffuse+=diffuseColor.rgb*vG.w*(uCarro>1.5?vec3(2.30,1.95,1.50)*mix(.14,uLz.x,noite):vec3(1.02,.99,.94)*(.62+.38*abs(nw.y))*mix(.8,1.,noite));}`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        {vec3 r=reflect(v,nw);float nv=clamp(dot(nw,-v),0.,1.);vec3 F0=mix(vec3(.04),c,met);vec3 F=F0+(max(vec3(1.-rug),F0)-F0)*pow(1.-nv,5.);float som=mix(.35,1.,smoothstep(-.25,.9,vB.y));gl_FragColor.rgb+=(vG.w>.8&&uCarro<1.5&&uDentro.w<.5?mix(vec3(.15,.145,.14),mundo(r,rug),.10):mundo(r,rug))*F*(1.-smoothstep(.5,1.,rug)*(1.-met))*som;vec3 h=normalize(solD-v);float nh=max(dot(nw,h),0.);float sl=sg*(1.-noite)*(1.-uDentro.w)*step(0.,dot(nw,solD));gl_FragColor.rgb+=corH[12]*5.8*sl*F0*pow(nh,mix(600.,10.,sqrt(rug)))*mix(6.,.6,sqrt(rug));if(verniz>.01){float f=.075+.925*pow(1.-nv,4.5);gl_FragColor.rgb=mix(gl_FragColor.rgb,mundo(r,.02),f*verniz*mix(som,1.,.5));gl_FragColor.rgb+=corH[12]*9.*sl*pow(nh,1400.)*verniz*1.4;}gl_FragColor.rgb+=em;${globalThis.DBG||''}if(uDentro.w<.5){${A.NEVOA}}}`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);if(dot(normal,vViewPosition)<0.)normal=-normal;').replace('#include <fog_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <tonemapping_fragment>', ''); }; m.customProgramCacheKey = () => 'veic' + !!vidro; return m; }
  // ---------- PISO POLIDO (como ligar) ----------
  // Qualquer piso feito pelo VISUAL.geo (lojas, prédios públicos, palácio, emissora, cassino, boate) ganha reflexo de verdade sozinho quando:
  //   1) a face olha para cima, 2) o número da superfície é de piso liso: 3 (mármore), 17, 19, 30 (porcelanato/piso preto), 31 ou 39,
  //   3) a aspereza é até 0,20 e 4) o piso soma pelo menos 8 m² na mesma altura.
  // Exemplos: PISO('#101114', .06) no predios.js; z(3, '#efe7d9', .10) no salas.js; mt(3, '#efe8da', .1) no saloes.js.
  // Para NÃO refletir, basta aspereza acima de 0,20. Quem desenha o reflexo é o cidade/app.js (opção "Reflexos em tempo real").
  const POLIDO = new Set([3, 17, 19, 30, 31, 39]);
  function polido(q) { const P = q.P, N = q.N, G = q.G, I = q.I, m = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t]; if (N[a * 3 + 1] < .9 || !POLIDO.has(G[a * 4] | 0) || G[a * 4 + 1] > 52) continue; const b = I[t + 1], c = I[t + 2], y = P[a * 3 + 1]; if (Math.abs(P[b * 3 + 1] - y) > .02 || Math.abs(P[c * 3 + 1] - y) > .02) continue; const ar = Math.abs((P[b * 3] - P[a * 3]) * (P[c * 3 + 2] - P[a * 3 + 2]) - (P[c * 3] - P[a * 3]) * (P[b * 3 + 2] - P[a * 3 + 2])) / 2; if (ar < .02) continue; const k = Math.round(y * 20); let o = m.get(k); if (!o) m.set(k, o = { y, area: 0, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, P: [], R: [] }); o.area += ar; for (const e of [a, b, c]) { const x = P[e * 3], z = P[e * 3 + 2]; o.P.push(x, P[e * 3 + 1], z); o.R.push(G[e * 4 + 1] / 255); o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.z0 = Math.min(o.z0, z); o.z1 = Math.max(o.z1, z); } }
    const l = []; for (const o of m.values()) { if (o.area < 8) continue; const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(o.P, 3)); g.setAttribute('rug', new T3.Float32BufferAttribute(o.R, 1)); g.computeBoundingSphere(); l.push({ y: o.y, x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, g }); } return l.length ? l : null; }
  const geo = (q, roda = false) => { const g = new T3.BufferGeometry(), n = q.n, N = new Int8Array(n * 4), C = new Uint8Array(n * 4), G = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { N[i * 4 + k] = Math.max(-1, Math.min(1, q.N[i * 3 + k])) * 127; C[i * 4 + k] = q.C[i * 3 + k]; } for (let k = 0; k < 4; k++) G[i * 4 + k] = Math.min(255, q.G[i * 4 + k]); } // Coordenadas contínuas na emenda do pneu, inclusive ao juntar as rodas no LOD médio.
    // O canal alfa de aC fica livre para a distância ao centro da banda.
    if (roda) {
      let raio=0, meia=0;
      for (let i=0;i<n;i++) if (G[4*i]===4) {
        raio=Math.max(raio,Math.hypot(q.P[3*i+1],q.P[3*i+2]));
        meia=Math.max(meia,Math.abs(q.P[3*i]));
      }
      if (raio && meia) for (let i=0;i<n;i++) if (G[4*i]===4) {
        C[4*i+3]=Math.round(127.5*(1+q.P[3*i]/meia));
        q.U[2*i]=q.P[3*i+1]/raio;
        q.U[2*i+1]=q.P[3*i+2]/raio;
      }
    }
    g.setAttribute('position', new T3.BufferAttribute(new Float32Array(q.P), 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 4, true)); g.setAttribute('aU', new T3.BufferAttribute(new Float32Array(q.U), 2)); g.setAttribute('aC', new T3.BufferAttribute(C, 4, true)); g.setAttribute('aG', new T3.BufferAttribute(G, 4, true)); g.setIndex(new T3.BufferAttribute(new Uint32Array(q.I), 1)); g.computeBoundingSphere(); if (!roda) { const p = polido(q); if (p) g.userData.polido = p; } return g; };
  function esquece(nome) { falhou.delete(nome); for (const M of [juntos, leves, medios]) { const q = M.get(nome); if (q) for (const g of Object.values(q)) g?.dispose?.(); M.delete(nome); } const m = geos.get(nome); if (m) { for (const p of Object.values(m.partes)) { p.op?.dispose(); p.vi?.dispose(); } geos.delete(nome); } }
  function modelo(nome) { if (!geos.has(nome)) { const r = nome.includes('~') ? TUNING.faz(nome) : CATALOGO.veiculos[nome].faz(); const p = {}; for (const k in r.partes) { const q = r.partes[k]; p[k] = { ...q, op: q.op.n ? geo(q.op, !!q.roda) : null, vi: q.vi.n ? geo(q.vi) : null }; } geos.set(nome, { ...r, partes: p }); } return geos.get(nome); }
  // Prepara um modelo sem travar o jogo: cada pedaço da montagem roda num quadro, com uns 6 ms por vez.
  // As versões de longe saem primeiro (já vêm prontas no arquivo) e o resultado só entra no cache no fim, inteiro.
  const fila = new Map(), falhou = new Set(); let antes = Promise.resolve();
  const proximoQuadro = () => new Promise(f => { let foi = 0; const vai = () => { if (!foi) { foi = 1; setTimeout(f, 0); } }; requestAnimationFrame(vai); setTimeout(vai, 40); });
  const pronto = nome => geos.has(nome) || falhou.has(nome);
  function prepara(nome) {
    if (pronto(nome)) return Promise.resolve();
    if (!fila.has(nome)) { const p = antes.then(() => monta(nome)).catch(e => { console.warn('preparo', nome, e); falhou.add(nome); }).finally(() => fila.delete(nome)); fila.set(nome, p); antes = p; }
    return fila.get(nome);
  }
  async function monta(nome) {
    let t0 = performance.now(); const vez = async () => { if (performance.now() - t0 > 6) { await proximoQuadro(); t0 = performance.now(); } };
    const toca = async g => { let q; do { await vez(); q = g.next(); } while (!q.done); return q.value; };
    const n = CARROHD.de(nome); if (n) await toca(CARROHD.decodificaG(n));
    await proximoQuadro(); t0 = performance.now(); if (geos.has(nome)) return;
    let r; MODELOS.aosPoucos = true; try { r = CATALOGO.veiculos[nome].faz(); } finally { MODELOS.aosPoucos = false; }
    if (typeof r.next === 'function') r = await toca(r);
    const feitas = [], longe = {}, g = async (m, roda) => { await vez(); const x = geo(m, roda); feitas.push(x); return x; };
    for (const k of ['leve', 'medio']) if (r[k]) longe[k] = { op: await g(r[k].op), vi: r[k].vi.n ? await g(r[k].vi) : null };
    const p = {}; for (const k in r.partes) { const q = r.partes[k]; p[k] = { ...q, op: q.op.n ? await g(q.op, !!q.roda) : null, vi: q.vi.n ? await g(q.vi) : null }; }
    if (geos.has(nome)) { for (const x of feitas) x.dispose(); return; } // alguém montou de uma vez no meio do caminho
    geos.set(nome, { ...r, partes: p }); if (longe.leve) leves.set(nome, longe.leve); if (longe.medio) medios.set(nome, longe.medio);
  }
  // versão de longe automática: junta os pontos que caem na mesma célula, na mesma peça e virados para o mesmo lado, e joga fora o triângulo que virou linha
  function rala(geo, cel) { if (!geo) return null; const A = geo.attributes, P = A.position.array, N = A.normal.array, U = A.aU.array, C = A.aC.array, G = A.aG.array, I = geo.index.array, n = A.position.count, de = new Int32Array(n), map = new Map(), pos = [], nor = [], cnt = [], fon = [], cl = new Map(), cid = []; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 4], b = N[i * 4 + 1], c = N[i * 4 + 2], X = Math.abs(a), Y = Math.abs(b), Z = Math.abs(c), q = X > Y && X > Z ? (a > 0 ? 0 : 1) : Y > Z ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5, ce = (Math.round(x / cel) + 512) * 1048576 + (Math.round(y / cel) + 512) * 1024 + Math.round(z / cel) + 512, k = (ce * 256 + G[i * 4]) * 6 + q; let j = map.get(k); if (j === undefined) { j = cnt.length; map.set(k, j); pos.push(0, 0, 0); nor.push(0, 0, 0); cnt.push(0); fon.push(i); let e = cl.get(ce); if (e === undefined) cl.set(ce, e = cl.size); cid.push(e); } cnt[j]++; pos[j * 3] += x; pos[j * 3 + 1] += y; pos[j * 3 + 2] += z; nor[j * 3] += a; nor[j * 3 + 1] += b; nor[j * 3 + 2] += c; de[i] = j; }
    const T = [], ja = new Set(), m = cnt.length; for (let t = 0; t < I.length; t += 3) { const a = de[I[t]], b = de[I[t + 1]], c = de[I[t + 2]]; if (cid[a] == cid[b] || cid[b] == cid[c] || cid[a] == cid[c]) continue; const l = Math.min(a, b, c), h = Math.max(a, b, c), k = (l * m + (a + b + c - l - h)) * m + h; if (ja.has(k)) continue; ja.add(k); T.push(a, b, c); }
    const p = new Float32Array(m * 3), o = new Int8Array(m * 4), u = new Float32Array(m * 2), co = new Uint8Array(m * 4), g = new Uint8Array(m * 4); for (let j = 0; j < m; j++) { const i = fon[j], l = Math.hypot(nor[j * 3], nor[j * 3 + 1], nor[j * 3 + 2]) || 1; for (let e = 0; e < 3; e++) { p[j * 3 + e] = pos[j * 3 + e] / cnt[j]; o[j * 4 + e] = nor[j * 3 + e] / l * 127; } u[j * 2] = U[i * 2]; u[j * 2 + 1] = U[i * 2 + 1]; for (let e = 0; e < 4; e++) { co[j * 4 + e] = C[i * 4 + e]; g[j * 4 + e] = G[i * 4 + e]; } } const r = new T3.BufferGeometry(); r.setAttribute('position', new T3.BufferAttribute(p, 3)); r.setAttribute('normal', new T3.BufferAttribute(o, 4, true)); r.setAttribute('aU', new T3.BufferAttribute(u, 2)); r.setAttribute('aC', new T3.BufferAttribute(co, 4, true)); r.setAttribute('aG', new T3.BufferAttribute(g, 4, true)); r.setIndex(new T3.BufferAttribute(new Uint32Array(T), 1)); r.computeBoundingSphere(); return r; }
  const leves = new Map(); function leve(nome) { if (!leves.has(nome)) { const M = modelo(nome); if (M.leve) leves.set(nome, { op: geo(M.leve.op), vi: M.leve.vi.n ? geo(M.leve.vi) : null }); else { const J = junto(nome), cel = Math.max(.035, Math.min(.22, M.L * .015)); leves.set(nome, { op: rala(J.op, cel), vi: rala(J.vi, cel) }); } } return leves.get(nome); }
  // moto esculpida: a média distância usa uma versão pronta, bem mais leve que juntar todas as peças
  const medios = new Map(); function inteiro(nome) { const M = modelo(nome); if (!M.medio) return junto(nome); if (!medios.has(nome)) medios.set(nome, { op: geo(M.medio.op), vi: M.medio.vi.n ? geo(M.medio.vi) : null }); return medios.get(nome); }
  // peça única: tudo numa malha só, para o carro parado na rua custar dois desenhos
  const juntos = new Map(); function junto(nome) { if (!juntos.has(nome)) { const M = modelo(nome); const faz = ch => { const L = Object.values(M.partes).filter(q => q[ch] && !q.gira); let n = 0, ni = 0; for (const q of L) { n += q[ch].attributes.position.count; ni += q[ch].index.count; } if (!n) return null; const P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Float32Array(n * 2), C = new Uint8Array(n * 4), G = new Uint8Array(n * 4), I = new Uint32Array(ni); let v = 0, i0 = 0; for (const q of L) { const g = q[ch], a = g.attributes, c = a.position.count, s = Math.sin(q.inc || 0), k = Math.cos(q.inc || 0); for (let i = 0; i < c; i++) { const x = a.position.array[i * 3], y = a.position.array[i * 3 + 1], z = a.position.array[i * 3 + 2]; P[(v + i) * 3] = x + q.piv[0]; P[(v + i) * 3 + 1] = y * k - z * s + q.piv[1]; P[(v + i) * 3 + 2] = y * s + z * k + q.piv[2]; } N.set(a.normal.array, v * 4);
      // A inclinação da peça também gira as normais da malha combinada.
      if (q.inc) for (let j=v*4;j<(v+c)*4;j+=4) {
        const y=N[j+1], z=N[j+2];
        N[j+1]=Math.round(y*k-z*s);
        N[j+2]=Math.round(y*s+z*k);
      } U.set(a.aU.array, v * 2); C.set(a.aC.array, v * 4); G.set(a.aG.array, v * 4); for (let i = 0; i < g.index.count; i++) I[i0++] = g.index.array[i] + v; v += c; } const r = new T3.BufferGeometry(); r.setAttribute('position', new T3.BufferAttribute(P, 3)); r.setAttribute('normal', new T3.BufferAttribute(N, 4, true)); r.setAttribute('aU', new T3.BufferAttribute(U, 2)); r.setAttribute('aC', new T3.BufferAttribute(C, 4, true)); r.setAttribute('aG', new T3.BufferAttribute(G, 4, true)); r.setIndex(new T3.BufferAttribute(I, 1)); r.computeBoundingSphere(); return r; }; juntos.set(nome, { op: faz('op'), vi: faz('vi') }); } return juntos.get(nome); }
  function placa(t) { const c = document.createElement('canvas'); c.width = 256; c.height = 84; const x = c.getContext('2d'); x.fillStyle = '#f3f3ee'; x.fillRect(0, 0, 256, 84); x.fillStyle = '#17379a'; x.fillRect(0, 0, 256, 19); x.fillStyle = '#fff'; x.font = '700 13px Arial'; x.textAlign = 'center'; x.fillText('BRASIL', 128, 14); x.fillStyle = '#111'; x.font = '900 52px "Overpass Mono","Arial Narrow",Arial'; x.fillText(t, 128, 70, 236); x.strokeStyle = '#222'; x.lineWidth = 3; x.strokeRect(2, 2, 252, 80); const q = new T3.CanvasTexture(c); q.flipY = false; q.colorSpace = T3.SRGBColorSpace; q.anisotropy = 4; return q; }
  // ---------- ACABAMENTOS DA PINTURA (para quem faz as modificações) ----------
  // u.uVip.value.x:  0 pintura comum (verniz)   1 perolizado   2 cromado   3 camaleão   4 fibra de carbono   5 metálico (flocos, claro de frente e escuro de lado)
  // u.uEst.value.z:  1 fosco (vale com x = 0); 0 brilhante.   Vidro: u.uEst.value.x = quanto o insulfilm escurece (0 a 1), u.uFil.value = cor e espelhado (w).
  // A cor é sempre u.uPint (e u.uSeg na segunda cor). Nada disto cria programa de desenho novo: é o mesmo, só muda o número.
  // o que é só de VIP: x acabamento, y farol, z lanterna, w seta; cores do farol, da lanterna, do insulfilm (w = espelhado) e da luz de dentro
  const vipU = () => ({ uBlack: { value: 0 }, uVip: { value: new T3.Vector4(0, 0, 0, 0) }, uFar: { value: new T3.Color('#ffffff') }, uLan: { value: new T3.Color('#ff2020') }, uFil: { value: new T3.Vector4(0, 0, 0, 0) }, uInt: { value: new T3.Color(0, 0, 0) } });
  // cria um veículo na cena. cores: {pint, seg, liga, vidro(0..1), fosco, texto}
  function criar(nome, cor = {}, pl = '5J0A00') { const M = modelo(nome), u = { uPint: { value: new T3.Color(cor.pint || '#b9bcbf') }, uSeg: { value: new T3.Color(cor.seg || '#e9e9e4') }, uLiga: { value: new T3.Color(cor.liga || '#b4b8bb') }, uLz: { value: new T3.Vector4(0, 0, 0, 0) }, uPn: { value: new T3.Vector4(0, 0, 1, 0) }, uEst: { value: new T3.Vector4(cor.vidro ?? .35, 0, cor.fosco ? 1 : 0, 0) }, uTcor: { value: new T3.Color(cor.texto || '#111315') }, uCarro: { value: M.classe == 'carro' ? 1 : M.luzes ? 2 : 0 }, uTxt: { value: tTxt }, uLet: { value: tLet }, uPlaca: { value: placa(pl) }, ...vipU() }, mo = mat(u), mv = mat(u, true), g = new T3.Group(), corpo = new T3.Group(), pt = {}; g.add(corpo); for (const k in M.partes) { const q = M.partes[k], o = new T3.Group(); o.position.set(...q.piv); if (q.inc) o.rotation.x = q.inc; for (const [ge, ma, r] of [[q.op, mo, 0], [q.vi, mv, 7]]) if (ge) { const x = new T3.Mesh(ge, ma); x.castShadow = !r; x.receiveShadow = !r; x.renderOrder = r; o.add(x); } (q.roda ? g : corpo).add(o); o.userData = { ...q }; pt[k] = o; } g.rotation.order = corpo.rotation.order = 'YXZ'; const longe = new T3.Group(), inteira = new T3.Group(), det = Object.values(pt), enche = (g_, j) => { for (const [ge, ma, r] of [[j.op, mo, 0], [j.vi, mv, 7]]) if (ge) { const x = new T3.Mesh(ge, ma); x.castShadow = !r; x.receiveShadow = !r; x.renderOrder = r; g_.add(x); } }; enche(inteira, inteiro(nome)); enche(longe, leve(nome)); corpo.add(longe); corpo.add(inteira); longe.visible = inteira.visible = false; const nivel = n => { inteira.visible = n == 1; longe.visible = n == 2; for (const o of det) o.visible = n == 0 || !!o.userData.gira; }; for (const o of det) if (o.userData.roda) o.rotation.order = 'YZX'; return { longe, inteira, nivel, detalhe(p) { nivel(p ? 0 : 2); }, u, pinta(c = {}) { for (const [a, b] of [['pint', 'uPint'], ['seg', 'uSeg'], ['liga', 'uLiga'], ['texto', 'uTcor']]) if (c[a]) u[b].value.set(c[a]); }, nome, M, g, corpo, pt, u, rodas: Object.values(pt).filter(o => o.userData.roda), portas: Object.fromEntries(Object.entries(pt).filter(e => e[1].userData.porta)), solta() { g.parent?.remove(g); u.uPlaca.value.dispose(); mo.dispose(); mv.dispose(); } }; }
  const letras = new Map(); let cLet, lx = 0, ly = 0; // letreiros: 96 linhas numa imagem só, um texto ao lado do outro, um byte por ponto. Com 64 não cabiam todos: a folha dava a volta e escrevia por cima dos primeiros (a placa do Lava Jato virava SÓ LAZER)
  function letreiro(t) { if (!cLet) { cLet = document.createElement('canvas'); cLet.width = 2048; cLet.height = 6144; const f = cLet.getContext('2d', { alpha: false }); f.fillStyle = '#000'; f.fillRect(0, 0, 2048, 6144); tLet = new T3.CanvasTexture(cLet); tLet.format = T3.RedFormat; tLet.flipY = false; tLet.anisotropy = 8; } if (!letras.has(t)) { const x = cLet.getContext('2d'); x.font = '900 54px "Arial Black",Overpass,Arial,sans-serif'; const w = Math.min(1008, x.measureText(t).width), L = Math.ceil(w) + 26; if (lx + L > 2048) { lx = 0; ly = (ly + 1) % 96; x.fillStyle = '#000'; x.fillRect(0, ly * 64, 2048, 64); } x.save(); x.beginPath(); x.rect(lx, ly * 64, L, 64); x.clip(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, lx + 8, ly * 64 + 34, 1008); x.restore(); letras.set(t, { u0: (lx + 4) / 2048, u1: (lx + w + 14) / 2048, v0: ly / 96 + .0003, v1: (ly + 1) / 96 - .0003, prop: (w + 10) / 62 }); lx += L; tLet.needsUpdate = true; } return letras.get(t); }
  function uniforme(o = {}) { return { uCarro: { value: 0 }, uPint: { value: new T3.Color('#fff') }, uSeg: { value: new T3.Color('#fff') }, uLiga: { value: new T3.Color('#fff') }, uLz: { value: new T3.Vector4(0, 0, 0, 0) }, uPn: { value: new T3.Vector4(0, 0, 0, 0) }, uEst: { value: new T3.Vector4(.12, 0, 0, 0) }, uTcor: { value: new T3.Color('#111') }, uTxt: { value: tTxt }, uLet: { value: tLet }, uPlaca: { value: null }, ...vipU(), ...o }; }
  return { mapaLuz, letras, ligar(ctx) { A = ctx; tTxt = ctx.tTxt; letreiro('5J ROLEPLAY'); }, prepara, pronto, esquece, criar, modelo, placa, geo, mat, letreiro, uniforme };
})();
