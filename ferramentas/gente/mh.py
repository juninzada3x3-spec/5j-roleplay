# lê a base do MakeHuman (CC0) e monta formas
import numpy as np, json, os, glob
D='/home/claude/mh/mh/makehuman/data/'
def obj(p):
    V=[];T=[];F=[];FT=[];G=[];g=''
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': T.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            q=[x.split('/') for x in s[1:]];F.append([int(x[0])-1 for x in q]);FT.append([int(x[1])-1 if len(x)>1 and x[1] else -1 for x in q]);G.append(g)
    return np.array(V),np.array(T),F,FT,G
V0,T0,F0,FT0,G0=obj(D+'3dobjs/base.obj')
_c={}
def alvo(n):
    if n not in _c:
        i=[];d=[]
        for l in open(D+'targets/'+n+'.target'):
            s=l.split()
            if len(s)==4 and s[0][0]!='#': i.append(int(s[0]));d.append([float(x) for x in s[1:]])
        _c[n]=(np.array(i,int),np.array(d,float).reshape(-1,3))
    return _c[n]
def soma(V,l):
    V=V.copy()
    for n,w in l:
        i,d=alvo(n);V[i]+=d*w
    return V
def macro(g,idade='young',mus='averagemuscle',peso='averageweight',raca=(.34,.33,.33)):
    s={'h':'male','m':'female'}[g]
    return [(f'macrodetails/{r}-{s}-{idade}',w) for r,w in zip(('caucasian','african','asian'),raca)]+[(f'macrodetails/universal-{s}-{idade}-{mus}-{peso}',1)]
skel=json.load(open(D+'rigs/default.mhskel')); pesos=json.load(open(D+'rigs/default_weights.mhw'))
if __name__=='__main__':
    print(len(V0),len(T0),len(F0)); from collections import Counter; c=Counter(G0); print({k:v for k,v in c.items() if not k.startswith('joint')})
    print(len(skel['bones']),list(skel['bones'])[:200]); print(skel['bones']['upperarm01.L'],list(skel['joints'].items())[:2])
    for g in 'hm':
        V=soma(V0,macro(g));print(g,V[:13380].min(0),V[:13380].max(0))
    print(sorted(os.listdir(D+'targets/macrodetails/height'))[:6],len(os.listdir(D+'targets/macrodetails/height')),sorted(os.listdir(D+'targets/macrodetails/proportions'))[:4])
