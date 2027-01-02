# -*- coding: utf-8 -*-
u"""トップに出す「あたらしいもの」の一覧を作る。

なぜ要るか:
    二度目に来た人に、何が変わったのかが分かる場所がなかった。
    マンガが31話まで増えても、ゲームが25本になっても、
    トップの見た目は前と同じで、戻ってくる理由にならない。

どこから日付を取るか:
    ゲーム … game.html の data-date（手で書いてある）
    マンガ … その話の投稿URLが js/afro-comics.js に入った日
    曲    … その曲の行が js/afro-music.js に足された日
    本    … index.html の HON_URL に、そのAmazonのURLが入った日
    あそび … 下の ASOBI（手で書く。ゲーム一覧に入らない遊び場）
    マンガと曲には日付の欄が無いので、履歴から取る。
    絵や音のファイルが入った日では**ない**。あとから絵を作りなおしたり
    曲を軽くしたりすると、その日がぜんぶ「今日」になってしまうため
    （実際そうなった）。行が増えた日なら、公開した日と一致する。

古くなったら消える:
    この一覧は作った日も一緒に書き出す。
    ページ側は、一番新しいものが 45日より古ければ帯ごと出さない。
    「新着」と書いてあるのに半年前のものが並ぶほうが、
    何も無いより悪いため。

使いかた:
    python _art/tools/shinchaku.py

    何か足したら、これをもう一度走らせて push する。
"""
import datetime
import io
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(ROOT, 'js', 'afro-new.js')
KAZU = 5          # トップに出す件数
MAX_ITEMS = 40    # 日付を調べる上限（履歴を引くのは遅いので）


def git_hi(sagasu, michi):
    u"""その文字がファイルに足された、いちばん古い日（YYYY-MM-DD）。

    git log -S は「その文字の数が変わった」コミットだけを拾う。
    だから行が増えた日＝公開した日が取れる。
    あとで同じ行を直しても数は変わらないので、日付はずれない。
    """
    try:
        out = subprocess.check_output(
            ['git', 'log', '--reverse', '--format=%ad', '--date=short',
             '-S', sagasu, '--', michi],
            cwd=ROOT, stderr=subprocess.DEVNULL)
    except Exception:
        return None
    for line in out.decode('utf-8', 'replace').split('\n'):
        line = line.strip()
        if re.match(r'^\d{4}-\d{2}-\d{2}$', line):
            return line
    return None


def yomu(p):
    return io.open(os.path.join(ROOT, p), encoding='utf-8').read()


def nakami(p):
    u"""js を読む。/* */ で囲ったところは捨てる。

    まだ出さない曲や話は、行を消さずに /* */ で囲って
    残してある（戻すときに楽なため）。そのまま文字を探すと、
    出していないものがトップの「あたらしいもの」に並んでしまう。
    // のほうは消さない。https:// を巻きこむため。
    """
    return re.sub(r'/\*.*?\*/', '', yomu(p), flags=re.S)


def game():
    u"""ゲームの札から、新しいものを拾う。"""
    s = yomu('game.html')
    out = []
    for m in re.finditer(
            r'<a[^>]*class="game-card[^"]*"[^>]*href="([^"]+)"[^>]*'
            r'data-date="(\d{4}-\d{2}-\d{2})"(.*?)</a>', s, re.S):
        href, hi, naka = m.group(1), m.group(2), m.group(3)
        na = re.search(r'class="game-name">([^<]+)<', naka)
        ic = re.search(r'<img src="([^"]+)"', naka)
        if not na:
            continue
        out.append({'kind': u'ゲーム', 'title': na.group(1).strip(),
                    'href': href, 'pic': ic.group(1) if ic else '',
                    'date': hi})
    return out


def comic():
    u"""マンガ。url が空のものは「近日公開」なのでまだ出さない。"""
    s = nakami('js/afro-comics.js')
    out = []
    kumi = re.findall(
        r"\{\s*no:\s*(\d+),\s*title:\s*'([^']*)',\s*img:\s*'([^']*)',"
        r"\s*url:\s*'([^']*)'\s*\}", s)
    kumi.sort(key=lambda x: -int(x[0]))
    for no, title, img, url in kumi[:MAX_ITEMS]:
        if not url.strip() or not img.strip():
            continue
        # 話の行は「近日公開」として先に足してある。公開した日は、
        # インスタの投稿URLが入った日のほう
        hi = git_hi(url.strip(), 'js/afro-comics.js')
        if not hi:
            continue
        out.append({'kind': u'マンガ', 'title': u'第%s話　%s' % (no, title),
                    'href': 'comic', 'pic': img, 'date': hi})
    return out


def music():
    u"""曲。音のファイルが git に入った日を使う。"""
    s = nakami('js/afro-music.js')
    out = []
    # art は src の「あとに」書いてある。title から先の窓をまるごと見ないと
    # 拾えない（title〜src のあいだだけ見て、空になっていた）
    # 窓はその曲の } まで。文字数で切ると、拍の表（hyou）が長い曲で art に届かない
    # 窓は「先読み」で見る。ふつうに書くと1曲目の窓が2曲目を飲みこんで、
    # 2曲目以降が一度も当たらなくなる
    for m in re.finditer(r"title:\s*'([^']*)'(?=([^{}]*))", s, re.S):
        title, naka = m.group(1), m.group(2)
        art = re.search(r"art:\s*'([^']*)'", naka)
        hi = git_hi(u"title: '%s'" % title, 'js/afro-music.js')
        if not hi:
            continue
        out.append({'kind': u'曲', 'title': title, 'href': 'music',
                    'pic': art.group(1) if art else '', 'date': hi})
    return out


def hon():
    u"""本。index.html の HON_URL が入っていれば出す（空なら出さない）。"""
    m = re.search(r"var HON_URL = '([^']+)'", yomu('index.html'))
    if not m:
        return []
    hi = git_hi(m.group(1), 'index.html')
    if not hi:
        return []
    return [{'kind': u'本', 'title': u'誕生馬366', 'href': m.group(1),
             'pic': 'images/kyouuma/hon-icon.webp', 'date': hi}]


# ゲーム一覧に入らない遊び場。公開した日を手で書く
ASOBI = [
    {'kind': u'あそび', 'title': u'アフロ馬で決めよう', 'href': 'kimeru',
     'pic': 'images/kimeru/icon.webp', 'date': '2027-01-02'},
]


def main():
    mono = ASOBI + hon() + game() + comic() + music()
    # ゲームは先の日付のぶんも game.html に入れてある。公開日が来ていないものは出さない
    kyou = datetime.date.today().isoformat()
    mono = [x for x in mono if x['date'] <= kyou]
    mono.sort(key=lambda x: x['date'], reverse=True)
    erabu = mono[:KAZU]

    body = (
        u'/* ============================================================\n'
        u'   \u30c8\u30c3\u30d7\u306e\u300c\u3042\u305f\u3089\u3057\u3044\u3082\u306e\u300d\n'
        u'\n'
        u'   \u3053\u306e\u30d5\u30a1\u30a4\u30eb\u306f **\u624b\u3067\u76f4\u3055\u306a\u3044**\u3002\n'
        u'   \u4f55\u304b\u8db3\u3057\u305f\u3089 python _art/tools/shinchaku.py \u3092\u8d70\u3089\u305b\u308b\u3068\n'
        u'   \u4f5c\u308a\u306a\u304a\u3055\u308c\u308b\uff08\u30de\u30f3\u30ac\u3068\u66f2\u306e\u65e5\u4ed8\u306f git \u306e\u5c65\u6b74\u304b\u3089\uff09\u3002\n'
        u'\n'
        u'   NEW_MADE \u304c\u300c\u3044\u3064\u4f5c\u3063\u305f\u304b\u300d\u3002\n'
        u'   \u4e00\u756a\u65b0\u3057\u3044\u3082\u306e\u304c45\u65e5\u3088\u308a\u53e4\u3051\u308c\u3070\u3001\u30da\u30fc\u30b8\u5074\u304c\n'
        u'   \u5e2f\u3054\u3068\u51fa\u3055\u306a\u3044\u3002\u300c\u65b0\u7740\u300d\u304c\u53e4\u3073\u308b\u3068\u9006\u52b9\u679c\u306a\u305f\u3081\u3002\n'
        u'   ============================================================ */\n'
        u'\n'
        u"var NEW_MADE = '%s';\n\n" % kyou
        + u'var NEWS = ' + json.dumps(erabu, ensure_ascii=False, indent=2)
          .replace('\n', '\n') + u';\n'
    )
    io.open(DEST + '.tmp', 'w', encoding='utf-8', newline='\n').write(body)
    os.replace(DEST + '.tmp', DEST)

    print(u'%d \u4ef6 \u2192 %s' % (len(erabu), DEST))
    for m in erabu:
        print(u'  %s  %-6s %s' % (m['date'], m['kind'], m['title']))


if __name__ == '__main__':
    main()
