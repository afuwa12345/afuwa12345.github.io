# -*- coding: utf-8 -*-
u"""アフロふくわらいのシートを切って images/fukuwarai/ に入れる。

    python _art/fukuwarai/cut.py

`split4.py` は使わない。パーツは 3x2（横3・縦2）。

どこを合わせるか:

  顔 … 1枚きり。まわりの透明なところだけ詰める。
      **顔の中の「肌の色の部分」の位置も測って出す。**
      パーツの正解の場所を、この数字から決めるため。

  パーツ6個 … **そろえない。** それぞれ自分の形のまま切る。
      大きさが違うのが正しい（目とはな口が同じ箱に入ったら困る）。
      画面に出すときの大きさは、ゲーム側で「顔のはばの何%」と決める。
      だから、ここでは原寸のまま出しておく。

  背景 … たて長のまま images/bg/fukuwarai.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/fukuwarai/sheets/FUKUWARAI_ICON.png images/icon/fukuwarai.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'fukuwarai', 'sheets')
OUT = os.path.join(ROOT, 'images', 'fukuwarai')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'fukuwarai.webp')

ALPHA = 32
FACE_W = 640        # 画面では 300〜360px。倍で持っておく
PART_MAX = 420      # パーツの長いほうの上限

#            セル, 出す名前,     画面のどちら側に置くか
PARTS = [(0, 'eye_left'),       # シートの1マスめ＝キャラの右目＝見る人の左
         (1, 'eye_right'),
         (2, 'brow_left'),
         (3, 'brow_right'),
         (4, 'muzzle'),
         (5, 'blush')]


def sheet(name):
    p = os.path.join(SHEETS, 'FUKUWARAI_%s.png' % name)
    if not os.path.exists(p):
        print(u'  %s が無い。とばした' % os.path.basename(p))
        return None
    return Image.open(p).convert('RGBA')


def bounds(im):
    a = np.asarray(im)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    if not len(xs):
        return None
    return xs.min(), xs.max(), ys.min(), ys.max()


def save(im, name):
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    return os.path.getsize(p) / 1024.


def cut_face():
    im = sheet('FACE')
    if im is None:
        return
    print(u'顔（のっぺらぼう）')
    b = bounds(im)
    x0, x1, y0, y1 = b
    face = im.crop((x0, y0, x1 + 1, y1 + 1))
    h = int(round(FACE_W * face.height / float(face.width)))
    face = face.resize((FACE_W, h), Image.LANCZOS)
    kb = save(face, 'face')
    print(u'  face %dx%d  %.0fKB' % (FACE_W, h, kb))

    # **肌の色の場所を測る。** パーツの正解の場所をここから決める
    a = np.asarray(face).astype(int)
    r, g, bl, al = a[:, :, 0], a[:, :, 1], a[:, :, 2], a[:, :, 3]
    skin = (al > 200) & (r > 230) & (g > 210) & (bl > 170) & (bl < 235)
    if not skin.any():
        print(u'  肌の色が見つからない。下の数字は手で決めること')
        return
    # 顔は下半分にある（上は大きなアフロ）。肩を除くため、
    # 横にいちばん広がっている行までを顔とみなす
    rows = skin.sum(axis=1)
    widest = int(np.argmax(rows))
    ys, xs = np.where(skin)
    top = ys.min()
    # 肩は顔の下でいったん細くなってから、また広がる
    narrow = widest
    for y in range(widest, face.height):
        if rows[y] < rows[widest] * 0.45:
            narrow = y
            break
    sub = skin[top:narrow + 1]
    sys_, sxs = np.where(sub)
    fx0, fx1, fy0, fy1 = sxs.min(), sxs.max(), top, top + sys_.max()
    print(u'  顔の肌のところ（face.webp の中での割合）')
    print(u'    よこ  %.3f 〜 %.3f  （まんなか %.3f、はば %.3f）'
          % (fx0 / float(FACE_W), fx1 / float(FACE_W),
             (fx0 + fx1) / 2.0 / FACE_W, (fx1 - fx0) / float(FACE_W)))
    print(u'    たて  %.3f 〜 %.3f  （たかさ %.3f）'
          % (fy0 / float(h), fy1 / float(h), (fy1 - fy0) / float(h)))
    print(u'')


def cut_parts():
    im = sheet('PARTS')
    if im is None:
        return
    print(u'パーツ6個（3x2。そろえずに、それぞれの形で切る）')
    cw, ch = im.width // 3, im.height // 2
    print(u'  %-12s %-14s %-12s %s' % (u'名前', u'シートの中身', u'出した絵', u'大きさ'))
    for idx, name in PARTS:
        c, r = idx % 3, idx // 3
        cell = im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch))
        b = bounds(cell)
        if b is None:
            print(u'  %-12s （空のマス。シートを見なおすこと）' % name)
            continue
        x0, x1, y0, y1 = b
        pad = 3
        out = cell.crop((max(0, x0 - pad), max(0, y0 - pad),
                         min(cw, x1 + 1 + pad), min(ch, y1 + 1 + pad)))
        w0, h0 = out.width, out.height
        sc = min(1.0, PART_MAX / float(max(w0, h0)))
        out = out.resize((max(1, int(w0 * sc)), max(1, int(h0 * sc))), Image.LANCZOS)
        kb = save(out, name)
        print(u'  %-12s %4dx%-9d %4dx%-7d %.0fKB'
              % (name, w0, h0, out.width, out.height, kb))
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
    print(u'  bg/fukuwarai %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_face()
    cut_parts()
    do_bg()
