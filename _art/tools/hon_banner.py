# -*- coding: utf-8 -*-
u"""『誕生馬366』のバナーを、生成した絵から切り出す。

なぜ banner.py ではないか:
    banner.py は「まんなかの 3:1 の帯」を切る道具で、ページの題字の帯むけ。
    こちらはトップの札の中に埋めこむので、濃紺の余白があるぶんだけ
    札がむだに高くなる。札の地色と絵の地色は同じ濃紺なので、
    余白を切っても見た目は変わらず、高さだけ減る。

やること:
    行ごとに「濃紺でない画素」を数えて、絵（金の囲み・題字・馬）が
    入っている範囲を見つけ、その上下に少しだけ余白を足して切る。

使いかた:
    python _art/tools/hon_banner.py
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOTO = os.path.join(ROOT, '_art', 'kyouuma', 'sheets', 'HON_BANNER.png')
OUT = os.path.join(ROOT, 'images', 'kyouuma', 'hon-banner.webp')

HABA = 1400      # 出す横はば
AMARI = 13       # 絵の上下に残す余白（切り出しもとの画素で）
AKARUSA = 150    # これより明るい画素を「絵」とみなす（濃紺は 9+13+32 = 54）


def main():
    im = Image.open(MOTO).convert('RGB')
    w, h = im.size
    px = im.load()

    kazu = []
    for y in range(h):
        n = 0
        for x in range(0, w, 3):
            r, g, b = px[x, y]
            if r + g + b > AKARUSA:
                n += 1
        kazu.append(n)

    ue = next(y for y, n in enumerate(kazu) if n > 3)
    shita = h - 1 - next(i for i, n in enumerate(reversed(kazu)) if n > 3)
    ue = max(0, ue - AMARI)
    shita = min(h - 1, shita + AMARI)

    im = im.crop((0, ue, w, shita + 1))
    takasa = int(round(im.size[1] * HABA / float(w)))
    im = im.resize((HABA, takasa), Image.LANCZOS)

    tmp = OUT + '.tmp'
    im.save(tmp, 'WEBP', quality=88, method=6)
    os.replace(tmp, OUT)
    print(u'\u5207\u3063\u305f\u4f4d\u7f6e: y=%d\u301c%d / %d' % (ue, shita, h))
    print(u'%s  %dx%d  %dKB' % (OUT, HABA, takasa,
                                round(os.path.getsize(OUT) / 1024)))


main()
