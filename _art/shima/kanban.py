"""SHIMA.png の看板だけを切り出して images/shima/k_*.webp に入れる（ぷるっと動かすため）。
ついでに、ページに書く位置（%）を出す。使いかた: python -I -X utf8 _art/shima/kanban.py"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
B = dict(keiba=(478,275,670,355), music=(240,568,424,628), radio=(734,520,912,576),
         comic=(218,785,392,855), game=(738,795,900,862), chara=(470,1068,662,1132),
         shindan=(188,1213,338,1270), maker=(768,1205,954,1272), ticket=(212,1468,404,1526),
         kyou=(700,1470,936,1526))
im = Image.open('_art/shima/sheets/SHIMA.png').convert('RGB')
W, H = im.size
for n, (a, b, c, d) in B.items():
    a, b, c, d = a - 14, b - 14, c + 14, d + 14
    k = im.crop((a, b, c, d))
    w, h = k.size
    r, g, bl = k.split()
    ki = ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255*(v > 215)), g.point(lambda v: 255*(v > 180))), bl.point(lambda v: 255*(v < 110)))
    # 字のまわりの黄色からつながる所だけを板とみなす
    ki = ki.convert('L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    best = None
    for x in range(20, w - 20, 4):
        for y in (h // 2, h // 2 - 18, h // 2 + 18):
            if ki.getpixel((x, y)) == 255:
                t = ki.copy(); ImageDraw.floodfill(t, (x, y), 128)
                m = t.point(lambda v: 255 * (v == 128)); s = m.histogram()[255]
                if best is None or s > best[0]: best = (s, m)
                ki = t.point(lambda v: 0 if v == 128 else v)
    m = best[1]
    # 穴（字）をうめる。板は出っぱりのない形なので、たて1列ごとに上下のはしの間をぬればいい
    px = m.load(); f = Image.new('L', (w, h), 0); dr = ImageDraw.Draw(f)
    for x in range(w):
        ys = [y for y in range(h) if px[x, y]]
        if ys: dr.line((x, ys[0], x, ys[-1]), fill=255)
    m = f
    m = m.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1))
    x0, y0, x1, y1 = m.getbbox()
    k = k.convert('RGBA'); k.putalpha(m); k = k.crop((x0, y0, x1, y1))
    k.save(f'images/shima/k_{n}.webp', quality=90, method=6)
    print(f'{n}: left:{(a+x0)/W*100:.2f}%;top:{(b+y0)/H*100:.2f}%;width:{(x1-x0)/W*100:.2f}%', k.size)
