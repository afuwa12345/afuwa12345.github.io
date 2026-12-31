# -*- coding: utf-8 -*-
u"""アフロはねつきのシートを切って images/hanetsuki/ に入れる。

    python _art/hanetsuki/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ4コマ・ブルマ4コマ … **足もと**をそろえて、おなじ箱で切る。
      しかも **2人まとめて1つの箱**にする。上下に向かいあわせるので、
      べつべつの箱で切ると、どちらかが大きく出て不公平に見える。

  **⚠ 「いちばん下の不透明な点」で合わせてはいけない。**
      ブルマの「打つ」「まけた」は羽子板が足より下へ出ていて
      （シートの実測で y=475・481。足もとは459）、そこで合わせると
      そのコマだけブルマが浮き上がる。
      **体のまん中あたりの列だけを見て下端を取る**と、羽子板にだまされない。

  小物4つ … 入れかわらない別々の物なので、自分の形のまま切る。

  背景 … たて長のまま images/bg/hanetsuki.webp へ。

負けたときに顔へ塗る墨は描かせていない。images/kakizome/blot.webp を使いまわす。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/hanetsuki/sheets/HANE_ICON.png images/icon/hanetsuki.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'hanetsuki', 'sheets')
OUT = os.path.join(ROOT, 'images', 'hanetsuki')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'hanetsuki.webp')

ALPHA = 32
CHAR_H = 260        # 画面では 110〜140px。倍で持っておく
FOOT = 0.03         # 足もとの下に残すあき（箱のたてに対する割合）
BODY = 40           # 体とみなす幅の半分（px）。羽子板を外すため
ITEM_W = {'hane': 150, 'gold': 150, 'ita': 160, 'pow': 260}


def sheet(name):
    p = os.path.join(SHEETS, 'HANE_%s.png' % name)
    if not os.path.exists(p):
        print(u'  %s が無い。とばした' % os.path.basename(p))
        return None
    return Image.open(p).convert('RGBA')


def grid(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    for r in range(rows):
        for c in range(cols):
            yield im.crop((c * w, r * h, c * w + w, r * h + h))


def mask(cell):
    return np.asarray(cell)[:, :, 3] >= ALPHA


def bounds(cell):
    m = mask(cell)
    ys, xs = np.where(m)
    if not len(xs):
        return None
    return xs.min(), xs.max(), ys.min(), ys.max()


def foot_of(cell):
    u"""**足もとの y。** いちばん下の点ではなく、体の下端を取る。

    不透明が一番多い列（＝体の芯）のまわり BODY px だけを見る。
    羽子板は細くて外へ張り出しているので、この帯から外れる。
    """
    m = mask(cell)
    col = m.sum(axis=0)
    cx = int(np.argmax(col))
    band = m[:, max(0, cx - BODY):cx + BODY]
    ys = np.where(band.any(axis=1))[0]
    if not len(ys):
        return None
    return int(ys.min()), int(ys.max()), cx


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


def cut_two():
    u"""アフワとブルマを、**2人まとめて1つの箱**で切る"""
    jobs = [
        ('AFUWA', 'afuwa', ['ready', 'hit', 'miss', 'win']),
        ('BURUMA', 'buruma', ['ready', 'hit', 'miss', 'lose'])
    ]
    data = []
    for sheet_name, pre, names in jobs:
        im = sheet(sheet_name)
        if im is None:
            return
        for name, cell in zip(names, grid(im, 2, 2)):
            b = bounds(cell)
            f = foot_of(cell)
            if b is None or f is None:
                print(u'  空のコマがある。シートを見なおすこと')
                return
            data.append((pre, name, cell, b, f))

    # 箱は8コマぜんぶに合わせる。たては「体の上」から「足もと」まで
    need_h = max(f[1] - f[0] + 1 for _, _, _, _, f in data)
    need_w = max(b[1] - b[0] + 1 for _, _, _, b, _ in data)
    box_h = int(need_h * 1.06)
    box_w = int(need_w * 1.06)
    foot = int(box_h * FOOT)
    out_w = int(round(CHAR_H * box_w / float(box_h)))
    print(u'アフワ・ブルマ（足もとをそろえて、2人まとめて1つの箱）')
    print(u'  箱 %dx%d → 書き出し %dx%d' % (box_w, box_h, out_w, CHAR_H))

    rows_out = []
    for pre, name, cell, b, f in data:
        top, bottom, cx = f
        # 横はコマぜんぶの中心（羽子板ごと入れたいので bounds のほう）
        mx = (b[0] + b[1]) // 2
        base = bottom + foot
        out = crop(cell, (mx - box_w // 2, base - box_h,
                          mx - box_w // 2 + box_w, base))
        out = out.resize((out_w, CHAR_H), Image.LANCZOS)
        kb = save(out, pre + '_' + name)
        nf = foot_of(out)
        rows_out.append((pre + '_' + name, bottom, f[1] - f[0] + 1, nf[1], kb))

    print(u'  %-16s %-10s %-10s %-12s %s'
          % (u'名前', u'元の足もと', u'元の体たて', u'出した足もと', u'大きさ'))
    got = set()
    for name, ob, oh, nb, kb in rows_out:
        print(u'  %-16s %8d %10d %12d %8.0fKB' % (name, ob, oh, nb, kb))
        got.add(nb)
    if (max(got) - min(got)) <= 2:
        print(u'  → 足もとが %s でそろった（2px以内）' % sorted(got))
    else:
        print(u'  → **足もとがそろっていない: %s。** 見なおすこと' % sorted(got))
    hs = [oh for _, _, oh, _, _ in rows_out]
    print(u'  → 体のたては %d〜%d（差 %.1f%%）。'
          % (min(hs), max(hs), (max(hs) - min(hs)) * 100.0 / max(hs)))
    print(u'')


def cut_items():
    u"""小物は入れかわらない。自分の形のまま切る"""
    names = ['hane', 'gold', 'ita', 'pow']
    im = sheet('ITEM')
    if im is None:
        return
    print(u'小物4つ（自分の形のまま）')
    for name, cell in zip(names, grid(im, 2, 2)):
        b = bounds(cell)
        if b is None:
            print(u'  %s のコマが空。とばした' % name)
            continue
        x0, x1, y0, y1 = b
        pad = int(max(x1 - x0, y1 - y0) * 0.04)
        out = crop(cell, (x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1))
        w = ITEM_W[name]
        h = int(round(w * out.height / float(out.width)))
        out = out.resize((w, h), Image.LANCZOS)
        kb = save(out, name)
        print(u'  %-6s %4dx%-5d %.0fKB' % (name, w, h, kb))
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
    print(u'  bg/hanetsuki %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    a = np.asarray(im.convert('RGB'))
    row = a[int(a.shape[0] * 0.55)]
    print(u'  まん中の砂の色 rgb(%d,%d,%d)'
          % (row[:, 0].mean(), row[:, 1].mean(), row[:, 2].mean()))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_two()
    cut_items()
    do_bg()
