/* アフロあわせの「むずかしさ」を測る。
 *
 * game/awase.html の盤のきまりだけをここに写して、腕前のちがう3人に
 * 自動で遊ばせる。点のちらばりを見てから、成績の境目（grades）を決める。
 * 勘で決めると、だいたい「ぜんぶ新馬」か「ぜんぶG1」になる。
 *
 *   node _art/awase/measure.js 300
 *
 * 遊ぶ人:
 *   A てきとうに寄せる人   … 動く向きの中から、でたらめに選ぶ
 *   B すみに寄せる人       … 下・左・右・上の順に、動くほうへ寄せるだけ。よくある覚えたて
 *   C 先を読む人           … 2手先まで見て、あきマス・ならび・すみの大きさで点をつける
 */

var N = 4;
var EMAX = 12;
var VAL = [0];
for (var _e = 1; _e <= EMAX; _e++) { VAL.push(1 << _e); }

var FOUR_P = 0.1;
var VX = [1, 0, -1, 0];
var VY = [0, -1, 0, 1];
var MAX_MOVES = 20000;

/* いつ回しても同じ数が出るように、乱数は自前で持つ */
function Rng(seed) { this.s = seed >>> 0; }
Rng.prototype.next = function () {
  this.s = (this.s * 1664525 + 1013904223) >>> 0;
  return this.s / 4294967296;
};

function Game(rng) {
  this.rng = rng;
  this.g = [];
  for (var r = 0; r < N; r++) { this.g.push([0, 0, 0, 0]); }
  this.score = 0;
  this.moves = 0;
  this.spawn();
  this.spawn();
}

Game.prototype.spawn = function () {
  var e = [];
  for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!this.g[r][c]) e.push([r, c]);
  if (!e.length) return false;
  var p = e[(this.rng.next() * e.length) | 0];
  this.g[p[0]][p[1]] = this.rng.next() < FOUR_P ? 2 : 1;
  return true;
};

Game.prototype.top = function () {
  var m = 0;
  for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (this.g[r][c] > m) m = this.g[r][c];
  return m;
};

Game.prototype.canMove = function () {
  for (var r = 0; r < N; r++) {
    for (var c = 0; c < N; c++) {
      if (!this.g[r][c]) return true;
      if (c + 1 < N && this.g[r][c + 1] === this.g[r][c]) return true;
      if (r + 1 < N && this.g[r + 1][c] === this.g[r][c]) return true;
    }
  }
  return false;
};

/* 寄せる。動いたら moved: true。
   ※ 中身は game/awase.html の slide() とおなじにしてある。
      かたほうだけ直すと、この実測がうそになる */
Game.prototype.move = function (d, grid) {
  var g = grid || this.g;
  var dx = VX[d], dy = VY[d];
  var rows = [0, 1, 2, 3], cols = [0, 1, 2, 3];
  if (dx === 1) cols = [3, 2, 1, 0];
  if (dy === 1) rows = [3, 2, 1, 0];

  var ate = [];
  for (var k = 0; k < N; k++) { ate.push([false, false, false, false]); }

  var moved = false, got = 0;
  var i, j, r, c;

  for (i = 0; i < N; i++) {
    for (j = 0; j < N; j++) {
      r = rows[i]; c = cols[j];
      var v = g[r][c];
      if (!v) continue;

      var nr = r, nc = c;
      while (true) {
        var pr = nr + dy, pc = nc + dx;
        if (pr < 0 || pr >= N || pc < 0 || pc >= N) break;
        if (g[pr][pc]) break;
        nr = pr; nc = pc;
      }

      var qr = nr + dy, qc = nc + dx;
      var ok = (qr >= 0 && qr < N && qc >= 0 && qc < N);
      var other = ok ? g[qr][qc] : 0;

      if (ok && other === v && !ate[qr][qc] && v < EMAX) {
        g[r][c] = 0;
        g[qr][qc] = v + 1;
        ate[qr][qc] = true;
        got += VAL[v + 1];
        moved = true;
      } else if (nr !== r || nc !== c) {
        g[r][c] = 0;
        g[nr][nc] = v;
        moved = true;
      }
    }
  }
  return { moved: moved, got: got };
};

Game.prototype.step = function (d) {
  var res = this.move(d);
  if (!res.moved) return false;
  this.score += res.got;
  this.moves++;
  this.spawn();
  return true;
};

/* ---------- 盤をコピーして、動かしてみる ---------- */

function copy(g) {
  var o = [];
  for (var r = 0; r < N; r++) { o.push(g[r].slice()); }
  return o;
}

function tryMove(g, d) {
  var c = copy(g);
  var res = Game.prototype.move.call({ g: c }, d, c);
  return res.moved ? { g: c, got: res.got } : null;
}

function legal(g) {
  var out = [];
  for (var d = 0; d < 4; d++) { if (tryMove(g, d)) out.push(d); }
  return out;
}

/* ---------- 盤の良さをつける（C が使う） ---------- */

var WEIGHT = [
  [0, 1, 2, 3],
  [1, 2, 3, 4],
  [2, 3, 4, 5],
  [3, 4, 5, 6]
];

function value(g) {
  var empty = 0, s = 0, mono = 0, smooth = 0, r, c;

  for (r = 0; r < N; r++) {
    for (c = 0; c < N; c++) {
      if (!g[r][c]) { empty++; continue; }
      /* 大きいコマを左下のすみへ寄せたい */
      s += VAL[g[r][c]] * WEIGHT[r][c] * 0.9;
    }
  }

  /* となりどうしの段の差が小さいほど、あとで合体しやすい */
  for (r = 0; r < N; r++) {
    for (c = 0; c < N; c++) {
      if (!g[r][c]) continue;
      if (c + 1 < N && g[r][c + 1]) { smooth -= Math.abs(g[r][c] - g[r][c + 1]) * 14; }
      if (r + 1 < N && g[r + 1][c]) { smooth -= Math.abs(g[r][c] - g[r + 1][c]) * 14; }
    }
  }

  /* 行と列が、ちゃんと一方向に増えているか */
  for (r = 0; r < N; r++) {
    for (c = 0; c + 1 < N; c++) {
      if (g[r][c] && g[r][c + 1] && g[r][c] >= g[r][c + 1]) mono += 6;
      if (g[c][r] && g[c + 1][r] && g[c][r] <= g[c + 1][r]) mono += 6;
    }
  }

  return s + empty * 170 + smooth + mono;
}

/* ---------- 遊ぶ人 ---------- */

/* A てきとうに寄せる人 */
function playerA(g, rng) {
  var ok = legal(g);
  if (!ok.length) return -1;
  return ok[(rng.next() * ok.length) | 0];
}

/* B すみに寄せる人。下・左・右・上の順にためす */
var ORDER = [3, 2, 0, 1];
function playerB(g) {
  for (var i = 0; i < ORDER.length; i++) {
    if (tryMove(g, ORDER[i])) return ORDER[i];
  }
  return -1;
}

/* C 先を読む人。1手さして、相手（=新しいコマ）の出かたを平均して、もう1手さす */
function playerC(g) {
  var ok = legal(g);
  if (!ok.length) return -1;
  var best = ok[0], bs = -1e18;
  for (var i = 0; i < ok.length; i++) {
    var m = tryMove(g, ok[i]);
    var s = m.got * 1.1 + chance(m.g, 1);
    if (s > bs) { bs = s; best = ok[i]; }
  }
  return best;
}

/* 新しいコマがどこに出るかを平均する。あきマスが多いときは間引いて速くする */
function chance(g, depth) {
  var cells = [];
  for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!g[r][c]) cells.push([r, c]);
  if (!cells.length) return -200000;

  var step = cells.length > 6 ? 2 : 1;
  var sum = 0, n = 0;
  for (var i = 0; i < cells.length; i += step) {
    var p = cells[i];
    /* 2 が出たとき（9割）だけ見る。4 のぶんまで見ても順位はほぼ変わらず、3倍おそくなる */
    g[p[0]][p[1]] = 1;
    sum += depth > 0 ? pick(g, depth - 1) : value(g);
    n++;
    g[p[0]][p[1]] = 0;
  }
  return sum / n;
}

function pick(g, depth) {
  var ok = legal(g);
  if (!ok.length) return value(g) - 150000;
  var bs = -1e18;
  for (var i = 0; i < ok.length; i++) {
    var m = tryMove(g, ok[i]);
    var s = m.got * 1.1 + (depth > 0 ? chance(m.g, depth - 1) : value(m.g));
    if (s > bs) { bs = s; }
  }
  return bs;
}

/* ---------- 回す ---------- */

function run(brain, seed) {
  var g = new Game(new Rng(seed));
  while (g.moves < MAX_MOVES) {
    var d = brain(g.g, g.rng);
    if (d < 0) break;
    if (!g.step(d)) break;
    if (!g.canMove()) break;
  }
  return { score: g.score, top: VAL[g.top()], moves: g.moves };
}

function stat(a) {
  a = a.slice().sort(function (x, y) { return x - y; });
  var q = function (p) { return a[Math.min(a.length - 1, Math.floor(a.length * p))]; };
  return { min: a[0], q25: q(0.25), med: q(0.5), q75: q(0.75), q90: q(0.9), max: a[a.length - 1] };
}

var GAMES = parseInt(process.argv[2] || '300', 10);
var WHO = [['A てきとうに寄せる人', playerA],
           ['B すみに寄せる人', playerB],
           ['C 先を読む人', playerC]];

for (var w = 0; w < WHO.length; w++) {
  var sc = [], tp = [], reach = {};
  for (var i = 0; i < GAMES; i++) {
    var r = run(WHO[w][1], 20261201 + w * 100000 + i * 7919);
    sc.push(r.score); tp.push(r.top);
    reach[r.top] = (reach[r.top] || 0) + 1;
  }
  var s = stat(sc), t = stat(tp);
  console.log(WHO[w][0]);
  console.log('  点     min ' + s.min + ' / 25% ' + s.q25 + ' / 中央 ' + s.med +
              ' / 75% ' + s.q75 + ' / 90% ' + s.q90 + ' / max ' + s.max);
  console.log('  いちばん大きいコマ  中央 ' + t.med + ' / max ' + t.max);
  var keys = Object.keys(reach).map(Number).sort(function (a, b) { return a - b; });
  console.log('  とどいた段: ' + keys.map(function (k) {
    return k + '×' + reach[k];
  }).join('  '));
}
