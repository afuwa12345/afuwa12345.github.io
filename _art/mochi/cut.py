# -*- coding: utf-8 -*-
u"""アフロもちつきのシートを切って images/mochi/ に入れる。

    python _art/mochi/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ4コマ … **足もと**をそろえて、4コマおなじ箱で切る。
      振り上げ→振り下ろし→返す→失敗、と目まぐるしく入れかわるので、
      足の高さが変わると、つくたびにアフワが跳ねて見える。

  臼3コマ … **臼の下**をそろえて、3コマおなじ箱で切る。
      変わるのは中のもちだけ。臼が上下すると、もちが跳ねて見える。
      4コマめの飛び散る粒は別物なので、自分の形のまま切る。

  背景 … たて長のまま images/bg/mochi.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/mochi/sheets/MOCHI_ICON.png images/icon/mochi.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'mochi', 'sheets')
OUT = os.path.join(ROOT, 'images', 'mochi')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'mochi.webp')

ALPHA = 32
AFUWA_SIZE = 256    # 画面では 120〜160px。倍で持っておく
USU_SIZE = 256
SPECKS_W = 200
FOOT = 0.03         # 足もと・臼の下に残すあき（箱に対する割合）


def sheet(name):
    p = os.path.join(SHEETS, 'MOCHI_%s.png' % name)
    if not os.path.exists(p):
        print(u'  %s が無い。とばした' % os.path.basename(p))
        return None
    return Image.open(p).convert('RGBA')


def grid(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    for r in range(rows):
        for c in range(cols):
            yield im.crop((c * w, r * h, c * w + w, r * h + h))


def bounds(cell):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    if not len(xs):
        return None
    return xs.min(), xs.max(), ys.min(), ys.max()


def crop(cell, box):
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (max(1, x1 - x0), max(1, y1 - y0)), (0, 0, 0, 0))
    src = cell.crop((max(0, x0), max(0, y0),
                     min(cell.width, x1), min(cell.height, y1)))
    pad.paste(src, (max(0, -x0), max(0, -y0)))
    return pad


def save(im, name):
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    return os.path.getsize(p) / 1024.


def cut_feet(sheet_name, names, size, title, cells_used=None):
    u"""足もと（いちばん下の点）をそろえて、おなじ箱で切る"""
    im = sheet(sheet_name)
    if im is None:
        return
    print(title)
    cells = list(grid(im, 2, 2))
    use = list(range(len(names))) if cells_used is None else cells_used
    bs = [bounds(cells[i]) for i in use]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.06)
    foot = int(box * FOOT)
    rows_out = []
    for k, name in zip(use, names):
        cell, b = cells[k], bounds(cells[k])
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        bottom = y1 + foot
        out = crop(cell, (cx - box // 2, bottom - box, cx - box // 2 + box, bottom))
        out = out.resize((size, size), Image.LANCZOS)
        kb = save(out, name)
        rows_out.append((name, b[1] - b[0] + 1, b[3] - b[2] + 1, bounds(out), kb))

    # 入れかわって使うので、目で見ても分からない。数字で確かめる
    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    got = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        got.add(nb[3])
    if len(got) == 1:
        print(u'  → 下の端が %dpx でそろった' % list(got)[0])
    else:
        print(u'  → 下の端がそろっていない: %s（1〜2pxなら丸めのぶん）' % sorted(got))
    print(u'')


def cut_specks():
    u"""飛び散るもちの粒だけは別物。自分の形のまま切る"""
    im = sheet('USU')
    if im is None:
        return
    cell = list(grid(im, 2, 2))[3]
    b = bounds(cell)
    if b is None:
        print(u'  粒のコマが空。シートを見なおすこと')
        return
    x0, x1, y0, y1 = b
    pad = int(max(x1 - x0, y1 - y0) * 0.04)
    out = crop(cell, (x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1))
    h = int(round(SPECKS_W * out.height / float(out.width)))
    out = out.resize((SPECKS_W, h), Image.LANCZOS)
    kb = save(out, 'specks')
    print(u'もちの粒  %dx%d  %.0fKB' % (SPECKS_W, h, kb))
    print(u'')


def do_bg():
    im = sheet('BG')
    if im is None:
        return
    print(u'背景')
    d = os.path.dirname(BG_OUT)
    if not os.path.isdir(d):
        os.makedirs(d)
    im.convert('RGB').save(BG_OUT, 'WEBP', quality=86, method=6)
    print(u'  bg/mochi %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_feet('AFUWA', ['afuwa_up', 'afuwa_down', 'afuwa_flip', 'afuwa_oops'],
             AFUWA_SIZE, u'アフワ4コマ（足もとをそろえる）')
    cut_feet('USU', ['usu_rough', 'usu_soft', 'usu_done'],
             USU_SIZE, u'臼3コマ（臼の下をそろえる）', cells_used=[0, 1, 2])
    cut_specks()
    do_bg()
