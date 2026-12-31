"""BUHIN.png（3列×3段）を9つに切り、SHIMA.png を軽くして images/shima/ に入れる。
使いかた: python -I -X utf8 _art/shima/cut.py （00_サイト本体 で実行）"""
import os
from PIL import Image
NA = [['kikyu_cha', 'kikyu_ao', 'kikyu_momo'], ['afuwa', 'buruma', 'chafuwa'], ['ginma', 'kurofuwa', 'fune']]
XS, YS = [0, 515, 1020, 1536], [0, 508, 1010, 1536]
im = Image.open('_art/shima/sheets/BUHIN.png').convert('RGBA')
im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 40 else (255 if v > 250 else v)))
for r in range(3):
    for c in range(3):
        k = im.crop((XS[c], YS[r], XS[c + 1], YS[r + 1]))
        k = k.crop(k.getchannel('A').getbbox())
        s = 260 / max(k.size)
        k = k.convert('RGBa').resize((round(k.width * s), round(k.height * s)), Image.LANCZOS).convert('RGBA')
        k.save(f'images/shima/{NA[r][c]}.webp', quality=86, method=6)
        print(NA[r][c], k.size)
P = '_art/shima/sheets/SHIMA.png'
if os.path.exists(P):
    s = Image.open(P).convert('RGB')
    s.save('images/shima/shima.webp', quality=82, method=6)
    print('shima', s.size, os.path.getsize('images/shima/shima.webp') // 1024, 'KB')
