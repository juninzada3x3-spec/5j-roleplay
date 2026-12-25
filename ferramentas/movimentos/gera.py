# Gera jogo/movimentos.js a partir das gravações livres. Uso: python3 gera.py
from base import *
import base64
OI=[IX[n] for n in OSSOS]
def slerp(a,b,t):
    d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); d=np.clip(abs(d),0,1); th=np.arccos(d); s=np.sin(th); k=s<1e-5; s=np.where(k,1,s); r=np.where(k,a*(1-t)+b*t,(np.sin((1-t)*th)*a+np.sin(t*th)*b)/s); return r/np.linalg.norm(r,axis=-1,keepdims=True)
def qm(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0); return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
inv=lambda q:q*np.array([-1,-1,-1,1])
def amostra(x,t): # x[F,...] em posições fracionárias
    i=np.clip(np.floor(t).astype(int),0,len(x)-2);f=(t-i).reshape(-1,*[1]*(x.ndim-1)); return x[i]*(1-f)+x[i+1]*f
def filtra(x,K):
    X=np.fft.rfft(x,axis=0); k=np.arange(len(X)); g=np.exp(-(k/K)**4*.7).reshape(-1,*[1]*(x.ndim-1)); return np.fft.irfft(X*g,len(x),axis=0)
ESP=[OSSOS.index(n[:-1]+('D' if n[-1]=='E' else 'E') if n[-1] in 'ED' and n not in('pesc',) else n) for n in OSSOS]
def espelha(q,p,meia=True):
    q=q[:,ESP]*np.array([1,-1,-1,1]); p=p*np.array([-1,1,1]); 
    return (np.roll(q,-(len(q)//2),0),np.roll(p,-(len(p)//2),0)) if meia else (q,p)
def monta(q,p):
    L=np.tile(np.eye(3),(len(q),len(NOME),1,1)); L[:,OI]=q2m(q); return mundo(L,p)
SAL=np.array([0,-.088,-.055])
def acerta(q,p,v,T,tras=1,ciclico=True,ap=None,fol=None):
    """acha o apoio de cada pé, deixa a sola reta no meio do apoio e põe o chão em zero"""
    for volta in range(3):
        W,P=monta(q,p); N=len(q); dt=T/N; A={}; hs=[]
        for l in 'ED':
            i=IX['pe'+l]; b=P[:,IX['dedo'+l]]-W[:,i]@np.array([0,.022,0]); h=P[:,i]+W[:,i]@SAL
            vel=lambda x:np.hypot((np.roll(x[:,0],-1)-np.roll(x[:,0],1))/(2*dt),(np.roll(x[:,2],-1)-np.roll(x[:,2],1))/(2*dt)+v*tras); alt=np.minimum(b[:,1],h[:,1]); chao=np.percentile(alt,6); m=np.minimum(vel(b),vel(h)); c=(m<max(.42,(fol or (.30 if v<2.5 else .42))*v))&(alt<chao+(.045 if v<2.5 else .065))
            # maior trecho seguido
            cc=np.concatenate([c,c]); best=(0,0); s=None
            for k in range(2*N+1):
                if k<2*N and cc[k]:
                    if s is None: s=k
                elif s is not None:
                    if k-s>best[1]-best[0]: best=(s,k)
                    s=None
            a0,a1=best; a1=min(a1,a0+N); A[l]=(a0/N%1,(a1-a0)/N); mid=np.arange(int(a0+(a1-a0)*.30),int(a0+(a1-a0)*.58)+1)%N; hs.append(alt[mid].mean())
            f=W[mid,i].mean(0); up=f@np.array([0,1,0]); up/=np.linalg.norm(up); z=f@np.array([0,0,1]); 
            # correção: leva o "para cima" da sola até a vertical, no espaço do pé
            R=entre(up,np.array([0,1.,0])); U_,_,Vt=np.linalg.svd(f); F=U_@Vt; corr=F.T@R@F; j=OSSOS.index('pe'+l); q[:,j]=cont(m2q(q2m(q[:,j])@corr))
        p=p.copy(); p[:,1]-=np.mean(hs)
    return q,p,A
def gira0(q,p,A): # fase zero = pé esquerdo tocando o chão
    s=A['E'][0]*len(q); t=(np.arange(len(q))+s)%len(q); q=cont(q); X=np.concatenate([q,q[:1]*np.sign((q[:1]*q[-1:]).sum(-1,keepdims=True))]); P=np.concatenate([p,p[:1]]); q=amostra(X,t); q/=np.linalg.norm(q,axis=-1,keepdims=True); p=amostra(P,t); return q,p,{l:((A[l][0]-A['E'][0])%1,A[l][1]) for l in 'ED'}
def ciclo(fonte,a,b,K=9,sim=.35,N=64,tras=1,ang=None):
    W,q,dt=fonte; d=q[b]-q[a]; an=np.arctan2(d[0]*tras,d[2]*tras); r=ry(-an); W=r@W; q=(r@q.T).T; T=(b-a)*dt; dist=np.hypot(*(q[b]-q[a])[[0,2]]); v=dist/T
    L=cont(m2q(local(W))[:,OI]); t=np.linspace(a,b,N+1); Q=amostra(L,t); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); P=amostra(q,t); u=np.linspace(0,1,N+1)
    E=qm(inv(Q[-1]),Q[0]); E*=np.sign(E[:,3:]); I=np.zeros_like(E); I[:,3]=1
    Q=np.stack([qm(Q[i],slerp(I,E,u[i])) for i in range(N)]); P=P[:N]-(P[-1]-P[0])*u[:N,None]; P[:,0]-=P[:,0].mean(); P[:,2]-=P[:,2].mean(); Q=cont(Q); 
    # fecha o sinal na emenda
    Q=filtra(Q,K); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); P=filtra(P,K)
    if sim: q2,p2=espelha(Q,P); Q=slerp(Q,q2,sim); P=P*(1-sim)+p2*sim; Q=cont(Q)
    Q,P,A=acerta(Q,P,v,T,tras); Q,P,A=gira0(Q,P,A); return dict(q=Q,p=P,T=T,v=v,ap=A,tras=tras)
def junta(a,b,w=.5):
    q=cont(slerp(a['q'],b['q'],w)); p=a['p']*(1-w)+b['p']*w; T=a['T']*(1-w)+b['T']*w; v=(a['v']*a['T']*(1-w)+b['v']*b['T']*w)/T; q,p,A=acerta(q,p,v,T,a['tras']); q,p,A=gira0(q,p,A); return dict(q=q,p=p,T=T,v=v,ap=A,tras=a['tras'])
def trecho(fonte,a,b,N,cam=1,sua=3):
    W,q,dt=fonte; h=W[(a+b)//2,0,:,2] if cam==1 else q[b]-q[a] if cam==0 else np.array([0,0,1]); r=ry(-np.arctan2(h[0],h[2])); W=r@W;q=(r@q.T).T; L=cont(m2q(local(W))[:,OI]); t=np.linspace(a,b,N); Q=amostra(L,t); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); P=amostra(q,t); return Q,P,(b-a)*dt
def parado(fonte,a,b,N=48,K=7):
    Q,P,T=trecho(fonte,a,b,N+1); u=np.linspace(0,1,N+1); E=qm(inv(Q[-1]),Q[0]); E*=np.sign(E[:,3:]); I=np.zeros_like(E); I[:,3]=1; Q=np.stack([qm(Q[i],slerp(I,E,u[i])) for i in range(N)]); P=P[:N]-(P[-1]-P[0])*u[:N,None]; Q=cont(Q); Q=filtra(Q,K);Q/=np.linalg.norm(Q,axis=-1,keepdims=True);P=filtra(P,K); W2,P2=monta(Q,P); 
    m=(P2[:,IX['peE']]+P2[:,IX['peD']]).mean(0)/2; P=P-[m[0],0,m[2]]; P[:,1]-=min(P2[:,IX['peE'],1].mean(),P2[:,IX['peD'],1].mean())-.088; return dict(q=Q,p=P,T=T,v=0,ap={'E':(0,1),'D':(0,1)},tras=1)

import re
def solto(fonte,a,b,N,cam=1,chao=1):
    Q,P,T=trecho(fonte,a,b,N,cam); Q=cont(Q); return dict(q=Q,p=P,T=T,v=0,ap=None,tras=0)
RAIO=dict(quadril=.115,col1=.115,col2=.115,col3=.105,pesc=.07,clavE=.06,clavD=.06,braE=.055,braD=.055,antE=.045,antD=.045,maoE=.035,maoD=.035,coxaE=.095,coxaD=.095,pernaE=.055,pernaD=.055,peE=.06,peD=.06,dedoE=.022,dedoD=.022)
def assenta(c,desce=0):
    """nenhuma parte do corpo entra no chão: levanta o quadril só o que faltar"""
    W,P=monta(c['q'],c['p']); m=np.min([P[:,IX[n],1]-r for n,r in RAIO.items()]+[(P[:,IX['cab']]+W[:,IX['cab']]@np.array([0,.085,.01]))[:,1]-.115],0); s=np.maximum(0,-m); s=np.max([np.roll(s,k) if k==0 else np.concatenate([np.zeros(k),s[:-k]]) if k>0 else np.concatenate([s[-k:],np.zeros(-k)]) for k in(-1,0,1)],0); s=np.convolve(np.pad(s,2,mode='edge'),[.1,.2,.4,.2,.1],'valid'); c['p'][:,1]+=s; return c
def limpa(c,mao=.35):
    """a gravação quase não tem mão: usa a média com um pouco do movimento"""
    q=c['q']
    for l in 'ED':
        j=OSSOS.index('mao'+l); m=q[:,j].mean(0); m/=np.linalg.norm(m); q[:,j]=slerp(np.tile(m,(len(q),1)),q[:,j],mao)
    return c
def grava(C,arq,passo=2):
    o={}
    for n,c in C.items():
        q=c['q'];p=c['p']
        if c['ap'] is not None and len(q)>=48 and c['v']>0: q=q[::passo];p=p[::passo]
        q=q*np.sign(q[...,3:]+1e-12)
        d=np.concatenate([np.round(q.reshape(len(q),-1)*32767),np.round(p*10000)],1).astype('<i2')
        o[n]=dict(n=len(q),T=round(float(c['T']),3),v=round(float(c['v']),3),t=int(c['tras']),ap=[round(float(x),3) for l in 'ED' for x in c['ap'][l]] if c['ap'] else 0,d=base64.b64encode(d.tobytes()).decode())
    js='// Movimentos gravados de pessoas de verdade, já convertidos para o corpo do jogo. Gerado por ferramentas/movimentos/gera.py; fontes e licenças em ferramentas/movimentos/FONTES.md\nvar MOVIMENTOS='+json.dumps(dict(ossos=OSSOS,c=o),separators=(',',':'))+';\n'
    open(arq,'w').write(js); return len(js)
def tudo():
    C={}
    C['passeio']=ciclo(cmu('16_15'),132,270); C['andar']=junta(ciclo(cmu('07_01'),120,249),ciclo(cmu('08_01'),77,199),.35)
    C['trote']=junta(ciclo(cmu('09_01'),34,122),ciclo(cmu('35_22'),45,135),.35)
    C['corrida']=junta(ciclo(cmu('104_37'),27,116),ciclo(cmu('127_06'),63,140),.5)
    C['tras']=ciclo(cmu('113_01'),217,383,tras=-1); C['agachado']=ciclo(cmu('136_09'),506,660,sim=.5)
    C['parado']=parado(cmu('82_08'),40,560); C['agparado']=parado(cmu('136_09'),225,262,N=24)
    C['pulo']=solto(cmu('127_25'),62,152,16); C['pulinho']=solto(cmu('16_05'),138,208,16)
    C['agcorre']=junta(ciclo(cmu('09_01'),34,122),C['agachado'],.55)
    r=trecho(cmu('127_24'),58,246,44,cam=0); r=dict(q=cont(r[0]),p=r[1]-[r[1][0,0],0,r[1][0,2]],T=r[2],v=0,ap=None,tras=0); r['p'][:,0]*=.4; C['rola']=assenta(r)
    # da biblioteca da Quaternius: queda, socos, braços cruzados e telefone
    def bib(lib,n,k,fim=1.,laco=0):
        f=ual(lib,n); F=len(f[0])-1; c=solto(f,0,int(F*fim),k+laco,cam=2); c['p']=c['p']-[c['p'][0,0],0,c['p'][0,2]]
        if laco: c['q']=c['q'][:k]; c['p']=c['p'][:k]; c['ap']=None
        return c
    C['morre']=assenta(bib(1,'Death01',36,.80)); C['jab']=bib(1,'Punch_Jab',24); C['cruzado']=bib(1,'Punch_Cross',24); C['bracos']=bib(2,'Idle_FoldArms_Loop',10,laco=1); C['telefone']=bib(2,'Idle_TalkingPhone_Loop',22,laco=1)
    c=C['levanta']=assenta(bib(2,'LayToIdle',34)); u=np.linspace(0,1,34); c['p'][:,2]+=C['morre']['p'][-1,2]; c['p'][:,2]-=c['p'][-1,2]*u**2; c['p'][:,0]+=C['morre']['p'][-1,0]*(1-u)
    # danças: laços achados nas gravações, presos na batida da música pelo jogo
    f=ual(1,'Dance_Loop'); C['danca1']=parado(f,0,len(f[0])-1,N=32,K=12); C['danca2']=parado(cmu('111_05'),264,600,N=64,K=16); C['danca3']=parado(cmu('141_12'),216,416,N=44,K=13); C['danca4']=parado(cmu('55_02'),1672,2120,N=72,K=18)
    for n in('danca1','danca2','danca3','danca4'): C[n]['ap']=None; C[n]['tras']=0
    for n,c in C.items():
        if n not in('jab','cruzado','bracos','telefone'): limpa(c)
    return C
if __name__=='__main__':
    C=tudo(); print(grava(C,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../jogo/movimentos.js'))//1024,'KB')
    for n,c in C.items(): print(n,len(c['q']),f"T{c['T']:.2f} v{c['v']:.2f}",c['ap'] and {l:tuple(round(float(x),2) for x in c['ap'][l]) for l in 'ED'},'quadril',c['p'][:,1].mean().round(3))
    if len(sys.argv)>1:
        o=[]
        for n,c in C.items(): i=np.linspace(0,len(c['q'])-1,10).astype(int); W,P=monta(c['q'][i],c['p'][i]-c['p'][i]*[1,0,1]); o.append((n,W,P))
        tira(o,sys.argv[1],(np.pi/2,0),120,200,95)
