# tira de jogo/corpos.js as peças antigas que os personagens novos não usam mais
import re,os
f=os.path.join(os.path.dirname(__file__),'../../jogo/corpos.js');s=open(f,encoding='utf8').read()
FICA={'c_'+c for c in('aba','bomb','bone','bucket','capacete','palha','quepe','touca','tras')}|{g+p for g in('h_','m_') for p in('bota','cano','chinelo','slide','colete','relogio')}
i=s.index('pecas:{');cab,resto=s[:i],s[i:];p=re.findall(r'"([hmc]_[a-zA-Z0-9_]+)":"([^"]*)"',resto);fim=resto[resto.rindex('"')+1:]
open(f,'w',encoding='utf8').write(cab+'pecas:{'+','.join(f'"{k}":"{v}"' for k,v in p if k in FICA)+fim);print(len(p),'->',sum(k in FICA for k,_ in p),os.path.getsize(f)>>10,'KB')
