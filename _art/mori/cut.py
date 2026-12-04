# -*- coding: utf-8 -*-
u"""アフロ盛りのシートを切って images/mori/ に入れる。

    python _art/mori/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めるので、**ふくらんでいく4コマの
大きさの差がぜんぶ消える**。このゲームは「どこまでふくらんだか」を目で見る
ゲームなので、それをやると遊びそのものが無くなる。

だから、**4コマを同じ大きさの箱で切る**。箱の大きさは、いちばん大きいコマ
（limit：約 736x631）が入る 745x638。中心は**そのコマの中身のまん中**に
合わせる。アフロは中心からふくらむので、中身のまん中を重ねると、
差しかわったときに頭の位置が動かず、まわりだけがふくらんで見える。

  calm  … ふつうの顔　　（中身の幅 約 394 → 出すと 159px）
  big   … ふくらんだ顔　（約 582 → 235px）
  limit … はちきれそう　（約 734 → 295px）
  pop   … 爆発したあと　（約 528 → 213px）

出す大きさは 300x257。ここを変えると game/mori.html の見た目が変わるので、
変えるときはあちらの `.m-head` の幅も見ること。
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'mori', 'sheets')
OUT = os.path.join(ROOT, 'images', 'mori')

ALPHA = 32                  # これ未満は「ふちのぼやけ」とみなす
BOX = (745, 638)            # 切り取る箱（元シートの画素）
SIZE = (300, 257)           # 出す大きさ
STAGES = ['calm', 'big', 'limit', 'pop']    # 2x2 の 左上・右上・左下・右下

# シート → キャラ名
SHEET = [
    ('MORI_FACE_A_v2.png', 'afuwa'),
    ('MORI_FACE_B.png',    'buruma'),
    ('MORI_FACE_C.png',    'chafuwa'),
    ('MORI_FACE_D.png',    'ginma'),
]


def cells(im):
    u"""2x2 を 左上・右上・左下・右下 の順に返す"""
    w, h = im.width // 2, im.height // 2
    for x0, y0 in [(0, 0), (w, 0), (0, h), (w, h)]:
        yield im.crop((x0, y0, x0 + w, y0 + h))


def bounds(cell):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    return int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())


def cut(cell, box, size):
    u"""box=(x0,y0,x1,y1) で切って size に落とす。はみ出しは透明で埋める"""
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
    src = cell.crop((max(0, x0), max(0, y0),
                     min(cell.width, x1), min(cell.height, y1)))
    pad.paste(src, (max(0, -x0), max(0, -y0)))
    return pad.resize(size, Image.LANCZOS)


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)

    report = []
    for fn, who in SHEET:
        path = os.path.join(SHEETS, fn)
        if not os.path.isfile(path):
            print(u'%-10s シートが無い: %s' % (who, fn))
            continue
        im = Image.open(path).convert('RGBA')
        for stage, cell in zip(STAGES, cells(im)):
            x0, x1, y0, y1 = bounds(cell)
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            box = (cx - BOX[0] // 2, cy - BOX[1] // 2,
                   cx + BOX[0] // 2, cy + BOX[1] // 2)
            out = cut(cell, box, SIZE)
            name = '%s_%s' % (who, stage)
            p = os.path.join(OUT, name + '.webp')
            out.save(p, 'WEBP', quality=92, method=6)
            report.append((name, out, p))
            print(u'%-16s %dx%d  %.0fKB'
                  % (name, out.width, out.height, os.path.getsize(p) / 1024.))

    # ---- そろっているか、数字で確かめる ----
    # ふくらむ順に幅が増えていること、どのコマも中身が真ん中にあること。
    # 目で見ても 10px のずれは分からないので、かならずここを読むこと。
    print(u'\n--- 確かめ（中身の外わく。幅は calm < big < limit、中心は 150 / 128 近く）---')
    for name, out, _ in report:
        a = np.asarray(out)[:, :, 3]
        ys, xs = np.where(a >= ALPHA)
        print(u'  %-16s 幅%4d  高%4d   中心 x%4d y%4d'
              % (name, xs.max() - xs.min() + 1, ys.max() - ys.min() + 1,
                 (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2))


if __name__ == '__main__':
    main()
