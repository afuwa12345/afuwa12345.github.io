/* ============================================================
   トップの「あたらしいもの」

   このファイルは **手で直さない**。
   何か足したら python _art/tools/shinchaku.py を走らせると
   作りなおされる（マンガと曲の日付は git の履歴から）。

   NEW_MADE が「いつ作ったか」。
   一番新しいものが45日より古ければ、ページ側が
   帯ごと出さない。「新着」が古びると逆効果なため。
   ============================================================ */

var NEW_MADE = '2026-12-28';

var NEWS = [
  {
    "kind": "曲",
    "title": "Forever Young",
    "href": "music",
    "pic": "images/music/forever-young.webp",
    "date": "2026-12-28"
  },
  {
    "kind": "曲",
    "title": "真夜中のアフロホース",
    "href": "music",
    "pic": "images/music/mayonaka.webp",
    "date": "2026-12-28"
  },
  {
    "kind": "マンガ",
    "title": "第31話　チャフワ、捕まる。",
    "href": "comic",
    "pic": "images/comic/31.webp",
    "date": "2026-12-27"
  },
  {
    "kind": "マンガ",
    "title": "第30話　誰にする？",
    "href": "comic",
    "pic": "images/comic/30.webp",
    "date": "2026-12-27"
  },
  {
    "kind": "マンガ",
    "title": "第29話　帰ってきた。",
    "href": "comic",
    "pic": "images/comic/29.webp",
    "date": "2026-12-27"
  }
];
