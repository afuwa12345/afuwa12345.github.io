/* アフロふくわらい ― 遊びの中身だけ。
   ゲームのページと _art/fukuwarai/measure.js が、この同じものを読む。
   絵や画面のことは一切書かない（数字は「顔の絵に対する割合」で持つ）。 */
(function (root) {
  'use strict';

  /* ---------- 正解の場所 ----------
     images/fukuwarai/face.webp に対する割合。
     顔の肌のところは よこ 0.222〜0.773（まんなか 0.498）、たて 0.370〜0.916。
     この数字は _art/fukuwarai/cut.py が測って出したもの。目分量ではない。
     w は、画面に出すときの大きさ（顔の絵のはばに対する割合）。 */
  var SPOT = {
    brow_left:  { x: 0.383, y: 0.470, w: 0.130 },
    brow_right: { x: 0.613, y: 0.470, w: 0.130 },
    eye_left:   { x: 0.383, y: 0.558, w: 0.092 },
    eye_right:  { x: 0.613, y: 0.558, w: 0.092 },
    muzzle:     { x: 0.498, y: 0.778, w: 0.280 },
    blush:      { x: 0.498, y: 0.718, w: 0.500 }
  };

  /* 渡していく順番。顔は外から内へ組んでいくほうが、やっていて分かりやすい */
  var ORDER = ['brow_left', 'brow_right', 'eye_left', 'eye_right', 'blush', 'muzzle'];

  /* 画面に出す名前。**見る人から見た左右**で書く（キャラの左右ではない）。
     「みぎのまゆ」と言われて画面の左に置く人はいない */
  var LABEL = {
    brow_left:  'ひだりの まゆ',
    brow_right: 'みぎの まゆ',
    eye_left:   'ひだりの め',
    eye_right:  'みぎの め',
    blush:      'ほっぺ',
    muzzle:     'はなと くち'
  };

  var PT = 1500;      /* パーツ1個の満点 */
  var ZERO = 0.18;    /* 顔のはばの0.18ずれたら0点。目と目の間が0.23なので、
                         「となりの目の場所に置いたら0点」くらいの辛さ。
                         ここを甘くすると、はじめての人でも7割取れてしまって、
                         成績の段がただの飾りになる（1回0.33で試して失敗した） */
  var SYM = 900;      /* 目の高さがそろっていたときの、おまけ点 */
  var ROUNDS = 3;

  /* ---------- 1回ぶんの決まり ----------
     1回目 … 顔はまっすぐ、止まっている
     2回目 … 顔がかたむいている（置く場所も一緒にかたむく）
     3回目 … 顔がゆっくり揺れている。**放した瞬間**の向きで採点する */
  function conf(n) {
    /* かたむきは 0.30rad（17度）。12度で試したら、のっぺらぼうの顔が
       左右対称すぎて、かたむいていることに気づけなかった */
    if (n === 2) return { n: 2, tilt: 0.30, sway: 0, period: 1 };
    if (n >= 3)  return { n: 3, tilt: 0, sway: 0.26, period: 3.4 };
    return { n: 1, tilt: 0, sway: 0, period: 1 };
  }

  /* その時刻の顔の向き（ラジアン） */
  function angleAt(c, t) {
    if (!c.sway) return c.tilt;
    return c.tilt + c.sway * Math.sin(t * 2 * Math.PI / c.period);
  }

  /* 顔の箱の中の割合 (lx,ly) を、顔のまんなかまわりに -ang 回して、
     「まっすぐ立った顔」の中の割合に直す。
     **ページと measure.js が必ずこれを通ること。**
     どちらかが自前で回すと、採点と見た目がずれる */
  function unrotate(lx, ly, ang) {
    var dx = lx - 0.5, dy = ly - 0.5;
    var c = Math.cos(-ang), s = Math.sin(-ang);
    return { x: 0.5 + dx * c - dy * s, y: 0.5 + dx * s + dy * c };
  }

  /* 逆（まっすぐの顔の中の場所 → かたむいた画面での場所）。
     正解の見本を出すときと、遊ぶ人の模型が使う */
  function rotate(lx, ly, ang) {
    return unrotate(lx, ly, -ang);
  }

  /* パーツを1個置く。lx,ly は顔の箱の中の割合（まだ回していない生の位置） */
  function place(c, t, key, lx, ly) {
    var p = unrotate(lx, ly, angleAt(c, t));
    var s = SPOT[key];
    var d = Math.sqrt((p.x - s.x) * (p.x - s.x) + (p.y - s.y) * (p.y - s.y));
    var v = Math.round(PT * (1 - d / ZERO));
    if (v < 0) v = 0;
    return { key: key, x: p.x, y: p.y, d: d, pt: v };
  }

  /* 目の高さがそろっていたら、おまけ点。
     ふくわらいは「ずれているほど笑える」が、点は**そろえた人に**入れる */
  function bonus(placed) {
    var a = null, b = null, i;
    for (i = 0; i < placed.length; i++) {
      if (placed[i].key === 'eye_left') a = placed[i];
      if (placed[i].key === 'eye_right') b = placed[i];
    }
    if (!a || !b) return 0;
    var dy = Math.abs(a.y - b.y);
    var v = Math.round(SYM * (1 - dy / 0.09));
    return v > 0 ? v : 0;
  }

  function roundScore(placed) {
    var s = 0;
    for (var i = 0; i < placed.length; i++) s += placed[i].pt;
    return s + bonus(placed);
  }

  function game() {
    return { score: 0, round: 1, placed: [], done: false };
  }

  root.FukuwaraiCore = {
    SPOT: SPOT, ORDER: ORDER, LABEL: LABEL,
    PT: PT, ZERO: ZERO, SYM: SYM, ROUNDS: ROUNDS,
    conf: conf, angleAt: angleAt, unrotate: unrotate, rotate: rotate,
    place: place, bonus: bonus, roundScore: roundScore, game: game
  };
}(typeof window !== 'undefined' ? window : global));

if (typeof module !== 'undefined' && module.exports) {
  module.exports = (typeof window !== 'undefined' ? window : global).FukuwaraiCore;
}
