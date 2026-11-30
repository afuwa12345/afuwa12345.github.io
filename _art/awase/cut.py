# -*- coding: utf-8 -*-
u"""アフロあわせのシートを切って images/awase/ に入れる。

このゲームは「おなじコマどうしが合体して、1段えらいコマに入れかわる」のが見せ場。
入れかわるものを `split4.py` で切ると、1枚ずつ余白を詰めるせいで段ごとに大きさが変わり、
合体のたびに画面じゅうが跳ねて読めなくなる。行列（_art/gyoretsu/cut.py）と同じ理由。

だから **セルの中の決まった1点を中心に、おなじ大きさの正方形**で切る。
12枚を測ったら、まるのかたまりが 12枚とも bbox 520x520・中心 (384,384) でそろっていた
（Codex に「全部おなじ直径・おなじ置き場所で」と頼んだぶん）。中心は決め打ちでよい。

    python _art/awase/cut.py
"""
import os

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'awase', 'sheets')
OUT = os.path.join(ROOT, 'images', 'awase')
BGOUT = os.path.join(ROOT, 'images', 'bg', 'awase.webp')

CENTER = (384, 384)   # セルの中の、まるのまん中
HALF = 272            # 切る正方形の半径（まるが 520 なので、少しだけあきが出る）
SIZE = 144            # 出来あがりの大きさ

# シート1枚につき 2x2 = 左上・右上・左下・右下
SHEET = [
    ('T1', ['t2', 't4', 't8', 't16']),
    ('T2', ['t32', 't64', 't128', 't256']),
    ('T3', ['t512', 't1024', 't2048', 't4096']),
]


def cells(name):
    im = Image.open(os.path.join(SHEETS, 'AWASE_%s.png' % name)).convert('RGBA')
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


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)

    for sheet, names in SHEET:
        for name, cell in zip(names, cells(sheet)):
            im = square(cell, CENTER, HALF, SIZE)
            p = os.path.join(OUT, name + '.webp')
            im.save(p, 'WEBP', quality=92, method=6)
            print(u'%-8s %dx%d  %.0fKB' % (name, im.width, im.height,
                                           os.path.getsize(p) / 1024.))

    bg = Image.open(os.path.join(SHEETS, 'AWASE_BG.png')).convert('RGB')
    bg = bg.resize((1200, 800), Image.LANCZOS)
    bg.save(BGOUT, 'WEBP', quality=84, method=6)
    print(u'bg/awase 1200x800  %.0fKB' % (os.path.getsize(BGOUT) / 1024.))


if __name__ == '__main__':
    main()
