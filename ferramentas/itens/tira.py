# tira.py [nomes...]: fotografa os itens (todos, ou só os pedidos) e guarda em /tmp/itens/*.png (768 px, fundo transparente)
import sys,os,base64,io,time
from playwright.sync_api import sync_playwright
from PIL import Image
D='/tmp/itens';os.makedirs(D,exist_ok=True);A=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':400,'height':300});g.on('pageerror',lambda e:print('ERRO',str(e)[:600]));g.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' else None)
    g.goto('http://localhost:8126/ferramentas/itens/estudio.html');g.wait_for_timeout(400);L=sys.argv[1:] or g.evaluate('Object.keys(ITENS3D)')
    for n in L:
        t=time.time()
        try: u=g.evaluate(f'foto({n!r})')
        except Exception as e: print(n,'FALHOU',str(e)[:500]);continue
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));im.save(f'{D}/{n}.png');print(n,round(time.time()-t,1),im.getbbox(),flush=True)
    b.close()
