# grava a segunda leva de roupas em jogo/panos2.js (python3 exporta2.py)
from roupas2 import *
import subprocess, zlib, base64, sys
B=[];M={};A={};LT={};inv=d.novo
def grava(n,a):
    a=np.ascontiguousarray(a)
    while sum(map(len,B))%4: B.append(b'\0')
    A[n]=[str(a.dtype),sum(map(len,B)),int(a.size)];B.append(a.tobytes())
bits=lambda o: np.packbits(o[d.usa],bitorder='little')
def poe2(n,g,F,tx,tipo):
    k=g+'_'+n;R=d.base[g][1];x=F['P'];b=(R[F['ref']]*F['w'][:,:,None]).sum(1);of=x-b;s=float(np.abs(of).max());m=len(x);assert (inv[F['ref']]>=0).all(),n
    grava('rr_'+k,inv[F['ref']].T.astype(np.uint16));grava('rw_'+k,np.round(np.clip(F['w'][:,:2],-3.9,3.9).T*8192).astype(np.int16));grava('ro_'+k,np.round(of.T/s*32767).astype(np.int16));grava('ru_'+k,np.round(np.clip(F['uv'],0,1).T*65535).astype(np.uint16));grava('rf_'+k,(F['fl']>.5).astype(np.uint8))
    if np.ptp(F['oc'])>1: grava('rq_'+k,np.clip(F['oc'],0,255).astype(np.uint8))
    _,sk=np.unique(F['sk'],return_inverse=True);grava('rs_'+k,sk.ravel().astype(np.uint16));LT[k]={'P':np.round(x,5).ravel().tolist(),'U':np.round(F['uv'],5).ravel().tolist(),'I':F['T'].ravel().tolist()};M[k]={'n':m,'s':s/32767,'t':tx,'k':tipo}
    if tipo=='b': B_,ix,kd,N_,T_=corpo(g);_,j=kd.query(x);grava('rn_'+k,inv[ix[j]].astype(np.uint16))
def corta16(F): return F
def bordaH(F,g,n):
    m=(np.abs(F['P'][:,0])<.235)&(F['P'][:,1]<Y[g](1.2));P=F['P'][m];fl=F['fl'][m]>.5;an=((np.arctan2(P[:,0],P[:,2]-OS[g]['quadril'][2])/(2*np.pi)+.5)*24).astype(int)%24;h=[]
    for i in range(24):
        a=P[(an==i)&~fl][:,1];b=P[(an==i)&fl][:,1];meio=abs(i-11.5)<1.6
        if n in('aberta','bomber','moletomz','abertac','sobretudo') and meio and len(b): h.append(float(b.min().round(3)))
        else: h.append(float((a if len(a) else b).min().round(3)) if len(a)+len(b) else 9)
    return h
so=sys.argv[1:]
for n,f in list(TOP2.items())+list(BASE2.items()):
    if so and n not in so: continue
    for g in 'hm':
        if n in SOF and g=='h': continue
        F=f(g);F=dict(F);P=F['P']
        if len(P)>60000: raise SystemExit('grande demais '+n)
        t=n in TOP2;C=cobre(F,g,.09 if t else .10);tx=TX2.get(n,'')
        if n=='flare': tx='f01' if g=='m' else 'ter'
        if n=='regatal': tx='c06'
        poe2(n,g,F,tx,'t' if t else 'b');grava('rc_'+g+'_'+n,bits(C))
        if t: M[g+'_'+n]['h']=bordaH(F,g,n)
        else: M[g+'_'+n]['y']=float(P[:,1].min().round(3));M[g+'_'+n]['c']=Y[g](1.085) if n=='jardineira' else float(np.percentile(P[:,1],99).round(3))
for n,f in PE2.items():
    for g in 'hm':
        F=f(g);meia=np.isin(F['comp'],[k for k in np.unique(F['comp']) if F['P'][F['comp']==k][:,1].max()>.15]);F['fl']=meia.astype(float);F['oc']=np.full(len(F['P']),232.);F=empurra(F,g,lambda P:np.where(P[:,1]>.055,.002,.0));C=cobre(F,g,.05,1);C&=d.base[g][1][:,1]<.19;C|=d.base[g][1][:,1]<.078;poe2(n,g,F,'s06','p');grava('rc_'+g+'_'+n,bits(C))
json.dump(LT,open('/tmp/r_lod.json','w'))
open('lod4.js','w').write("""const fs=require('fs');(async()=>{const {MeshoptSimplifier:S}=require('meshoptimizer');await S.ready;S.useExperimentalFeatures=true;const j=JSON.parse(fs.readFileSync('/tmp/r_lod.json')),o={};for(const k in j){const P=new Float32Array(j[k].P),U=new Float32Array(j[k].U),I=new Uint32Array(j[k].I),T=I.length/3,c=Math.min(T,/puffer|coletep/.test(k)?6400:/vest|sai|abert|bomber|moletomz/.test(k)?5600:/alc|topf|regatal|baggy|jard/.test(k)?4200:5000);const g=t=>Array.from(S.simplifyWithAttributes(I,P,3,U,2,[.25,.25],null,Math.floor(Math.min(I.length,t*3)/3)*3,.05,[])[0]);o[k]=[T>c?g(c):Array.from(I),g(Math.max(700,Math.min(c,5200)*.35)),g(Math.max(240,Math.min(c,5200)*.09))];}fs.writeFileSync('/tmp/r_lods.json',JSON.stringify(o));console.log(Object.entries(o).map(([k,v])=>k+' '+v.map(q=>q.length/3).join('/')).join('  '))})();""")
print(subprocess.run(['node','lod4.js'],capture_output=True,text=True).stdout[:4000])
# joga fora os pontos que nenhum dos três detalhes usa, põe os pontos na ordem em que aparecem e guarda só a diferença para o anterior (comprime bem melhor)
L3=json.load(open('/tmp/r_lods.json'));raw0=b''.join(B);A2={};B2=[];o2=0
def grava2(n,a):
    global o2
    a=np.ascontiguousarray(a).ravel()
    if a.dtype==np.uint8: b=np.diff(a.astype(np.int16),prepend=np.int16(0)).astype(np.uint8).tobytes()
    else: v=np.diff(a.astype(np.int64),prepend=0).astype(np.int16).astype(np.int32);z=((v<<1)^(v>>15))&65535;b=(z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
    A2[n]=[str(a.dtype),o2,int(a.size)];B2.append(b);o2+=len(b)
le=lambda n: np.frombuffer(raw0,A[n][0],A[n][2],A[n][1])
def gira(q):
    """cada triângulo começa no menor ponto; triângulos em ordem"""
    t=np.array(q,int).reshape(-1,3);i=t.argmin(1);r=np.arange(len(t));t=np.stack([t[r,i],t[r,(i+1)%3],t[r,(i+2)%3]],1);return t[np.lexsort((t[:,2],t[:,1],t[:,0]))]
for k,l in L3.items():
    m=M[k]['n'];q=np.concatenate([np.array(x,int) for x in l]);_,pr=np.unique(q,return_index=True);us=q[np.sort(pr)]
    # ordem no espaço: fatias de altura e volta
    y=np.array(LT[k]['P']).reshape(-1,3)[us];us=us[np.lexsort((np.arctan2(y[:,0],y[:,2]).round(2),(y[:,1]/.02).astype(int)))];nv=-np.ones(m,int);nv[us]=np.arange(len(us))
    for a,c in (('rr_',3),('rw_',2),('ro_',3),('ru_',2),('rf_',1),('rq_',1),('rs_',1),('rn_',1)):
        if a+k in A:
            q=le(a+k).reshape(c,m)[:,us]
            if a=='rs_':
                _,pi,iv=np.unique(q[0],return_index=True,return_inverse=True);od=np.argsort(np.argsort(pi));q=od[iv.ravel()].reshape(1,-1).astype(np.uint16)
            grava2(a+k,q.copy())
    grava2('rc_'+k,le('rc_'+k).copy());M[k]['n']=len(us)
    for q in range(3): grava2(f'ri{q}_{k}',gira(nv[np.array(l[q],int)]).T.astype(np.uint16))
raw=b''.join(B2);co=zlib.compressobj(9,zlib.DEFLATED,-15);z=co.compress(raw)+co.flush();print('roupas2',len(raw)>>10,'KB ->',len(z)>>10,'KB')
s='// Segunda leva de roupas: malhas das peças nos dois corpos. Base do MakeHuman (CC0, domínio público). Gerado em ferramentas/gente, não editar.\nvar PANO2_D = '+json.dumps({'meta':{'arr':A2,'r':M},'bin':base64.b64encode(z).decode()},ensure_ascii=False,separators=(',',':'))+';\n';open('/home/claude/serra/5j/jogo/panos2.js','w',encoding='utf8').write(s);print('panos2.js',len(s)>>10,'KB')
