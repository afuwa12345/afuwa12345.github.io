# -*- coding: utf-8 -*-
u"""記念チケットの画像を作る。

    python _art/tools/ticket.py 2026-12-06 <チケットの絵> <ネプリ画面のスクショ>

出るもの:
    images/ticket/<日付>.webp      … チケットの絵（1748x1181 のまま）
    images/ticket/<日付>_qr.webp   … QR だけ切り出して 600x600

QR は、ネットプリントのアプリの「QRコード」画面をスクショしたものから
**自動でさがして切る。** 手で切ると、まわりの白（クワイエットゾーン）を
削ってしまって読めない機械が出る。ここでは QR の幅の7%を必ず残している。

さがし方は「黒い点がぎっしりある行」を見るだけ。QR は中に白い行もはさむので、
すきま40画素までは ひとつながりとみなして、いちばん長い固まりを QR とする。
上の見出しや下のコピー機の絵も黒いが、どれも QR より短い。
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'images', 'ticket')

ART_SIZE = (1748, 1181)   # これまでの週と同じ。ここが変わると並べたとき揃わない
QR_SIZE = 600
QUIET = 0.07              # QR のまわりに残す白。幅に対する割合


def save(im, name, q):
    p = os.path.join(OUT, name)
    im.save(p + '.tmp', 'WEBP', quality=q, method=6)
    os.replace(p + '.tmp', p)
    print(u'%-24s %dx%d  %.0fKB' % (name, im.width, im.height,
                                    os.path.getsize(p) / 1024.))


def _runs(counts, lo, hi, gap_max=40):
    u"""counts が lo〜hi の間にある区間を、すきま gap_max までつないで返す。"""
    out, st, gap = [], None, 0
    for i, v in enumerate(counts):
        if lo < v < hi:
            if st is None:
                st = i
            gap = 0
        elif st is not None:
            gap += 1
            if gap > gap_max:
                out.append((st, i - gap))
                st = None
    if st is not None:
        out.append((st, len(counts) - 1))
    return out


def find_qr(shot):
    u"""スクショの中から QR の外枠 (x0, y0, x1, y1) をさがす。

    QR の行は「そこそこ黒い」。だいたい半分が黒いマスになる。
    見出しの帯や画面上はしの時計の帯は**まるごと真っ黒**なので、
    「黒すぎる行は QR ではない」で外せる。ここが要。
    """
    dark = (np.asarray(shot.convert('RGB')).mean(axis=2) < 110)
    h, w = dark.shape

    # 縦の範囲。横いっぱい真っ黒な帯（上限 75%）は外す
    rows = dark.sum(axis=1)
    cand = _runs(rows, w * 0.15, w * 0.75)
    if not cand:
        raise SystemExit(u'QR が見つからない。スクショを確かめること')
    y0, y1 = max(cand, key=lambda r: r[1] - r[0])

    # 横の範囲。いま決めた行の中だけ見る
    span = y1 - y0 + 1
    cols = dark[y0:y1 + 1, :].sum(axis=0)
    cand = _runs(cols, span * 0.15, span * 0.95)
    if not cand:
        raise SystemExit(u'QR が見つからない。スクショを確かめること')
    x0, x1 = max(cand, key=lambda r: r[1] - r[0])

    # QR は正方形。横幅を正として、高さを真ん中から取りなおす
    side = x1 - x0 + 1
    cy = (y0 + y1) // 2
    y0, y1 = cy - side // 2, cy - side // 2 + side - 1

    # 確かめ。QR の中は黒が4〜6割。外していたらここで止まる
    frac = dark[y0:y1 + 1, x0:x1 + 1].mean()
    if not (0.30 < frac < 0.65):
        raise SystemExit(u'QR らしくない（%dx%d・黒が%.0f%%）。'
                         u'スクショを確かめること' % (side, side, frac * 100))
    print(u'QR の外枠 %d,%d - %d,%d （%dx%d・黒が%.0f%%）'
          % (x0, y0, x1, y1, side, side, frac * 100))
    return x0, y0, x1, y1


def main():
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    date, art_path, shot_path = sys.argv[1], sys.argv[2], sys.argv[3]
    if not os.path.isdir(OUT):
        os.makedirs(OUT)

    art = Image.open(art_path).convert('RGB')
    if art.size != ART_SIZE:
        print(u'※ %dx%d だった。これまでの週は %dx%d。縮めて合わせる'
              % (art.width, art.height, ART_SIZE[0], ART_SIZE[1]))
        art = art.resize(ART_SIZE, Image.LANCZOS)
    save(art, date + '.webp', 88)

    shot = Image.open(shot_path)
    x0, y0, x1, y1 = find_qr(shot)
    q = int((x1 - x0) * QUIET)
    qr = shot.convert('RGB').crop((x0 - q, y0 - q, x1 + q + 1, y1 + q + 1))
    save(qr.resize((QR_SIZE, QR_SIZE), Image.LANCZOS), date + '_qr.webp', 90)

    # 書き出したQRが、スクショと同じ中身のまま読めるか確かめる。
    # cv2 の QRCodeDetector は細かいQRで読めたり読めなかったりするので使わない。
    # zxing-cpp が入っていなければ確認を飛ばす（pip install zxing-cpp）
    try:
        import zxingcpp
    except ImportError:
        print(u'※ zxing-cpp が無いのでQRの読み取り確認を飛ばした（pip install zxing-cpp）')
    else:
        moto = zxingcpp.read_barcode(shot)
        deki = zxingcpp.read_barcode(Image.open(os.path.join(OUT, date + '_qr.webp')))
        if deki is None:
            raise SystemExit(u'!! 書き出したQRが読めない。スクショを撮りなおすか QR_SIZE を上げる')
        if moto is not None and moto.text != deki.text:
            raise SystemExit(u'!! QRの中身が元と違う。切り出す場所がずれている')
        print(u'QR 読み取り確認 OK（%d文字）' % len(deki.text))

    print(u'\nつぎ: js/afro-ticket.js の TICKETS のいちばん上に1つ足す')


if __name__ == '__main__':
    main()
