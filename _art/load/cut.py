# -*- coding: utf-8 -*-
u"""ローディングの絵を切って images/load/ に入れる。

  キャラ … 2x2シートの3コマを横1列の帯にする（CSSでずらして動かす）。
           コマごとに余白を詰めると体が揺れるので、3コマ共通の枠で切る
  LOADING … 字と点を別々に。点は3つとも同じ絵なので1つだけ切る
  つかいかた: python _art/load/cut.py
"""
import os
import numpy as np
from PIL import Image

SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOTO = os.path.join(SITE, '_art', 'load', 'sheets')
DE = os.path.join(SITE, 'images', 'load')


def hiraku(na):
    return Image.open(os.path.join(MOTO, na)).convert('RGBA')


def waku(im):
    a = np.asarray(im)[:, :, 3] >= 24
    ys, xs = np.where(a)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def hozon(im, na, q=84):
    p = os.path.join(DE, na + '.webp')
    im.save(p + '.tmp', 'WEBP', quality=q, method=6)
    os.replace(p + '.tmp', p)
    print('%-14s %-12s %5.1fKB' % (na, '%dx%d' % im.size, os.path.getsize(p) / 1024.0))


def takasa(im, h):
    return im.resize((int(round(im.width * h / float(im.height))), h), Image.LANCZOS)


if not os.path.isdir(DE):
    os.makedirs(DE)

for k, betsu in (('TOP', None), ('MUSIC', 'record'), ('GAME', 'ninjin')):
    s = hiraku(k + '_CHARA.png')
    w, h = s.width // 2, s.height // 2
    koma = [s.crop((x * w, y * h, x * w + w, y * h + h)) for y in (0, 1) for x in (0, 1)]
    for i, c in enumerate(koma):
        a = np.asarray(c)[:, :, 3] >= 24
        if a[0].any() or a[-1].any() or a[:, 0].any() or a[:, -1].any():
            print(u'  !! %s のコマ%d が枠にかかっている' % (k, i + 1))
    b = [waku(c) for c in koma[:3]]
    x0, y0 = min(i[0] for i in b) - 4, min(i[1] for i in b) - 4
    x1, y1 = max(i[2] for i in b) + 4, max(i[3] for i in b) + 4
    naka = [takasa(c.crop((x0, y0, x1, y1)), 280) for c in koma[:3]]
    obi = Image.new('RGBA', (naka[0].width * 3, 280), (0, 0, 0, 0))
    for i, c in enumerate(naka):
        obi.paste(c, (i * c.width, 0))
    hozon(obi, k.lower())
    if betsu:
        hozon(takasa(koma[3].crop(waku(koma[3])), 280 if betsu == 'record' else 110), betsu)

# LOADING: 3段。段ごとに、すきまで区切ると 字・点・点・点 になる
s = hiraku('LOADING.png')
a = np.asarray(s)[:, :, 3] >= 24


def kugiru(v):
    out, st = [], None
    for i, t in enumerate(list(v) + [False]):
        if t and st is None:
            st = i
        if not t and st is not None:
            if i - st > 8:
                out.append((st, i))
            st = None
    return out


dan = kugiru(a.any(axis=1))
assert len(dan) == 3, dan
for k, (y0, y1) in zip(('top', 'music', 'game'), dan):
    yoko = kugiru(a[y0:y1].any(axis=0))
    assert len(yoko) == 4, yoko
    bai = 260.0 / (yoko[0][1] - yoko[0][0])
    for na, (x0, x1) in (('ld', yoko[0]), ('ten', yoko[1])):
        c = s.crop((x0, y0, x1, y1))
        c = c.crop(waku(c))
        hozon(c.resize((int(round(c.width * bai)), int(round(c.height * bai))), Image.LANCZOS), k + '_' + na)
