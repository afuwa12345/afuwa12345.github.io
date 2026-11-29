/* アフロ行列の「むずかしさ」を測る。
 *
 * game/gyoretsu.html の盤のきまりだけをここに写して、腕前のちがう3人に
 * 自動で遊ばせる。点のちらばりを見てから、成績の境目（grades）を決める。
 * 勘で決めると、だいたい「ぜんぶ新馬」か「ぜんぶG1」になる。
 *
 *   node _art/gyoretsu/measure.js 300
 *
 * 遊ぶ人:
 *   A てきとうに曲がる人     … ぶつからない向きの中から、ほぼ気まぐれに選ぶ
 *   B ニンジンへ向かう人     … いちばん近い拾いものへ近づく。すぐ死ぬ手だけ避ける
 *   C ぶつからないか見る人   … B に加えて、進んだ先にまだ広さが残っているかを見る
 */

var N = 15;
var DX = [1, 0, -1, 0];
var DY = [0, -1, 0, 1];

var ITEM = {
  carrot: { pt: 10,  grow: 1, life: 0 },
  apple:  { pt: 40,  grow: 1, life: 9000 },
  star:   { pt: 120, grow: 2, life: 6000 }
};
var APPLE_P = 0.26, STAR_P = 0.09;
var MS0 = 205, MS_DN = 4.2, MS_MIN = 92;
var ROCK_EVERY = 5, ROCK_MAX = 10;
var COMBO_MS = 4200, COMBO_MAX = 4;
var LEN0 = 3;
var MAX_STEPS = 20000;

/* いつ回しても同じ数が出るように、乱数は自前で持つ */
function Rng(seed) { this.s = seed >>> 0; }
Rng.prototype.next = function () {
  this.s = (this.s * 1664525 + 1013904223) >>> 0;
  return this.s / 4294967296;
};

function key(c, r) { return r * N + c; }

function Game(rng) {
  this.rng = rng;
  this.snake = [];
  for (var i = 0; i < LEN0; i++) { this.snake.push([7 - i, 7]); }
  this.dir = 0;
  this.items = [];
  this.rocks = [];
  this.score = 0;
  this.combo = 1;
  this.lastEat = -99999;
  this.carrots = 0;
  this.growQ = 0;
  this.stepMs = MS0;
  this.t = 0;
  this.dead = false;
  this.add('carrot');
}

Game.prototype.occupied = function (c, r) {
  var i;
  for (i = 0; i < this.snake.length; i++) { if (this.snake[i][0] === c && this.snake[i][1] === r) return true; }
  for (i = 0; i < this.items.length; i++) { if (this.items[i].c === c && this.items[i].r === r) return true; }
  for (i = 0; i < this.rocks.length; i++) { if (this.rocks[i].c === c && this.rocks[i].r === r) return true; }
  return false;
};

Game.prototype.free = function (gap) {
  var h = this.snake[0];
  for (var n = 0; n < 400; n++) {
    var c = (this.rng.next() * N) | 0, r = (this.rng.next() * N) | 0;
    if (this.occupied(c, r)) continue;
    if (gap && Math.abs(c - h[0]) + Math.abs(r - h[1]) < gap) continue;
    return [c, r];
  }
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!this.occupied(x, y)) return [x, y];
  return null;
};

Game.prototype.add = function (kind) {
  var at = this.free(kind === 'carrot' ? 3 : 5);
  if (!at) return;
  this.items.push({ c: at[0], r: at[1], kind: kind, born: this.t });
};

Game.prototype.addRock = function () {
  if (this.rocks.length >= ROCK_MAX) return;
  var at = this.free(6);
  if (!at) return;
  this.rocks.push({ c: at[0], r: at[1] });
};

Game.prototype.has = function (kind) {
  for (var i = 0; i < this.items.length; i++) if (this.items[i].kind === kind) return true;
  return false;
};

/* いま、その向きへ進むとすぐ死ぬか */
Game.prototype.fatal = function (dir) {
  var h = this.snake[0];
  var c = h[0] + DX[dir], r = h[1] + DY[dir];
  if (c < 0 || c >= N || r < 0 || r >= N) return true;
  var i;
  for (i = 0; i < this.rocks.length; i++) if (this.rocks[i].c === c && this.rocks[i].r === r) return true;
  var grows = this.growQ > 0;
  for (i = 0; i < this.items.length; i++) {
    if (this.items[i].c === c && this.items[i].r === r) { grows = true; break; }
  }
  var last = grows ? this.snake.length : this.snake.length - 1;
  for (i = 0; i < last; i++) if (this.snake[i][0] === c && this.snake[i][1] === r) return true;
  return false;
};

/* その向きへ進んだあと、頭のまわりにどれだけ広さが残るか */
Game.prototype.room = function (dir) {
  var h = this.snake[0];
  var c = h[0] + DX[dir], r = h[1] + DY[dir];
  var block = {};
  var i;
  for (i = 0; i < this.snake.length - 1; i++) block[key(this.snake[i][0], this.snake[i][1])] = 1;
  for (i = 0; i < this.rocks.length; i++) block[key(this.rocks[i].c, this.rocks[i].r)] = 1;
  var seen = {}, q = [[c, r]], n = 0;
  seen[key(c, r)] = 1;
  while (q.length) {
    var p = q.pop();
    n++;
    for (var d = 0; d < 4; d++) {
      var x = p[0] + DX[d], y = p[1] + DY[d];
      if (x < 0 || x >= N || y < 0 || y >= N) continue;
      var k = key(x, y);
      if (seen[k] || block[k]) continue;
      seen[k] = 1;
      q.push([x, y]);
    }
  }
  return n;
};

Game.prototype.step = function (dir) {
  this.dir = dir;
  var h = this.snake[0];
  var nc = h[0] + DX[dir], nr = h[1] + DY[dir];
  var i;

  if (nc < 0 || nc >= N || nr < 0 || nr >= N) { this.dead = true; return; }
  for (i = 0; i < this.rocks.length; i++) {
    if (this.rocks[i].c === nc && this.rocks[i].r === nr) { this.dead = true; return; }
  }

  var hit = -1;
  for (i = 0; i < this.items.length; i++) {
    if (this.items[i].c === nc && this.items[i].r === nr) { hit = i; break; }
  }
  var add = 0;
  if (hit >= 0) { add = ITEM[this.items[hit].kind].grow; }
  else if (this.growQ > 0) { add = 1; this.growQ--; }
  var grows = add > 0;
  if (add > 1) { this.growQ += add - 1; }

  var last = grows ? this.snake.length : this.snake.length - 1;
  for (i = 0; i < last; i++) {
    if (this.snake[i][0] === nc && this.snake[i][1] === nr) { this.dead = true; return; }
  }

  var old = this.snake;
  this.snake = [[nc, nr]];
  for (i = 0; i < old.length - (grows ? 0 : 1); i++) { this.snake.push(old[i]); }

  this.t += this.stepMs;
  if (hit >= 0) { this.eat(hit); }

  /* 時間で消えるもの */
  for (i = this.items.length - 1; i >= 0; i--) {
    var k = ITEM[this.items[i].kind];
    if (k.life && this.t - this.items[i].born > k.life) { this.items.splice(i, 1); }
  }
};

Game.prototype.eat = function (idx) {
  var kind = this.items[idx].kind;
  var k = ITEM[kind];
  this.items.splice(idx, 1);
  this.combo = (this.t - this.lastEat < COMBO_MS) ? Math.min(COMBO_MAX, this.combo + 1) : 1;
  this.lastEat = this.t;
  this.score += k.pt * this.combo;
  if (kind === 'carrot') {
    this.carrots++;
    this.stepMs = Math.max(MS_MIN, MS0 - this.carrots * MS_DN);
    this.add('carrot');
    if (this.rng.next() < STAR_P && !this.has('star')) { this.add('star'); }
    else if (this.rng.next() < APPLE_P && !this.has('apple')) { this.add('apple'); }
    if (this.carrots % ROCK_EVERY === 0) { this.addRock(); }
  }
};

/* ---------- 遊ぶ人 ---------- */

function safeDirs(g) {
  var out = [];
  for (var d = 0; d < 4; d++) {
    if ((d + 2) % 4 === g.dir) continue;
    if (!g.fatal(d)) out.push(d);
  }
  return out;
}

function nearest(g) {
  var h = g.snake[0], best = null, bd = 1e9;
  for (var i = 0; i < g.items.length; i++) {
    var it = g.items[i];
    /* 点の高いものは、少しくらい遠くても寄る */
    var w = it.kind === 'carrot' ? 1 : 0.55;
    var d = (Math.abs(it.c - h[0]) + Math.abs(it.r - h[1])) * w;
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}

/* A てきとうに曲がる人 */
function playerA(g) {
  var ok = safeDirs(g);
  if (!ok.length) return g.dir;
  /* 3割くらい気まぐれに曲がる。残りはまっすぐ（まっすぐが危ないなら曲がる） */
  if (g.rng.next() < 0.3 || ok.indexOf(g.dir) < 0) {
    return ok[(g.rng.next() * ok.length) | 0];
  }
  return g.dir;
}

/* B ニンジンへ向かう人 */
function playerB(g) {
  var ok = safeDirs(g);
  if (!ok.length) return g.dir;
  var tgt = nearest(g);
  if (!tgt) return ok[0];
  var h = g.snake[0], best = ok[0], bd = 1e9;
  for (var i = 0; i < ok.length; i++) {
    var c = h[0] + DX[ok[i]], r = h[1] + DY[ok[i]];
    var d = Math.abs(tgt.c - c) + Math.abs(tgt.r - r);
    if (d < bd) { bd = d; best = ok[i]; }
  }
  return best;
}

/* C ぶつからないか見る人 */
function playerC(g) {
  var ok = safeDirs(g);
  if (!ok.length) return g.dir;
  var tgt = nearest(g);
  var h = g.snake[0];
  var need = g.snake.length + 2;
  var best = ok[0], bs = -1e9;
  for (var i = 0; i < ok.length; i++) {
    var c = h[0] + DX[ok[i]], r = h[1] + DY[ok[i]];
    var room = g.room(ok[i]);
    var d = tgt ? Math.abs(tgt.c - c) + Math.abs(tgt.r - r) : 0;
    /* 広さが足りないところへは、よほどでない限り入らない */
    var s = (room >= need ? 0 : -900) + room * 1.4 - d * 3;
    if (s > bs) { bs = s; best = ok[i]; }
  }
  return best;
}

/* ---------- 回す ---------- */

function run(brain, seed) {
  var g = new Game(new Rng(seed));
  var n = 0;
  while (!g.dead && n < MAX_STEPS) { g.step(brain(g)); n++; }
  return { score: g.score + g.snake.length * 20, len: g.snake.length, steps: n };
}

function stat(a) {
  a = a.slice().sort(function (x, y) { return x - y; });
  var q = function (p) { return a[Math.min(a.length - 1, Math.floor(a.length * p))]; };
  return { min: a[0], q25: q(0.25), med: q(0.5), q75: q(0.75), q90: q(0.9), max: a[a.length - 1] };
}

var GAMES = parseInt(process.argv[2] || '300', 10);
var WHO = [['A てきとうに曲がる人', playerA], ['B ニンジンへ向かう人', playerB],
           ['C ぶつからないか見る人', playerC]];

for (var w = 0; w < WHO.length; w++) {
  var sc = [], ln = [];
  for (var i = 0; i < GAMES; i++) {
    var r = run(WHO[w][1], 20261130 + w * 100000 + i * 7919);
    sc.push(r.score); ln.push(r.len);
  }
  var s = stat(sc), l = stat(ln);
  console.log(WHO[w][0]);
  console.log('  点   min ' + s.min + ' / 25% ' + s.q25 + ' / 中央 ' + s.med +
              ' / 75% ' + s.q75 + ' / 90% ' + s.q90 + ' / max ' + s.max);
  console.log('  長さ min ' + l.min + ' / 中央 ' + l.med + ' / max ' + l.max);
}
