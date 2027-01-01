# Draws the placeholder UI pictures into one sheet: docs/ui.png + src/atlas.json
from PIL import Image, ImageDraw, ImageFont
import json, random
random.seed(4)
FT='/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
def font(s): return ImageFont.truetype(FT,s)
S=4
sprites={}
def up(w,h): 
    im=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); return im,ImageDraw.Draw(im)
def done(n,im): sprites[n]=im.resize((im.width//S,im.height//S),Image.LANCZOS)
def noise(im,amt):
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a>200:
                d=random.randint(-amt,amt); px[x,y]=(max(0,min(255,r+d)),max(0,min(255,g+d)),max(0,min(255,b+d)),a)
def text(d,cx,cy,t,size,fill,out,ow=2):
    d.text((cx*S,cy*S),t,font=font(size*S),fill=fill,anchor='mm',stroke_width=ow*S,stroke_fill=out)
def plank(n,w,h,t,size,base=(150,92,44),sub=None):
    im,d=up(w,h)
    d.rounded_rectangle((2*S,4*S,w*S-1,h*S-1),7*S,fill=(30,18,10,170))
    d.rounded_rectangle((0,0,(w-3)*S,(h-4)*S),7*S,fill=(66,36,16,255))
    d.rounded_rectangle((3*S,3*S,(w-6)*S,(h-7)*S),5*S,fill=base+(255,))
    for i in range(5,h-9,6):
        c=tuple(max(0,v-16) for v in base)
        d.line((6*S,i*S,(w-9)*S,(i+random.randint(-1,2))*S),fill=c+(255,),width=S)
    d.line((6*S,4*S,(w-9)*S,4*S),fill=tuple(min(255,v+50) for v in base)+(255,),width=S*2)
    for x in (9,w-13):
        d.ellipse(((x-2)*S,(h/2-5)*S,(x+3)*S,(h/2)*S),fill=(225,190,90,255),outline=(70,40,10,255),width=S)
    text(d,(w-3)/2,(h-4)/2-(8 if sub else 0),t,size,(255,236,150),(60,24,10))
    if sub: text(d,(w-3)/2,(h-4)/2+18,sub,12,(255,255,255),(60,24,10),1)
    done(n,im); noise(sprites[n],7)
def paper(n,w,h):
    im,d=up(w,h)
    d.rounded_rectangle((3*S,4*S,w*S-1,h*S-1),9*S,fill=(20,14,10,150))
    d.rounded_rectangle((0,0,(w-4)*S,(h-5)*S),9*S,fill=(96,60,30,255))
    d.rounded_rectangle((3*S,3*S,(w-7)*S,(h-8)*S),7*S,fill=(250,234,190,255))
    done(n,im); noise(sprites[n],5)
plank('title',244,84,'TRAINSTATION',28,sub='CONNECTION TEST')
plank('host',208,58,'HOST',28,(178,60,44))
plank('join',208,58,'JOIN',28,(46,98,150))
plank('back',70,36,'EXIT',16,(110,80,60))
plank('bots',84,36,'+ BOTS',16,(64,120,62))
plank('qr',70,36,'CODE',16,(46,98,150))
plank('go',116,46,'JOIN',22,(46,98,150))
plank('del',74,46,'ERASE',14,(110,80,60))
paper('box',256,54); paper('card',256,306); paper('slot',52,60); paper('key',48,46)
def disc(n,w,c,t=None):
    im,d=up(w,w)
    d.ellipse((S,3*S,w*S-1,w*S-1),fill=(20,14,10,150))
    d.ellipse((0,0,(w-2)*S,(w-3)*S),fill=(50,26,14,255))
    d.ellipse((3*S,3*S,(w-5)*S,(w-6)*S),fill=c)
    d.ellipse((w*.24*S,w*.10*S,w*.72*S,w*.38*S),fill=tuple(min(255,v+45) for v in c[:3])+(255,))
    if t: text(d,w/2-1,w/2,t,20,(255,236,150),(60,24,10))
    done(n,im)
disc('hop',78,(196,70,48,255),'HOP'); disc('knob',48,(225,180,80,255))
im,d=up(104,104)
d.ellipse((0,0,104*S-1,104*S-1),fill=(40,24,14,150),outline=(240,205,120,230),width=4*S); done('base',im)
CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-+!?\'&,'
def sheet(n,cw,ch,size,fill,out,ow):
    im,d=up(cw*len(CH),ch)
    for i,c in enumerate(CH): text(d,i*cw+cw/2,ch/2,c,size,fill,out,ow)
    done(n,im)
sheet('small',11,18,13,(255,255,255),(44,24,14),1.5 and 2)
sheet('ink',10,16,12,(70,38,18),(250,234,190),0)
sheet('big',32,36,28,(178,60,44),(70,24,10),1)
W=1200; x=y=rowh=0; pos={}
for n,i in sorted(sprites.items(),key=lambda k:-k[1].height):
    if x+i.width>W: x=0;y+=rowh+2;rowh=0
    pos[n]=(x,y,i.width,i.height); x+=i.width+2; rowh=max(rowh,i.height)
A=Image.new('RGBA',(W,y+rowh),(0,0,0,0))
for n,i in sprites.items(): A.paste(i,pos[n][:2])
A.save('docs/ui.png',optimize=True)
json.dump({'s':pos,'ch':CH,'w':{'small':11,'ink':10,'big':32}},open('src/atlas.json','w'))
im,d=up(512,512); d.rectangle((0,0,512*S,512*S),fill=(46,98,150))
d.rounded_rectangle((96*S,90*S,416*S,400*S),50*S,fill=(178,60,44),outline=(60,20,12),width=10*S)
d.rounded_rectangle((136*S,130*S,376*S,250*S),18*S,fill=(250,234,190),outline=(60,20,12),width=8*S)
for cx in (160,352): d.ellipse(((cx-28)*S,290*S,(cx+28)*S,346*S),fill=(255,236,150),outline=(60,20,12),width=8*S)
d.rectangle((80*S,410*S,432*S,432*S),fill=(60,40,30))
done('icon',im); sprites['icon'].convert('RGB').save('docs/icon.png',optimize=True)
