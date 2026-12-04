# -*- coding: utf-8 -*-
u"""アフロつみきのシートを切って images/tsumiki/ に入れる。

    python _art/tsumiki/cut.py

`split4.py` は使わない。1枚ずつ余白を詰めるので、入れかえた瞬間に
大きさが変わってガタつく（あわせ・行列・五目・のぼりで同じ失敗をしている）。

どこを合わせるか:

  ブロック9枚 … **中身の外わくを、出す画像いっぱいに引きのばす。**
      このゲームだけは、ほかと決まりが違う。ブロックは canvas の上で
      マスいっぱいに、となりとすきまなく並べて使う。だから画像の中に
      あきが残っていると、そのぶんがブロックの間のすきまになって、
      4個つながったかたまりがバラバラの粒に見える。
      9枚ぜんぶ「中身が画像いっぱい」にすれば、どれと入れかえても
      1pxもずれない。正方形の箱に入れてから引きのばすので、
      絵がつぶれることもない。
      切ったあと、9枚の中身の外わくを数字で出して確かめる。

  アフワ4コマ … **足もと**をそろえる。箱のよこに立って入れかわるので、
      まん中でそろえると、潰れたコマ（FLATTENED）で足が浮く。
      横はそのコマの中身のまん中。

  背景 … たて長のまま images/bg/tsumiki.webp へ。

アイコンは別（題字つきの絵をそのまま使う）:
    python _art/tools/icon.py _art/tsumiki/sheets/TSUMIKI_ICON.png images/icon/tsumiki.webp
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHEETS = os.path.join(ROOT, '_art', 'tsumiki', 'sheets')
OUT = os.path.join(ROOT, 'images', 'tsumiki')
BG_OUT = os.path.join(ROOT, 'images', 'bg', 'tsumiki.webp')

ALPHA = 32


def sheet(name):
    p = os.path.join(SHEETS, 'TSUMIKI_%s.png' % name)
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
    u"""中身（透けていないところ）の外わく。x0, x1, y0, y1"""
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= ALPHA)
    if not len(xs):
        return None
    return xs.min(), xs.max(), ys.min(), ys.max()


def crop(cell, box):
    u"""はみ出してもいいように、透明な台紙に貼ってから切る"""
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
    print(u'  %-10s %dx%d  %.0fKB' % (name, im.width, im.height,
                                      os.path.getsize(p) / 1024.))


# ---------- ブロック9枚 ----------
# 3x3。シートの並びどおり。1〜7が7色、8が消えるときの白、9が落ちる先の影。
# 名前はテトリスのかたまりの名前に合わせてある（i=水色 o=黄 t=紫 s=緑 z=赤 j=青 l=橙）
BLOCK_NAMES = ['i', 'o', 't', 's', 'z', 'j', 'l', 'flash', 'ghost']
BLOCK_SIZE = 96          # 画面では 26px くらい。3倍あれば足りる


def do_blocks():
    im = sheet('BLOCK')
    if im is None:
        return
    print(u'ブロック9枚（中身を画像いっぱいに引きのばす）')
    rows = []
    for name, cell in zip(BLOCK_NAMES, grid(im, 3, 3)):
        b = bounds(cell)
        if b is None:
            print(u'  %s は空だった' % name)
            continue
        x0, x1, y0, y1 = b
        w, h = x1 - x0 + 1, y1 - y0 + 1
        # 正方形の箱に入れてから引きのばす（つぶれないように）
        s = max(w, h)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        sq = crop(cell, (cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s))
        out = sq.resize((BLOCK_SIZE, BLOCK_SIZE), Image.LANCZOS)
        save(out, name)
        rows.append((name, w, h, bounds(out)))

    # 並べて使うので、目で見ても分からない。数字で確かめる
    print(u'\n  切ったあとの中身の外わく（9枚そろっているか）')
    print(u'  %-8s %-14s %s' % (u'名前', u'シートの中身', u'出した絵の中身 x0,x1,y0,y1'))
    ok = True
    for name, w, h, b in rows:
        mark = u''
        if b is None:
            mark = u'  ← 空'
            ok = False
        else:
            # 中身が画像いっぱいに来ているか。ふちの1pxは霞むので2pxまで見のがす
            if b[0] > 2 or b[1] < BLOCK_SIZE - 3 or b[2] > 2 or b[3] < BLOCK_SIZE - 3:
                mark = u'  ← ずれている'
                ok = False
        print(u'  %-8s %4dx%-9d %s%s' % (name, w, h, b, mark))
    print(u'  → %s\n' % (u'9枚そろった' if ok else u'ずれている。シートを見なおすこと'))


# ---------- アフワ4コマ ----------
# 2x2。箱のよこに立って、ようすを見ている。
#   wait … ふだん ／ cheer … 列が消えた ／ worry … 天井が近い ／ flat … 終わり
AFUWA_NAMES = ['wait', 'cheer', 'worry', 'flat']
AFUWA_BOX = 0.86         # セルの何割を箱にするか（いちばん大きいコマが入る大きさ）
AFUWA_FOOT = 0.03        # 足もとの下に残すあき（箱に対する割合）
AFUWA_SIZE = 256


def do_afuwa():
    im = sheet('AFUWA')
    if im is None:
        return
    print(u'アフワ4コマ（足もとをそろえる）')
    cells = list(grid(im, 2, 2))
    bs = [bounds(c) for c in cells]
    if any(b is None for b in bs):
        print(u'  空のコマがある。シートを見なおすこと')
        return
    # 箱は、いちばん大きいコマが入る大きさ。4コマ共通
    need = max(max(b[1] - b[0] + 1, b[3] - b[2] + 1) for b in bs)
    box = int(max(need, cells[0].width * AFUWA_BOX))
    foot = int(box * AFUWA_FOOT)
    for name, cell, b in zip(AFUWA_NAMES, cells, bs):
        x0, x1, y0, y1 = b
        cx = (x0 + x1) // 2
        bottom = y1 + foot                      # 足もと＋あきが箱の下
        out = crop(cell, (cx - box // 2, bottom - box, cx - box // 2 + box, bottom))
        out = out.resize((AFUWA_SIZE, AFUWA_SIZE), Image.LANCZOS)
        save(out, 'afuwa_' + name)
        nb = bounds(out)
        print(u'             足もと %dpx（4コマそろっているか）' % nb[3])
    print('')


# ---------- 背景 ----------
def do_bg():
    im = sheet('BG')
    if im is None:
        return
    print(u'背景')
    im.convert('RGB').save(BG_OUT, 'WEBP', quality=86, method=6)
    print(u'  bg/tsumiki %dx%d  %.0fKB\n' % (im.width, im.height,
                                             os.path.getsize(BG_OUT) / 1024.))


if __name__ == '__main__':
    if not os.path.isdir(SHEETS):
        sys.exit(u'シートのフォルダが無い: %s' % SHEETS)
    do_blocks()
    do_afuwa()
    do_bg()
