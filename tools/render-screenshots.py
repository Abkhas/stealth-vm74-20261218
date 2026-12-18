#!/usr/bin/env python3
"""Render THE GLASS FERRY screenshots: one painted river world per shot,
<=5 large in-world signs, giant counts on the hero, alarm+seen meters."""
import math, random
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FS = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
def f(sz, serif=False): return ImageFont.truetype(FS if serif else FB, sz)

INK=(24,32,44); PAPER=(255,248,228); GOLD=(255,196,64); RED=(214,48,49)
TEAL=(18,150,140); GREEN=(32,214,124); PURPLE=(150,64,220); ORANGE=(255,140,40)

def rr(d, box, r, **kw): d.rounded_rectangle(box, r, **kw)
def text(d, xy, s, sz, fill=INK, anchor="la", serif=False, stroke=0, sf=None):
    d.text(xy, s, font=f(sz, serif), fill=fill, anchor=anchor,
           stroke_width=stroke, stroke_fill=sf or fill)
def sign(d, x, y, s, sz=25, fill=INK, bg=PAPER, anchor="la"):
    bb = d.textbbox((0,0), s, font=f(sz))
    w, h = bb[2]-bb[0], bb[3]-bb[1]
    if anchor=="ma": x -= w//2
    rr(d, [x-12, y-7, x+w+12, y+h+13], 10, fill=bg, outline=INK, width=3)
    d.text((x, y), s, font=f(sz), fill=fill)
    return w

def sky_water(img, top, mid, bot, seed=1):
    d = ImageDraw.Draw(img, "RGBA"); rnd = random.Random(seed)
    for y in range(64, 560):
        t = (y-64)/496
        c = tuple(int(top[i]+(mid[i]-top[i])*t*2) if t<.5 else int(mid[i]+(bot[i]-mid[i])*(t-.5)*2) for i in range(3))
        d.line([(0,y),(W,y)], fill=c)
    for _ in range(260):  # dawn sparkle on water
        x, y = rnd.uniform(0,W), rnd.uniform(150,555)
        ln = rnd.uniform(8,42); a = rnd.randint(40,130)
        d.line([(x,y),(x+ln,y)], fill=(255,240,200,a), width=3)
    return d

def planks(d, box, base, dark, vertical=False, step=34):
    x0,y0,x1,y1 = box
    rr(d, box, 14, fill=base, outline=dark, width=4)
    if vertical:
        for x in range(x0+step, x1-4, step): d.line([(x,y0+6),(x,y1-6)], fill=dark, width=3)
    else:
        for y in range(y0+step, y1-4, step): d.line([(x0+6,y),(x1-6,y)], fill=dark, width=3)
    rnd = random.Random(x0+y0)
    for _ in range(46):
        x,y = rnd.uniform(x0+12,x1-12), rnd.uniform(y0+12,y1-12)
        d.ellipse([x-3,y-3,x+3,y+3], fill=dark)

def cone(d, x, y, ang, length=300, spread=0.46, col=(255,150,40)):
    pts=[(x,y)]
    for i in range(25):
        a=ang-spread+2*spread*i/24
        pts.append((x+length*math.cos(a), y+length*math.sin(a)))
    d.polygon(pts, fill=col+(105,))
    d.line([pts[0],pts[1]], fill=col+(230,), width=5)
    d.line([pts[0],pts[-1]], fill=col+(230,), width=5)
    d.arc([x-length,y-length,x+length,y+length],
          math.degrees(ang-spread), math.degrees(ang+spread), fill=col+(230,), width=5)

def actor(d, x, y, cloak, scale=1.0, lantern=True, ghost=False, name=None, flip=1):
    s=scale; a=110 if ghost else 255
    d.ellipse([x-34*s,y+52*s,x+34*s,y+72*s], fill=(0,0,0,70))
    # cloak body
    d.polygon([(x-30*s,y+58*s),(x-20*s,y-18*s),(x,y-38*s),(x+20*s,y-18*s),(x+30*s,y+58*s)],
              fill=cloak+(a,), outline=(255,255,255,a))
    d.line([(x-30*s,y+58*s),(x-20*s,y-18*s),(x,y-38*s),(x+20*s,y-18*s),(x+30*s,y+58*s)],
           fill=(255,255,255,a), width=max(3,int(6*s)))
    d.ellipse([x-17*s,y-58*s,x+17*s,y-24*s], fill=(255,214,170,a), outline=(255,255,255,a), width=4)
    d.pieslice([x-19*s,y-62*s,x+19*s,y-26*s], 180, 360, fill=cloak+(a,))
    for ex in (-7,7): d.ellipse([x+(ex-3)*s,y-44*s,x+(ex+3)*s,y-38*s], fill=INK+(a,))
    if lantern:
        lx, ly = x+42*s*flip, y+6*s
        d.line([(x+18*s*flip,y-2*s),(lx,ly-16*s)], fill=(255,255,255,a), width=5)
        d.ellipse([lx-30*s,ly-30*s,lx+30*s,ly+30*s], fill=(255,220,110,90 if not ghost else 50))
        rr(d,[lx-13*s,ly-17*s,lx+13*s,ly+17*s],5,fill=(255,214,80,a),outline=INK+(a,),width=3)
    if name: sign(d, x, y+78*s, name, 21, anchor="ma")

def fog(d, x, y, w=300, label=False):
    for i in range(9):
        cx=x-w/2+w*i/8; cy=y+((i%3)-1)*22; r=w*0.20
        d.ellipse([cx-r,cy-r*0.62,cx+r,cy+r*0.62], fill=(255,255,255,225))
    if label: sign(d, x, y-8, "FOG = HIDE · SAFE", 27, fill=(8,110,80), anchor="ma")

def crate(d,x,y,s=64):
    rr(d,[x,y,x+s,y+s],8,fill=(196,138,74),outline=(110,70,34),width=4)
    d.line([(x,y),(x+s,y+s)],fill=(110,70,34),width=4); d.line([(x+s,y),(x,y+s)],fill=(110,70,34),width=4)
def barrel(d,x,y):
    d.ellipse([x-26,y-34,x+26,y+34],fill=(150,96,52),outline=(90,54,26),width=4)
    d.arc([x-26,y-34,x+26,y+34],0,180,fill=(90,54,26),width=4)
    d.line([(x-26,y),(x+26,y)],fill=(90,54,26),width=4)
def reeds(d,x,y,n=7,seed=3):
    rnd=random.Random(seed)
    for i in range(n):
        bx=x+i*13+rnd.uniform(-4,4); h=rnd.uniform(70,130)
        d.line([(bx,y),(bx+rnd.uniform(-16,16),y-h)],fill=(34,140,84),width=6)
        d.ellipse([bx-6,y-h-16,bx+6,y-h+8],fill=(120,82,40))
def buoy(d,x,y,ring=False):
    d.polygon([(x-30,y+26),(x+30,y+26),(x+16,y-14),(x-16,y-14)],fill=RED,outline=(255,255,255))
    d.line([(x,y-14),(x,y-44)],fill=INK,width=5)
    d.ellipse([x-13,y-62,x+13,y-36],fill=GOLD,outline=INK,width=3)
    if ring:
        for r in (52,84,116): d.arc([x-r,y-50-r,x+r,y-50+r],200,340,fill=RED,width=6)

def meters(d, seen, alarm, seen_lab="SEEN", alarm_lab="ALARM"):
    # big meter pair, top-left inside scene
    rr(d,[18,78,372,168],14,fill=(16,26,40,225),outline=(255,255,255),width=3)
    text(d,(34,86),seen_lab,24,fill=(255,255,255))
    rr(d,[128,88,300,112],8,fill=(70,84,104)); rr(d,[128,88,128+172*seen/100,112],8,fill=RED if seen>60 else GOLD)
    text(d,(308,86),f"{seen}%",26,fill=(255,255,255))
    text(d,(34,124),alarm_lab,24,fill=(255,255,255))
    rr(d,[128,134,300,158],8,fill=(70,84,104)); rr(d,[128,134,128+172*alarm/100,158],8,fill=ORANGE)
    text(d,(308,124),f"{alarm}%",26,fill=(255,255,255))

def header(d, title, decision):
    d.rectangle([0,0,W,64], fill=INK)
    text(d,(22,8),title,33,fill=GOLD,serif=True)
    text(d,(W-22,12),decision,27,fill=(255,255,255),anchor="ra")

def footer(d, items):
    d.rectangle([0,560,W,640], fill=PAPER)
    d.line([(0,560),(W,560)],fill=INK,width=4)
    x=18
    for key,lab,col in items:
        rr(d,[x,576,x+44,620],9,fill=col,outline=INK,width=3)
        text(d,(x+22,582),key,26,fill=(255,255,255),anchor="ma")
        text(d,(x+54,586),lab,20)
        x += 54 + d.textlength(lab,font=f(20)) + 22

def counts(d, x=700, y=470):
    rr(d,[x,y,x+320,y+76],14,fill=INK,outline=GOLD,width=4)
    text(d,(x+160,y+6),"288 CROSSINGS",29,fill=GOLD,anchor="ma")
    text(d,(x+160,y+42),"1,152 WATCHERS · 864 MEDALS · 20 COVERS",15,fill=(255,255,255),anchor="ma")

def foglabel(d,x,y): sign(d,x,y,"FOG = HIDE · SAFE",26,fill=(8,110,80),anchor="ma")
FOOT=[("1","DECOY LANTERN -$35",TEAL),("2","FREEZE IN FOG",GREEN),
      ("3","DASH EV -$338",RED),("4","CARRY $520",PURPLE)]

def shot1():
    img=Image.new("RGB",(W,H),(250,220,170)); d=sky_water(img,(255,214,160),(140,205,215),(70,160,190),7)
    # diagonal ferry deck
    d.polygon([(60,560),(430,210),(700,210),(980,560)],fill=(222,178,116),outline=(120,80,40))
    for i in range(9):
        t=i/8; d.line([(60+370*t,560-350*t),(980-280*t,560-350*t)],fill=(150,104,58),width=3)
    for x,y in [(150,470),(215,470),(820,300),(880,360)]: crate(d,x,y,66)
    reeds(d,60,300,6,21); reeds(d,920,250,6,22)
    barrel(d,905,430); barrel(d,855,462)
    # route dots learnable patrol
    for i in range(11):
        x=180+i*62; y=300+44*math.sin(i*0.9)
        d.ellipse([x-7,y-7,x+7,y+7],fill=(255,255,255,200),outline=INK)
    cone(d,720,240,2.55,330)
    actor(d,720,240,PURPLE,1.15,name="MARA · WATCHER")
    # ghost decoy lantern left, Mara chases it
    actor(d,300,330,(120,200,255),0.95,ghost=True)
    sign(d,215,248,"MARA CHASES GHOST",24,anchor="ma")
    fog(d,520,470,340)
    actor(d,520,438,GREEN,1.25,lantern=False)
    foglabel(d,520,512)
    sign(d,520,352,"YOU · UNSEEN",26,fill=(8,110,80),anchor="ma")
    sign(d,838,168,"NEAR MISS 76% → 41%",27,fill=RED,anchor="ma")
    sign(d,470,178,"NEXT: FREEZE → DECOY → EXIT",24,fill=TEAL,anchor="ma")
    header(d,"THE GLASS FERRY","BANK $260 · CARRY $520 = LOSE ALL")
    meters(d,41,41); counts(d,686,462)
    footer(d,FOOT); return img

def shot2():
    img=Image.new("RGB",(W,H),(240,230,200)); d=sky_water(img,(255,226,180),(170,220,205),(96,180,180),11)
    planks(d,[40,190,470,545],(232,214,180),(150,120,80))
    planks(d,[560,190,990,545],(226,204,168),(146,112,72))
    # lock gate centre
    rr(d,[470,180,560,545],8,fill=(90,120,140),outline=INK,width=4)
    for y in range(210,545,46): d.line([(476,y),(554,y)],fill=(220,240,250),width=5)
    sign(d,515,140,"THE LOCK GATE",26,anchor="ma")
    cone(d,300,290,0.5,320); actor(d,300,290,PURPLE,1.1,name="TOMAS · WATCHER")
    cone(d,820,470,-2.4,280); actor(d,820,470,(190,60,120),1.05,name="INES")
    fog(d,660,320,300)
    actor(d,660,292,GREEN,1.2,lantern=False)
    foglabel(d,660,362)
    sign(d,660,214,"LINE BROKEN · YOU COOL",26,fill=(8,110,80),anchor="ma")
    buoy(d,150,500,ring=True)
    sign(d,205,408,"BELL BUOY RINGS -$45",24,fill=RED,anchor="ma")
    sign(d,300,196,"RAIN COOLS YOU · SHE WATCHES WEST",23,fill=TEAL,anchor="ma")
    header(d,"7/12 · THE LOCK","SEEN 82% → 12% IN FOG")
    meters(d,12,58); counts(d,686,462)
    # move counts clear of buoy sign: redrawn at left bottom is fine
    footer(d,FOOT); return img

def shot3():
    img=Image.new("RGB",(W,H),(235,240,210)); d=sky_water(img,(255,232,190),(185,225,190),(110,190,170),13)
    planks(d,[300,250,760,545],(236,220,188),(154,124,84))
    reeds(d,60,545,10,3); reeds(d,850,545,10,5); reeds(d,120,360,7,8); reeds(d,880,350,7,9)
    # wake/footprint trail to ghost
    for i in range(8):
        x=250+i*46; y=500-i*22
        d.ellipse([x-16,y-7,x+16,y+7],fill=(255,255,255,190),outline=TEAL)
    actor(d,640,300,(120,200,255),0.95,ghost=True)
    sign(d,660,385,"SEARCHES WRONG REEDS",23,anchor="ma")
    d.ellipse([830-150,250-150,830+150,250+150],outline=(150,64,220),width=4)
    sign(d,830,86,"HER HEARING RING 168px",23,fill=PURPLE,anchor="ma")
    cone(d,830,250,2.8,300); actor(d,830,250,PURPLE,1.1,name="MARA · WATCHER")
    fog(d,420,430,320)
    actor(d,420,400,GREEN,1.25,lantern=False)
    foglabel(d,420,474)
    sign(d,420,316,"MIST BREAKS HER HEARING",26,fill=(8,110,80),anchor="ma")
    sign(d,205,190,"DECOY LANTERN -$35",26,fill=TEAL,anchor="ma")
    header(d,"9/12 · THE REEDS","WAKE PRINTS 25s · THEN GONE")
    meters(d,8,34); counts(d,686,462)
    footer(d,FOOT); return img

def shot4():
    img=Image.new("RGB",(W,H),(250,225,190)); d=sky_water(img,(255,210,165),(150,205,225),(80,165,200),17)
    planks(d,[40,330,990,545],(238,222,192),(156,126,86))
    # lighthouse right
    d.polygon([(880,330),(920,130),(960,330)],fill=(255,255,255),outline=INK)
    d.polygon([(892,270),(948,270),(940,215),(900,215)],fill=RED)
    d.ellipse([902,96,938,132],fill=GOLD,outline=INK,width=3)
    cone(d,920,114,2.9,360,0.30,(255,220,110))
    # exit gate left-centre
    rr(d,[120,300,300,545],12,fill=(20,170,110),outline=INK,width=5)
    text(d,(210,330),"EXIT",44,fill=(255,255,255),anchor="ma")
    text(d,(210,392),"UNSEEN",30,fill=(255,255,255),anchor="ma")
    text(d,(210,440),"$260 BANKED",28,fill=GOLD,anchor="ma")
    cone(d,580,350,3.4,300); actor(d,580,350,PURPLE,1.1)
    fog(d,400,480,300)
    actor(d,400,450,GREEN,1.25,lantern=False)
    foglabel(d,400,524)
    sign(d,430,366,"STREAK x9 · NO ALARM",25,fill=(8,110,80),anchor="ma")
    sign(d,720,190,"DAWN TAX -$2/s",26,fill=RED,anchor="ma")
    header(d,"12/12 · LIGHTHOUSE","CARRY $520 · CAUGHT = LOSE ALL")
    meters(d,22,22); counts(d,686,462)
    footer(d,FOOT); return img

if __name__=="__main__":
    import os
    os.makedirs("screenshots",exist_ok=True)
    for name,fn in [("1-the-glass-ferry.jpg",shot1),("2-the-lock-gate.jpg",shot2),
                    ("3-the-reed-marsh.jpg",shot3),("4-lighthouse-quay.jpg",shot4)]:
        im=fn(); im.save(f"screenshots/{name}",quality=82)
        print(name, os.path.getsize(f"screenshots/{name}"))
