# -*- coding: utf-8 -*-
u"""重賞の傾向ページ（keiko.html）が読むデータを作る。

    python _art/tools/keiko.py                 … 今月ぶんから年末まで
    python _art/tools/keiko.py 2027-01-01 2027-12-31   … 期間を指定

もとは `carousel_web/` の台本データ。Instagram のカルーセルを作るための
ものだったが、中身は**過去10年の集計**なので、そのままページに出せる。

出るもの:
    js/keiko-index.js   … レース名 → ファイル名の対応表＋見出しに出す分だけ
    data/keiko/rNNN.json … 1レース1ファイル

**1レースぶんずつ別ファイルにしている。** 全部まとめると 1.2MB あり、
1レースしか出さないページで全部読ませるのは重すぎるため。
ページは「今週のレース名」を決めてから、その1つだけを取りに行く。

カレンダー（js/race-data.js）と台本では、レース名の書きかたが違うものが
ある（天皇賞(春) ↔ 天皇賞・春 など）。下の ALIAS で寄せている。
障害レースは台本に無いので、そもそも出ない。
"""
import datetime
import io
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'carousel_web')
OUT = os.path.join(ROOT, 'data', 'keiko')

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


# 台本の img は「どのキャラが喋るか」を指している。絵のファイル名ではない
IMG = {
    'yanchaahuwa1.png': 'yancha', 'kurofuwa1.png': 'kurofuwa',
    'ginma1.png': 'ginma', 'afuwa1.png': 'afuwa',
    'chafuwa1.png': 'chafuwa', 'buruma1.png': 'buruma',
}


def who(r):
    return IMG.get((r or {}).get('img'), '')


def load(fn):
    return json.load(io.open(os.path.join(SRC, fn), encoding='utf-8'))


def by_race(fn):
    return dict((r['race'], r) for r in load(fn))


def r1(v):
    u"""小数は1桁まで。JSON を小さくするため"""
    return round(float(v), 1)


def kikan():
    u"""作る期間。既定は「今月の1日から、その年の12月31日まで」。

    1年ぶん全部作ると126レース402KBになる。年の終わりがけに
    来年ぶんまで作っても、走らないレースのファイルが残るだけ。
    **年が変わったら、新しい race-data.js を入れてから走らせなおすこと。**
    """
    if len(sys.argv) >= 3:
        return sys.argv[1], sys.argv[2]
    t = datetime.date.today()
    return '%04d-%02d-01' % (t.year, t.month), '%04d-12-31' % t.year


def main():
    FROM, TO = kikan()
    print(u'期間 %s 〜 %s' % (FROM, TO))
    eight = by_race('eight.json')
    sl2 = by_race('slide2_show.json')
    s3 = by_race('s3_show.json')
    s4 = by_race('s4_show.json')
    s5 = by_race('s5_show.json')
    k4 = by_race('ketto4_show.json')
    chara = load(u'担当キャラ.json')

    # カレンダー
    js = io.open(os.path.join(ROOT, 'js', 'race-data.js'), encoding='utf-8').read()
    cal = re.findall(
        r'\{\s*date:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*grade:\s*"([^"]+)",'
        r'\s*course:\s*"([^"]+)",\s*dist:\s*"([^"]+)"', js)

    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))

    index, made, miss, soto = {}, 0, [], 0
    for i, (date, name, grade, course, dist) in enumerate(cal):
        if not (FROM <= date <= TO):
            soto += 1
            continue
        key = ALIAS.get(name, name)
        if key not in eight:
            miss.append(name)
            continue
        rid = 'r%03d' % i

        e, s, a, b, c, kk = (eight[key], sl2.get(key), s3.get(key),
                             s4.get(key), s5.get(key), k4.get(key))
        d = {
            'race': name, 'grade': grade, 'course': course, 'dist': dist,
            'date': date,
            'eds': e.get('eds'), 'runs': e.get('runs'),
            'chara': chara.get(key, {}),
            'haran': {'y0': e.get('y0'), 'pop': e.get('pop'),
                      'num': e.get('num'), 'unit': e.get('unit'),
                      'line': e.get('line')},
        }
        if s:
            d['base'] = r1(s.get('base', 0))
            d['t_jiku'] = s.get('title')
            d['s_jiku'] = s.get('say')
            d['w_jiku'] = who(s)
            d['jiku'] = [{'axis': it['axis'], 'pv': it['pv'],
                          'a': {'l': it['a']['l'], 's': it['a']['s'],
                                'v': it['a']['v'], 'n': it['a']['n']},
                          'b': {'l': it['b']['l'], 's': it['b']['s'],
                                'v': it['b']['v'], 'n': it['b']['n']}}
                         for it in s.get('items', [])]
        if a:
            d['t_kyaku'] = a.get('title')
            d['s_kyaku'] = a.get('say')
            d['w_kyaku'] = who(a)
            ky = a.get('kyaku') or {}
            if ky:
                d['kyaku'] = {'pv': ky.get('pv'),
                              'a': {'l': ky['a']['l'], 'v': ky['a']['v'], 'n': ky['a']['n']},
                              'b': {'l': ky['b']['l'], 'v': ky['b']['v'], 'n': ky['b']['n']}}
            d['steps'] = [{'l': t['l'], 'v': t['v'], 'n': t['n'], 'k': t['k']}
                          for t in a.get('steps', [])]
        if b:
            d['t_ana'] = b.get('title')
            d['s_ana'] = b.get('say')
            d['w_ana'] = who(b)
            d['ana'] = {'n': b.get('n'), 'n20': b.get('n20'), 'rate': b.get('rate'),
                        'top': [{'y': t['y'], 'od': t['od'], 'p': t['p'],
                                 'chaku': t['chaku'], 'nm': t['nm'],
                                 'waku': t.get('waku')} for t in b.get('top', [])[:5]]}
        if c and d.get('ana') is not None:
            d['t_kyo'] = c.get('title')
            d['s_kyo'] = c.get('say')
            d['w_kyo'] = who(c)
            d['ana']['kyotsu'] = [{'cat': t['cat'], 'lab': t['lab'], 'ka': t['ka'],
                                   'na': t['na'], 'pa': t['pa'], 'pb': t['pb'],
                                   'sig': t['sig']} for t in c.get('top', [])]
        if kk:
            rows = (kk.get('up') or []) + [x for x in (kk.get('flat') or [])
                                           if x not in (kk.get('up') or [])]
            seen, lst = set(), []
            for x in rows[:6]:
                if x['line'] in seen:
                    continue
                seen.add(x['line'])
                lst.append({'line': x['line'], 'n': x['n'], 'v': r1(x['v']),
                            'lo': x.get('lo'), 'hi': x.get('hi'),
                            'sig': 1 if (x.get('pv_adj', 1) < 0.05) else 0})
            if lst:
                d['ketto'] = {'course': kk.get('course'),
                              'base': r1(kk.get('scope_base', 0)),
                              'n': kk.get('scope_n'), 'list': lst}

        p = os.path.join(OUT, rid + '.json')
        io.open(p, 'w', encoding='utf-8', newline='').write(
            json.dumps(d, ensure_ascii=False, separators=(',', ':')))
        index[date + '|' + name] = rid
        made += 1

    idx = (u'/* _art/tools/keiko.py が作っています。手で直さないこと。\n'
           u'   レース「日付|名前」→ data/keiko/<id>.json */\n'
           u'var KEIKO_INDEX = %s;\n'
           % json.dumps(index, ensure_ascii=False, indent=0, sort_keys=True))
    io.open(os.path.join(ROOT, 'js', 'keiko-index.js'), 'w',
            encoding='utf-8', newline='').write(idx)

    tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(u'作った %d レース / 合わせて %.0fKB（1つ平均 %.1fKB）'
          % (made, tot / 1024., tot / 1024. / max(1, made)))
    print(u'index %.1fKB' % (os.path.getsize(os.path.join(ROOT, 'js', 'keiko-index.js')) / 1024.))
    print(u'\n台本に無くて作れなかった %d件:' % len(miss))
    print(u'  ' + u'、'.join(miss))


if __name__ == '__main__':
    main()
