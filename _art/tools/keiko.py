# -*- coding: utf-8 -*-
u"""重賞の傾向ページ（keiko.html）が出すスライドと、その材料をそろえる。

    python _art/tools/keiko.py                 … 今月ぶんから年末まで
    python _art/tools/keiko.py 2027-01-01 2027-12-31   … 期間を指定

**見た目は作らない。** スライドの絵は carousel_web/index.html の中にある
7枚のひな形（PAGES）そのもので、Instagram に出しているものと同じ。
この道具がやるのは、そのひな形をサイトから読める形に移しかえて、
今週のレースぶんのデータだけを置くこと。

    ひな形を作りなおしたくなったら carousel_web/index.html を直してから、
    もう一度これを走らせる。keiko.html 側をいじっても絵は変わらない。

出るもの:
    js/keiko-slides.js   … ひな形7枚（fetch 先を keiko/ に書きかえたもの）
    js/keiko-index.js    … 今週どのレースを出すかの一覧
    keiko/*.json         … ひな形が読むデータ（期間内のレースだけに絞る）
    keiko/画像/<キャラ>/ … そのレースで実際に出る絵だけ

カレンダー（js/race-data.js）と台本では、レース名の書きかたが違うものが
ある（天皇賞(春) ↔ 天皇賞・春 など）。下の ALIAS で寄せている。
障害レースは台本に無いので、そもそも出ない。
"""
import datetime
import io
import json
import os
import re
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'carousel_web')
OUT = os.path.join(ROOT, 'keiko')

# カレンダーの書きかた → 台本の書きかた
ALIAS = {
    u'天皇賞(春)': u'天皇賞・春',
    u'天皇賞(秋)': u'天皇賞・秋',
    u'オークス(優駿牝馬)': u'オークス',
    u'日本ダービー(東京優駿)': u'日本ダービー',
    u'マイルチャンピオンシップ': u'マイルCS',
    u'朝日杯フューチュリティS': u'朝日杯FS',
    u'阪神ジュベナイルフィリーズ': u'阪神JF',
    u'アメリカJCC': u'アメリカジョッキーCC',
    u'ダービー卿チャレンジT': u'ダービー卿CT',
    u'サウジアラビアロイヤルC': u'サウジアラビアRC',
    u'京成杯オータムH': u'京成杯AH',
    u'アイビスサマーダッシュ': u'アイビスSD',
    u'弥生賞ディープインパクト記念': u'弥生賞',
}

# ひな形がレースごとのデータを読むファイル。中身は [{race: ...}, ...] の形。
# **並びが大事。** 1枚目から7枚目の順。
DATA = ['eight.json', 'slide2_show.json', 's3_show.json',
        'ketto4_show.json', 's4_show.json', 's5_show.json', 's7_show.json']

# そのまま置くもの（小さいので絞らない）
SONOMAMA = [u'テーマ.json', u'担当キャラ.json', u'画像一覧.json', u'台詞.json']


def kikan():
    u"""作る期間。既定は「今月の1日から、その年の12月31日まで」。

    **年が変わったら、新しい race-data.js を入れてから走らせなおすこと。**
    """
    if len(sys.argv) >= 3:
        return sys.argv[1], sys.argv[2]
    t = datetime.date.today()
    return '%04d-%02d-01' % (t.year, t.month), '%04d-12-31' % t.year


def load(fn):
    return json.load(io.open(os.path.join(SRC, fn), encoding='utf-8'))


def hinagata():
    u"""carousel_web/index.html から、7枚のひな形を取り出す。

    PAGES は JSON の配列そのままの形で書かれているので、そこだけ切って読む。
    ひな形の中の './' は carousel_web/ のことなので、サイト側の置き場に直す。
    """
    s = io.open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    a = s.index('const PAGES = ') + len('const PAGES = ')
    seg = s[a:s.index('const RACES')].rstrip()
    if not seg.endswith(';'):
        raise SystemExit(u'PAGES の切り出しに失敗。index.html の作りが変わった？')
    pages = json.loads(seg[:-1])
    if len(pages) != 7:
        raise SystemExit(u'ひな形が7枚ではない（%d枚）。' % len(pages))
    return [p.replace("'./", "'keiko/") for p in pages]


def iru_e(race, chara, imgs):
    u"""そのレースで実際に出る絵を返す。ひな形と同じ選びかたをする。

    ひな形（charaImg）は「レース名から出した数 ＋ 何枚目か」で
    一覧の中から1枚選ぶ。同じ計算をここでしておけば、
    使う絵だけをコピーできる（6キャラ全部で3.4MBある）。
    """
    lst = imgs.get(chara) or []
    if not lst:
        return []
    h = 0
    for ch in race:
        h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return [(chara, lst[(h + no) % len(lst)]) for no in range(1, 8)]


def main():
    FROM, TO = kikan()
    print(u'期間 %s 〜 %s' % (FROM, TO))

    chara = load(u'担当キャラ.json')
    imgs = load(u'画像一覧.json')

    # カレンダー
    js = io.open(os.path.join(ROOT, 'js', 'race-data.js'), encoding='utf-8').read()
    cal = re.findall(
        r'\{\s*date:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*grade:\s*"([^"]+)",'
        r'\s*course:\s*"([^"]+)",\s*dist:\s*"([^"]+)"', js)

    # どの枚のデータが、どのレースにあるか。
    # **ひな形は自分のレースが無いと、先頭のレースを代わりに描いてしまう。**
    # 出す枚を親の側で選ぶために、ここで持っているものを数えておく。
    aru = [set(r['race'] for r in load(fn)) for fn in DATA]
    daihon = aru[0]

    races, keys, e_iru, miss = [], set(), set(), []
    for date, name, grade, course, dist in cal:
        if not (FROM <= date <= TO):
            continue
        key = ALIAS.get(name, name)
        if key not in daihon:
            miss.append(name)
            continue
        keys.add(key)
        c = (chara.get(key) or {}).get('chara') or 'ginma'
        e_iru.update(iru_e(key, c, imgs))
        maku = [i + 1 for i in range(len(DATA)) if key in aru[i]]
        # カレンダーは「GⅠ」（全角ローマ数字）。色の決めかたは「G1」で見るので直す
        g = grade.replace(u'Ⅰ', '1').replace(u'Ⅱ', '2').replace(u'Ⅲ', '3')
        races.append({'d': date, 'n': name, 'k': key, 'g': g,
                      'm': int(date[5:7]),
                      'w': u'%s・%s' % (course, dist),
                      's': maku})

    # ===== 置き場をきれいにする =====
    # フォルダごと消すと OneDrive が同期中に握っていて失敗する。
    # ファイルだけ消して、空のフォルダは残しておく。
    for base, _, fs in os.walk(OUT):
        for f in fs:
            try:
                os.remove(os.path.join(base, f))
            except OSError:
                pass
    if not os.path.isdir(os.path.join(OUT, u'画像')):
        os.makedirs(os.path.join(OUT, u'画像'))

    def kaku(path, text):
        tmp = path + '.tmp'
        io.open(tmp, 'w', encoding='utf-8', newline='').write(text)
        os.replace(tmp, path)

    # データは期間内のレースだけに絞る（全部で1.2MBある）
    for fn in DATA:
        d = [r for r in load(fn) if r.get('race') in keys]
        kaku(os.path.join(OUT, fn),
             json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    for fn in SONOMAMA:
        shutil.copy2(os.path.join(SRC, fn), os.path.join(OUT, fn))

    for c, f in sorted(e_iru):
        dst = os.path.join(OUT, u'画像', c)
        if not os.path.isdir(dst):
            os.makedirs(dst)
        shutil.copy2(os.path.join(SRC, u'画像', c, f), os.path.join(dst, f))

    # ===== ひな形と一覧 =====
    kaku(os.path.join(ROOT, 'js', 'keiko-slides.js'),
         u'/* _art/tools/keiko.py が carousel_web/index.html から写しています。\n'
         u'   手で直さないこと。直すなら carousel_web/index.html の方。 */\n'
         u'var KEIKO_SLIDES = %s;\n'
         % json.dumps(hinagata(), ensure_ascii=False))

    kaku(os.path.join(ROOT, 'js', 'keiko-index.js'),
         u'/* _art/tools/keiko.py が作っています。手で直さないこと。\n'
         u'   d=日付 n=サイトでの名前 k=台本での名前 g=格 m=月 w=コース\n'
         u'   s=出せる枚（データがある枚だけ。無い枚は出さない） */\n'
         u'var KEIKO_RACES = %s;\n'
         % json.dumps(races, ensure_ascii=False, indent=0))

    # ===== 大きさを見せる =====
    tot = 0
    for base, _, fs in os.walk(OUT):
        tot += sum(os.path.getsize(os.path.join(base, f)) for f in fs)
    sl = os.path.getsize(os.path.join(ROOT, 'js', 'keiko-slides.js'))
    print(u'%d レース・絵 %d枚 / keiko\\ 合わせて %.0fKB'
          % (len(races), len(e_iru), tot / 1024.))
    print(u'ひな形 %.0fKB・一覧 %.1fKB'
          % (sl / 1024.,
             os.path.getsize(os.path.join(ROOT, 'js', 'keiko-index.js')) / 1024.))
    if miss:
        print(u'\n台本に無くて出せない %d件:' % len(miss))
        print(u'  ' + u'、'.join(miss))


if __name__ == '__main__':
    main()
