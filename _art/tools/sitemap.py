# -*- coding: utf-8 -*-
u"""sitemap.xml を作りなおす。

    python _art/tools/sitemap.py

**手で書いていたら、ゲームを6本足したぶんが2か月まるごと抜けていた**
（2026-12-04 に気づいた。くずし・五目・行列・あわせ・のぼり・すごろくと
馬名メーカーの7ページが検索に出していなかった）。これからはこの道具で作る。

やっていること:

  1. サイトの中の `.html` を全部ひろう。
     `_art/` `server/` `carousel_web/`（robots.txt で切ってある）は外す
  2. `lastmod` は **git がそのファイルを最後に変えた日**。手で書くと必ず古くなる
  3. `priority` と `changefreq` は下の表。あてはまらないものは既定値

新しいページを足したら、ただこれを走らせるだけでよい。

**URL は `.html` を付けずに書く**（2026-12-14）。配信の Cloudflare は
`/about.html` を `/about` へ 307 で飛ばすので、`.html` のまま載せると
Search Console に「リダイレクトがあります」で全部はじかれた。
各ページの canonical / og:url も同じ形（`https://afro-horse.com/about`）にしてある。

**`<meta name="robots" content="noindex ...">` があるページは載せない**
（2026-12-14）。まだ出さない馬名メーカーが載っていて「noindex で除外」と言われた。
出すときは、そのページの noindex の1行を消してからこれを走らせる。
"""
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://afro-horse.com/'
OUT = os.path.join(ROOT, 'sitemap.xml')

SKIP_DIRS = {'_art', 'server', 'carousel_web', 'instgram', '.git', 'node_modules'}

# 「はじめから順に見て、最初に当たったもの」を使う。
# path は / 区切りの、サイトのてっぺんからの相対パス。
RULES = [
    # (あてはめかた, priority, changefreq)
    (lambda p: p == 'index.html',   '1.0', 'weekly'),
    (lambda p: p == 'kyou.html',    '0.8', 'daily'),
    (lambda p: p == 'game.html',    '0.9', 'daily'),    # 毎日1本ふえる
    (lambda p: p == 'comic.html',   '0.9', 'weekly'),
    (lambda p: p == 'schedule.html', '0.8', 'weekly'),
    (lambda p: p == 'maker.html',   '0.8', 'monthly'),
    (lambda p: p == 'collection.html', '0.6', 'monthly'),
    # 読みもの（入門・講座・世界観・SNS・競馬）は検索から入ってほしいので高め
    (lambda p: p.startswith('nyumon') or p in (
        'koza.html', 'keiba.html', 'world.html', 'sns.html'), '0.9', 'monthly'),
    # ゲームと道具
    (lambda p: p.startswith('game/'), '0.8', 'monthly'),
    (lambda p: p.startswith('tool/') or p in (
        'tools.html', 'umamei.html', 'type16.html', 'ticket.html', 'kimeru.html',
        'afuwa_quiz.html', 'radio.html', 'afrohorse_characters.html'),
     '0.8', 'monthly'),
    # お約束ごと
    (lambda p: p in ('about.html', 'contact.html', 'privacy.html',
                     'terms.html', 'disclaimer.html'), '0.3', 'yearly'),
]
DEFAULT = ('0.5', 'monthly')


NOINDEX = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]*noindex', re.I)


def is_noindex(full):
    u"""ページ自身が「検索に出さないで」と言っているか（先頭 8KB だけ見る）"""
    with open(full, 'rb') as f:
        head = f.read(8192).decode('utf-8', 'replace')
    return bool(NOINDEX.search(head))


def url_for(path):
    u"""Cloudflare が実際に返す URL。index.html はフォルダ、ほかは .html を外す"""
    if path == 'index.html':
        return SITE
    if path.endswith('/index.html'):
        return SITE + path[:-len('index.html')]
    return SITE + path[:-len('.html')]


def pages():
    found = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            if not fn.endswith('.html'):
                continue
            # 404 ページは「見つからなかったとき」に出すものなので、
            # 自分から検索に出してはいけない
            if dirpath == ROOT and fn == '404.html':
                continue
            full = os.path.join(dirpath, fn)
            if is_noindex(full):
                continue
            rel = os.path.relpath(full, ROOT)
            found.append(rel.replace(os.sep, '/'))
    return sorted(found)


def lastmod(path):
    u"""git がそのファイルを最後に変えた日。追っていなければ今日"""
    try:
        out = subprocess.check_output(
            ['git', 'log', '-1', '--format=%cs', '--', path],
            cwd=ROOT, stderr=subprocess.PIPE)
        d = out.decode('utf-8', 'replace').strip()
        if d:
            return d
    except Exception:
        pass
    import datetime
    return datetime.date.today().isoformat()


def rule_for(path):
    for test, pri, freq in RULES:
        if test(path):
            return pri, freq
    return DEFAULT


def main():
    rows = []
    for p in pages():
        pri, freq = rule_for(p)
        loc = url_for(p)
        rows.append((loc, lastmod(p), freq, pri))

    # priority の高い順 → パスの順。人が読んで分かる並びにする
    rows.sort(key=lambda r: (-float(r[3]), r[0]))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, mod, freq, pri in rows:
        lines += ['  <url>',
                  '    <loc>%s</loc>' % loc,
                  '    <lastmod>%s</lastmod>' % mod,
                  '    <changefreq>%s</changefreq>' % freq,
                  '    <priority>%s</priority>' % pri,
                  '  </url>']
    lines.append('</urlset>')
    body = '\n'.join(lines) + '\n'

    tmp = OUT + '.tmp'
    with open(tmp, 'wb') as f:
        f.write(body.encode('utf-8'))
    os.replace(tmp, OUT)

    print('sitemap.xml  %d ページ' % len(rows))
    for loc, mod, freq, pri in rows:
        print('  %-5s %-8s %s  %s' % (pri, freq, mod, loc))
    return 0


if __name__ == '__main__':
    sys.exit(main())
