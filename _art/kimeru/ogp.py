"""シェア用の画像 images/ogp/kimeru.jpg（1200x630）と、新着に出す四角い絵 images/kimeru/icon.webp を作る。
使いかた: python -I -X utf8 _art/kimeru/ogp.py （00_サイト本体 で実行）。題字・馬・背景は画像生成の絵をならべるだけ。"""
from PIL import Image, ImageDraw
D = 'images/kimeru/'
def e(n): return Image.open(D + n + '.webp').convert('RGBA')
def tate(im, h): return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
def shiba(W, H, gy, bh, x0):
    c = Image.new('RGBA', (W, H), (99, 207, 39, 255)); d = ImageDraw.Draw(c)
    for x in range(-200, W + 200, 240): d.polygon([(x, H), (x + 120, H), (x + 140, gy), (x + 20, gy)], fill=(139, 234, 60, 255))
    b = tate(e('bg'), bh); c.paste(b.crop((x0, 0, x0 + W, bh)), (0, gy - bh)); return c
def uma(c, n, x, y, s):
    k = Image.new('RGBA', c.size); ImageDraw.Draw(k).ellipse((x + s * .14, y - s * .07, x + s * .84, y + s * .03), fill=(10, 50, 10, 80)); c.alpha_composite(k)
    im = tate(e(n), s); c.alpha_composite(im, (x, y - s))
# シェア用
c = shiba(1200, 630, 330, 400, 40)
for n, x, y, s in (('momo2', 905, 470, 300), ('lemon1', -20, 490, 300),
                   ('chafuwa1', 850, 622, 330), ('buruma2', 560, 626, 330), ('afuwa1', 240, 624, 340)): uma(c, n, x, y, s)
j = tate(e('ji'), 356); c.alpha_composite(j, ((1200 - j.width) // 2, 8))
c.convert('RGB').save('images/ogp/kimeru.jpg', quality=88)
# 新着の四角
c = shiba(600, 600, 300, 380, 60)
for n, x, y, s in (('buruma2', 285, 520, 320), ('chafuwa1', 10, 535, 320), ('afuwa1', 145, 592, 340)): uma(c, n, x, y, s)
j = tate(e('ji'), 350); c.alpha_composite(j, ((600 - j.width) // 2, 8))
c.convert('RGB').resize((400, 400), Image.LANCZOS).save(D + 'icon.webp', quality=86, method=4)
