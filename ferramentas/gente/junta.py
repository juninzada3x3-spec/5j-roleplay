import numpy as np, json, re
from mh import *
S=open('/home/claude/serra/5j/jogo/corpos.js',encoding='utf8').read();i=S.index('esqueleto:')+10;ESQ=json.JSONDecoder().raw_decode(S[i:])[0]
def jt(V,n): return V[skel['joints'][n]].mean(0)
MAPA={'quadril':'root____head','col1':'spine04____head','col2':'spine02____head','col3':'spine01____head','pesc':'neck01____head','cab':'head____head','queixo':'jaw____head','clavE':'clavicle.L____head','braE':'upperarm01.L____head','antE':'lowerarm01.L____head','maoE':'wrist.L____head','ind1E':'finger2-1.L____head','ind2E':'finger2-2.L____head','med1E':'finger3-1.L____head','med2E':'finger3-2.L____head','ane1E':'finger4-1.L____head','ane2E':'finger4-2.L____head','min1E':'finger5-1.L____head','min2E':'finger5-2.L____head','pol1E':'finger1-1.L____head','pol2E':'finger1-2.L____head','coxaE':'upperleg01.L____head','pernaE':'lowerleg01.L____head','peE':'foot.L____head','dedoE':'toe2-1.L____head'}
if __name__=='__main__':
    print([b for b in skel['joints'] if 'finger3' in b][:8])
    for g in 'hm':
        V=soma(V0,macro(g));y0=V[:13380,1].min();o={q[0]:np.array(q[2]) for q in ESQ[g]['ossos']};B={k:(jt(V,v)-[0,y0,0])*.1 for k,v in MAPA.items()};H=(V[:13380,1].max()-y0)*.1
        s=o['cab'][1]/B['cab'][1];print(g,'altura MH',round(H,3),'escala',round(s,3),'alt final',round(H*s,3))
        for k in MAPA: print('  %-7s meu %s  mh %s  dif %s'%(k,np.round(o[k],3),np.round(B[k]*s,3),np.round(B[k]*s-o[k],3)))
        print('  olho meu',ESQ[g]['olho'],'mh',np.round((V[[i for i,f in enumerate(F0)][:0]] if 0 else jt(V,'eye.L____head')-[0,y0,0])*.1*s,4))
