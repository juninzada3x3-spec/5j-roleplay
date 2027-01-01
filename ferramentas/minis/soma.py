# acrescenta fotinhas novas às folhas que já existem, sem refazer as outras. uso: soma.py lista.json  (lista = [[id, dataURL], ...]; a categoria vem de jogo/roupas.js)
import json, sys, base64, io, os, re, subprocess
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
novas = json.load(open(sys.argv[1]))
cat = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(Object.fromEntries(require(process.argv[1]).itens.map(r=>[r.id,r.cat]))))", R + '/jogo/roupas.js']))
js = open(R + '/jogo/minis.js', encoding='utf8').read()
m = re.search(r'const F = (\{.*?\}), onde', js)
F = {c: v.split() for c, v in json.loads(m.group(1)).items()}
onde = {k: (c, i) for c, l in F.items() for i, k in enumerate(l)}
mudou = {}
for k, u in novas:
    img = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
    c, i = onde.get(k) or (cat[k], len(F.setdefault(cat[k], [])))
    if k not in onde:
        F[c].append(k); onde[k] = (c, i)
    mudou.setdefault(c, []).append((i, img))
for c, l in mudou.items():
    arq = f'{R}/jogo/mini_{c}.jpg'
    linhas = (len(F[c]) + 15) // 16
    S = Image.new('RGB', (96 * 16, 96 * linhas), (86, 93, 104))
    if os.path.exists(arq):
        S.paste(Image.open(arq).convert('RGB'), (0, 0))
    for i, img in l:
        S.paste(img, ((i % 16) * 96, (i // 16) * 96))
    S.save(arq, quality=82, optimize=True, progressive=True)
js = js[:m.start(1)] + json.dumps({c: ' '.join(v) for c, v in F.items()}) + js[m.end(1):]
open(R + '/jogo/minis.js', 'w', encoding='utf8').write(js)
print({c: len(l) for c, l in mudou.items()})
