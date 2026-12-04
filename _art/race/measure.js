/* =========================================================================
   アフロ追い比べ のむずかしさを実測する

       node _art/race/measure.js [回数]      （既定 2000）

   game/race.html の決まりと数字をそのまま写してある。
   変えたときは、こちらも合わせて直して測りなおすこと。

   このゲームは「脚が地についた瞬間にタップ」。
   腕前は、つぎの3つだけで出している:

     sd    … ねらった瞬間からのずれ（秒）。これがいちばん効く
     rate  … 着地のうち、どれだけの回でタップしようとするか
     keep  … スタミナをいくつ残して叩くのをやめるか

   速くなるほど着地の間かくが縮む（0.56秒 → 0.30秒）ので、
   終盤ほどピッタリの幅 0.075秒に入れるのが難しくなる。
   ========================================================================= */

var DIST  = 200;
var V0    = 15.2, VMAX = 21.6, VMIN = 11.0;
var DECAY = 0.75, FLOOR = 14.4;
var HIT   = 1.55, OK = 1.05, MISS = 0.55;
var W_HIT = 0.075, W_OK = 0.150;
var COST  = 5.2, COST_M = 3.0, DRAFT = 0.5;
var DT    = 1 / 60;

var RIVALS = [
  { nm: 'ブルマ',   x0:  3.0, v: function (u) { return 16.95 - 5.20 * u * u; } },
  { nm: 'チャフワ', x0:  1.2, v: function (u) { return 15.05 - 0.40 * u; } },
  { nm: 'ギンマ',   x0: -1.5, v: function (u) { return 13.25 + 4.60 * u * u; } }
];

var SKILLS = [
  { nm: 'てきとうに押す人', sd: 0.135, rate: 0.55, keep: 0 },
  { nm: 'ふつうに遊ぶ人',   sd: 0.062, rate: 0.85, keep: 6 },
  { nm: '上手い人',         sd: 0.024, rate: 1.00, keep: 4 }
];

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function period(v) { return clamp(0.52 - (v - 14) * 0.016, 0.30, 0.56); }

/* 正規分布のずれ（ボックス＝ミュラー） */
function gauss(sd) {
  var u = 1 - Math.random(), v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd;
}

function play(sk) {
  var me = { x: 0, v: V0, sta: 100, dead: false, fin: 0 };
  var foes = RIVALS.map(function (r) {
    return { r: r, x: r.x0, v: r.v(0), fin: 0, k: 0.95 + Math.random() * 0.10 };
  });

  var t = 0, beat = 0, hits = 0, perfect = 0;
  var tapAt = -1;                 /* つぎにタップが落ちてくる時刻。-1 は予定なし */
  var planned = false;            /* この拍ぶんの予定を立てたか */

  function drafting() {
    for (var i = 0; i < foes.length; i++) {
      var d = foes[i].x - me.x;
      if (d > 1.5 && d < 7) return true;
    }
    return false;
  }

  function whip() {
    if (me.dead) { return; }
    var T = period(me.v);
    var d = Math.min(beat, T - beat);
    if (d <= W_HIT) {
      me.v = Math.min(VMAX, me.v + HIT);
      me.sta -= COST * (drafting() ? DRAFT : 1);
      hits++; perfect++;
    } else if (d <= W_OK) {
      me.v = Math.min(VMAX, me.v + OK);
      me.sta -= COST * (drafting() ? DRAFT : 1);
      hits++;
    } else {
      me.v = Math.max(VMIN, me.v - MISS);
      me.sta -= COST_M;
    }
    if (me.sta <= 0) { me.sta = 0; me.dead = true; }
  }

  var guard = 0;
  while (guard++ < 6000) {
    t += DT;

    if (!me.fin) {
      var T = period(me.v);
      var prev = beat;
      beat += DT;

      /* 拍がまわったら、つぎの着地にむけて予定を立てなおす */
      if (beat >= T) {
        beat -= T;
        planned = false;
      }
      if (!planned) {
        planned = true;
        var willTap = Math.random() < sk.rate && !me.dead && me.sta > sk.keep;
        /* 着地は拍のあたま（beat = 0）。そこを狙って、ずれるぶんを足す */
        tapAt = willTap ? t + (T - beat) + gauss(sk.sd) : -1;
      }
      if (tapAt >= 0 && t >= tapAt) { tapAt = -1; whip(); }

      var floor = me.dead ? VMIN : FLOOR;
      me.v += (floor - me.v) * (me.dead ? 1.6 : 1) * DECAY * DT;
      if (me.v > VMAX) me.v = VMAX;
      me.x += me.v * DT;
      if (me.x >= DIST) { me.x = DIST; me.fin = t; }
    }

    for (var i = 0; i < foes.length; i++) {
      var f = foes[i];
      if (f.fin) continue;
      var u = clamp(f.x / DIST, 0, 1);
      f.v = f.r.v(u) * f.k;
      f.x += f.v * DT;
      if (f.x >= DIST) { f.x = DIST; f.fin = t; }
    }
    if (me.fin) break;
  }

  /* 着順。まだ走っている馬は、いまの脚のまま走りきったことにする */
  var all = [{ t: me.fin, mine: true }];
  for (var j = 0; j < foes.length; j++) {
    var g = foes[j];
    all.push({ t: g.fin || (me.fin + (DIST - g.x) / Math.max(6, g.v)) });
  }
  all.sort(function (a, b) { return a.t - b.t; });
  var rank = 0;
  for (var m = 0; m < all.length; m++) if (all[m].mine) rank = m + 1;

  return { t: me.fin, rank: rank, hits: hits, perfect: perfect, dead: me.dead };
}

function med(a) {
  a = a.slice().sort(function (x, y) { return x - y; });
  return a[a.length >> 1];
}

var N = parseInt(process.argv[2], 10) || 2000;

console.log('アフロ追い比べ 実測　' + N + '回ずつ　' + DIST + 'm');
console.log('  着地の間かく: ' + period(V0).toFixed(2) + '秒（はじめ） → '
  + period(VMAX).toFixed(2) + '秒（最高速）　ピッタリの幅 ' + W_HIT + '秒');
console.log('');
console.log('  腕前                 秒(中央)  秒(平均)  1着率  ムチ  ピッタリ  バテた  最速');
SKILLS.forEach(function (s) {
  var ts = [], win = 0, hh = 0, pp = 0, dd = 0, best = 99;
  for (var i = 0; i < N; i++) {
    var r = play(s);
    ts.push(r.t);
    if (r.rank === 1) win++;
    hh += r.hits; pp += r.perfect; if (r.dead) dd++;
    if (r.t < best) best = r.t;
  }
  console.log('  ' + s.nm.padEnd(20) +
    med(ts).toFixed(2).padStart(8) +
    (ts.reduce(function (a, b) { return a + b; }, 0) / N).toFixed(2).padStart(10) +
    (win * 100 / N).toFixed(0).padStart(6) + '%' +
    (hh / N).toFixed(1).padStart(6) +
    (pp / N).toFixed(1).padStart(10) +
    (dd * 100 / N).toFixed(0).padStart(7) + '%' +
    best.toFixed(2).padStart(7));
});

console.log('');
console.log('■ 成績の境目に使う数字（100ぶんの1秒で記録している）');
SKILLS.forEach(function (s) {
  var ts = [];
  for (var i = 0; i < N; i++) ts.push(play(s).t);
  ts.sort(function (a, b) { return a - b; });
  var q = function (p) { return Math.round(ts[Math.floor(ts.length * p)] * 100); };
  console.log('  ' + s.nm.padEnd(20) +
    ' 上位5%:' + String(q(0.05)).padStart(5) +
    '  上位25%:' + String(q(0.25)).padStart(5) +
    '  中央:' + String(q(0.50)).padStart(5) +
    '  下位25%:' + String(q(0.75)).padStart(5));
});
