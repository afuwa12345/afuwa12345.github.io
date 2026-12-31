# -*- coding: utf-8 -*-
u"""アフロたこあげのシートを切って images/tako/ に入れる。

    python _art/tako/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めると、入れかわった瞬間に
大きさが変わってガタつく。

どこを合わせるか:

  凧4コマ … **紙のまんなか**をそろえて、4コマおなじ箱で切る。
      凧は空のまんなかに浮いていて、傾きだけが変わる。
      紙のまんなかがコマごとにずれると、指を動かしていないのに
      凧がひとりでに跳ねる。
      まんなかは「顔（濃い茶色のかたまり）の外わく」の中心で取る。
      尾はコマごとに長さも向きもちがうので、尾を入れて中心を取ると必ずずれる。
      箱は**正方形ではなく、たて長**。まっすぐのコマだけ尾が真下へ長く垂れていて、
      正方形にすると凧が箱の中で小さくなりすぎる。

  じゃまもの … 木・電線・カラス・上昇気流は、どれも別物。
      自分の形のまま、1つずつ切る。

  背景 … たて長のまま images/bg/tako.webp へ。
      これは地上の絵なので、**上がるほど下へ流れて消えていく**使いかたをする。
      雲は絵ではなく CSS で出す（どの高さでも動きつづけるように）。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/tako/sheets/TAKO_ICON.png images/icon/tako.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'tako', 'sheets')
OUT = os.path.join(ROOT, 'images', 'tako')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'tako.webp')

ALPHA = 32
KITE_W = 384           # 画面では 170px くらい。倍で持っておく
SORA_W = {'tree': 240, 'wire': 300, 'bird': 220, 'wind': 220}


def sheet(name):
    p = os.path.join(SHEETS, 'TAKO_%s.png' % name)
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


def face_bounds(cell):
    u"""凧の紙にかいてある顔（濃い茶色のアフロ＋わく）の外わく"""
    a = np.asarray(cell).astype(int)
    al, R, G, B = a[:, :, 3], a[:, :, 0], a[:, :, 1], a[:, :, 2]
    m = ((al >= 200) & (R > 55) & (R < 125) & (G > 35) & (G < 100) &
         (B > 25) & (B < 90) & (R > G + 8) & (G > B + 3))
    ys, xs = np.where(m)
    if not len(xs):
        return None
    return xs.min(), xs.max(), ys.min(), ys.max()


def crop(cell, box):
    x0, y0, x1, y1 = box
    pad = Image.new('RGBA', (max(1, int(x1 - x0)), max(1, int(y1 - y0))), (0, 0, 0, 0))
    src = cell.crop((max(0, int(x0)), max(0, int(y0)),
                     min(cell.width, int(x1)), min(cell.height, int(y1))))
    pad.paste(src, (max(0, int(-x0)), max(0, int(-y0))))
    return pad


def save(im, name):
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=92, method=6)
    return os.path.getsize(p) / 1024.


def cut_kite():
    im = sheet('KITE')
    if im is None:
        return
    print(u'凧4コマ（紙のまんなかをそろえる）')
    names = ['kite_straight', 'kite_left', 'kite_right', 'kite_fall']
    cells = list(grid(im, 2, 2))
    cen, far_x, far_y = [], 0, 0
    for cell in cells:
        f, b = face_bounds(cell), bounds(cell)
        if f is None or b is None:
            print(u'  空のコマがある。シートを見なおすこと')
            return
        cx, cy = (f[0] + f[1]) / 2.0, (f[2] + f[3]) / 2.0
        cen.append((cx, cy, f))
        far_x = max(far_x, cx - b[0], b[1] - cx)
        far_y = max(far_y, cy - b[2], b[3] - cy)

    # 4コマ共通の箱。たて長になる（まっすぐのコマの尾が真下へ長い）
    hw, hh = far_x * 1.04, far_y * 1.04
    out_h = int(round(KITE_W * hh / hw))
    print(u'  箱 %.0f x %.0f（出すのは %d x %d）' % (hw * 2, hh * 2, KITE_W, out_h))

    hits = []
    for (cx, cy, f), name in zip(cen, names):
        cell = cells[names.index(name)]
        out = crop(cell, (cx - hw, cy - hh, cx + hw, cy + hh))
        out = out.resize((KITE_W, out_h), Image.LANCZOS)
        kb = save(out, name)
        # 当たり判定に使う「紙の顔」の大きさを、出した絵に対する割合で出す
        fw = (f[1] - f[0]) / (hw * 2)
        fh = (f[3] - f[2]) / (hh * 2)
        hits.append((fw, fh))
        print(u'  %-15s 紙のまんなか (%5.1f,%5.1f)  顔のはば %.3f たて %.3f  %.0fKB'
              % (name, cx, cy, fw, fh, kb))
    print(u'  → 当たり判定はこの割合を使う（いちばん小さいほうに寄せて、'
          u'遊ぶ人に甘く）: はば %.3f たて %.3f'
          % (min(h[0] for h in hits), min(h[1] for h in hits)))
    print(u'')


def cut_sora():
    im = sheet('SORA')
    if im is None:
        return
    print(u'じゃまもの4コマ（1つずつ、自分の形のまま）')
    names = ['tree', 'wire', 'bird', 'wind']
    for cell, name in zip(grid(im, 2, 2), names):
        b = bounds(cell)
        if b is None:
            print(u'  %s のコマが空' % name)
            continue
        x0, x1, y0, y1 = b
        pad = int(max(x1 - x0, y1 - y0) * 0.03)
        out = crop(cell, (x0 - pad, y0 - pad, x1 + pad + 1, y1 + pad + 1))
        w = SORA_W[name]
        h = int(round(w * out.height / float(out.width)))
        out = out.resize((w, h), Image.LANCZOS)
        kb = save(out, name)
        print(u'  %-6s %3dx%-4d  たて/よこ %.2f  %.0fKB'
              % (name, w, h, h / float(w), kb))
        if h > w:
            print(u'    ! たてのほうが長い。よけられる幅が足りなくなる')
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
    print(u'  bg/tako %dx%d  %.0fKB'
          % (im.width, im.height, os.path.getsize(BG_OUT) / 1024.))
    # 空の色を何か所か取る。ゲーム側のそら色のもとにする
    a = np.asarray(im.convert('RGB'))
    for p in (0.02, 0.20, 0.45):
        y = int(a.shape[0] * p)
        px = a[y, a.shape[1] // 2]
        print(u'  たて %.0f%% の空の色  #%02x%02x%02x' % (p * 100, px[0], px[1], px[2]))
    print(u'')


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    cut_kite()
    cut_sora()
    do_bg()
