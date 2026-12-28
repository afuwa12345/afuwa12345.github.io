# -*- coding: utf-8 -*-
u"""「きょうの馬」のシルエットを1枚作る。

    python _art/tools/uma_silhouette.py

本（誕生馬366）の絵は366頭とも同じ向き・同じ立ち姿で、
ちがうのは毛色と白い模様だけ。だからシルエットにすると全部同じ形になる。
つまり1枚あれば366日ぶん足りる。

そして毛色と模様こそが本の中身なので、シルエットはそれを完全に隠す。
サイトには形だけ出して、色は本で見てもらう、という予告になる。

やり方は「背景のピンクから遠い色＝馬」という単純なしきい値。
白い靴下や額の流星は背景と同じくらい明るいので、そこが抜ける。
これは不具合ではなく、そのまま**白い模様**として見える。
真っ黒な影より、馬らしさが出るのでこのまま使う。

ふちから塗りつぶす方法も試したが、脚と脚のあいだが
「胴・両脚・地面の線」で囲まれてしまい、そこが埋まるのでやめた。
"""

import os
import sys

from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))          # 00_サイト本体
DESKTOP = os.path.dirname(os.path.dirname(ROOT))

# 額に流星、後ろ脚に白い靴下がある馬。
# その白がシルエットの中に模様として残る。
MOTO = os.path.join(DESKTOP, u'AFRO_HORSE_動画', u'稼ぐ', u'誕生馬',
                    u'絵', u'本番', u'0104_ウインフルブルーム.png')
OUT_DIR = os.path.join(ROOT, 'images', 'kyouuma')
OUT = os.path.join(OUT_DIR, 'uma.webp')

# 帯ごと濃紺にしたので、シルエットは生成り色。
# 暗い色だと濃紺に沈んで見えなくなる
IRO = (244, 239, 225)     # 本の表紙の生成り
SIKII = 42                # 背景とみなす色のちかさ
HABA = 900                # 出す横はば


def sumi_no_iro(im):
    u"""四すみから背景の色を取る。平らな1色なので、すみを見れば足りる。"""
    w, h = im.size
    k = 24
    sumi = [(0, 0, k, k), (w - k, 0, w, k),
            (0, h - k, k, h), (w - k, h - k, w, h)]
    iro = [0, 0, 0]
    for hako in sumi:
        ten = im.crop(hako).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
        for i in range(3):
            iro[i] += ten[i]
    return tuple(x // len(sumi) for x in iro)


def main():
    if not os.path.exists(MOTO):
        sys.stderr.write(u'もとの絵が無い: %s\n' % MOTO)
        return 1

    im = Image.open(MOTO).convert('RGB')
    bg = sumi_no_iro(im)
    print(u'背景の色: %s' % (bg,))

    w, h = im.size
    px = im.load()
    siki2 = SIKII * SIKII
    br, bgc, bb = bg

    uma = bytearray(w * h)
    for y in range(h):
        moto = y * w
        for x in range(w):
            r, g, b = px[x, y]
            dr = r - br
            dg = g - bgc
            db = b - bb
            if dr * dr + dg * dg + db * db > siki2:
                uma[moto + x] = 255
    mask = Image.frombytes('L', (w, h), bytes(uma))

    # ごま粒を落として、穴をふさぐ。
    # 強くかけると白い模様まで消えるので、ここは軽めに止めてある。
    mask = mask.filter(ImageFilter.MinFilter(3))
    mask = mask.filter(ImageFilter.MaxFilter(5))
    mask = mask.filter(ImageFilter.MinFilter(3))

    hako = mask.getbbox()
    if not hako:
        sys.stderr.write(u'馬が見つからなかった\n')
        return 1
    mask = mask.crop(hako)
    print(u'切り出し: %s → %s' % (im.size, mask.size))

    atarashii_h = max(1, int(round(mask.size[1] * HABA / float(mask.size[0]))))
    mask = mask.resize((HABA, atarashii_h), Image.LANCZOS)

    shiruetto = Image.new('RGBA', mask.size, IRO + (0,))
    shiruetto.putalpha(mask)

    if not os.path.isdir(OUT_DIR):
        os.makedirs(OUT_DIR)
    kari = OUT + '.tmp'
    shiruetto.save(kari, 'WEBP', lossless=True, quality=100)
    os.replace(kari, OUT)

    print(u'書いた: %s' % OUT)
    print(u'大きさ: %d x %d, %d バイト'
          % (mask.size[0], mask.size[1], os.path.getsize(OUT)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
