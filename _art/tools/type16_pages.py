# -*- coding: utf-8 -*-
u"""アフロ競走馬診断の「結果ページ」48枚を作る。

なぜ要るか:
    診断の結果は /type16?t=ENFJ-A のように、同じページに「?」を足した
    かたちで出していた。中身はJSで作っているので、XやLINEに貼っても
    プレビューに出るのはサイトのロゴだけ。誰の結果か分からず、
    「友だちの結果を見て自分もやる」という広がりかたができなかった。

    そこで結果ごとに本物のページを置き、そのページの og:image に
    結果のカードを入れる。カードは _ogp_gen.html で作った48枚
    （images/type16/ogp/ENFJ-A.jpg など）。

    検索には出さない（noindex）。48枚は3つずつ型の説明が同じなので、
    検索に出すと似たページが増えてサイト全体の評価を薄めかねない。
    シェアのプレビューは noindex でも出るので、目的は果たせる。

使いかた:
    python _art/tools/type16_pages.py

    もとのデータは js/afro-type16.js。ブラウザで読ませてJSONに
    落としたもの（_t16.json）を使う。作りなおすときは
    _ogp_dump.html と _ogp_gen.html（使い捨て）をもう一度走らせる。
"""
import io
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, '_art', 'tools', '_t16.json')
DEST = os.path.join(ROOT, 'type16')

HINA = u'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{full}｜{tname}｜アフロ競走馬診断 - AFRO Horse</title>
<meta name="description" content="{setsu}">
<!-- 結果ページは検索に出さない。3つずつ型の説明が同じで、
     似たページが48枚増えるとサイト全体の評価を薄めるため。
     シェアのプレビューは noindex でも出る -->
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://afro-horse.com/type16/{full}">
<meta property="og:type" content="article">
<meta property="og:title" content="{full}｜{tname}｜アフロ競走馬診断">
<meta property="og:description" content="{setsu}">
<meta property="og:image" content="https://afro-horse.com/images/type16/ogp/{full}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="https://afro-horse.com/type16/{full}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@AFUWA12345">
<meta name="theme-color" content="{ac}">
<link rel="icon" href="../favicon.ico">
<link rel="manifest" href="../manifest.json">

<script async src="https://www.googletagmanager.com/gtag/js?id=G-8NV6044LPZ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-8NV6044LPZ');
</script>

<link href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../css/afro.css">
<link rel="stylesheet" href="../css/afro2.css">
<style>
  body {{ --ac: {ac}; }}

  .rs {{ max-width: 760px; margin: 0 auto; padding: 18px 16px 48px; }}

  /* 共有カードをそのまま見せる。貼った先で出る絵と同じものなので、
     「これが流れていくんだ」が分かる */
  .rs-card {{
    width: 100%; height: auto; display: block; border-radius: 14px;
    box-shadow: 0 6px 20px rgba(0,0,0,.18); background: var(--paper-2);
  }}

  .rs-type {{
    margin: 22px 0 0; text-align: center;
    font-family: 'Anton', sans-serif; font-size: clamp(34px, 11vw, 62px);
    letter-spacing: 2px; color: var(--ac); line-height: 1;
  }}
  .rs-name {{
    margin: 6px 0 0; text-align: center;
    font-family: 'Dela Gothic One', sans-serif;
    font-size: clamp(17px, 5vw, 25px); color: var(--ink);
  }}
  .rs-copy {{
    margin: 14px 0 0; text-align: center; font-weight: 700;
    font-size: clamp(14px, 4vw, 17px); color: var(--ac);
  }}
  .rs-suf {{
    margin: 18px auto 0; max-width: 620px;
    background: var(--paper-2); border: 1px solid var(--rule);
    border-radius: 12px; padding: 13px 15px;
    font-size: 14px; line-height: 1.75; color: var(--ink);
  }}
  .rs-suf b {{ color: var(--ac); }}

  .rs-h {{
    margin: 30px 0 10px; text-align: center;
    font-family: 'Dela Gothic One', sans-serif; font-size: 16px; color: var(--ink);
  }}
  .rs-desc {{ font-size: 15px; line-height: 1.95; color: var(--ink); }}

  .rs-ul {{ display: grid; gap: 8px; margin: 10px 0 0; padding: 0; list-style: none; }}
  .rs-ul li {{
    background: var(--paper-2); border-left: 4px solid var(--ac);
    border-radius: 0 8px 8px 0; padding: 9px 12px; font-size: 14.5px;
  }}
  .rs-ul.bad li {{ border-left-color: var(--rule); color: var(--ink-dim); }}

  /* 馬の札 */
  .rs-horse {{
    margin: 16px 0 0; background: var(--ac); color: #fff;
    border-radius: 14px; padding: 16px 16px 18px; text-align: center;
  }}
  .rs-horse img {{ width: 58%; max-width: 230px; height: auto; display: block; margin: 0 auto; }}
  .rs-horse h3 {{
    margin: 6px 0 0; font-family: 'Dela Gothic One', sans-serif;
    font-size: clamp(20px, 6vw, 28px); color: #fff;
  }}
  .rs-horse .m {{ margin: 4px 0 0; font-size: 13px; opacity: .85; }}
  .rs-horse .w {{ margin: 10px 0 0; font-size: 13.5px; opacity: .92; line-height: 1.7; }}
  .rs-horse .y {{ margin: 8px 0 0; font-size: 14.5px; line-height: 1.8; }}

  /* 自分でやってみるボタン */
  .rs-go {{
    display: block; margin: 30px auto 0; max-width: 420px;
    background: var(--ac); color: #fff; text-decoration: none;
    border-radius: 999px; padding: 16px 20px; text-align: center;
    font-family: 'Dela Gothic One', sans-serif; font-size: 17px;
    box-shadow: 0 4px 0 rgba(0,0,0,.22);
  }}
  .rs-go:active {{ transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.22); }}
  .rs-sub {{
    margin: 10px 0 0; text-align: center; font-size: 12.5px; color: var(--ink-dim);
  }}
  .rs-back {{ margin: 24px 0 0; text-align: center; font-size: 13.5px; }}
  .rs-back a {{ color: var(--ink-dim); }}
</style>
</head>
<body class="theme-keiba">

<nav class="nav">
  <div class="nav-in">
    <a href="/" class="nav-logo">AFRO<em>Horse</em></a>
    <div class="nav-links">
      <a href="../keiba">KEIBA</a>
      <a href="../comic">COMIC</a>
      <a href="../game">GAME</a>
      <a href="../world">WORLD</a>
      <a href="../sns">SNS</a>
      <a href="../music">MUSIC</a>
    </div>
  </div>
</nav>

<main class="rs">
  <h1 class="pbanner-h1">{full}　{tname}｜アフロ競走馬診断</h1>

  <img class="rs-card" src="../images/type16/ogp/{full}.jpg"
       alt="{full}　{tname}　似ている競走馬は{uma}"
       width="1200" height="630" fetchpriority="high">

  <p class="rs-type">{full}</p>
  <p class="rs-name">{tname}</p>
  <p class="rs-copy">{copy}</p>

  <p class="rs-suf"><b>{suf}：{sufname}</b><br>{sufdesc}</p>

  <h2 class="rs-h">どんな人？</h2>
  <p class="rs-desc">{desc}</p>

  <h2 class="rs-h">強いところ</h2>
  <ul class="rs-ul">{good}</ul>

  <h2 class="rs-h">気をつけるところ</h2>
  <ul class="rs-ul bad">{bad}</ul>

  <h2 class="rs-h">似ている競走馬</h2>
  <div class="rs-horse">
    <img src="../images/type16/{code}_{suf}.webp" alt="{uma}"
         width="359" height="400" loading="lazy">
    <h3>{uma}</h3>
    <p class="m">{era}　脚質：{ky}</p>
    <p class="w">主な勝ち鞍：{win}</p>
    <p class="y">{why}</p>
  </div>

  <a class="rs-go" href="../type16">自分の型を調べる</a>
  <p class="rs-sub">30問・1〜2分。登録はいりません</p>

  <p class="rs-back"><a href="../type16?t={full}">この結果を診断ページで開く</a></p>
</main>

<footer>
  <div class="f-in">
    <div class="f-copy">© 2026–2027 AFRO Horse.　※エンタメ目的のサイトです。馬券の購入は自己責任でお願いします。</div>
  </div>
</footer>

</body>
</html>
'''


def e(s):
    u"""HTMLに置くための逃がし。引用符も含めて、属性の中でも安全にする。"""
    return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
             .replace('"', '&quot;'))


def main():
    d = json.load(io.open(DATA, encoding='utf-8'))
    if not os.path.isdir(DEST):
        os.makedirs(DEST)

    dekita = 0
    for full in sorted(d['R']):
        r = d['R'][full]
        code, suf = r['code'], r['suf']
        t = d['TYPES'][code]
        h = r['horse'] or {}
        sf = d['SUF'][suf]

        setsu = u'%s（%s）の結果。似ている競走馬は%s。%s' % (
            full, t['name'], h.get('n', ''), t['copy'])
        setsu = re.sub(r'\s+', ' ', setsu)[:118]

        honbun = HINA.format(
            full=e(full), code=e(code), suf=e(suf),
            tname=e(t['name']), ac=t['ac'],
            copy=e(t['copy']), desc=e(t['desc']),
            setsu=e(setsu),
            sufname=e(sf['name']), sufdesc=e(sf['desc']),
            good=u''.join(u'<li>%s</li>' % e(x) for x in t['good']),
            bad=u''.join(u'<li>%s</li>' % e(x) for x in t['bad']),
            uma=e(h.get('n', '')), era=e(h.get('era', '')),
            ky=e(h.get('ky', '')), win=e(h.get('win', '')),
            why=e(h.get('why', '')),
        )
        p = os.path.join(DEST, full + '.html')
        io.open(p + '.tmp', 'w', encoding='utf-8', newline='\n').write(honbun)
        os.replace(p + '.tmp', p)
        dekita += 1

    print(u'%d \u679a \u4f5c\u3063\u305f \u2192 %s' % (dekita, DEST))


if __name__ == '__main__':
    main()
