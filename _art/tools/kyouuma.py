# -*- coding: utf-8 -*-
u"""「きょうの馬」のデータを作る。

    python _art/tools/kyouuma.py

もとになる表は、このリポジトリの外にある。本（誕生馬366）の作業フォルダ:

    デスクトップ/AFRO_HORSE_動画/稼ぐ/誕生馬/誕生馬366_v4_全日.csv

なぜ外のままにしてあるか:
  本の原稿と同じ表を2つ持つと、片方だけ直して食い違う。
  表は本のほうが本体なので、こっちは読むだけにして、
  できた js/afro-kyouuma.js のほうをリポジトリに入れる。

出すのを「日付と馬名」だけに絞ってある理由:
  本の電子版を KDP セレクト（Amazon独占）に入れると、
  本の中身を自分のサイトに出すことが約束にぶつかる。
  馬名と日付は「事実」なので中身の公開にあたらない。
  絵・本文・戦績の説明はここに入れないこと。
  独占を抜けたあとなら足せる。
"""

import csv
import datetime
import io
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))          # 00_サイト本体
DESKTOP = os.path.dirname(os.path.dirname(ROOT))        # デスクトップ

CSV = os.path.join(DESKTOP, u'AFRO_HORSE_動画', u'稼ぐ', u'誕生馬',
                   u'誕生馬366_v4_全日.csv')
OUT = os.path.join(ROOT, 'js', 'afro-kyouuma.js')


def zenbu_no_hi():
    u"""1月1日から12月31日まで。うるう年で回すので2月29日も入る。"""
    hi = datetime.date(2024, 1, 1)
    owari = datetime.date(2024, 12, 31)
    while hi <= owari:
        yield u'%02d-%02d' % (hi.month, hi.day)
        hi += datetime.timedelta(days=1)


def main():
    if not os.path.exists(CSV):
        sys.stderr.write(u'表が見つからない: %s\n' % CSV)
        return 1

    with io.open(CSV, encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f))

    data = {}
    for r in rows:
        hi = r[u'日付'].strip()
        name = r[u'馬名'].strip()
        if hi and name:
            data[hi] = name

    nuke = [hi for hi in zenbu_no_hi() if hi not in data]

    nakami = json.dumps(data, ensure_ascii=False, sort_keys=True,
                        indent=0, separators=(',', ':'))
    atama = (
        u'/* ============================================================\n'
        u'   きょうの馬 ― 366日ぶん、その日にゆかりのある馬の名前\n\n'
        u'   手で書かないこと。_art/tools/kyouuma.py が作る。\n'
        u'     python _art/tools/kyouuma.py\n\n'
        u'   入っているのは「月-日」と馬名だけ。\n'
        u'   絵も本文も戦績の説明も入れない（本の独占条件にぶつかるため）。\n'
        u'   ============================================================ */\n'
    )
    kari = OUT + '.tmp'
    with io.open(kari, 'w', encoding='utf-8') as f:
        f.write(atama)
        f.write(u'var KYOUUMA = ')
        f.write(nakami)
        f.write(u';\n')
    os.replace(kari, OUT)

    print(u'書いた: %s' % OUT)
    print(u'日数: %d / 366' % len(data))
    print(u'抜けている日: %s' % (u', '.join(nuke) if nuke else u'なし'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
