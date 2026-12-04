# -*- coding: utf-8 -*-
u"""アフロ追い比べの走りシートを切って images/race/ に入れる。

    python _art/race/cut.py

もとは `split4.py` で切っていた。1枚ずつ余白を詰めるので、4頭の
でき上がりが 250〜252x299〜300 とばらついていた。
1コマずつしか無いうちは気にならなかったが、**走りの2コマ目が来た瞬間に
これが効いてくる。** 入れかわるたびに大きさと足もとが動いて、
走っているのか伸び縮みしているのか分からなくなる
（あわせ・行列・五目で全部やっている失敗）。

なので:

  * **おなじ大きさの箱**で切る（594x707）
  * **ひづめの下**をそろえる（下ぞろえ。走る絵なので、ここが動くと浮いて見える）
  * 横は、そのコマの中身のまん中

`RACE_RUN_v3.png`（1コマ目）と `RACE_RUN2.png`（2コマ目。まだ無い）の
両方を、同じ箱で切る。2コマ目のファイルが無ければ、1コマ目だけ切る。
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'race', 'sheets')
OUT = os.path.join(ROOT, 'images', 'race')

ALPHA = 32
BOX = (594, 707)        # 中身のいちばん大きいコマ（578x691）＋ あき16
FOOT = 8                # ひづめの下に残すあき
SIZE = (258, 307)       # 出す大きさ。元の見た目（299px高）とほぼ同じになる倍率
NAMES = ['afuwa', 'buruma', 'chafuwa', 'ginma']   # 2x2 の 左上・右上・左下・右下

# （シートのファイル名, 出す名前のうしろに付けるもの）
FRAMES = [
    ('RACE_RUN_v3.png', ''),       # 1コマ目 … run_afuwa.webp
    ('RACE_RUN2.png',   '2'),      # 2コマ目 … run_afuwa2.webp（まだ無い）
]


def cells(im):
    w, h = im.width // 2, im.height // 2
    for x0, y0 in [(0, 0), (w, 0), (0, h), (w, h)]:
        yield im.crop((x0, y0, x0 + w, y0 + h))


def bounds(cell):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    return int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())


def cut(cell, box, size):
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
    src = cell.crop((max(0, x0), max(0, y0),
                     min(cell.width, x1), min(cell.height, y1)))
    pad.paste(src, (max(0, -x0), max(0, -y0)))
    return pad.resize(size, Image.LANCZOS)


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)

    made = []
    for fn, suffix in FRAMES:
        path = os.path.join(SHEETS, fn)
        if not os.path.isfile(path):
            print(u'%-18s まだ無い（とばす）' % fn)
            continue
        im = Image.open(path).convert('RGBA')
        for name, cell in zip(NAMES, cells(im)):
            x0, x1, y0, y1 = bounds(cell)
            cx = (x0 + x1) // 2
            bottom = y1 + FOOT
            box = (cx - BOX[0] // 2, bottom - BOX[1],
                   cx + BOX[0] // 2, bottom)
            out = cut(cell, box, SIZE)
            key = 'run_%s%s' % (name, suffix)
            p = os.path.join(OUT, key + '.webp')
            out.save(p, 'WEBP', quality=92, method=6)
            made.append((key, out))
            print(u'%-16s %dx%d  %.0fKB'
                  % (key, out.width, out.height, os.path.getsize(p) / 1024.))

    # ---- そろっているか数字で見る。ひづめの下（高さの下はし）が全部おなじなら合格 ----
    print(u'\n--- 確かめ（ひづめの下が全部おなじ、幅もほぼおなじなら合格）---')
    for key, out in made:
        a = np.asarray(out)[:, :, 3]
        ys, xs = np.where(a >= ALPHA)
        print(u'  %-16s 幅%4d  上%4d  下%4d  中心x%4d'
              % (key, xs.max() - xs.min() + 1, ys.min(), ys.max(),
                 (xs.min() + xs.max()) // 2))


if __name__ == '__main__':
    main()
