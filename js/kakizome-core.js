/* アフロかきぞめ　中身だけ（絵も音も入れない）
 *
 * ページ（game/kakizome.html）と、強さを測る道具（_art/kakizome/measure.js）が
 * **おなじこのファイルを読む。** ここを直せば両方が直る。
 *
 * 遊びかた:
 *   お手本の線を指でなぞる。書き順どおりに1本ずつ。
 *   **速さではなく、どれだけお手本に近いかで点が決まる。**
 *
 * 点の出しかた（ここがこのゲームの芯）:
 *   なぞった道とお手本の線の「ずれ」を、**両方向から**測って平均する。
 *     お手本→なぞった道 … なぞり残した所があると、ここが大きくなる
 *     なぞった道→お手本 … よそへ行くと、ここが大きくなる
 *   片方だけだと抜け道ができる。お手本→だけなら線の上をぐるぐるして稼げるし、
 *   なぞった道→だけなら、書き出しだけちょんと触れば満点になってしまう。
 *
 * 長さの単位は「字の箱のはば」に対する割合。画面の大きさに関わらず同じ。
 */
var KakizomeCore = (function () {
  'use strict';

  /* ── 字 ───────────────────────────────────────────────
     線は書き順の順に並べる。座標は字の箱の中の 0〜1。
     やさしい字から。「犬」は「大」＋点なので、横→left払い→right払い→点。 */
  var CHARS = [
    {
      name: '一', yomi: 'いち',
      strokes: [
        [[0.14, 0.55], [0.35, 0.51], [0.60, 0.48], [0.86, 0.46]]
      ]
    },
    {
      name: '人', yomi: 'ひと',
      strokes: [
        [[0.52, 0.14], [0.45, 0.34], [0.35, 0.55], [0.22, 0.80], [0.14, 0.91]],
        [[0.47, 0.40], [0.57, 0.56], [0.69, 0.74], [0.82, 0.91]]
      ]
    },
    {
      name: '犬', yomi: 'いぬ',
      strokes: [
        [[0.16, 0.31], [0.40, 0.29], [0.64, 0.27], [0.84, 0.26]],
        [[0.54, 0.11], [0.47, 0.31], [0.37, 0.53], [0.24, 0.77], [0.15, 0.91]],
        [[0.45, 0.46], [0.56, 0.61], [0.68, 0.77], [0.80, 0.91]],
        [[0.73, 0.07], [0.81, 0.18]]
      ]
    }
  ];

  var SAMPLE = 64;      /* お手本も、なぞった道も、この数に取りなおして測る */
  var MINLEN = 0.04;    /* これより短い道は「書いていない」ことにする */
  var TOL = 0.085;      /* ずれがこれだけあると0点。字の箱のはばに対する割合 */
  var PER = 1000;       /* 1本の満点 */
  var CLEAN = 0.025;    /* これより近いと「きれい」 */
  var OKAY = 0.050;     /* これより近いと「まあまあ」。これ以上は墨が飛ぶ */
  /* 1字の平均がこれより近いと花まる。**0.030 だと「ふつうに書く人」でも
     7割もらえて、ありがたみが無かったので 0.022 に詰めた。** */
  var MARU_AT = 0.022;
  var MARU_PT = 500;

  /* ── 線をはかる道具 ───────────────────────────────── */

  function dist2(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  }

  /* 点から線ぶん（1本）までの距離 */
  function toSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var dd = dx * dx + dy * dy;
    var t = dd > 0 ? ((px - ax) * dx + (py - ay) * dy) / dd : 0;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    return Math.sqrt(dist2(px, py, ax + dx * t, ay + dy * t));
  }

  /* 点から、つながった線ぜんぶまでの、いちばん近い距離 */
  function toPath(px, py, path) {
    if (path.length === 1) {
      return Math.sqrt(dist2(px, py, path[0][0], path[0][1]));
    }
    var best = Infinity;
    for (var i = 0; i < path.length - 1; i++) {
      var d = toSeg(px, py, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]);
      if (d < best) best = d;
    }
    return best;
  }

  function pathLen(path) {
    var s = 0;
    for (var i = 0; i < path.length - 1; i++) {
      s += Math.sqrt(dist2(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]));
    }
    return s;
  }

  /* 長さで等間かくに取りなおす。
     **指が止まっていた所に点がたまるので、取りなおさないと
     そこばかり重く見てしまう。** */
  function resample(path, n) {
    var total = pathLen(path);
    if (total <= 0) return [[path[0][0], path[0][1]]];
    var step = total / (n - 1);
    var out = [[path[0][0], path[0][1]]];
    var i = 0, acc = 0;
    var cx = path[0][0], cy = path[0][1];
    while (out.length < n && i < path.length - 1) {
      var nx = path[i + 1][0], ny = path[i + 1][1];
      var seg = Math.sqrt(dist2(cx, cy, nx, ny));
      if (acc + seg >= step && seg > 0) {
        var t = (step - acc) / seg;
        cx = cx + (nx - cx) * t;
        cy = cy + (ny - cy) * t;
        out.push([cx, cy]);
        acc = 0;
      } else {
        acc += seg;
        cx = nx; cy = ny;
        i++;
      }
    }
    while (out.length < n) out.push([path[path.length - 1][0], path[path.length - 1][1]]);
    return out;
  }

  function meanTo(from, to) {
    var s = 0;
    for (var i = 0; i < from.length; i++) s += toPath(from[i][0], from[i][1], to);
    return s / from.length;
  }

  /* ── 採点 ─────────────────────────────────────────── */

  /* model … お手本の線、path … なぞった道（どちらも [[x,y],…]）
     返すもの { err: ずれ, pt: 点, how: 'clean'|'okay'|'messy'|'none' } */
  function score(model, path) {
    if (!path || path.length < 2 || pathLen(path) < MINLEN) {
      return { err: TOL, pt: 0, how: 'none' };
    }
    var a = resample(model, SAMPLE);
    var b = resample(path, SAMPLE);
    var err = (meanTo(a, b) + meanTo(b, a)) / 2;
    var pt = Math.round(PER * (1 - err / TOL));
    if (pt < 0) pt = 0;
    var how = (err < CLEAN) ? 'clean' : (err < OKAY ? 'okay' : 'messy');
    return { err: err, pt: pt, how: how };
  }

  function maxScore() {
    var n = 0;
    for (var i = 0; i < CHARS.length; i++) n += CHARS[i].strokes.length;
    return n * PER + CHARS.length * MARU_PT;
  }

  /* ── 進みぐあい ───────────────────────────────────── */

  function start() {
    return {
      ci: 0,            /* いま何字め */
      si: 0,            /* いま何本め */
      score: 0,
      done: false,
      errs: [],         /* この字のずれ */
      drawn: [],        /* この字の、なぞり終わった道 */
      sheets: []        /* 書き終わった字 { name, paths, errs, maru } */
    };
  }

  function charOf(st) { return CHARS[st.ci]; }

  function strokeOf(st) {
    var c = CHARS[st.ci];
    return c ? c.strokes[st.si] : null;
  }

  /* 1本なぞり終わったとき。できごとの列を返す */
  function submit(st, path) {
    if (st.done) return [];
    var model = strokeOf(st);
    if (!model) return [];
    var r = score(model, path);
    var ev = [{ type: 'stroke', how: r.how, pt: r.pt, err: r.err, path: path }];
    st.score += r.pt;
    st.errs.push(r.err);
    st.drawn.push(path);
    st.si++;

    var c = CHARS[st.ci];
    if (st.si >= c.strokes.length) {
      var avg = 0;
      for (var i = 0; i < st.errs.length; i++) avg += st.errs[i];
      avg /= st.errs.length;
      var maru = avg < MARU_AT;
      if (maru) st.score += MARU_PT;
      ev.push({ type: 'char', name: c.name, avg: avg, maru: maru });
      st.sheets.push({
        name: c.name, paths: st.drawn.slice(), errs: st.errs.slice(), maru: maru
      });
      st.ci++;
      st.si = 0;
      st.errs = [];
      st.drawn = [];
      if (st.ci >= CHARS.length) {
        st.done = true;
        ev.push({ type: 'end' });
      } else {
        ev.push({ type: 'next', name: CHARS[st.ci].name });
      }
    }
    return ev;
  }

  return {
    CHARS: CHARS,
    SAMPLE: SAMPLE, TOL: TOL, PER: PER,
    CLEAN: CLEAN, OKAY: OKAY, MARU_AT: MARU_AT, MARU_PT: MARU_PT,
    start: start, charOf: charOf, strokeOf: strokeOf, submit: submit,
    score: score, resample: resample, pathLen: pathLen, maxScore: maxScore
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = KakizomeCore;
}
