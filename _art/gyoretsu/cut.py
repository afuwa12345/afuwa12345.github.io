# -*- coding: utf-8 -*-
u"""アフロ行列のシートを切って images/gyoretsu/ に入れる。

行列は「先頭が向きを変えても、うしろの体と大きさがそろっている」ことが命。
1枚ずつ余白を詰める split4.py で切ると、向きによってアフロの大きさが変わって、
曲がったところで行列がガタガタになる。

だから先頭4枚と体4枚は、**セルの中の決まった1点を中心に、おなじ大きさの正方形**で
切る。中心と半径は下の HEAD_C / HALF。生成した絵を測ったら、8枚とも
アフロのかたまりが中心 (384, 392) あたり・さしわたし 660px で、ほぼ重なっていた。
鼻づらだけが向きのぶん外へはみ出すので、半径は少し大きめ（360）にとってある。

拾うものは入れかわらないので、1枚ずつ詰めてから、いちばん長い辺をそろえる。

    python _art/gyoretsu/cut.py
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'gyoretsu', 'sheets')
OUT = os.path.join(ROOT, 'images', 'gyoretsu')
BGOUT = os.path.join(ROOT, 'images', 'bg', 'gyoretsu.webp')

HEAD_C = (384, 392)   # セルの中の、アフロのまん中
HALF = 360            # 切る正方形の半径
SIZE = 128            # 出来あがりの大きさ

HEAD = ['h_right', 'h_up', 'h_left', 'h_down']
BODY = ['b_buruma', 'b_chafuwa', 'b_kuro', 'b_ginma']
ITEM = ['i_carrot', 'i_apple', 'i_star', 'i_rock']


def cells(name):
    im = Image.open(os.path.join(SHEETS, 'GYORETSU_%s.png' % name)).convert('RGBA')
    w, h = im.width // 2, im.height // 2
    for x0, y0 in [(0, 0), (w, 0), (0, h), (w, h)]:
        yield im.crop((x0, y0, x0 + w, y0 + h))


def square(cell, center, half, size):
    u"""center をまん中にした正方形で切り出して、size に落とす。"""
    cx, cy = center
    box = (cx - half, cy - half, cx + half, cy + half)
    pad = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
    src = cell.crop((max(0, box[0]), max(0, box[1]),
                     min(cell.width, box[2]), min(cell.height, box[3])))
    pad.paste(src, (max(0, -box[0]), max(0, -box[1])))
    return pad.resize((size, size), Image.LANCZOS)


def fit(cell, size, inner):
    u"""余白を詰めて、いちばん長い辺を inner にして、size の正方形のまん中に置く。"""
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= 16)
    cut = cell.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    k = float(inner) / max(cut.width, cut.height)
    cut = cut.resize((max(1, int(round(cut.width * k))),
                      max(1, int(round(cut.height * k)))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(cut, ((size - cut.width) // 2, (size - cut.height) // 2))
    return out


def save(im, name):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    print(u'%-12s %dx%d  %.0fKB' % (name, im.width, im.height, os.path.getsize(p) / 1024.))


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)

    for names, sheet in [(HEAD, 'HEAD'), (BODY, 'BODY')]:
        for name, cell in zip(names, cells(sheet)):
            save(square(cell, HEAD_C, HALF, SIZE), name)

    for name, cell in zip(ITEM, cells('ITEM')):
        save(fit(cell, SIZE, 104), name)

    bg = Image.open(os.path.join(SHEETS, 'GYORETSU_BG.png')).convert('RGB')
    bg = bg.resize((1200, 800), Image.LANCZOS)
    bg.save(BGOUT, 'WEBP', quality=84, method=6)
    print(u'bg/gyoretsu  1200x800  %.0fKB' % (os.path.getsize(BGOUT) / 1024.))


if __name__ == '__main__':
    main()
