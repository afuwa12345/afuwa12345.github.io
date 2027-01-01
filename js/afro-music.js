/* ============================================================
   Music ページ（music.html）の曲リスト

   ▼ 曲を足すとき
     TRACKS のいちばん上に1つ足すだけ。上から順に並びます。

       id     … 曲の見分け（英数字。一度つけたら変えない）
       title  … 曲名
       artist … 歌・演奏。空にすると AFRO Horse になる
       src    … 音のファイル。audio/ に入れる
       art    … ジャケットの絵。images/music/ に入れる。
                空にすると既定の絵（MUSIC_ART）になる
       note   … 曲名の下に出る一言。無くてもよい
       pv     … PV（YouTube）のURL。入れると再生画面に
                「PVをみる」が出て、押すと別タブで開く（曲は止まる）。
                空 '' ならボタンを出さない。まだ出していないPVは空のまま
       bpm    … 曲の速さ。haku は、はじめの拍の秒。AFRO NIGHT の5頭が
                これに合わせて踊る。手で書かなくていい。曲を足したら
                python -X utf8 _art/night/haku.py を1回うごかすと入る。
                速さがゆれる曲は haku のかわりに hyou（8拍ごとの時刻）になる

   ▼ 曲の足しかた（元のファイルの置き場所）
     デスクトップの AFRO_HORSE_動画/名馬SONG/ の下に、曲ごとの
     フォルダがある。そこから
       ・走れ〇〇.mp3                → audio/ に入れる
       ・〇〇_アルバムアート_3000.jpg → images/music/ に 900x900 で入れる
     という形。mp3 は作りなおさず、中に埋まっているジャケットだけ
     外して軽くしている（ffmpeg -map 0:a -c:a copy -vn）。
   ============================================================ */

/* ジャケットが無い曲に使う絵 */
var MUSIC_ART = 'images/afuwa_radio.webp';

var TRACKS = [
  {
    id: 'fukukitaru',
    title: '福が来た！',
    artist: '',
    src: 'audio/fukukitaru.m4a',
    bpm: 147.33, hyou: [0.4, 3.68, 6.96, 10.23, 13.49, 16.76, 20.02, 23.29, 26.56, 29.83, 33.09, 36.35, 39.62, 42.89, 46.15, 49.41, 52.66, 55.92, 59.17, 62.43, 65.69, 68.94, 72.19, 75.45, 78.71, 81.97, 85.22, 88.48, 91.73, 94.99, 98.24, 101.5, 104.75, 108.01, 111.27, 114.52, 117.78, 121.04, 124.3, 127.57, 130.82, 134.08, 137.34, 140.61, 143.87, 147.12, 150.39, 153.67, 156.97, 160.29, 163.6, 166.91, 170.21, 173.51, 176.8, 180.06, 183.32, 186.59, 189.85, 193.11, 196.38, 199.64, 202.91, 206.2, 209.51, 212.85, 216.17, 219.47, 222.78, 226.09],
    art: 'images/music/fukukitaru.webp',
    note: '',
    pv: 'https://www.youtube.com/watch?v=JWS2ljac8MY'
  },
  {
    id: 'tenkatore',
    title: 'アフロ天下取れ',
    artist: '',
    src: 'audio/tenkatore.m4a',
    bpm: 110.49, hyou: [0.12, 4.4, 8.67, 12.89, 17.17, 21.55, 25.89, 30.23, 34.57, 38.91, 43.25, 47.57, 51.91, 56.25, 60.61, 64.98, 69.32, 73.67, 78.01, 82.35, 86.69, 91.03, 95.36, 99.7, 104.04, 108.39, 112.73, 117.08, 121.43, 125.8, 130.16, 134.52, 138.88, 143.23, 147.59, 151.96, 156.33, 160.7, 165.06, 169.43, 173.79, 178.16, 182.53, 186.9, 191.27, 195.64, 200, 204.37, 208.76, 213.16, 217.54, 221.93, 226.33],
    art: 'images/music/tenkatore.webp',
    note: '',
    pv: ''
  },
  {
    id: 'goldship',
    title: '勝った！勝った！立った！',
    artist: '',
    src: 'audio/goldship.m4a',
    bpm: 143.98, haku: 0.316,
    art: 'images/music/goldship.webp',
    note: '',
    pv: 'https://www.youtube.com/watch?v=0CofJJKYLwE'
  },
  {
    id: 'foreveryoung',
    title: 'Forever Young',
    artist: '',
    src: 'audio/forever-young.m4a',
    bpm: 147.90, haku: 0.041,
    art: 'images/music/forever-young.webp',
    note: '',
    pv: 'https://www.youtube.com/watch?v=TI_TYTexVns'
  },
  {
    id: 'mayonaka',
    title: '真夜中のアフロホース',
    artist: '',
    src: 'audio/mayonaka.m4a',
    bpm: 175.52, haku: 0.046,
    art: 'images/music/mayonaka.webp',
    note: '',
    pv: ''
  },
  {
    id: 'fuufuu',
    title: 'アーフワフーフー',
    artist: '',
    src: 'audio/aafuwa-fuufuu.m4a',
    bpm: 150.00, haku: 0.075,
    art: 'images/music/fuufuu.webp',
    note: '',
    pv: ''
  },
  {
    id: 'bakusou',
    title: 'アフロホース爆走',
    artist: '',
    src: 'audio/bakusou.m4a',
    bpm: 169.99, haku: 0.027,
    art: 'images/music/bakusou.webp',
    note: '',
    pv: ''
  }
];

/* まだ出さない曲。
   出すときは、下のカタマリを外して TRACKS の中に戻す。
   音と絵のファイルは消していないので、戻すだけで聞けるようになる。

  {
    id: 'regaleira',
    title: '走れレガレイラ',
    artist: '',
    src: 'audio/hashire-regaleira.m4a',
    art: 'images/music/regaleira.webp',
    note: ''
  },
*/
