/* ============================================================
   アフロばくだんの、成績の境目を決めるための実測

       node _art/bakudan/measure.js [回数]

   盤のきまりは ../../js/bakudan-core.js を読む。**ここにルールを写さない。**
   写すと、片方だけ直したときに、出た数字が嘘になる。

   腕前を3段にして、それぞれ何点とるかを見る。境目は、この出力から人が決める。
   勘で決めないこと（手順書の決まり）。

   3段のちがいは「どこまで読むか」だけ:
     てきとうに掘る人 … 何も考えずに掘る。旗も立てない
     ふつうに遊ぶ人   … 1マスずつの当たり前の読み（この数字のまわりは
                        もう全部ばくだん／もう全部安全）。詰まったら当てずっぽう
     読みきる人       … それに加えて2マスの引き算（部分集合の読み）。
                        詰まったときも、いちばん当たりにくいマスを選ぶ

   時間は「1手なんびょう」で数える。速く終わらせたぶんの上乗せがあるので、
   手数が少ない人ほど得をする。1手の長さは3段ともおなじにしてある
   （速さではなく、読みのぶんだけ差が出るようにするため）。
   ============================================================ */

var C = require('../../js/bakudan-core.js').BakudanCore;

var TAP = 0.8;        /* ふつうに押して、指が1回動くまで（秒） */
var THINK = 1.6;      /* 詰まって当てずっぽうを選ぶときの、考えこむ間 */
var MAXTAP = 3000;    /* 行きづまり防止 */

var LEVELS = [
  { name: 'てきとうに掘る人', logic: false, subset: false, smart: false, mis: 0 },
  { name: 'ふつうに遊ぶ人',   logic: true,  subset: false, smart: false, mis: 0.05 },
  { name: '読みきる人',       logic: true,  subset: true,  smart: true,  mis: 0.005 }
];

/* ---------- 盤を、遊ぶ人の目で見る ---------- */
/* ばくだんの場所は見ない。開いているマスの数字と旗だけ */

function unknowns(st) {
  var a = [], x, y;
  for (y = 0; y < C.H; y++)
    for (x = 0; x < C.W; x++)
      if (!st.open[y][x] && !st.flag[y][x]) a.push([x, y]);
  return a;
}

function look(st, x, y) {
  var u = [], f = 0;
  C.around(x, y, function (nx, ny) {
    if (st.flag[ny][nx]) f++;
    else if (!st.open[ny][nx]) u.push([nx, ny]);
  });
  return { u: u, f: f };
}

/* 開いていて数字のあるマスを、ぜんぶ集める */
function clues(st) {
  var a = [], x, y;
  for (y = 0; y < C.H; y++)
    for (x = 0; x < C.W; x++)
      if (st.open[y][x] && st.num[y][x] > 0) {
        var l = look(st, x, y);
        if (l.u.length) a.push({ x: x, y: y, n: st.num[y][x], u: l.u, f: l.f });
      }
  return a;
}

function key(p) { return p[0] + ',' + p[1]; }

/* ---------- 読み ---------- */

/* 1マスずつの当たり前の読み。ここだけで、ふつうの盤はだいたい進む */
function plain(cl) {
  for (var i = 0; i < cl.length; i++) {
    var c = cl[i], rest = c.n - c.f;
    if (rest === c.u.length) return { t: 'flag', p: c.u[0] };    /* 残りは全部ばくだん */
    if (rest === 0) return { t: 'chord', p: [c.x, c.y] };        /* 残りは全部安全 */
  }
  return null;
}

/* 2マスの引き算。A の知らないマスが B の知らないマスにすっぽり入るとき、
   はみ出したぶんの数が決まる。1-2-1 のような形が、これで解ける */
function subset(cl) {
  for (var i = 0; i < cl.length; i++) {
    for (var j = 0; j < cl.length; j++) {
      if (i === j) continue;
      var a = cl[i], b = cl[j];
      if (a.u.length >= b.u.length) continue;
      var has = {}, k;
      for (k = 0; k < b.u.length; k++) has[key(b.u[k])] = 1;
      var inside = true;
      for (k = 0; k < a.u.length; k++) if (!has[key(a.u[k])]) { inside = false; break; }
      if (!inside) continue;

      var mine = {};
      for (k = 0; k < a.u.length; k++) mine[key(a.u[k])] = 1;
      var out = b.u.filter(function (p) { return !mine[key(p)]; });
      if (!out.length) continue;
      var diff = (b.n - b.f) - (a.n - a.f);
      if (diff === out.length) return { t: 'flag', p: out[0] };  /* はみ出しは全部ばくだん */
      if (diff === 0) return { t: 'dig', p: out[0] };            /* はみ出しは全部安全 */
    }
  }
  return null;
}

/* 詰まったとき。いちばん当たりにくいマスを選ぶ。
   数字にさわっているマスは、となりの数字から「まわりの何分のいくつ」を出して、
   そのいちばん悪い値で見る。どの数字にもさわっていないマスは、
   残りのばくだんを、まだ開いていないマスで等分した値で見る */
function guess(st, smart, rnd) {
  var un = unknowns(st);
  if (!un.length) return null;
  if (!smart) return { t: 'dig', p: un[(rnd() * un.length) | 0] };

  var cl = clues(st), risk = {}, i, k;
  for (i = 0; i < cl.length; i++) {
    var c = cl[i], p = (c.n - c.f) / c.u.length;
    for (k = 0; k < c.u.length; k++) {
      var s = key(c.u[k]);
      if (risk[s] === undefined || p > risk[s]) risk[s] = p;
    }
  }
  var flat = C.left(st) / un.length;        /* 数字にさわっていないマスの見こみ */
  var best = null, bp = 9;
  for (i = 0; i < un.length; i++) {
    var r = risk[key(un[i])];
    if (r === undefined) r = flat;
    if (r < bp) { bp = r; best = un[i]; }
  }
  return { t: 'dig', p: best };
}

/* ---------- 1局 ---------- */

function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play(L, seed) {
  var rnd = mulberry(seed * 7919 + 13);
  var st = C.start(1, seed), taps = 0;

  while (!st.over && taps < MAXTAP) {
    var mv = null, slow = false;

    if (!st.planted) {
      /* 1手めはまんなかあたり。どこでも当たらないので、広く開く所を選ぶ */
      mv = { t: 'dig', p: [(C.W / 2) | 0, (C.H / 2) | 0] };
    } else if (!L.logic) {
      mv = guess(st, false, rnd);
      slow = false;
    } else if (rnd() < L.mis) {
      mv = guess(st, false, rnd);          /* うっかり、読まずに掘ってしまう */
    } else {
      var cl = clues(st);
      mv = plain(cl);
      if (!mv && L.subset) mv = subset(cl);
      if (!mv) { mv = guess(st, L.smart, rnd); slow = true; }
    }
    if (!mv) break;

    C.tick(st, TAP + (slow ? THINK : 0));
    taps++;
    if (mv.t === 'flag') C.mark(st, mv.p[0], mv.p[1]);
    else if (mv.t === 'chord') C.chord(st, mv.p[0], mv.p[1]);
    else C.dig(st, mv.p[0], mv.p[1]);
  }
  return { score: st.score, stage: st.stage, sec: st.t, taps: taps };
}

/* ---------- まとめ ---------- */

function med(a) {
  var b = a.slice().sort(function (p, q) { return p - q; });
  return b[(b.length / 2) | 0];
}
function pct(a, q) {
  var b = a.slice().sort(function (p, q2) { return p - q2; });
  return b[Math.min(b.length - 1, Math.floor(b.length * q))];
}

var N = parseInt(process.argv[2], 10) || 40;
console.log('1段 ' + N + '局ずつ');
console.log('');
console.log('腕前                 点(中央)   点(上1割)      面   秒(中央)   手数');
console.log('--------------------------------------------------------------------');

LEVELS.forEach(function (L) {
  var sc = [], sg = [], se = [], tp = [];
  for (var i = 0; i < N; i++) {
    var r = play(L, i + 1);
    sc.push(r.score); sg.push(r.stage); se.push(Math.round(r.sec)); tp.push(r.taps);
  }
  console.log(pad(L.name, 18) + num(med(sc), 9) + num(pct(sc, 0.9), 11)
            + num(med(sg), 8) + num(med(se), 10) + num(med(tp), 7));
});

function pad(s, n) { while (s.length < n) s += ' '; return s; }
function num(v, n) { var s = String(v); while (s.length < n) s = ' ' + s; return s; }
