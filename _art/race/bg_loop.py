# -*- coding: utf-8 -*-
u"""アフロ追い比べの遠景を「横にいくらでも流せる絵」に作りなおす。

    python _art/race/bg_loop.py

    images/bg/race.webp  →  images/bg/race_far.webp（横2倍）

競馬のゲームなのに、遠景が1枚のまま止まっていた。流そうとすると、
絵の右はしと左はしがつながっていないので、1周したところで
丘の形がガクッと食いちがう。

**元の絵と、それを左右反転したものを横に並べる**と、
つなぎ目がかならず鏡うつしになるので、どこにも段差が出ない。
これで `background-repeat: repeat-x` のまま、いくらでも流せる。

    [ 元の絵 ][ 左右反転 ] [ 元の絵 ][ 左右反転 ] ...
             ↑ここが鏡     ↑ここも鏡

太陽が2回出ることになるが、1レース（200m）で流れるのは1枚ぶんに
満たないので、画面には出てこない。
"""
import os

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'images', 'bg', 'race.webp')
OUT = os.path.join(ROOT, 'images', 'bg', 'race_far.webp')


def main():
    im = Image.open(SRC).convert('RGB')
    w, h = im.size
    out = Image.new('RGB', (w * 2, h))
    out.paste(im, (0, 0))
    out.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))

    tmp = OUT + '.tmp'
    out.save(tmp, 'WEBP', quality=84, method=6)
    os.replace(tmp, OUT)
    print(u'race_far  %dx%d  %.0fKB  （元 %dx%d）'
          % (out.width, out.height, os.path.getsize(OUT) / 1024., w, h))


if __name__ == '__main__':
    main()
