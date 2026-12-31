/* アフロたこあげ — 遊びの中身だけ。絵も音も出さない。
 *
 * このファイルは2か所から読む。ここが元で、どちらも同じ数字で動く:
 *   game/tako.html      … 人が遊ぶほう
 *   _art/tako/measure.js … 成績の境目を測るほう
 * 片方だけ直すと、成績の境目がずれる。
 *
 * 指で凧を横に動かす。それだけ。
 *   放っておくと風がぬけて、凧は落ちていく（lift がへる）。
 *   **上昇気流（wind）に重ねている間だけ、風が入って上がる。**
 *   これを拾いにいくのが、このゲームの芯。
 *   木のてっぺん・電線・カラスに当たると落ちる。地面まで落ちても1回ぶん。
 *   3回落ちたら終わり。**どこまで高く上げられたかが点。**
 *
 * 長さの単位はメートル。画面のたて1枚ぶんが VIEW（100m）。
 * 横は 0〜1 の割合で持つ（画面の幅が機種でちがっても、同じ遊びになるように）。
 */
var TakoCore = (function () {
  'use strict';

  var VIEW = 100;             /* 画面のたて1枚＝100m */
  var LIVES = 3;
  /* **風がやむまでの時間。** これが無いと、うまい人は安全な高さで
     いつまでも浮いていられて、ゲームが終わらない（1回目・2回目の実測で、
     いちばんうまい人が20分以上飛びつづけ、腕前の差がまったく出なかった）。
     時間を切ると「どれだけ速く上がれたか」が点になって、差が出る */
  var TIME = 90;

  /* **はじめは風いっぱいで放す。** ここを下げると、1回ぶんの風で
     上がれる高さが、はじめの上昇気流に届かなくなって、
     どんな人でもそこで終わる（1回目の実測で全員104mだった） */
  var LIFT0 = 100, LIFT_MAX = 100;
  /* これより風が上なら上がる、下なら落ちる。
     **低いところに置くこと。** 40（まんなか）にしていたときは、
     「風が入る時間」と「抜ける時間」がちょうど釣りあう高さで
     みんなが止まってしまい、どの腕前も500mで頭打ちになった。
     15 まで下げると、風を拾えている人は上がりっぱなし、
     拾えていない人はゆっくり落ちるだけ、と**はっきり二つに分かれる** */
  var NEUTRAL = 15;
  /* 上がる速さ[m/秒] = (lift - NEUTRAL) * K。
     **ここを上げすぎない。** 1.15 にしたら、風いっぱいで 69m/秒＝画面0.7枚/秒。
     つぎの行まで1秒を切って、よける間が無くなった（じゃまもののほうが
     むずかしいのではなく、ただ見えないだけになる） */
  var K = 0.60;        /* 風100で +51m/秒、風0で -9m/秒 */
  var GAIN = 34;              /* 上昇気流の中で、1秒に入る風 */
  var HIT_DROP = 35;          /* ぶつかって落ちる高さ(m) */
  var TUMBLE = 0.9;           /* ぶつかって、きりきり舞いする秒数 */

  /* 横に動ける速さ（画面はば/秒）。
     **ここが、このゲームの腕前のほとんどを決める。**
     1.15 にしていたときは、画面のはしからはしまで1秒かからず、
     つぎの上昇気流にはだれでも間に合った。だから「先を見て、早めに
     向かいはじめる」という腕前がまったく点に出なかった（実測で、
     どの腕前も風の中にいる時間が31%で同じだった）。
     遅くすると、どの風を拾いにいくかを先に決めた人が勝つようになる */
  var VX = 0.52;
  var XMIN = 0.08, XMAX = 0.92;

  /* 当たり判定。凧は絵より小さめ（_art/tako/cut.py が出した 0.495 / 0.460 より
     さらに小さく取って、遊ぶ人に甘くしてある） */
  var KW = 0.10, KH = 8;

  /* 当たり判定のはば。**絵の見た目より細くしてある。**
     絵は横長に描かせてあるが、見た目どおりの太さで当てると、
     電線1本で画面の半分がふさがって、よけようが無くなる */
  var ITEM = {
    tree: { w: 0.22, h: 9,  bad: true },
    wire: { w: 0.30, h: 5,  bad: true },
    bird: { w: 0.20, h: 8,  bad: true },
    wind: { w: 0.12, h: 45, bad: false }   /* 細い。ねらって入る */
  };
  var SLOT = [0.17, 0.38, 0.62, 0.83];

  /* 種から決まる乱数。同じ種なら同じ空になる（測るほうで要る） */
  function rng(seed) {
    var s = (seed | 0) || 1;
    return function () {
      s ^= s << 13; s |= 0;
      s ^= s >>> 17;
      s ^= s << 5; s |= 0;
      return ((s >>> 0) % 100000) / 100000;
    };
  }

  /* 高さで、空のきびしさが変わる */
  function conf(h) {
    /* **実際に行ける高さに合わせてきびしくする。** はじめ 2500m で
       きつくしていたが、だれもそこまで行けず、ずっと同じ空のままだった */
    var p = Math.min(1, h / 3000);
    return {
      gap: 95 - 35 * p,          /* 行と行の間（m） */
      /* **上昇気流は、ほとんどの行に出すこと。** 0.85→0.45 にしていたときは、
         風の無い行が続くかどうかの運で点が決まって、腕前の差が消えた。
         たくさん出しておいて、「細い風にちゃんと入れるか」で差をつける */
      pw: 0.95 - 0.25 * p,       /* 上昇気流が出る率 */
      /* じゃまものの数。**2本にするのを遅らせること。**
         早くから2本にすると、うまい人も90秒を待たずに3回ぶつかって
         終わってしまい、点が「どこまで上がれたか」ではなく
         「運よく当たらなかったか」になる */
      n: (p > 0.6) ? 2 : 1,
      loss: 9 + 4 * p            /* 1秒に抜ける風 */
    };
  }

  /* 高さで、出てくるじゃまものの種類が変わる。
     木は地面のそば、電線は中ぐらい、カラスはどこまででも来る */
  function pickBad(h, r) {
    if (h < 350) return r() < 0.55 ? 'tree' : 'wire';
    if (h < 900) return r() < 0.5 ? 'wire' : 'bird';
    return r() < 0.8 ? 'bird' : 'wire';
  }

  function start(seed) {
    var st = {
      t: 0,
      h: 40,                 /* いまの高さ(m) */
      maxH: 40,
      lift: LIFT0,
      v: 0,
      x: 0.5,
      lives: LIVES,
      tumble: 0,
      inWind: false,
      items: [],
      /* **1行目は、放してすぐ届く高さに置くこと。**
         風いっぱい(100)から上がれるのは 1.15*60*60/(2*loss) ≒ 230m だが、
         はじめの1本を遠くに置くと、そこへ着くころには風が抜けている */
      nextH: 75,             /* つぎに行を置く高さ */
      r: rng(seed),
      lastWind: -1,     /* 前の行の上昇気流の場所。ま上を空けるため */
      done: false
    };
    spawnTo(st, st.h + VIEW * 1.6);
    return st;
  }

  /* その横位置を、凧がすりぬけられるか */
  function clearAt(row, x) {
    for (var i = 0; i < row.length; i++) {
      if (Math.abs(row[i].x - x) < (row[i].w + KW) / 2) return false;
    }
    return true;
  }

  /* 4つの置き場のうち、通れるものの数 */
  function lanes(row) {
    var k = 0;
    for (var i = 0; i < 4; i++) if (clearAt(row, SLOT[i])) k++;
    return k;
  }

  function spawnRow(st, y) {
    var c = conf(y);
    var i, tries, row = [];

    /* **前の行の上昇気流の、ま上は通れるようにしておく。**
       ふさぐと、風に乗って上がっている人が、どう動いても当たる所ができる。
       むずかしいのではなく、ただ理不尽（実測で、いちばんうまい人まで
       20秒で終わっていた原因がこれ） */
    var keep = (st.lastWind >= 0) ? SLOT[st.lastWind] : -1;

    for (i = 0; i < c.n; i++) {
      for (tries = 0; tries < 16; tries++) {
        var slot = Math.floor(st.r() * 4);
        var type = pickBad(y, st.r);
        var cand = { type: type, x: SLOT[slot], y: y,
                     w: ITEM[type].w, h: ITEM[type].h, bad: true, gone: false };
        var next = row.concat([cand]);
        /* **置いたあとも、通り道が2本は残ること。**
           じゃまものは置き場の間かくより太いので、数だけ見ていると
           となりの置き場まで埋まって、通れない行ができる */
        if (keep >= 0 && !clearAt(next, keep)) continue;
        if (lanes(next) < 2) continue;
        row.push(cand);
        break;
      }
    }

    /* 上昇気流は、通れる所に置く。
       **必ず拾える所に置くこと。** 拾えない所にあると、ただの飾りになる */
    var wp = [];
    for (i = 0; i < 4; i++) if (clearAt(row, SLOT[i])) wp.push(i);
    st.lastWind = -1;
    if (st.r() < c.pw && wp.length) {
      var ws = wp[Math.floor(st.r() * wp.length)];
      row.push({ type: 'wind', x: SLOT[ws], y: y + ITEM.wind.h * 0.5,
                 w: ITEM.wind.w, h: ITEM.wind.h, bad: false, gone: false });
      st.lastWind = ws;
    }

    for (i = 0; i < row.length; i++) st.items.push(row[i]);
  }

  function spawnTo(st, top) {
    var guard = 0;
    while (st.nextH < top && guard++ < 400) {
      spawnRow(st, st.nextH);
      st.nextH += conf(st.nextH).gap;
    }
  }

  function overlap(st, it) {
    return Math.abs(it.x - st.x) < (it.w + KW) / 2 &&
           Math.abs(it.y - st.h) < (it.h + KH) / 2;
  }

  /* 時間を進める。aim は指が差している横の位置（0〜1）。
     返すのは、この間に起きたこと */
  function step(st, dt, aim) {
    var ev = [];
    if (st.done) return ev;
    st.t += dt;
    if (st.t >= TIME) {
      st.t = TIME;
      st.done = true;
      ev.push({ type: 'end', why: 'time' });
      return ev;
    }
    var c = conf(st.h);

    /* 横の動き。きりきり舞いの間は、指がきかない */
    if (st.tumble > 0) {
      st.tumble -= dt;
      if (st.tumble <= 0) ev.push({ type: 'recover' });
    } else if (typeof aim === 'number') {
      var d = aim - st.x;
      var m = VX * dt;
      st.x += (Math.abs(d) <= m) ? d : (d > 0 ? m : -m);
      if (st.x < XMIN) st.x = XMIN;
      if (st.x > XMAX) st.x = XMAX;
    }

    /* 風。上昇気流に重なっているあいだだけ入る */
    var wind = false;
    for (var i = 0; i < st.items.length; i++) {
      var it = st.items[i];
      if (it.gone) continue;
      if (!overlap(st, it)) continue;
      if (it.bad) {
        it.gone = true;
        st.lives -= 1;
        /* **ぶつかっても、風を半分は残すこと。** 0 にしたら、
           低いところでぶつかった人がそのまま地面まで落ちて、
           もう1回ぶん持っていかれた（実測で、どの腕前も下10%が160mで
           そろった原因がこれ）。ぶつかった代償は「落ちた高さ」と
           「きりきり舞いしている間」で足りる */
        st.lift = 50;
        st.h = Math.max(1, st.h - HIT_DROP);
        st.tumble = TUMBLE;
        ev.push({ type: 'hit', what: it.type, lives: st.lives });
        if (st.lives <= 0) { st.done = true; ev.push({ type: 'end', why: 'lives' }); return ev; }
      } else {
        wind = true;
      }
    }
    if (wind && !st.inWind) ev.push({ type: 'windin' });
    if (!wind && st.inWind) ev.push({ type: 'windout' });
    st.inWind = wind;

    /* GAIN も loss も「1秒あたり」。dt をかけてから足し引きする */
    st.lift += ((wind ? GAIN : 0) - c.loss) * dt;
    st.lift = Math.max(0, Math.min(LIFT_MAX, st.lift));

    /* 上がり下がり */
    st.v = (st.lift - NEUTRAL) * K;
    st.h += st.v * dt;
    if (st.h > st.maxH) st.maxH = st.h;

    /* 地面まで落ちた */
    if (st.h <= 0) {
      st.h = 40;
      st.lift = LIFT0;
      st.tumble = 0;
      st.lives -= 1;
      ev.push({ type: 'fall', lives: st.lives });
      if (st.lives <= 0) { st.done = true; ev.push({ type: 'end', why: 'lives' }); return ev; }
    }

    /* 先の空を作り、通りすぎたものを捨てる */
    spawnTo(st, st.h + VIEW * 1.6);
    if (st.items.length > 60) {
      var keep = [];
      for (var j = 0; j < st.items.length; j++) {
        if (st.items[j].y > st.h - VIEW) keep.push(st.items[j]);
      }
      st.items = keep;
    }
    return ev;
  }

  function score(st) { return Math.floor(st.maxH); }

  return {
    VIEW: VIEW, LIVES: LIVES, TIME: TIME, LIFT_MAX: LIFT_MAX, NEUTRAL: NEUTRAL,
    GAIN: GAIN, K: K, KW: KW, KH: KH, ITEM: ITEM, SLOT: SLOT,
    start: start, step: step, conf: conf, score: score, overlap: overlap
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TakoCore;
}
