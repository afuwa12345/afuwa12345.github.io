# -*- coding: utf-8 -*-
u"""アフロすごろくのシートを切って images/sugoroku/ に入れる。

    python _art/sugoroku/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、並べたときに大きさが
ばらつく（あわせ・行列・五目・のぼりで同じ失敗をしている）。

どこを合わせるか:

  コマ … **足もと**をそろえる。4頭が1列に並ぶので、足の線がずれると
      1頭だけ浮いて見える。横はそのコマの中身のまん中。

  マス・サイコロ … **中身のまん中**。
      はじめ「セルのまん中」で切ったら、絵のほうがセルの中で少しずつ
      ずれて描かれていて、タイルが 13px ぶん右へ寄ったり、サイコロが
      列ごとに左へ流れたりした（normal は 13..127、branch は 0..114）。
      どちらも左右対称の1個ものなので、中身の外わくのまん中を取れば
      4種・6面がぴったりそろう。
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'sugoroku', 'sheets')
OUT = os.path.join(ROOT, 'images', 'sugoroku')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'sugoroku.webp')

ALPHA = 32


def sheet(name):
    return Image.open(os.path.join(SHEETS, 'SUGOROKU_%s.png' % name)).convert('RGBA')


def grid(im, cols, rows):
    u"""左上から右へ、行ごとに返す"""
    w, h = im.width // cols, im.height // rows
    for r in range(rows):
        for c in range(cols):
            yield im.crop((c * w, r * h, c * w + w, r * h + h))


def bounds(cell):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    return xs.min(), xs.max(), ys.min(), ys.max()


def cut(cell, box, size):
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
    src = cell.crop((max(0, x0), max(0, y0),
                     min(cell.width, x1), min(cell.height, y1)))
    pad.paste(src, (max(0, -x0), max(0, -y0)))
    return pad.resize(size, Image.LANCZOS)


def save(im, name):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    print(u'%-16s %dx%d  %.0fKB' % (name, im.width, im.height,
                                    os.path.getsize(p) / 1024.))


# ---------- コマ 4頭 ----------
# 足もとをそろえる。箱はいちばん背の高いコマが入る大きさ。
KOMA_BOX = 740
KOMA_FOOT = 16       # 足もとの下に残すあき
KOMA_SIZE = 128
KOMA_NAMES = ['afuwa', 'kurofuwa', 'akafuwa', 'aofuwa']


def do_koma():
    for name, cell in zip(KOMA_NAMES, grid(sheet('KOMA'), 2, 2)):
        x0, x1, y0, y1 = bounds(cell)
        cx = (x0 + x1) // 2
        bottom = y1 + KOMA_FOOT
        box = (cx - KOMA_BOX // 2, bottom - KOMA_BOX,
               cx + KOMA_BOX // 2, bottom)
        save(cut(cell, box, (KOMA_SIZE, KOMA_SIZE)), 'koma_' + name)


# ---------- マス 4種 ----------
MASU_BOX = 700
MASU_SIZE = 128
MASU_NAMES = ['normal', 'good', 'bad', 'branch']


def do_masu():
    for name, cell in zip(MASU_NAMES, grid(sheet('MASU'), 2, 2)):
        x0, x1, y0, y1 = bounds(cell)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        box = (cx - MASU_BOX // 2, cy - MASU_BOX // 2,
               cx + MASU_BOX // 2, cy + MASU_BOX // 2)
        save(cut(cell, box, (MASU_SIZE, MASU_SIZE)), 'masu_' + name)


# ---------- サイコロ 6面 ----------
DICE_BOX = 440
DICE_SIZE = 96


def do_dice():
    for i, cell in enumerate(grid(sheet('DICE'), 3, 2)):
        x0, x1, y0, y1 = bounds(cell)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        box = (cx - DICE_BOX // 2, cy - DICE_BOX // 2,
               cx + DICE_BOX // 2, cy + DICE_BOX // 2)
        save(cut(cell, box, (DICE_SIZE, DICE_SIZE)), 'dice_%d' % (i + 1))


# ---------- 下地 ----------
def do_bg():
    im = sheet('BG').convert('RGB')
    im = im.resize((720, int(round(720 * im.height / float(im.width)))), Image.LANCZOS)
    im.save(BG_OUT, 'WEBP', quality=84, method=6)
    print(u'bg/sugoroku      %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))


def check():
    u"""切ったあとに、そろっているかを目ではなく数で確かめる"""
    print(u'\n--- たしかめ ---')
    for name in KOMA_NAMES:
        a = np.asarray(Image.open(os.path.join(OUT, 'koma_%s.webp' % name)).convert('RGBA'))[:, :, 3]
        ys, xs = np.where(a >= ALPHA)
        print(u'koma_%-9s 足もと %3d / 高さ %3d / 横のまん中 %3d'
              % (name, ys.max(), ys.max() - ys.min(), (xs.min() + xs.max()) // 2))
    for name in MASU_NAMES:
        a = np.asarray(Image.open(os.path.join(OUT, 'masu_%s.webp' % name)).convert('RGBA'))[:, :, 3]
        ys, xs = np.where(a >= ALPHA)
        print(u'masu_%-9s 左 %3d / 右 %3d / 上 %3d / 下 %3d'
              % (name, xs.min(), xs.max(), ys.min(), ys.max()))
    for i in range(1, 7):
        a = np.asarray(Image.open(os.path.join(OUT, 'dice_%d.webp' % i)).convert('RGBA'))[:, :, 3]
        ys, xs = np.where(a >= ALPHA)
        print(u'dice_%-10d 左 %3d / 右 %3d / 上 %3d / 下 %3d'
              % (i, xs.min(), xs.max(), ys.min(), ys.max()))


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    do_koma()
    do_masu()
    do_dice()
    do_bg()
    check()
    print(u'\nアイコンは別口: python _art/tools/icon.py '
          u'_art/sugoroku/sheets/SUGOROKU_ICON.png images/icon/sugoroku.webp')


if __name__ == '__main__':
    main()
