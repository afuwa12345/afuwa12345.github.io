# -*- coding: utf-8 -*-
u"""アフロのぼりのシートを切って images/nobori/ に入れる。

    python _art/nobori/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めるので、コマが入れかわるたびに
大きさが変わって、跳ねているのか伸びているのか分からなくなる
（あわせ・行列・五目で同じ失敗をしている）。

このゲームは「縮む→のびる→上がる→落ちる」の4コマで跳ねを見せるので、
**どこを合わせるか**がいちばん大事になる:

  アフワ … **足もと**をそろえる。
      縮むコマは「足場に押しつけられて潰れる」絵なので、まん中で合わせると
      潰れた瞬間に足が足場から浮く。下をそろえると、上だけが縮んで正しく見える。
      横は、そのコマの中身のまん中に合わせる（左右にずれて滑って見えるのを防ぐ）。

  足場 … **板の上の面**をそろえる。
      そこに乗るので、ここがコマごとに上下すると、同じ高さの足場が
      ちがう高さに見える。バネの板はバネがその上へ出るぶん、余白を多めに取る。

  小物 … 入れかわらないので、中身のまん中でそろえるだけ。
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'nobori', 'sheets')
OUT = os.path.join(ROOT, 'images', 'nobori')
ICON_OUT = os.path.join(ROOT, 'images', 'icon', 'nobori.webp')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'nobori.webp')

ALPHA = 32          # これ未満は「ふちのぼやけ」とみなす


def sheet(name):
    return Image.open(os.path.join(SHEETS, 'NOBORI_%s.png' % name)).convert('RGBA')


def cells(im):
    u"""2x2 を 左上・右上・左下・右下 の順に返す"""
    w, h = im.width // 2, im.height // 2
    for x0, y0 in [(0, 0), (w, 0), (0, h), (w, h)]:
        yield im.crop((x0, y0, x0 + w, y0 + h))


def bounds(cell):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    return xs.min(), xs.max(), ys.min(), ys.max()


def cut(cell, box, size):
    u"""box=(x0,y0,x1,y1) で切って size=(w,h) に落とす。はみ出しは透明で埋める"""
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
    src = cell.crop((max(0, x0), max(0, y0),
                     min(cell.width, x1), min(cell.height, y1)))
    pad.paste(src, (max(0, -x0), max(0, -y0)))
    return pad.resize(size, Image.LANCZOS)


def save(im, name):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    print(u'%-14s %dx%d  %.0fKB' % (name, im.width, im.height,
                                    os.path.getsize(p) / 1024.))


# ---------- アフワ 4コマ ----------
# 下をそろえる。箱は 740x740 で、いちばん背の高いコマ（落ちる：707）が入る。
AFUWA_BOX = 740
AFUWA_FOOT = 15      # 足もとの下に残すあき
AFUWA_SIZE = 160
AFUWA_NAMES = ['squash', 'launch', 'rise', 'fall']


def do_afuwa():
    for name, cell in zip(AFUWA_NAMES, cells(sheet('AFUWA'))):
        x0, x1, y0, y1 = bounds(cell)
        cx = (x0 + x1) // 2
        bottom = y1 + AFUWA_FOOT
        box = (cx - AFUWA_BOX // 2, bottom - AFUWA_BOX,
               cx + AFUWA_BOX // 2, bottom)
        save(cut(cell, box, (AFUWA_SIZE, AFUWA_SIZE)), 'afuwa_' + name)


# ---------- 足場 4種 ----------
# 板の上の面をそろえる。上に 110（草・バネのぶん）、下に 200。
PLATE_W = 768
PLATE_UP = 110
PLATE_DOWN = 200
PLATE_SIZE = (220, 89)
PLATE_NAMES = ['normal', 'moving', 'crumbly', 'spring']


def plank_top(cell):
    u"""板の上の面。板は幅いっぱいなので、幅400を超えた最初の行がそこ"""
    a = np.asarray(cell)[:, :, 3]
    rows = np.where((a >= ALPHA).sum(axis=1) > 400)[0]
    return int(rows.min())


def do_plate():
    for name, cell in zip(PLATE_NAMES, cells(sheet('PLATE'))):
        top = plank_top(cell)
        cx = cell.width // 2
        box = (cx - PLATE_W // 2, top - PLATE_UP,
               cx + PLATE_W // 2, top + PLATE_DOWN)
        save(cut(cell, box, PLATE_SIZE), 'plate_' + name)


# ---------- 小物 4種 ----------
ITEM_BOX = 680
ITEM_SIZE = 128
ITEM_NAMES = ['carrot', 'hat', 'cloud', 'kurofuwa']


def do_item():
    for name, cell in zip(ITEM_NAMES, cells(sheet('ITEM'))):
        x0, x1, y0, y1 = bounds(cell)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        box = (cx - ITEM_BOX // 2, cy - ITEM_BOX // 2,
               cx + ITEM_BOX // 2, cy + ITEM_BOX // 2)
        save(cut(cell, box, (ITEM_SIZE, ITEM_SIZE)), 'item_' + name)


# ---------- 下地 ----------
def do_bg():
    im = sheet('BG').convert('RGB')
    im = im.resize((720, int(round(720 * im.height / float(im.width)))), Image.LANCZOS)
    im.save(BG_OUT, 'WEBP', quality=84, method=6)
    print(u'bg/nobori      %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    do_afuwa()
    do_plate()
    do_item()
    do_bg()
    print(u'\nアイコンは別口: python _art/tools/icon.py '
          u'_art/nobori/sheets/NOBORI_ICON.png images/icon/nobori.webp')


if __name__ == '__main__':
    main()
