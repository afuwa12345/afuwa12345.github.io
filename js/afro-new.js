/* ============================================================
   トップの「あたらしいもの」

   このファイルは **手で直さない**。
   何か足したら python _art/tools/shinchaku.py を走らせると
   作りなおされる（マンガと曲の日付は git の履歴から）。

   NEW_MADE が「いつ作ったか」。
   一番新しいものが45日より古ければ、ページ側が
   帯ごと出さない。「新着」が古びると逆効果なため。
   ============================================================ */

var NEW_MADE = '2027-01-01';

var NEWS = [
  {
    "kind": "ゲーム",
    "title": "アフロふくわらい",
    "href": "game/fukuwarai",
    "pic": "images/icon/fukuwarai.webp",
    "date": "2027-01-01"
  },
  {
    "kind": "曲",
    "title": "アフロ天下取れ",
    "href": "music",
    "pic": "images/music/tenkatore.webp",
    "date": "2027-01-01"
  },
  {
    "kind": "ゲーム",
    "title": "アフロだるま",
    "href": "game/daruma",
    "pic": "images/icon/daruma.webp",
    "date": "2026-12-31"
  },
  {
    "kind": "本",
    "title": "誕生馬366",
    "href": "https://www.amazon.co.jp/dp/B0HY6JZJZB",
    "pic": "images/kyouuma/hon-icon.webp",
    "date": "2026-12-30"
  },
  {
    "kind": "マンガ",
    "title": "第32話　チャフワがいない。",
    "href": "comic",
    "pic": "images/comic/32.webp",
    "date": "2026-12-30"
  }
];
