# Movimentos novos (mancar, ferido, andar de lado, trocar o peso, mãos na cintura, alongar, nadar): somados aos que já estão em jogo/movimentos.js.
# Uso: python3 gera2.py [folha.png]
from gera import *
def deLado(fonte,a,b,K=9,N=64):
    C=ciclo(fonte,a,b,K=K,sim=0,N=N); return vira(C,np.pi/2)
def vira(C,g):
    r=ry(g); C['q'][:,0]=cont(m2q(r@q2m(C['q'][:,0]))); C['p']=(r@C['p'].T).T; return C
def outroLado(C):
    q,p=espelha(C['q'].copy(),C['p'].copy(),False); A={'E':C['ap']['D'],'D':C['ap']['E']}; q,p,A=gira0(cont(q),p,A); return dict(q=q,p=p,T=C['T'],v=C['v'],ap=A,tras=1)
def nadando(fonte,a,b,N=40,K=8):
    W,q,dt=fonte; L0=local(W); Wx,P=mundo(L0,q); d=(P[a:b,IX['cab']]-P[a:b,IX['quadril']]).mean(0); r=ry(-np.arctan2(d[0],d[2])); W=r@W; L=cont(m2q(local(W))[:,OI]); t=np.linspace(a,b,N+1); Q=amostra(L,t); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); y=amostra(q,t)[:,1]
    u=np.linspace(0,1,N+1); E=qm(inv(Q[-1]),Q[0]); E*=np.sign(E[:,3:]); I=np.zeros_like(E); I[:,3]=1; Q=np.stack([qm(Q[i],slerp(I,E,u[i])) for i in range(N)]); y=y[:N]-(y[-1]-y[0])*u[:N]; Q=cont(Q); Q=filtra(Q,K); Q/=np.linalg.norm(Q,axis=-1,keepdims=True); y=filtra(y[:,None],K)[:,0]
    p=np.stack([np.zeros(N),y-y.mean(),np.zeros(N)],1); return dict(q=Q,p=p,T=(b-a)*dt,v=0,ap=None,tras=0)
def novos():
    C={}; C['manco']=ciclo(cmu('105_24'),984,1196,K=10,sim=0); C['ferido']=ciclo(cmu('105_26'),668,836,K=10,sim=0)
    C['ladoE']=deLado(cmu('69_44'),2084,2204); C['ladoD']=outroLado(C['ladoE'])
    C['parado2']=parado(cmu('139_02'),20,915,N=90,K=16)
    c=solto(cmu('137_28'),2230,2480,13); c['q']=c['q'][:12]; c['p']=c['p'][:12]; C['cintura']=c
    C['alonga']=solto(cmu('111_32'),0,600,30); C['crawl']=nadando(cmu('126_10'),588,828); C['peito']=nadando(cmu('126_03'),1144,1376)
    # levantar de bruços: começa deitado de barriga para baixo e termina em pé, virado para a frente e no centro
    c=solto(cmu('139_16'),165,392,40); W,P=monta(c['q'],c['p']); h=W[-1,0,:,2]; r=ry(-np.arctan2(h[0],h[2])); c['q'][:,0]=cont(m2q(r@q2m(c['q'][:,0]))); c['p']=(r@c['p'].T).T; c['p'][:,[0,2]]-=c['p'][-1,[0,2]]; C['levantaF']=assenta(c)
    for n,c in C.items():
        if n not in('cintura','alonga'): limpa(c)
    return C
def soma(C,arq):
    t=open(arq,encoding='utf8').read(); i=t.index('{'); M=json.loads(t[i:].rstrip().rstrip(';')); import tempfile
    f=tempfile.mktemp(); grava(C,f); s=open(f,encoding='utf8').read(); N=json.loads(s[s.index('{'):].rstrip().rstrip(';')); os.remove(f); M['c'].update(N['c']); r=t[:i]+json.dumps(M,separators=(',',':'))+';'; open(arq,'w',encoding='utf8').write(r); return len(r)
if __name__=='__main__':
    C=novos()
    for n,c in C.items(): print(n,len(c['q']),f"T{c['T']:.2f} v{c['v']:.2f}",c['ap'] and {l:tuple(round(float(x),2) for x in c['ap'][l]) for l in 'ED'},'quadril',c['p'][:,1].mean().round(3))
    if len(sys.argv)>1:
        o=[]
        for n,c in C.items(): i=np.linspace(0,len(c['q'])-1,14).astype(int); W,P=monta(c['q'][i],c['p'][i]*[0,1,0]); P=P+([0,.9,0] if n in('crawl','peito') else [0,0,0]); o.append((n,W,P))
        tira(o,sys.argv[1],(np.pi/2,0),104,185,78)
    else: print(soma(C,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../jogo/movimentos.js'))//1024,'KB')
