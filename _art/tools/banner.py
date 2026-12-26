# -*- coding: utf-8 -*-
u"""生成した 1536x1024 の絵から、横長の帯を切り出す。

Codex には「大事なものは、まんなかの 1536x512 の帯の中に入れる」と
たのんである。その帯をそのまま切って、1400x467（サイトの帯の寸法）に
縮めて webp にする。

  python _art/tools/banner.py <もとのPNG> <保存先.webp> [--y ずらす量]

--y は、切る位置を上下にずらしたいとき（絵が少し上寄りだった等）。
"""
import os
import sys

from PIL import Image

W, H = 1400, 467
# 下を波の形に切るぶん、少し背を高く切り出す。
# ここは放射と網点だけの余りで、絵は入らない。
# 93 だと、絵が下寄りの帯で波がキャラの足を切った（あそぶ）。
# 絵の下端から 30px 以上あくように 170 にしてある
NAMI = 170


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    zure, nami = 0, NAMI
    for i, x in enumerate(sys.argv):
        if x == '--y':
            zure = int(sys.argv[i + 1])
        if x == '--nami':
            # 絵が下寄りの帯は、波が足や小物を切ってしまう。
            # 下の余りを増やせば、波の位置が絵より下にさがる
            nami = int(sys.argv[i + 1])
    src, dst = a[0], a[1]

    im = Image.open(src).convert('RGB')
    w, h = im.size
    obi = int(round(w * H / float(W)))          # 3:1 の帯の高さ
    top = max(0, min(h - obi, (h - obi) // 2 + zure))
    # 波のぶんを足した高さで切る。足りなければ切れるところまで
    sita = min(h, top + int(round(w * (H + nami) / float(W))))
    im = im.crop((0, top, w, sita))
    im = im.resize((W, int(round(im.size[1] * W / float(w)))), Image.LANCZOS)

    d = os.path.dirname(dst)
    if d and not os.path.isdir(d):
        os.makedirs(d)
    tmp = dst + '.tmp'
    im.save(tmp, 'WEBP', quality=88, method=6)
    os.replace(tmp, dst)
    print(dst, im.size, str(round(os.path.getsize(dst) / 1024)) + 'KB',
          '（切った位置 y=' + str(top) + '〜' + str(sita) + '）')


main()
