# Ícone do programa: pôr do sol, prédios e 5J.
import cairocffi as c, math, sys
from PIL import Image, ImageDraw, ImageFont
W=1024; S=c.ImageSurface(c.FORMAT_ARGB32,W,W); g=c.Context(S)
def rr(x,y,w,h,r):
    g.new_sub_path(); g.arc(x+w-r,y+r,r,-math.pi/2,0); g.arc(x+w-r,y+h-r,r,0,math.pi/2); g.arc(x+r,y+h-r,r,math.pi/2,math.pi); g.arc(x+r,y+r,r,math.pi,1.5*math.pi); g.close_path()
rr(24,24,976,976,210); g.clip()
p=c.LinearGradient(0,0,0,W); p.add_color_stop_rgb(0,.10,.13,.24); p.add_color_stop_rgb(.45,.62,.24,.34); p.add_color_stop_rgb(.70,1,.60,.16); p.add_color_stop_rgb(1,1,.80,.30); g.set_source(p); g.paint()
g.set_source_rgb(1,.90,.55); g.arc(512,640,190,0,7); g.fill()
g.set_source_rgb(.055,.07,.105)
for x,y,w in [(24,610,120),(130,500,110),(228,680,120),(690,690,110),(780,540,120),(888,640,120),(338,735,130),(468,770,110),(578,725,115)]: g.rectangle(x,y,w,600); g.fill()
g.rectangle(0,800,W,300); g.fill()
g.set_source_rgb(1,.76,.12)
for x,y in [(160,545),(195,545),(160,600),(195,640),(820,590),(855,590),(820,650),(60,660),(95,700),(930,690)]: g.rectangle(x,y,18,26); g.fill()
im=Image.frombuffer('RGBA',(W,W),bytes(S.get_data()),'raw','BGRA',0,1).copy()
f=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',560); d=ImageDraw.Draw(im); b=d.textbbox((0,0),'5J',font=f); x=512-(b[0]+b[2])/2; y=500-(b[1]+b[3])/2
d.text((x,y),'5J',font=f,fill=(255,255,255,255),stroke_width=26,stroke_fill=(13,17,26,255))
m=Image.new('L',(W,W),0); ImageDraw.Draw(m).rounded_rectangle((24,24,1000,1000),210,fill=255); o=Image.new('RGBA',(W,W),(0,0,0,0)); o.paste(im,(0,0),m)
o.resize((512,512),Image.LANCZOS).save('programa/icone.png'); o.resize((256,256),Image.LANCZOS).save('programa/icone.ico',sizes=[(s,s) for s in (16,24,32,48,64,128,256)])
