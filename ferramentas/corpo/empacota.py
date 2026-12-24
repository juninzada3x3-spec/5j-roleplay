import base64,json,glob,os
d=os.path.dirname(os.path.abspath(__file__))+'/saida/';o={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(d+'*.bin'))}
s='// Corpos, roupas e cabelos esculpidos em ferramentas/corpo. Gerado, não editar.\nvar CORPOS = {esqueleto:'+open(d+'esqueleto.json').read()+',pecas:'+json.dumps(o,separators=(',',':'))+'};\n'
open(d+'../../../jogo/corpos.js','w').write(s);print(len(o),'peças',len(s)//1024,'KB')
