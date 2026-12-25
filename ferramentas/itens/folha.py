# folha.py saida.png [nomes...]: junta as fotos numa folha para conferir
import sys,glob,os
from PIL import Image,ImageDraw
L=sys.argv[2:] or sorted(os.path.basename(f)[:-4] for f in glob.glob('/tmp/itens/*.png'));T=230;C=8 if len(L)>16 else min(len(L),6);R=-(-len(L)//C);O=Image.new('RGB',(C*T,R*T),'#22262c');d=ImageDraw.Draw(O)
for i,n in enumerate(L):
    a=Image.open(f'/tmp/itens/{n}.png').convert('RGBA');a=a.resize((T-26,T-26),Image.LANCZOS);x,y=i%C*T,i//C*T;O.paste(a,(x+13,y+6),a);d.text((x+8,y+T-14),n,fill='#cfd6df')
O.save(sys.argv[1]);print(O.size)
