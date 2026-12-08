# -*- coding: utf-8 -*-
u"""アフロとばしのシートを切って images/tobashi/ に入れる。

    python _art/tobashi/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ4コマ … **中身のまんなか**をそろえて、4コマおなじ箱で切る。
      空を飛ぶので、足もとは合わせない（おどりとはここが逆）。
      飛んでいる間ずっと同じ札の中で絵だけ入れかわるので、
      まんなかがずれると、当たってもいないのに体が跳ねて見える。

  的4つ … 中身の**外わく**をそろえて、おなじ箱のまんなかに置く。
      4つは同じ大きさの的として並ぶ。1つだけ大きいと、そこしか狙われない。
      Codex から「2回作りなおしても外形がそろっていない」と報告があった
      ぶんも、ここでそろう。

  背景 … たて長のまま images/bg/tobashi.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/tobashi/sheets/TOBASHI_ICON.png images/icon/tobashi.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'tobashi', 'sheets')
OUT = os.path.join(ROOT, 'images', 'tobashi')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'tobashi.webp')

ALPHA = 32
AFUWA_SIZE = 224    # 画面では 80〜110px。倍で持っておく
ITEM_SIZE = 176     # 画面では 70〜90px


def sheet(name):
    p = os.path.join(SHEETS, 'TOBASHI_%s.png' % name)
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


def cut_grid(sheet_name, names, size, pad, title):
    u"""2x2 を、中身のまんなかをそろえて同じ箱で切る"""
    im = sheet(sheet_name)
    if im is None:
        return
    print(title)
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * pad)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        out = crop(cell, (cx - box // 2, cy - box // 2,
                          cx - box // 2 + box, cy - box // 2 + box))
        out = out.resize((size, size), Image.LANCZOS)
        kb = save(out, name)
        rows_out.append((name, b[1] - b[0] + 1, b[3] - b[2] + 1, bounds(out), kb))

    # 入れかわって使うので、目で見ても分からない。数字で確かめる
    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    mids = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        mids.add(((nb[0] + nb[1]) // 2, (nb[2] + nb[3]) // 2))
    if len(mids) == 1:
        print(u'  → まんなかが %s でそろった' % (list(mids)[0],))
    else:
        print(u'  → まんなかの差: %s（1〜2pxなら丸めのぶん）' % sorted(mids))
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
    print(u'  bg/tobashi %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_grid('AFUWA', ['afuwa_ready', 'afuwa_fly', 'afuwa_bonk', 'afuwa_cheer'],
             AFUWA_SIZE, 1.06, u'アフワ4コマ（まんなかをそろえる）')
    cut_grid('ITEM', ['mark', 'carrot', 'balloon', 'spring'],
             ITEM_SIZE, 1.06, u'的4つ（大きさをそろえて、まんなかに置く）')
    do_bg()
