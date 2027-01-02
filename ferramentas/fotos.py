# Junta fotos de materiais (Poly Haven, CC0) em cidade/fotos.jpg: 18 quadros de 512, cada um guardado como "quanto é mais claro ou escuro que a média" (128 = média).
# Assim a foto dá o grão e a sujeira de verdade e a cor continua a da cidade. uso: python3 -I ferramentas/fotos.py /home/claude/pbr cidade/fotos.jpg
import sys,glob
import numpy as np
from PIL import Image
import scipy.ndimage as nd
B,OUT=sys.argv[1:3];T=512;C=6
# nome na cidade: (foto, quanto achata a mancha grande para não repetir em fila, contraste, saturação do desvio)
L=[('asf','asphalt_01',.9,1.25,.4),('trinca','asphalt_02',.9,1.0,.3),('conc','concrete_floor_02',.85,.85,.6),('tijolo','clay_block_wall',.9,1.15,.6),('reb','white_plaster_02',.35,1.5,.8),('sujo','worn_mossy_plasterwall',.5,.8,.7),
('fibro','asbestos_sheet_02',.75,1.1,.8),('telha','clay_roof_tiles_02',.9,1.0,.75),('madeira','old_wood_floor',.8,1.1,.8),('barro','red_dirt_mud_01',.9,1.0,.7),('campo','dirt_floor',.8,1.2,.7),('grama','leafy_grass',.95,1.0,.7),
('chapa','corrugated_iron_03',.9,1.3,.6),('pedra','old_stone_wall',.9,1.0,.9),('casca','bark_brown_02',.9,1.0,.5),('pedrinha','patterned_cobblestone',.9,1.0,.6),('areia','coast_sand_01',.9,1.2,.5),('lama','brown_mud_dry',.9,1.0,.5)]
S=Image.new('RGB',(T*C,T*((len(L)+C-1)//C)),(128,128,128))
for i,(n,f,ach,con,sat) in enumerate(L):
    a=np.asarray(Image.open(glob.glob(f'{B}/*/{f}/1k/{f}_diff_1k.jpg')[0]).convert('RGB').resize((T,T),Image.LANCZOS),float)/255;a=a**2.2
    g=np.stack([nd.gaussian_filter(a[...,k],64,mode='wrap') for k in range(3)],2);m=a.mean((0,1));a=a/(g*ach+m*(1-ach))
    l=a.mean(2,keepdims=True);a=l+(a-l)*sat;a=np.clip(1+(a-1)*con,.02,2.2);a/=a.mean((0,1));a=a**(1/2.2);a/=a.mean((0,1))
    S.paste(Image.fromarray(np.clip(a*128,0,255).astype('uint8')),(i%C*T,i//C*T));print(n,a.std().round(3))
S.save(OUT,quality=74,subsampling=1,optimize=True,progressive=True);print(S.size)
