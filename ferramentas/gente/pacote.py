import json,base64
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
m=json.load(open('/tmp/gente_meta.json'));rm=json.load(open('/tmp/roupas_meta.json'));im={k:b(f'img/{k}.jpg') for k in ['pele_'+g+t for g in 'hm' for t in 'cev']+['fios']+['cab_'+c for c in ('short01','short02','short03','short04','bob01','bob02','long01','ponytail01','braid01')]}
tc={'tec_'+c:b(f'img/tec_{c}.jpg') for c in ('c01','c02','c03','c05','c06','ter','wor','f01','f02','fe1','fsp','s01','s02','s03','s06')}
F='/home/claude/serra/5j/jogo/'
def grava(f,v,cab,o):
    s='// '+cab+' Base do MakeHuman (CC0, domínio público). Gerado em ferramentas/gente, não editar.\nvar '+v+' = '+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n';open(F+f,'w',encoding='utf8').write(s);print(f,len(s)>>10,'KB')
grava('gente.js','GENTE_D','Dados das pessoas: corpo, formas de rosto, pele, cabelo e sobrancelha.',{'meta':m,'bin':b('/tmp/gente.bin'),'img':im,'sob':b('img/sob.png')})
grava('panos.js','PANO_D','Dados das roupas: malhas das peças nos dois corpos e desenho do tecido.',{'meta':rm,'bin':b('/tmp/roupas.bin'),'img':tc})
