# -*- coding: utf-8 -*-
u"""SNSに貼ったときに出る絵（OGP画像）を作る。

いままで、ほとんどのページが images/logo.webp 1枚を使っていた。
インスタやLINEにどのページを貼っても同じ絵が出てしまう。

各ページには題字の帯の絵があるので、それを1200x630のカードにする。
診断の結果ページ（images/type16/ogp/*.jpg）と同じ作り、同じ大きさ。

  ・帯の絵は横長（2.0:1〜2.2:1）、OGPは1.91:1。
    切ると馬や吹き出しの端が欠けるので、切らずに中に収める。
  ・まわりは紙の色（--paper #F7F2E3）。診断カードと同じ見え方になる。
  ・字は一切描かない。題字は帯の絵の中にもう描いてある。

  つかいかた: python _art/tools/ogp.py
"""
import io
import os
import sys

from PIL import Image, ImageDraw

SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DE = os.path.join(SITE, 'images', 'ogp')

HABA = 1200
TAKASA = 630
FUCHI = 26          # まわりの余白
KADO = 20           # 角の丸み
KAMI = (247, 242, 227)   # --paper

# ページ → 元になる絵
#   題字の帯があるページはその帯。無いページは、仲間のページの帯を借りる。
#   about / contact / privacy / terms / disclaimer / radio は、
#   貼られることがまず無いのでロゴのままにしてある。
HYO = [
    ('top',               'images/top/kv_pc.webp'),
    ('comic',             'images/comic/banner.webp'),
    ('game',              'images/game/banner.webp'),
    ('keiba',             'images/keiba/banner.webp'),
    ('keiko',             'images/keiko/banner.webp'),
    ('koza',              'images/koza/banner.webp'),
    ('kyou',              'images/kyou/banner.webp'),
    ('maker',             'images/maker/banner.webp'),
    ('music',             'images/music/banner.webp'),
    ('schedule',          'images/schedule/banner.webp'),
    ('sns',               'images/sns/banner.webp'),
    ('ticket',            'images/ticket/phead.webp'),
    ('tools',             'images/tools/banner.webp'),
    ('type16',            'images/type16/banner.webp'),
    ('world',             'images/world/banner.webp'),
    ('chara',             'images/chara/banner.webp'),
    ('calc',              'images/calc/banner.webp'),
    ('baken_sim',         'images/baken_sim/banner.webp'),
    ('sire_tekisei',      'images/sire_tekisei/banner.webp'),
    ('honmei_announcer',  'images/honmei_announcer/banner.webp'),
    ('yoso-cert',         'images/yoso-cert/banner.webp'),
]


def maru(im, r):
    u"""角を丸くする（丸の外は透かす）。"""
    maske = Image.new('L', im.size, 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1],
                                            radius=r, fill=255)
    out = im.convert('RGBA')
    out.putalpha(maske)
    return out


def tsukuru(moto, saki):
    im = Image.open(moto).convert('RGB')
    w, h = im.size
    naka_w = HABA - FUCHI * 2
    naka_h = TAKASA - FUCHI * 2
    # 切らずに中に収める
    bai = min(float(naka_w) / w, float(naka_h) / h)
    nw, nh = int(round(w * bai)), int(round(h * bai))
    im = im.resize((nw, nh), Image.LANCZOS)
    im = maru(im, KADO)

    ita = Image.new('RGB', (HABA, TAKASA), KAMI)
    ita.paste(im, ((HABA - nw) // 2, (TAKASA - nh) // 2), im)

    tmp = saki + '.tmp'
    ita.save(tmp, 'JPEG', quality=86, optimize=True, progressive=True)
    os.replace(tmp, saki)
    return nw, nh, os.path.getsize(saki)


def main():
    if not os.path.isdir(DE):
        os.makedirs(DE)
    zen = 0
    for na, moto in HYO:
        p = os.path.join(SITE, moto.replace('/', os.sep))
        if not os.path.exists(p):
            print(u'  !! 元の絵がない: ' + moto)
            continue
        saki = os.path.join(DE, na + '.jpg')
        nw, nh, b = tsukuru(p, saki)
        zen += b
        print(u'  %-20s %4dx%-4d  %5.1fKB' % (na, nw, nh, b / 1024.0))
    print(u'%d枚 / あわせて %.1fKB' % (len(HYO), zen / 1024.0))


if __name__ == '__main__':
    main()
