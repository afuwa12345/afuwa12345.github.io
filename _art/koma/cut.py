# -*- coding: utf-8 -*-
u"""アフロこままわしのシートを切って images/koma/ に入れる。

    python _art/koma/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  アフワ4コマ … **足もと**をそろえて、おなじ箱で切る。
      **⚠ 「いちばん下の不透明な点」で合わせてはいけない。**
      1コマめは独楽とひもを足より下に持っていて、そこで合わせると
      そのコマだけアフワが浮き上がる。
      **体のまん中あたりの列だけを見て下端を取る**と、小物にだまされない。
      （はねつきで羽子板に同じ目にあった）

  独楽4つ … **4つまとめて1つの箱**で、**まん中**をそろえて切る。
      足もとで合わせてはいけない。かたむいたコマは先が横へ逃げるので、
      下で合わせると、かたむいた瞬間に独楽が跳ねて見える。
      大きさも箱で固定する。自分の bbox で切ると、かたむいたコマだけ
      横に広くなって、回っている最中に太ったり痩せたりして見える。

  小物4つ … 入れかわらない別々の物なので、自分の形のまま切る。

  背景 … たて長のまま images/bg/koma.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/koma/sheets/KOMA_ICON.png images/icon/koma.webp
"""
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'koma', 'sheets')
OUT = os.path.join(ROOT, 'images', 'koma')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'koma.webp')

ALPHA = 32
CHAR_H = 260        # 画面では 110〜140px。倍で持っておく
FOOT = 0.03         # 足もとの下に残すあき（箱のたてに対する割合）
BODY = 40           # 体とみなす幅の半分（px）。独楽とひもを外すため
TOP_H = 200         # 独楽の高さ（そろえる）
ITEM_W = {'ring': 260, 'dust': 220, 'spark': 200, 'himo': 220}


def sheet(name):
    p = os.path.join(SHEETS, 'KOMA_%s.png' % name)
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
    return int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())


def foot_of(cell):
    u"""**足もとの y。** いちばん下の点ではなく、体の下端を取る。

    不透明が一番多い列（＝体の芯）のまわり BODY px だけを見る。
    独楽やひもは細くて外へ張り出しているので、この帯から外れる。
    """
    m = mask(cell)
    col = m.sum(axis=0)
    cx = int(np.argmax(col))
    band = m[:, max(0, cx - BODY):cx + BODY]
    ys = np.where(band.any(axis=1))[0]
    if not len(ys):
        return None
    return int(ys.min()), int(ys.max()), cx


def core_of(cell):
    u"""**独楽の本体**のまん中。bbox のまん中ではない。

    回っているコマには白い線や土煙が片側にだけ付いていて、
    bbox のまん中はそっちへ引っぱられる。**入れかわった瞬間に
    独楽が横へ跳ねて見える。**
    本体は中身の詰まった固まりなので、不透明な点が濃い列・行だけを
    拾えば、細い線は落ちる。
    """
    m = mask(cell)
    col = m.sum(axis=0)
    row = m.sum(axis=1)
    cs = np.where(col >= col.max() * 0.25)[0]
    rs = np.where(row >= row.max() * 0.25)[0]
    if not len(cs) or not len(rs):
        return None
    return (int(cs.min()), int(cs.max()), int(rs.min()), int(rs.max()))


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
    u"""アフワ4コマ。足もとをそろえて、おなじ箱で切る"""
    names = ['wind', 'throw', 'watch', 'sad']
    im = sheet('AFUWA')
    if im is None:
        return
    data = []
    for name, cell in zip(names, grid(im, 2, 2)):
        b, f = bounds(cell), foot_of(cell)
        if b is None or f is None:
            print(u'  空のコマがある。シートを見なおすこと')
            return
        data.append((name, cell, b, f))

    need_h = max(f[1] - f[0] + 1 for _, _, _, f in data)
    need_w = max(b[1] - b[0] + 1 for _, _, b, _ in data)
    box_h = int(need_h * 1.06)
    box_w = int(need_w * 1.06)
    foot = int(box_h * FOOT)
    out_w = int(round(CHAR_H * box_w / float(box_h)))
    print(u'アフワ4コマ（足もとをそろえて、おなじ箱）')
    print(u'  箱 %dx%d → 書き出し %dx%d' % (box_w, box_h, out_w, CHAR_H))

    rows = []
    for name, cell, b, f in data:
        top, bottom, cx = f
        mx = (b[0] + b[1]) // 2
        base = bottom + foot
        out = crop(cell, (mx - box_w // 2, base - box_h,
                          mx - box_w // 2 + box_w, base))
        out = out.resize((out_w, CHAR_H), Image.LANCZOS)
        kb = save(out, name)
        rows.append((name, bottom, f[1] - f[0] + 1, foot_of(out)[1], kb))

    print(u'  %-10s %-10s %-10s %-12s %s'
          % (u'名前', u'元の足もと', u'元の体たて', u'出した足もと', u'大きさ'))
    got = set()
    for name, ob, oh, nb, kb in rows:
        print(u'  %-10s %8d %10d %12d %8.0fKB' % (name, ob, oh, nb, kb))
        got.add(nb)
    if (max(got) - min(got)) <= 2:
        print(u'  → 足もとが %s でそろった（2px以内）' % sorted(got))
    else:
        print(u'  → **足もとがそろっていない: %s。** 見なおすこと' % sorted(got))
    hs = [oh for _, _, oh, _, _ in rows]
    print(u'  → 体のたては %d〜%d（差 %.1f%%）' % (min(hs), max(hs),
                                            (max(hs) - min(hs)) * 100.0 / max(hs)))
    print(u'')


def cut_tops():
    u"""独楽4つ。**まん中**をそろえて、4つまとめて1つの箱で切る"""
    names = ['still', 'spin', 'tilt', 'gold']
    im = sheet('TOP')
    if im is None:
        return
    data = []
    for name, cell in zip(names, grid(im, 2, 2)):
        b, c = bounds(cell), core_of(cell)
        if b is None or c is None:
            print(u'  空のコマがある。シートを見なおすこと')
            return
        data.append((name, cell, b, c))

    # 箱の大きさは bbox ぜんぶが入るように（線や土煙も見せたい）、
    # 置く場所は**本体のまん中**に合わせる
    need_w = max(b[1] - b[0] + 1 for _, _, b, _ in data)
    need_h = max(b[3] - b[2] + 1 for _, _, b, _ in data)
    box_w = int(need_w * 1.08)
    box_h = int(need_h * 1.08)
    out_w = int(round(TOP_H * box_w / float(box_h)))
    print(u'独楽4つ（まん中をそろえて、4つまとめて1つの箱）')
    print(u'  箱 %dx%d → 書き出し %dx%d' % (box_w, box_h, out_w, TOP_H))

    rows = []
    for name, cell, b, c in data:
        mx = (c[0] + c[1]) // 2          # **本体**のまん中。bbox ではない
        my = (c[2] + c[3]) // 2
        out = crop(cell, (mx - box_w // 2, my - box_h // 2,
                          mx - box_w // 2 + box_w, my - box_h // 2 + box_h))
        out = out.resize((out_w, TOP_H), Image.LANCZOS)
        kb = save(out, 'top_' + name)
        nc = core_of(out)
        rows.append((name, c[1] - c[0] + 1, c[3] - c[2] + 1,
                     (nc[0] + nc[1]) // 2, (nc[2] + nc[3]) // 2, kb))

    print(u'  %-8s %-9s %-9s %-11s %-11s %s'
          % (u'名前', u'本体はば', u'本体たて', u'出したx中心', u'出したy中心', u'大きさ'))
    for name, w, h, nx, ny, kb in rows:
        print(u'  %-8s %7d %9d %11d %11d %8.0fKB' % (name, w, h, nx, ny, kb))
    ws = [w for _, w, _, _, _, _ in rows]
    hs = [h for _, _, h, _, _, _ in rows]
    xs = [nx for _, _, _, nx, _, _ in rows]
    ys = [ny for _, _, _, _, ny, _ in rows]
    print(u'  → 本体のはばは %d〜%d（差 %.1f%%）、たては %d〜%d（差 %.1f%%）'
          % (min(ws), max(ws), (max(ws) - min(ws)) * 100.0 / max(ws),
             min(hs), max(hs), (max(hs) - min(hs)) * 100.0 / max(hs)))
    if (max(xs) - min(xs)) <= 4 and (max(ys) - min(ys)) <= 4:
        print(u'  → まん中が x%s y%s でそろった（4px以内）'
              % (sorted(set(xs)), sorted(set(ys))))
    else:
        print(u'  → **まん中がそろっていない: x%s y%s。** 見なおすこと'
              % (sorted(set(xs)), sorted(set(ys))))
    print(u'  → 書き出しは4つとも %dx%d。入れかわっても大きさは変わらない'
          % (out_w, TOP_H))
    print(u'')


def cut_items():
    u"""小物は入れかわらない。自分の形のまま切る"""
    names = ['ring', 'dust', 'spark', 'himo']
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
    print(u'  bg/koma %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    a = np.asarray(im.convert('RGB'))
    mid = a[im.height // 3:im.height * 2 // 3, im.width // 4:im.width * 3 // 4]
    c = mid.reshape(-1, 3).mean(axis=0).astype(int)
    print(u'  まん中の床の色 rgb(%d,%d,%d)。盤やHUDの色はこれに合わせる'
          % (c[0], c[1], c[2]))
    print(u'')


if __name__ == '__main__':
    cut_afuwa()
    cut_tops()
    cut_items()
    do_bg()
