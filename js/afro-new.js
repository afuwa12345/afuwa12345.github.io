/* ============================================================
   トップの「あたらしいもの」

   このファイルは **手で直さない**。
   何か足したら python _art/tools/shinchaku.py を走らせると
   作りなおされる（マンガと曲の日付は git の履歴から）。

   NEW_MADE が「いつ作ったか」。
   一番新しいものが45日より古ければ、ページ側が
   帯ごと出さない。「新着」が古びると逆効果なため。
   ============================================================ */

var NEW_MADE = '2026-12-27';

var NEWS = [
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
  },
  {
    "kind": "マンガ",
    "title": "第28話　箱を追え！",
    "href": "comic",
    "pic": "images/comic/28.webp",
    "date": "2026-12-27"
  },
  {
    "kind": "曲",
    "title": "アーフワフーフー",
    "href": "music",
    "pic": "images/music/fuufuu.webp",
    "date": "2026-12-26"
  },
  {
    "kind": "曲",
    "title": "アフロホース爆走",
    "href": "music",
    "pic": "images/music/bakusou.webp",
    "date": "2026-12-26"
  }
];
