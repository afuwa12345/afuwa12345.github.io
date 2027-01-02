# -*- coding: utf-8 -*-
u"""検索エンジン向けの構造化データ（JSON-LD）を各ページの head に入れる。

  トップ      … WebSite（サイト名）と Organization（ロゴと公式アカウント）
  ほかのページ … BreadcrumbList（トップ > 競馬 > ツール一覧 のような道すじ）

名前は <title> の「｜」より前、URL は canonical から取るので、
題名を変えたあとは、これを流しなおせばそろう。何度流してもよい。
noindex のページ（404・馬名メーカー・診断の結果）には入れない。

  つかいかた: python _art/tools/ldjson.py
"""
import glob
import html
import io
import json
import os

SITE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOTO = 'https://afro-horse.com/'
HAJIME = '<!-- ldjson -->'
OWARI = '<!-- /ldjson -->'

# 公式アカウント。sns.html に出しているものだけ
SNS = [
    'https://www.instagram.com/ahuroma9/',
    'https://www.youtube.com/@AFUWA2',
    'https://x.com/AFUWA12345',
]

# ページ → 親。ページの上の「〜にもどる」と同じ。書いていなければトップの直下
OYA = {
    'tools': 'keiba', 'koza': 'keiba', 'schedule': 'keiba',
    'keiko': 'keiba', 'ticket': 'keiba', 'collection': 'ticket',
    'nyumon': 'koza', 'nyumon-baken': 'koza', 'nyumon-course': 'koza',
    'nyumon-umabashira': 'koza', 'nyumon-yougo': 'koza',
    'afrohorse_characters': 'world', 'kyou': 'world', 'maker': 'world',
    'radio': 'world', 'type16': 'world', 'kimeru': 'world',
    'afuwa_quiz': 'game',
}


def oya(na):
    if na.startswith('tool/'):
        return 'tools'
    if na.startswith('game/'):
        return 'game'
    return OYA.get(na)


def aida(s, a, b):
    i = s.find(a)
    if i < 0:
        return ''
    j = s.find(b, i + len(a))
    return s[i + len(a):j] if j >= 0 else ''


def main():
    pages = {}
    for pat in ('*.html', 'tool/*.html', 'game/*.html'):
        for p in glob.glob(os.path.join(SITE, *pat.split('/'))):
            na = os.path.relpath(p, SITE).replace(os.sep, '/')[:-5]
            s = io.open(p, encoding='utf-8', newline='').read()
            if 'noindex' in s:
                continue
            title = html.unescape(aida(s, '<title>', '</title>'))
            pages[na] = {
                'path': p, 's': s,
                'name': title.split(u'｜')[0].split(' - AFRO')[0].strip(),
                'url': aida(s, '<link rel="canonical" href="', '"'),
            }

    kazu = 0
    for na, g in sorted(pages.items()):
        if na == 'index':
            data = {'@context': 'https://schema.org', '@graph': [
                {'@type': 'WebSite', '@id': MOTO + '#website', 'url': MOTO,
                 'name': 'AFRO Horse', 'alternateName': [u'アフロホース', 'afro-horse.com'],
                 'inLanguage': 'ja', 'publisher': {'@id': MOTO + '#org'}},
                {'@type': 'Organization', '@id': MOTO + '#org', 'url': MOTO,
                 'name': 'AFRO Horse', 'logo': MOTO + 'images/icon-512.png',
                 'sameAs': SNS},
            ]}
        else:
            michi = [na]
            while oya(michi[0]):
                michi.insert(0, oya(michi[0]))
            koma = [{'@type': 'ListItem', 'position': 1, 'name': u'トップ', 'item': MOTO}]
            for i, k in enumerate(michi):
                koma.append({'@type': 'ListItem', 'position': i + 2,
                             'name': pages[k]['name'], 'item': pages[k]['url']})
            assert all(x['name'] and x['item'] for x in koma), na
            data = {'@context': 'https://schema.org', '@type': 'BreadcrumbList',
                    'itemListElement': koma}

        nakami = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<' + chr(92) + '/')
        kata = HAJIME + '<script type="application/ld+json">' + nakami + '</script>' + OWARI
        s = g['s']
        furui = aida(s, HAJIME, OWARI)
        if furui:
            atarashii = s.replace(HAJIME + furui + OWARI, kata, 1)
        else:
            assert s.count('</head>') == 1, na
            atarashii = s.replace('</head>', kata + chr(10) + '</head>', 1)
        if atarashii != s:
            tmp = g['path'] + '.tmp'
            with io.open(tmp, 'w', encoding='utf-8', newline='') as f:
                f.write(atarashii)
            os.replace(tmp, g['path'])
            kazu += 1
    print(u'%d ページ中 %d ページを書きかえた' % (len(pages), kazu))


if __name__ == '__main__':
    main()
