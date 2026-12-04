# -*- coding: utf-8 -*-
u"""アフロめいろのシートを切って images/meiro/ に入れる。

    python _art/meiro/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ6コマ … **足もと**をそろえて、6コマおなじ箱で切る。
      迷路の中で、向きと口の開け閉めが1秒に何回も入れかわる。
      大きさや高さが変わると、通路の中で1頭だけ跳ねて見える。
      左向きは切らない（code で右向きを左右反転して使う）。

  鬼4頭 … おなじく足もと。4頭が1つの通路にならぶので、
      1頭だけ大きい・低いと、すぐ分かる。

  背景 … たて長のまま images/bg/meiro.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/meiro/sheets/MEIRO_ICON.png images/icon/meiro.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'meiro', 'sheets')
OUT = os.path.join(ROOT, 'images', 'meiro')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'meiro.webp')

ALPHA = 32
SIZE = 128
FOOT = 0.035        # 足もとの下に残すあき（箱に対する割合）


def sheet(name):
    p = os.path.join(SHEETS, 'MEIRO_%s.png' % name)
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


def cut_set(sheet_name, cols, rows, names, prefix, label):
    u"""足もとをそろえて、おなじ箱で切る"""
    im = sheet(sheet_name)
    if im is None:
        return
    print(label)
    cells = list(grid(im, cols, rows))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    # 箱は、いちばん大きいコマが入る大きさ。全コマ共通
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.06)
    foot = int(box * FOOT)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        bottom = y1 + foot                      # 足もと＋あきが箱の下
        out = crop(cell, (cx - box // 2, bottom - box, cx - box // 2 + box, bottom))
        out = out.resize((SIZE, SIZE), Image.LANCZOS)
        kb = save(out, prefix + name)
        nb = bounds(out)
        rows_out.append((prefix + name, b[1] - b[0] + 1, b[3] - b[2] + 1, nb, kb))

    # 入れかわって使うので、目で見ても分からない。数字で確かめる
    print(u'  %-14s %-12s %-22s %s' % (u'名前', u'シートの中身', u'出した絵 x0,x1,y0,y1', u'大きさ'))
    feet = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-14s %4dx%-7d (%2d,%2d,%2d,%2d)%10s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        feet.add(nb[3])
    if len(feet) == 1:
        print(u'  → 足もとが %dpx でそろった\n' % list(feet)[0])
    else:
        print(u'  → 足もとがそろっていない: %s（1pxなら丸めのぶん）\n' % sorted(feet))


def do_bg():
    im = sheet('BG')
    if im is None:
        return
    print(u'背景')
    im.convert('RGB').save(BG_OUT, 'WEBP', quality=86, method=6)
    print(u'  bg/meiro %dx%d  %.0fKB\n' % (im.width, im.height,
                                           os.path.getsize(BG_OUT) / 1024.))


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    # 並びは指示書のとおり（左上から右へ、行ごと）
    cut_set('AFUWA', 3, 2, ['r1', 'r2', 'u1', 'u2', 'd1', 'd2'], 'afuwa_',
            u'アフワ6コマ（足もとをそろえる。左向きは code で反転）')
    cut_set('ONI', 2, 2, ['kuro', 'buruma', 'yancha', 'ginma'], 'oni_',
            u'鬼4頭（足もとをそろえる）')
    do_bg()
