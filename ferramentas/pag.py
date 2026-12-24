# pag.py: deixa uma página de teste aberta. pedido em /tmp/pg/p.json: {"js":código,"saida":arquivo}
import json,time,os,base64,sys
from playwright.sync_api import sync_playwright
D=sys.argv[3] if len(sys.argv)>3 else '/tmp/pg';os.makedirs(D,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);W,H=(int(v) for v in sys.argv[2].split('x'));pg=b.new_page(viewport={'width':W,'height':H});pg.add_init_script(os.environ.get('INIT','0'));log=open(D+'/log','a',buffering=1)
    pg.on('console',lambda m:log.write('C '+m.type+' '+m.text[:1500]+'\n') if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_FAILED' not in m.text else None);pg.on('pageerror',lambda e:log.write('ERR '+str(e)[:900]+'\n'));pg.route('**fonts.g**',lambda r:r.abort());pg.goto('http://localhost:8125/'+sys.argv[1]);log.write('aberta\n')
    while True:
        f=D+'/p.json'
        if not os.path.exists(f): time.sleep(.1);continue
        time.sleep(.05);q=json.load(open(f));os.remove(f)
        if q=='fim':break
        try:
            v=pg.evaluate(q['js'])
            if q.get('saida') and isinstance(v,str) and v.startswith('data:'): open(q['saida'],'wb').write(base64.b64decode(v.split(',')[1]));v='imagem'
            if q.get('tela'): pg.screenshot(path=q['tela'],timeout=120000)
            json.dump(v,open(D+'/r.json','w'))
        except Exception as e: json.dump('FALHA '+str(e)[:1500],open(D+'/r.json','w'))
        open(D+'/ok','w').write('1')
    b.close()
