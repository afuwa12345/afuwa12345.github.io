# -*- coding: utf-8 -*-
u"""アフロかきぞめのシートを切って images/kakizome/ に入れる。

    python _art/kakizome/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ4コマ … **お尻（いちばん下の点）**をそろえて、4コマおなじ箱で切る。
      構える→書く→はねる→墨だらけ、と入れかわるので、座る高さが
      変わるとアフワが跳ねて見える。
      **ただし筆の向きが4コマで違うので、はばは実測でいちばん広い
      コマに合わせる。** 箱を正方形にすると、横に出た筆が切れる。

  墨まわり4つ … 入れかわらない別々の物なので、自分の形のまま切る。

  背景 … たて長のまま images/bg/kakizome.webp へ。

半紙と字は切らない。コードで描く（白い四角は機種で色がずれる。
字の線はなぞる判定に使うデータなので、絵にすると二重になる）。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/kakizome/sheets/KAKI_ICON.png images/icon/kakizome.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'kakizome', 'sheets')
OUT = os.path.join(ROOT, 'images', 'kakizome')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'kakizome.webp')

ALPHA = 32
AFUWA_H = 260       # 画面では 110〜140px。倍で持っておく
FOOT = 0.03         # お尻の下に残すあき（箱のたてに対する割合）
SUMI_W = {'blot': 180, 'maru': 300, 'stone': 240, 'seal': 170}


def sheet(name):
    p = os.path.join(SHEETS, 'KAKI_%s.png' % name)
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


def cut_afuwa():
    u"""お尻をそろえて、4コマおなじ箱で切る。箱は正方形にしない"""
    names = ['ready', 'write', 'flick', 'splat']
    im = sheet('AFUWA')
    if im is None:
        return
    print(u'アフワ4コマ（お尻をそろえる）')
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return

    # たては4コマでそろっているはず。はばは筆の向きでばらつく
    need_h = max(b[3] - b[2] + 1 for b in bs)
    need_w = max(b[1] - b[0] + 1 for b in bs)
    box_h = int(need_h * 1.06)
    box_w = int(need_w * 1.10)      # 横に出た筆が切れないよう少し広め
    foot = int(box_h * FOOT)
    out_w = int(round(AFUWA_H * box_w / float(box_h)))
    print(u'  箱 %dx%d → 書き出し %dx%d' % (box_w, box_h, out_w, AFUWA_H))

    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        bottom = y1 + foot
        out = crop(cell, (cx - box_w // 2, bottom - box_h,
                          cx - box_w // 2 + box_w, bottom))
        out = out.resize((out_w, AFUWA_H), Image.LANCZOS)
        kb = save(out, 'afuwa_' + name)
        rows_out.append((name, b[1] - b[0] + 1, b[3] - b[2] + 1, bounds(out), kb))

    # 入れかわって使うので、目で見ても分からない。数字で確かめる
    print(u'  %-10s %-14s %-26s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    got = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-10s %4dx%-9d (%3d,%3d,%3d,%3d)%4s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        got.add(nb[3])
    if len(got) <= 2 and (max(got) - min(got)) <= 2:
        print(u'  → 下の端が %s でそろった' % sorted(got))
    else:
        print(u'  → **下の端がそろっていない: %s。** シートを見なおすこと'
              % sorted(got))
    print(u'')


def cut_sumi():
    u"""墨まわりは入れかわらない。自分の形のまま切る"""
    names = ['blot', 'maru', 'stone', 'seal']
    im = sheet('SUMI')
    if im is None:
        return
    print(u'墨まわり4つ（自分の形のまま）')
    for name, cell in zip(names, grid(im, 2, 2)):
        b = bounds(cell)
        if b is None:
            print(u'  %s のコマが空。とばした' % name)
            continue
        x0, x1, y0, y1 = b
        pad = int(max(x1 - x0, y1 - y0) * 0.04)
        out = crop(cell, (x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1))
        w = SUMI_W[name]
        h = int(round(w * out.height / float(out.width)))
        out = out.resize((w, h), Image.LANCZOS)
        kb = save(out, name)
        print(u'  %-7s %4dx%-5d %.0fKB' % (name, w, h, kb))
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
    print(u'  bg/kakizome %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    # 畳の色をひろう（半紙のまわりの影や、はみ出した墨の色を合わせるため）
    a = np.asarray(im.convert('RGB'))
    for label, fy in ((u'まんなか', 0.60), (u'下のほう', 0.90)):
        row = a[int(a.shape[0] * fy)]
        print(u'  畳の色（%s） rgb(%d,%d,%d)'
              % (label, row[:, 0].mean(), row[:, 1].mean(), row[:, 2].mean()))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_afuwa()
    cut_sumi()
    do_bg()
