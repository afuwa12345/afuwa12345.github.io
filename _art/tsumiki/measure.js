/* ============================================================
   アフロつみき（テトリス）のむずかしさを実測する

     node _art/tsumiki/measure.js [まわす回数]

   `game/tsumiki.html` の盤のきまり・点のつけかた・落ちる速さを
   そのまま写してある。ここを直したら、向こうも直すこと。

   腕前を3段ぶんまわして、点と消した列数の中央値を出す。
   その数字から、結果画面の成績の境目（grades）を決める。
   勘で決めると、ほとんどの人が新馬か、逆に全員 G1 になる。
   ============================================================ */

var W = 10, H = 18;

/* ---------- かたまり7種 ----------
   それぞれの回した形を、左上を (0,0) とした座標で持つ。
   game/tsumiki.html と同じ並び（0=I 1=O 2=T 3=S 4=Z 5=J 6=L） */
var PIECES = [
  /* I */ [[[0,1],[1,1],[2,1],[3,1]], [[2,0],[2,1],[2,2],[2,3]],
           [[0,2],[1,2],[2,2],[3,2]], [[1,0],[1,1],[1,2],[1,3]]],
  /* O */ [[[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[0,1],[1,1]],
           [[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[0,1],[1,1]]],
  /* T */ [[[1,0],[0,1],[1,1],[2,1]], [[1,0],[1,1],[2,1],[1,2]],
           [[0,1],[1,1],[2,1],[1,2]], [[1,0],[0,1],[1,1],[1,2]]],
  /* S */ [[[1,0],[2,0],[0,1],[1,1]], [[1,0],[1,1],[2,1],[2,2]],
           [[1,1],[2,1],[0,2],[1,2]], [[0,0],[0,1],[1,1],[1,2]]],
  /* Z */ [[[0,0],[1,0],[1,1],[2,1]], [[2,0],[1,1],[2,1],[1,2]],
           [[0,1],[1,1],[1,2],[2,2]], [[1,0],[0,1],[1,1],[0,2]]],
  /* J */ [[[0,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[1,1],[1,2]],
           [[0,1],[1,1],[2,1],[2,2]], [[1,0],[1,1],[0,2],[1,2]]],
  /* L */ [[[2,0],[0,1],[1,1],[2,1]], [[1,0],[1,1],[1,2],[2,2]],
           [[0,1],[1,1],[2,1],[0,2]], [[0,0],[1,0],[1,1],[1,2]]]
];

/* 消した列数ごとの点。レベルを掛ける（ふつうのテトリスと同じ） */
var LINE_PTS = [0, 100, 300, 500, 800];
/* 下まで落としたぶんの点。1マスにつき1点。
   列を消す点（100〜800）より、うんと小さくしてある。
   ここを大きくすると「落とすボタン連打」が点の中心になってしまう */
var DROP_PTS = 1;

function newBoard() {
  var g = [];
  for (var y = 0; y < H; y++) { g.push(new Array(W).fill(0)); }
  return g;
}

/* 7種を1つずつ袋に入れて、空になったら詰めなおす（ふつうのテトリスと同じ）。
   完全な運まかせにすると、同じものが5回続いて理不尽になる */
function Bag(rnd) {
  this.rnd = rnd; this.b = [];
}
Bag.prototype.next = function () {
  if (!this.b.length) {
    this.b = [0, 1, 2, 3, 4, 5, 6];
    for (var i = this.b.length - 1; i > 0; i--) {
      var j = (this.rnd() * (i + 1)) | 0;
      var t = this.b[i]; this.b[i] = this.b[j]; this.b[j] = t;
    }
  }
  return this.b.pop();
};

function hits(g, cells, px, py) {
  for (var i = 0; i < cells.length; i++) {
    var x = px + cells[i][0], y = py + cells[i][1];
    if (x < 0 || x >= W || y >= H) return true;
    if (y >= 0 && g[y][x]) return true;
  }
  return false;
}

function spawnX(cells) {
  var min = 9, max = 0;
  for (var i = 0; i < cells.length; i++) {
    if (cells[i][0] < min) min = cells[i][0];
    if (cells[i][0] > max) max = cells[i][0];
  }
  return ((W - (max - min + 1)) / 2 | 0) - min;
}

/* 置いたあとの盤を作って返す（元の盤はいじらない） */
function place(g, type, rot, px) {
  var cells = PIECES[type][rot];
  var py = -4;
  while (!hits(g, cells, px, py + 1)) py++;
  if (hits(g, cells, px, py)) return null;          /* 置けない */
  var n = [], y;
  for (y = 0; y < H; y++) n.push(g[y].slice());
  for (var i = 0; i < cells.length; i++) {
    var cy = py + cells[i][1];
    if (cy < 0) return null;                        /* 天井から出た */
    n[cy][px + cells[i][0]] = type + 1;
  }
  /* そろった列を消す */
  var lines = 0;
  for (y = H - 1; y >= 0; y--) {
    var full = true;
    for (var x = 0; x < W; x++) { if (!n[y][x]) { full = false; break; } }
    if (full) { n.splice(y, 1); n.unshift(new Array(W).fill(0)); lines++; y++; }
  }
  return { g: n, lines: lines, drop: py };
}

/* ---------- 盤のよしあし ----------
   あいた穴の数・いちばん高いところ・積みの合計・でこぼこ・消せた列数。
   Dellacherie のよく知られた重みをもとにしている */
function judge(g, lines, W1) {
  var heights = [], x, y;
  for (x = 0; x < W; x++) {
    var h = 0;
    for (y = 0; y < H; y++) { if (g[y][x]) { h = H - y; break; } }
    heights.push(h);
  }
  var agg = 0, holes = 0, bump = 0, max = 0;
  for (x = 0; x < W; x++) {
    agg += heights[x];
    if (heights[x] > max) max = heights[x];
    var seen = false;
    for (y = 0; y < H; y++) {
      if (g[y][x]) seen = true;
      else if (seen) holes++;
    }
    if (x) bump += Math.abs(heights[x] - heights[x - 1]);
  }
  return W1.agg * agg + W1.line * lines + W1.hole * holes +
         W1.bump * bump + W1.max * max;
}

/* ---------- 腕前3段 ----------

   **速さの圧力を入れてある。** ここが肝。
   入れずに測ったら「先を読む人」が一度も死なず、3000個の上限まで積んで
   800万点になった。機械は速さに関係なく最善手を置けるが、人はちがう。
   人が死ぬのは、積みかたを間違えるからではなく、**速くなって、
   考えた場所まで動かしきれなくなるから**。

   so レベルが上がるほど「どこでもいいから置いてしまう」率を上げる。
   さらに上手い人も、速くなったらつぎのかたまりまで読む余裕が無くなる。

     wild = base + grow * (レベル - from)      （0.90 まで）
*/
var LEVELS = [
  {
    name: 'てきとうに置く人',
    /* 4回に3回は、どこでもいいから置く。形も見ていない */
    base: 0.75, grow: 0.02, from: 1, ply: 1, plyUntil: 99,
    w: { agg: -0.30, line: 0.5, hole: -0.4, bump: -0.1, max: -0.2 }
  },
  {
    name: 'ふつうに遊ぶ人',
    /* いまのかたまりだけ見て、穴をあけないように置く。
       速くなると、わりとすぐ置ききれなくなる */
    base: 0.10, grow: 0.055, from: 2, ply: 1, plyUntil: 99,
    w: { agg: -0.45, line: 0.70, hole: -0.80, bump: -0.18, max: -0.35 }
  },
  {
    name: '先を読む人',
    /* つぎのかたまりまで読んで、平らに積む。
       レベル9からは読む余裕が無くなって、いまの1個しか見なくなる */
    base: 0.02, grow: 0.035, from: 4, ply: 2, plyUntil: 8,
    w: { agg: -0.51, line: 0.76, hole: -1.20, bump: -0.22, max: -0.45 }
  }
];

function wildAt(L, lv) {
  return Math.min(0.90, L.base + L.grow * Math.max(0, lv - L.from));
}

/* いちばん良い置き場所をさがす。lv は、いまのレベル（速さの圧力） */
function best(g, type, next, L, rnd, lv) {
  var cand = [];
  for (var rot = 0; rot < 4; rot++) {
    var cells = PIECES[type][rot];
    for (var px = -2; px < W; px++) {
      var r = place(g, type, rot, px);
      if (!r) continue;
      cand.push({ rot: rot, px: px, r: r });
    }
    if (type === 1) break;                          /* O は回しても同じ */
  }
  if (!cand.length) return null;

  /* 動かしきれなかったぶん。速いほど増える */
  var wild = wildAt(L, lv);
  if (wild && rnd() < wild) return cand[(rnd() * cand.length) | 0];

  /* 速くなったら、つぎのかたまりまで読む余裕が無くなる */
  var ply = lv > L.plyUntil ? 1 : L.ply;

  var bestV = -1e9, bestC = null;
  for (var i = 0; i < cand.length; i++) {
    var c = cand[i];
    var v = judge(c.r.g, c.r.lines, L.w);
    if (ply > 1 && next != null) {
      /* つぎのかたまりを置いたときの、いちばん良い盤まで見る */
      var v2 = -1e9;
      for (var rot2 = 0; rot2 < 4; rot2++) {
        for (var px2 = -2; px2 < W; px2++) {
          var r2 = place(c.r.g, next, rot2, px2);
          if (!r2) continue;
          var t = judge(r2.g, r2.lines, L.w);
          if (t > v2) v2 = t;
        }
        if (next === 1) break;
      }
      if (v2 > -1e8) v = v * 0.4 + v2 * 0.6;
    }
    if (v > bestV) { bestV = v; bestC = c; }
  }
  return bestC;
}

function play(L, rnd) {
  var g = newBoard(), bag = new Bag(rnd);
  var cur = bag.next(), next = bag.next();
  var score = 0, lines = 0, pieces = 0;

  while (pieces < 3000) {
    var cells = PIECES[cur][0];
    if (hits(g, cells, spawnX(cells), 0)) break;    /* 天井までとどいた */

    /* レベル。10列ごとに1つ上がって、15で頭打ち（game/tsumiki.html の SPEED と同じ） */
    var lv = Math.min(15, 1 + ((lines / 10) | 0));

    var mv = best(g, cur, next, L, rnd, lv);
    if (!mv) break;

    score += LINE_PTS[mv.r.lines] * lv;
    /* 下まで落としたぶん。落ちた高さは、置いた場所の高さから出す */
    score += Math.max(0, mv.r.drop) * DROP_PTS;
    lines += mv.r.lines;
    g = mv.r.g;
    pieces++;
    cur = next; next = bag.next();
  }
  return { score: score, lines: lines, pieces: pieces };
}

/* ---------- まわす ---------- */
function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function pick(arr, p) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  return a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * p)))];
}

var N = Number(process.argv[2] || 300);

console.log('アフロつみき むずかしさ実測　' + N + '回ずつ　盤 ' + W + 'x' + H + '\n');
console.log('腕前               点(25%)     点(中央)     点(90%)   列(中央)  かたまり(中央)');
console.log('-------------------------------------------------------------------------------');

for (var li = 0; li < LEVELS.length; li++) {
  var L = LEVELS[li];
  var ss = [], ls = [], ps = [];
  for (var i = 0; i < N; i++) {
    var r = play(L, mulberry(li * 100003 + i * 7919 + 13));
    ss.push(r.score); ls.push(r.lines); ps.push(r.pieces);
  }
  console.log(
    pad(L.name, 18) +
    pad(pick(ss, .25), 11) + pad(pick(ss, .5), 12) +
    pad(pick(ss, .9), 12) + pad(pick(ls, .5), 10) + pad(pick(ps, .5), 10)
  );
}

function pad(v, n) {
  var s = String(v);
  /* 日本語は2つぶんの幅で数える */
  var w = 0;
  for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2000 ? 2 : 1;
  while (w < n) { s += ' '; w++; }
  return s;
}
