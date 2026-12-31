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


def nami(c):
    """波は1山ぶんだけ切る（横にくりかえすため）。まんなかの山と、となりの山の間を
    ずらしながらくらべて、いちばんぴったり重なる幅を1山とする。下は海にとけるように薄くする"""
    c = c.crop(waku(c))
    a = np.asarray(c).astype(float)
    x0 = c.width // 4
    haba = min(range(90, 170), key=lambda d: np.abs(a[:, x0:x0 + 150] - a[:, x0 + d:x0 + d + 150]).mean())
    t = np.asarray(c.crop((x0, 0, x0 + haba, c.height))).copy()
    h = t.shape[0]
    usui = np.clip((h * 0.96 - np.arange(h)) / (h * 0.38), 0, 1)[:, None]
    t[:, :, 3] = (t[:, :, 3] * usui).astype('uint8')
    print(u'波の1山 %dpx' % haba)
    hozon(takasa(Image.fromarray(t), 90), 'nami')


if not os.path.isdir(DE):
    os.makedirs(DE)

for k, betsu in (('TOP', None), ('MUSIC', 'record'), ('GAME', 'ninjin'), ('WORLD', 'nami'), ('COMIC', 'page')):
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
    if betsu == 'nami':
        nami(koma[3])
    elif betsu:
        hozon(takasa(koma[3].crop(waku(koma[3])), {'record': 280, 'ninjin': 110, 'page': 90}[betsu]), betsu)

# LOADING: LOADING.png に3段、LOADING_WORLD.png と LOADING_COMIC.png に1段ずつ。段ごとに、すきまで区切ると 字・点・点・点 になる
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


for na_, namae in (('LOADING.png', ('top', 'music', 'game')), ('LOADING_WORLD.png', ('world',)), ('LOADING_COMIC.png', ('comic',))):
    s = hiraku(na_)
    a = np.asarray(s)[:, :, 3] >= 24
    dan = kugiru(a.any(axis=1))
    assert len(dan) == len(namae), dan
    for k, (y0, y1) in zip(namae, dan):
        yoko = kugiru(a[y0:y1].any(axis=0))
        assert len(yoko) == 4, yoko
        bai = 260.0 / (yoko[0][1] - yoko[0][0])
        for na, (x0, x1) in (('ld', yoko[0]), ('ten', yoko[1])):
            c = s.crop((x0, y0, x1, y1))
            c = c.crop(waku(c))
            hozon(c.resize((int(round(c.width * bai)), int(round(c.height * bai))), Image.LANCZOS), k + '_' + na)
