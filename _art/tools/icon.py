# -*- coding: utf-8 -*-
u"""生成してもらった丸バッジを、そのままサイトのアイコンにする。

使い方:
    python _art/tools/icon.py <元のPNG> <出力パス>

例:
    python _art/tools/icon.py _art/race/sheets/RACE_ICON_v4.png images/icon/race.webp

やるのは3つだけ。まわりの透明なあきを詰める・横320pxに縮める・webp にする。
**題字はここでは乗せない。** 題字は Codex に絵と一緒に描かせること
（`_art/COMMON.md` の COMMON_ICON）。あとから帯を貼ったアイコンは
「ダサすぎる」と言われて、2026-11-29 に全部やりなおした。
"""
import os
import sys

import numpy as np
from PIL import Image

W = 320


def main(src, out):
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    src = src if os.path.isabs(src) else os.path.join(root, src)
    out = out if os.path.isabs(out) else os.path.join(root, out)

    im = Image.open(src).convert('RGBA')
    a = np.asarray(im)[:, :, 3]
    ys, xs = np.where(a >= 8)
    if len(xs) == 0:
        raise SystemExit(u'中身が無い: ' + src)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

    h = int(round(im.height * W / float(im.width)))
    im = im.resize((W, h), Image.LANCZOS)
    im.save(out, 'WEBP', quality=92, method=6)
    print(u'%s  %dx%d  %.0fKB' % (os.path.basename(out), W, h, os.path.getsize(out) / 1024.))


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    main(sys.argv[1], sys.argv[2])
