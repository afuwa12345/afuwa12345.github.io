/* ============================================================
   アフロ五目ならべ：盤のきまりと、ブルマの考えかた。
   ここだけ node に抜き出して強さを測れるようにしてある
   （ゲーム本体の <script> にも、この中身がそのまま入る）。
   ============================================================ */
var N = 15;
var ME = 1, CP = 2;
var DIR = [[0, 1], [1, 0], [1, 1], [1, -1]];

function other(p) { return p === ME ? CP : ME; }
function at(b, r, c) { return (r < 0 || r >= N || c < 0 || c >= N) ? -1 : b[r * N + c]; }

/* i に p を置いたとき、その並びがどれだけ効くか。
   「いくつ続くか」と「両はしが空いているか」で値をつける。
   止められている並びは、ほとんど値うちが無い（五目はここが肝心） */
var V = {
  5: 1000000,     /* 5つ。勝ち */
  '4o': 100000,   /* 両はし空きの4。次に必ず勝つ */
  '4c': 12000,    /* 片はし空きの4。ふさげば止まる */
  '3o': 9000,     /* 両はし空きの3。ふさがないと4oになる */
  '3c': 420,
  '2o': 380,
  '2c': 40,
  '1o': 18,
  '1c': 2
};

/* i に p を置いたときの点。dirs には方向ごとの種類を入れて返す */
function cellScore(b, i, p, dirs) {
  var r = (i / N) | 0, c = i % N, sum = 0;
  for (var d = 0; d < 4; d++) {
    var dr = DIR[d][0], dc = DIR[d][1];
    var n = 1, k;
    /* 前へ */
    for (k = 1; k < 5; k++) { if (at(b, r + dr * k, c + dc * k) === p) { n++; } else { break; } }
    var e1 = at(b, r + dr * k, c + dc * k);
    /* 後ろへ */
    for (k = 1; k < 5; k++) { if (at(b, r - dr * k, c - dc * k) === p) { n++; } else { break; } }
    var e2 = at(b, r - dr * k, c - dc * k);

    var open = (e1 === 0 ? 1 : 0) + (e2 === 0 ? 1 : 0);
    var key;
    if (n >= 5) { key = 5; }
    else if (open === 0) { key = null; }          /* 両はしふさがれている。伸びない */
    else { key = n + (open === 2 ? 'o' : 'c'); }
    if (key === null) { continue; }
    if (dirs) { dirs.push(key); }
    sum += V[key] || 0;
  }
  return sum;
}

/* 置ける場所。すでにある石の近くだけ見る（盤ぜんぶ見ると遅いし、意味が無い） */
function cands(b, reach) {
  var out = [], seen = {}, any = false;
  for (var i = 0; i < N * N; i++) {
    if (!b[i]) { continue; }
    any = true;
    var r = (i / N) | 0, c = i % N;
    for (var dr = -reach; dr <= reach; dr++) {
      for (var dc = -reach; dc <= reach; dc++) {
        var rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) { continue; }
        var j = rr * N + cc;
        if (b[j] || seen[j]) { continue; }
        seen[j] = 1; out.push(j);
      }
    }
  }
  if (!any) { out.push(((N / 2) | 0) * N + ((N / 2) | 0)); }
  return out;
}

/* p が1手で5つにできる場所 */
function winCells(b, p, ms) {
  var out = [];
  for (var k = 0; k < ms.length; k++) {
    var d = [];
    cellScore(b, ms[k], p, d);
    if (d.indexOf(5) >= 0) { out.push(ms[k]); }
  }
  return out;
}

/* p が1手で「両はし空きの4」を作れる場所＝ふさがないと負ける手 */
function forkCells(b, p, ms) {
  var out = [];
  for (var k = 0; k < ms.length; k++) {
    var d = [];
    cellScore(b, ms[k], p, d);
    var fours = 0, threes = 0;
    for (var q = 0; q < d.length; q++) {
      if (d[q] === '4o') { fours += 2; }
      else if (d[q] === '4c') { fours += 1; }
      else if (d[q] === '3o') { threes += 1; }
    }
    /* 4oが1つ、または4cが2つ、または4cと3oの両取り、または3oの両取り */
    if (fours >= 2 || (fours >= 1 && threes >= 1) || threes >= 2) { out.push(ms[k]); }
  }
  return out;
}

/* 強さ10段。
     win  … 5つにできるのを見つける確率
     blk  … 相手の5つをふさぐ確率
     fk   … 自分の両取りを作る／相手の両取りをふさぐ確率
     slip … 何割を気まぐれに打つか
     def  … 守りをどれだけ重く見るか（0=攻めるだけ）
     nz   … 点にのせるゆらぎの大きさ（大きいほど雑）
     r    … 石のまわり何マスまで見るか
     look … 先読み。点の高い手を何通りためして、相手の返しまで見るか（0=読まない）

   数字は下の「実測」の表を見ながら決めた。 */
var LV = [
  { nm: 'ねぼけ',   win: 0.25, blk: 0.00, fk: 0.00, slip: 1.00, def: 0.0, nz: 1.00, r: 1, look: 0, tx: 'ほとんど見ていない' },
  { nm: 'ひよっこ', win: 0.55, blk: 0.15, fk: 0.00, slip: 0.85, def: 0.2, nz: 0.85, r: 1, look: 0, tx: '5つになるときだけ気づく' },
  { nm: 'みならい', win: 0.80, blk: 0.45, fk: 0.00, slip: 0.70, def: 0.4, nz: 0.70, r: 1, look: 0, tx: '半分以上は気まぐれ' },
  { nm: 'かけだし', win: 0.95, blk: 0.70, fk: 0.05, slip: 0.55, def: 0.6, nz: 0.55, r: 1, look: 0, tx: 'ふさぐようになった' },
  { nm: 'ふつう',   win: 1.00, blk: 0.92, fk: 0.22, slip: 0.34, def: 0.85, nz: 0.38, r: 2, look: 0, tx: 'リーチはだいたいふさぐ' },
  { nm: 'なかなか', win: 1.00, blk: 1.00, fk: 0.38, slip: 0.24, def: 0.9, nz: 0.30, r: 2, look: 0, tx: '形をのばしてくる' },
  { nm: 'つよい',   win: 1.00, blk: 1.00, fk: 0.55, slip: 0.16, def: 1.0, nz: 0.20, r: 2, look: 0, tx: '両取りをねらってくる' },
  { nm: 'くろおび', win: 1.00, blk: 1.00, fk: 0.85, slip: 0.06, def: 1.1, nz: 0.10, r: 2, look: 0, tx: '3つの形をつぶしてくる' },
  { nm: 'おに',     win: 1.00, blk: 1.00, fk: 1.00, slip: 0.00, def: 1.2, nz: 0.04, r: 2, look: 6, tx: '1手先を読んでくる' },
  { nm: 'むそう',   win: 1.00, blk: 1.00, fk: 1.00, slip: 0.00, def: 1.3, nz: 0.00, r: 2, look: 12, tx: '手加減なし。勝てたら自慢していい' }
];

/* ブルマの一手。b は盤、L は LV の1つ、rnd は乱数（測るとき差しかえる） */
function think(b, L, rnd) {
  rnd = rnd || Math.random;
  var ms = cands(b, L.r);
  if (!ms.length) { return -1; }

  /* 1. 自分が5つにできるなら置く */
  var w = winCells(b, CP, ms);
  if (w.length && rnd() < L.win) { return w[0]; }

  /* 2. 相手の5つをふさぐ */
  var lose = winCells(b, ME, ms);
  if (lose.length && rnd() < L.blk) { return lose[0]; }

  /* 3. 両取りを作る → 相手の両取りをふさぐ */
  if (rnd() < L.fk) {
    var mine = forkCells(b, CP, ms);
    if (mine.length) { return mine[rnd() * mine.length | 0]; }
    var theirs = forkCells(b, ME, ms);
    if (theirs.length) { return theirs[rnd() * theirs.length | 0]; }
  }

  /* 4. 気まぐれ */
  if (rnd() < L.slip) { return ms[rnd() * ms.length | 0]; }

  /* 5. 攻めと守りを足して点をつける */
  var arr = [];
  for (var k = 0; k < ms.length; k++) {
    var i = ms[k];
    var s = cellScore(b, i, CP) + cellScore(b, i, ME) * L.def;
    s *= 1 + (rnd() - 0.5) * L.nz;
    arr.push({ i: i, s: s });
  }
  arr.sort(function (a, c) { return c.s - a.s; });
  if (!L.look) { return arr[0].i; }

  /* 6. 先読み（上の段だけ）。
     点が高い手を何通りか置いてみて、「そのあと相手に勝ち筋や両取りを
     与えてしまう手」を落とす。これだけでも、打ち返しがぐっと嫌らしくなる */
  var bestV = -Infinity, pick = arr[0].i;
  var top = Math.min(L.look, arr.length);
  for (var t = 0; t < top; t++) {
    var j = arr[t].i;
    b[j] = CP;
    var ms2 = cands(b, L.r);
    var pen = 0;
    if (winCells(b, ME, ms2).length) { pen = 400000; }
    else if (forkCells(b, ME, ms2).length) { pen = 50000; }
    b[j] = 0;
    var v = arr[t].s - pen;
    if (v > bestV) { bestV = v; pick = j; }
  }
  return pick;
}

/* 5つそろったか。そろっていたら、その5つのマスを返す */
function winLine(b, i) {
  var p = b[i];
  if (!p) { return null; }
  var r = (i / N) | 0, c = i % N;
  for (var d = 0; d < 4; d++) {
    var dr = DIR[d][0], dc = DIR[d][1], cells = [i], k;
    for (k = 1; k < 5; k++) {
      if (at(b, r + dr * k, c + dc * k) === p) { cells.push((r + dr * k) * N + (c + dc * k)); } else { break; }
    }
    for (k = 1; k < 5; k++) {
      if (at(b, r - dr * k, c - dc * k) === p) { cells.unshift((r - dr * k) * N + (c - dc * k)); } else { break; }
    }
    if (cells.length >= 5) { return cells; }
  }
  return null;
}

if (typeof module !== 'undefined') {
  module.exports = { N: N, ME: ME, CP: CP, LV: LV, think: think, winLine: winLine,
                     cands: cands, cellScore: cellScore, winCells: winCells, forkCells: forkCells };
}
