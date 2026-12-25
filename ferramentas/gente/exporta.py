
from roupas import *
import subprocess, zlib
S={'male_casualsuit01':'c01','male_casualsuit02':'c02','male_casualsuit03':'c03','male_casualsuit05':'c05','male_casualsuit06':'c06','male_elegantsuit01':'ter','male_worksuit01':'wor','female_casualsuit01':'f01','female_casualsuit02':'f02','female_elegantsuit01':'fe1','female_sportsuit01':'fsp','shoes01':'s01','shoes02':'s02','shoes03':'s03','shoes06':'s06'}
TX={('camiseta','h'):'c06',('camiseta','m'):'f02',('regata','h'):'c06',('regata','m'):'f02',('time','h'):'c06',('time','m'):'f02',('larga','h'):'c06',('larga','m'):'c06',('polo','h'):'c03',('polo','m'):'fe1',('botao','h'):'c03',('botao','m'):'fe1',('jeans','h'):'c06',('jeans','m'):'f01',('bermuda','h'):'c06',('bermuda','m'):'c06',('short','h'):'ter',('short','m'):'f02'}
G1={'camisa':'c01','moletom':'c02','manga':'c02','jaleco':'c05','jaqueta':'c05','terno':'ter','cropped':'fsp','rasgado':'c01','social':'ter','cargo':'wor','tactel':'ter','legging':'fsp','jogger':'ter','saia':'fe1'}
B=[];M={}
def grava(n,a):
    a=np.ascontiguousarray(a)
    while sum(map(len,B))%4: B.append(b'\0')
    A[n]=[str(a.dtype),sum(map(len,B)),int(a.size)];B.append(a.tobytes())
A={};LT={};inv=d.novo
def claro(F): return ilhas(F,lambda F,s:F['cor'][s].mean()>120)
def poeG(n,g,F,tx,tipo,fl=None):
    k=g+'_'+n;R=d.base[g][1];x=F['P'];b=(R[F['ref']]*F['w'][:,:,None]).sum(1);of=x-b;s=float(np.abs(of).max());m=len(x)
    grava('rr_'+k,inv[F['ref']].T.astype(np.uint16));grava('rw_'+k,np.round(np.clip(F['w'][:,:2],-3.9,3.9).T*8192).astype(np.int16));grava('ro_'+k,np.round(of.T/s*32767).astype(np.int16));grava('ru_'+k,np.round(np.clip(F['uv'],0,1).T*65535).astype(np.uint16));grava('rf_'+k,(np.zeros(m) if fl is None else fl).astype(np.uint8))
    _,sk=np.unique(F['sk'],return_inverse=True);grava('rs_'+k,sk.astype(np.uint16));LT[k]={'P':np.round(x,5).ravel().tolist(),'U':np.round(F['uv'],5).ravel().tolist(),'I':F['T'].ravel().tolist()}
    M[k]={'n':m,'s':s/32767,'t':tx,'k':tipo}
    if tipo=='b' or n=='camisa':
        B_,ix,kd,N_,T_=corpo(g);_,j=kd.query(x);grava('rn_'+k,inv[ix[j]].astype(np.uint16))
def bits(o): return np.packbits(o[d.usa],bitorder='little')
for n,f in TOP.items():
    for g in 'hm':
        F=f(g);cl=(claro(F)|ilhas(F,lambda F,s:.335<F['uv'][s,0].mean()<.495 and F['uv'][s,1].mean()>.80)) if n in('terno',) else np.isin(F['comp'],[c for c in np.unique(F['comp']) if (F['comp']==c).sum()>0 and np.abs(F['P'][F['comp']==c][:,0]).max()<.17]) if n in('jaqueta','jaleco') else F['comp']==F['comp'].min()*0+98 if False else None
        F=limpa_axila(F,g) if n!='regata' else F
        if n=='moletom': cl=F['ilha']==F['ilha'].max()*0-1;cl=(F['comp']%100000)==98
        yq=Y[g](1.07);F=empurra(F,g,lambda P:(.0095 if n in('botao','polo') and g=='m' else .0045)+.0065*ss(yq+.02,yq-.04,P[:,1])*(np.abs(P[:,0])<.25));F['fl']=(cl if cl is not None else np.zeros(len(F['P']),bool)).astype(float);C=cobre(F,g);F=bainha(F) if n!='moletom' else F;poeG(n,g,F,TX.get((n,g)) or G1[n],'t',(F['fl']>.5));grava('rc_'+g+'_'+n,bits(C))
        P=F['P'][~(F['fl']>.5)] if n=='moletom' else F['P'];m=(np.abs(P[:,0])<.235)&(P[:,1]<Y[g](1.2));an=((np.arctan2(P[m][:,0],P[m][:,2]-d.ESQ[g]['ossos'][0][2][2])/(2*np.pi)+.5)*24).astype(int)%24;h=[float(P[m][an==i][:,1].min().round(3)) if (an==i).any() else 9 for i in range(24)];M[g+'_'+n]['h']=h
for n,f in BASE.items():
    for g in 'hm':
        if n=='saia' and g=='h': continue
        F=f(g);fl=None
        if n=='rasgado': fl=ilhas(F,lambda F,s:F['cor'][s,2].mean()>F['cor'][s,0].mean()*1.25)
        F=empurra(F,g,.0075 if g=='m' and n in('jeans','short','bermuda') else .0040);F['fl']=(fl if fl is not None else np.zeros(len(F['P']),bool)).astype(float);C=cobre(F,g,.12 if n in('tactel','saia','short') else .09);F=bainha(F);poeG(n,g,F,TX.get((n,g)) or G1[n],'b',F['fl']>.5);grava('rc_'+g+'_'+n,bits(C));M[g+'_'+n]['y']=float(F['P'][:,1].min().round(3));M[g+'_'+n]['c']=float(np.percentile(F['P'][:,1],99).round(3))
for n,c in PE.items():
    for g in 'hm':
        F=fonte(c,g);meia=np.isin(F['comp'],[k for k in np.unique(F['comp']) if F['P'][F['comp']==k][:,1].max()>.15]);F=dict(F);F['fl']=meia.astype(float);F=empurra(F,g,lambda P:np.where(P[:,1]>.055,.002,.0));C=cobre(F,g,.05,1);C&=d.base[g][1][:,1]<.19;C|=d.base[g][1][:,1]<.078;poeG(n,g,F,S[c],'p',F['fl']>.5);grava('rc_'+g+'_'+n,bits(C))
json.dump(LT,open('/tmp/r_lod.json','w'))
open('lod3.js','w').write("""const fs=require('fs');(async()=>{const {MeshoptSimplifier:S}=require('meshoptimizer');await S.ready;S.useExperimentalFeatures=true;const j=JSON.parse(fs.readFileSync('/tmp/r_lod.json')),o={};for(const k in j){const P=new Float32Array(j[k].P),U=new Float32Array(j[k].U),I=new Uint32Array(j[k].I);const g=t=>Array.from(S.simplifyWithAttributes(I,P,3,U,2,[.4,.4],null,Math.floor(Math.min(I.length,t*3)/3)*3,.05,[])[0]);o[k]=[I.length>18000?g(6000):Array.from(I),g(Math.max(700,I.length/3*.35)),g(Math.max(220,I.length/3*.09))];}fs.writeFileSync('/tmp/r_lods.json',JSON.stringify(o));console.log(Object.entries(o).map(([k,v])=>k+' '+v.map(q=>q.length/3).join('/')).join('  '))})();""")
print(subprocess.run(['node','lod3.js'],capture_output=True,text=True).stdout[:3000])
for k,l in json.load(open('/tmp/r_lods.json')).items():
    for q in range(3): grava(f'ri{q}_{k}',np.array(l[q],np.uint16))
raw=b''.join(B);co=zlib.compressobj(9,zlib.DEFLATED,-15);z=co.compress(raw)+co.flush();open('/tmp/roupas.bin','wb').write(z);json.dump({'arr':A,'r':M},open('/tmp/roupas_meta.json','w'),separators=(',',':'));print('roupas',len(raw)>>10,'KB ->',len(z)>>10,'KB')
