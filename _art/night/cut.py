"""ODORU.png（4列×5段）を1頭ずつ4コマ横ならびに、STAGE.png を軽くして images/night/ に入れる。
使いかた: python -I -X utf8 _art/night/cut.py （00_サイト本体 で実行）"""
import os
from PIL import Image
NA = ['afuwa', 'buruma', 'ginma', 'chafuwa', 'kurofuwa']
ASHI = [279, 556, 834, 1112, 1392]        # 足の下のはし。ここをそろえないと踊るたびに上下にぶれる
im = Image.open('_art/night/sheets/ODORU.png').convert('RGBA')
im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 40 else (255 if v > 250 else v)))
os.makedirs('images/night', exist_ok=True)
C, OUT = 1122 / 4, 240
for r, n in enumerate(NA):
    w = Image.new('RGBA', (OUT * 4, OUT), (0, 0, 0, 0))
    for c in range(4):
        x = round(c * C); y1 = ASHI[r] + 2; y0 = y1 - 280
        k = Image.new('RGBA', (280, 280), (0, 0, 0, 0))
        q = im.crop((x, max(0, y0), x + 280, y1)); k.paste(q, (0, 280 - q.height))
        if r:                              # 上の段の足がまぎれこんでいたら消す
            k.paste((0, 0, 0, 0), (0, 0, 280, max(0, ASHI[r - 1] + 2 - y0)))
        w.paste(k.convert('RGBa').resize((OUT, OUT), Image.LANCZOS).convert('RGBA'), (c * OUT, 0))
    w.save(f'images/night/{n}.webp', quality=88, method=6)
    print(n, os.path.getsize(f'images/night/{n}.webp') // 1024, 'KB')
s = Image.open('_art/night/sheets/STAGE.png').convert('RGB'); s = s.resize((1200, round(1200 * s.height / s.width)), Image.LANCZOS)
s.save('images/night/stage.webp', quality=80, method=6); print('stage', s.size, os.path.getsize('images/night/stage.webp') // 1024, 'KB')
