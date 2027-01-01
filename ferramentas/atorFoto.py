# fotografa pessoas sem abrir a cidade (pouca memória). uso: atorFoto.py codigo.js saida.jpg  (o código devolve dataURL ou texto). precisa de um servidor na pasta do jogo
import sys, base64, os
from playwright.sync_api import sync_playwright
BASE = os.environ.get('BASE', 'http://localhost:8134/')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 800, 'height': 600})
    pg.on('console', lambda m: print('C', m.type, m.text[:600]) if m.type in ('error', 'warning') and 'deprecated' not in m.text and 'GPU stall' not in m.text else None)
    pg.on('pageerror', lambda e: print('ERR', str(e)[:900]))
    pg.goto(BASE + os.environ.get('PAGINA', 'ferramentas/atorTeste.html'))
    v = pg.evaluate('async()=>{await liga(400,500);' + open(sys.argv[1]).read() + '}')
    if isinstance(v, str) and v.startswith('data:'):
        open(sys.argv[2], 'wb').write(base64.b64decode(v.split(',', 1)[1])); print('ok', sys.argv[2])
    else:
        print(v)
    b.close()
