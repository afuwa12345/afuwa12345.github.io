# -*- coding: utf-8 -*-
u"""アフロおどりのシートを切って images/odori/ に入れる。

    python _art/odori/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  踊るアフワ6コマ … **足もと**をそろえて、6コマおなじ箱で切る。
      拍ごとに入れかわるので、足の高さが変わると、踊りではなく
      上下に跳ねているように見える。
      ジャンプのコマだけは、足が浮いた絵のまま足もとをそろえる。
      いちばん下の点がそろうので、体はすこし持ち上がって見える。
      それが「跳ねた」に見えるので、これでいい。

  音ぷ4色 … 中身の**外わく**をそろえて、おなじ箱のまんなかに置く。
      4つが同じ列に並んで落ちてくるので、1つだけ大きいと目立つ。
      Codex から「外形に1pxの差がある」と報告があったぶんも、
      ここでそろう。

  背景 … たて長のまま images/bg/odori.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/odori/sheets/ODORI_ICON.png images/icon/odori.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'odori', 'sheets')
OUT = os.path.join(ROOT, 'images', 'odori')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'odori.webp')

ALPHA = 32
FACE_SIZE = 240     # 画面の高さの4割くらいで出す
NOTE_SIZE = 96      # 1列90pxの中に入る。高精細のぶんだけ大きく持つ
FOOT = 0.03         # 足もとの下に残すあき（箱に対する割合）


def sheet(name):
    p = os.path.join(SHEETS, 'ODORI_%s.png' % name)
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


def cut_afuwa():
    u"""足もとをそろえて、おなじ箱で切る"""
    im = sheet('AFUWA')
    if im is None:
        return
    print(u'踊るアフワ6コマ（足もとをそろえる）')
    names = ['beat_a', 'beat_b', 'clap', 'spin', 'jump', 'miss']
    cells = list(grid(im, 3, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.06)
    foot = int(box * FOOT)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        bottom = y1 + foot                   # 足もと＋あきが箱の下
        out = crop(cell, (cx - box // 2, bottom - box, cx - box // 2 + box, bottom))
        out = out.resize((FACE_SIZE, FACE_SIZE), Image.LANCZOS)
        kb = save(out, 'afuwa_' + name)
        rows_out.append(('afuwa_' + name, b[1] - b[0] + 1, b[3] - b[2] + 1,
                         bounds(out), kb))

    # 入れかわって使うので、目で見ても分からない。数字で確かめる
    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    got = set()
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        got.add(nb[3])
    if len(got) == 1:
        print(u'  → 足もとが %dpx でそろった' % list(got)[0])
    else:
        print(u'  → 足もとがそろっていない: %s（1〜2pxなら丸めのぶん）' % sorted(got))
    print(u'')


def cut_notes():
    u"""外わくをそろえて、おなじ箱のまんなかに置く"""
    im = sheet('NOTE')
    if im is None:
        return
    print(u'音ぷ4色（大きさをそろえて、まんなかに置く）')
    names = ['n_orange', 'n_pink', 'n_blue', 'n_green']
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(need * 1.04)
    rows_out = []
    for name, cell, b in zip(names, cells, bs):
        x0, x1, y0, y1 = b
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        out = crop(cell, (cx - box // 2, cy - box // 2,
                          cx - box // 2 + box, cy - box // 2 + box))
        out = out.resize((NOTE_SIZE, NOTE_SIZE), Image.LANCZOS)
        kb = save(out, name)
        rows_out.append((name, b[1] - b[0] + 1, b[3] - b[2] + 1, bounds(out), kb))

    print(u'  %-16s %-13s %-24s %s' % (u'名前', u'シートの中身',
                                       u'出した絵 x0,x1,y0,y1', u'大きさ'))
    for name, w, h, nb, kb in rows_out:
        print(u'  %-16s %4dx%-8d (%3d,%3d,%3d,%3d)%6s %.0fKB'
              % (name, w, h, nb[0], nb[1], nb[2], nb[3], '', kb))
        print(u'       あき 左%d 右%d 上%d 下%d'
              % (nb[0], NOTE_SIZE - 1 - nb[1], nb[2], NOTE_SIZE - 1 - nb[3]))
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
    print(u'  bg/odori %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_afuwa()
    cut_notes()
    do_bg()
