# -*- coding: utf-8 -*-
u"""アフロばくだんのシートを切って images/bakudan/ に入れる。

    python _art/bakudan/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワの顔4コマ … **頭のてっぺん**をそろえて、4コマおなじ箱で切る。
      盤の上に出しっぱなしで、掘るたびに入れかわる。高さが変わると
      顔だけ跳ねて見える。足もとではなく頭でそろえるのは、
      胸から上しか描いていないので下のふちが絵によって違うから。

  小物4つ … 中身の**外わく**をそろえて、おなじ箱のまんなかに置く。
      ばくだんと旗が1つの盤に同時にならぶので、片方だけ大きいと目立つ。

  背景 … たて長のまま images/bg/bakudan.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/bakudan/sheets/BAKUDAN_ICON.png images/icon/bakudan.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'bakudan', 'sheets')
OUT = os.path.join(ROOT, 'images', 'bakudan')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'bakudan.webp')

ALPHA = 32
FACE_SIZE = 176     # 盤の上にわりと大きく出す
ITEM_SIZE = 96      # 1マス34pxの中に入る。高精細のぶんだけ大きく持つ
HEAD = 0.05         # 頭のてっぺんの上に残すあき（箱に対する割合）


def sheet(name):
    p = os.path.join(SHEETS, 'BAKUDAN_%s.png' % name)
    if not os.path.exists(p):
        print(u'  %s が無い。とばした' % os.path.basename(p))
        return None
    return Image.open(p).convert('RGBA')


def grid(im, cols, rows):
    u"""左上から右へ、行ごとに返す"""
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


def report(rows_out, key, label):
    u"""入れかわって使うので、目で見ても分からない。数字で確かめる"""
    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    got = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        got.add(nb[key])
    if len(got) == 1:
        print(u'  → %s が %dpx でそろった' % (label, list(got)[0]))
    else:
        print(u'  → %s がそろっていない: %s（1pxなら丸めのぶん）'
              % (label, sorted(got)))
    print(u'')


def cut_faces():
    u"""頭のてっぺんをそろえて、おなじ箱で切る"""
    im = sheet('FACE')
    if im is None:
        return
    print(u'アフワの顔4コマ（頭のてっぺんをそろえる）')
    names = ['calm', 'happy', 'nervous', 'blasted']
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.06)
    head = int(box * HEAD)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        top = y0 - head                      # 頭のてっぺん＋あきが箱の上
        out = crop(cell, (cx - box // 2, top, cx - box // 2 + box, top + box))
        out = out.resize((FACE_SIZE, FACE_SIZE), Image.LANCZOS)
        kb = save(out, 'face_' + name)
        rows_out.append(('face_' + name, b[1] - b[0] + 1, b[3] - b[2] + 1,
                         bounds(out), kb))
    report(rows_out, 2, u'頭のてっぺん')


def cut_items():
    u"""外わくをそろえて、おなじ箱のまんなかに置く"""
    im = sheet('ITEM')
    if im is None:
        return
    print(u'小物4つ（大きさをそろえて、まんなかに置く）')
    names = ['bomb', 'flag', 'carrot', 'boom']
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.06)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        out = crop(cell, (cx - box // 2, cy - box // 2,
                          cx - box // 2 + box, cy - box // 2 + box))
        out = out.resize((ITEM_SIZE, ITEM_SIZE), Image.LANCZOS)
        kb = save(out, 'i_' + name)
        rows_out.append(('i_' + name, b[1] - b[0] + 1, b[3] - b[2] + 1,
                         bounds(out), kb))
    # まんなかに置いたので、左右のあきが同じかを見る
    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        print(u'       あき 左%d 右%d 上%d 下%d'
              % (nb[0], ITEM_SIZE - 1 - nb[1], nb[2], ITEM_SIZE - 1 - nb[3]))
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
    print(u'  bg/bakudan %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_faces()
    cut_items()
    do_bg()
