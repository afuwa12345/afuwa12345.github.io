/* =========================================================================
   アフロすごろく の むずかしさ と あいての強さ を実測する

       node _art/sugoroku/measure.js [回数]      （既定 1000）

   game/sugoroku.html の決まりと数字をそのまま写してある。
   変えたときは、こちらも合わせて直して測りなおすこと。

   測るものが2つある:

     1. 成績の境目（grades）
        レベル5のあいてに対して、腕前3段がゴールまでに何回ふるか。
        その中央値から境目を決める。勘で決めると、ほとんどの人が新馬か、
        逆に全員 G1 になる。

     2. レベル1〜10の強さ
        「てきとうに選ぶ人」と「うまく選ぶ人」が、各レベル相手に
        何回に1回ゴール一番乗りできるか。
        目安は、てきとうな人で2〜3割、考える人で8割（手順書の決まり）。
   ========================================================================= */

var MAP = 'SnbgybnbgybnbgnbygbnbgybnbgnbygbnbgybnbgG';
var N = MAP.length;
var LAST = N - 1;

var GOOD = 3, BAD = -4, BUMP = 4;
var CUT_NOW = 4, CUT_MIN = 1, CUT_MAX = 3;
var LONG_NOW = 1, LONG_MIN = 4, LONG_MAX = 6;

var NORMAL = [1, 2, 3, 4, 5, 6], RISKY = [1, 6];

var LV = [
  { nm: 'ねぼけ',   slip: 1.00, see: 0, goal: false },
  { nm: 'ひよっこ', slip: 0.85, see: 0, goal: false },
  { nm: 'みならい', slip: 0.65, see: 1, goal: false },
  { nm: 'かけだし', slip: 0.45, see: 1, goal: false },
  { nm: 'ふつう',   slip: 0.28, see: 2, goal: true  },
  { nm: 'なかなか', slip: 0.18, see: 2, goal: true  },
  { nm: 'つよい',   slip: 0.10, see: 3, goal: true  },
  { nm: 'くろおび', slip: 0.05, see: 3, goal: true  },
  { nm: 'おに',     slip: 0.02, see: 3, goal: true  },
  { nm: 'むそう',   slip: 0.00, see: 3, goal: true  }
];

/* 人のほうの腕前3段。あいてと同じ見かたを使い、見える範囲だけ変える */
var SKILLS = [
  { nm: 'てきとうに選ぶ人', slip: 0.90, see: 0, goal: false },
  { nm: 'ふつうに選ぶ人',   slip: 0.30, see: 2, goal: true  },
  { nm: 'うまく選ぶ人',     slip: 0.00, see: 3, goal: true  }
];

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

/* ---- 盤の見かた（game/sugoroku.html の evalLand と同じ） ---- */
function evalLand(P, k, at, L) {
  var i = clamp(at, 0, LAST);
  if (i >= LAST) { return 1000; }
  var v = i * 1.0;
  if (L.see >= 1) {
    if (MAP[i] === 'g') { v += GOOD * 1.6; }
    if (MAP[i] === 'b') { v += BAD * 1.6; }
  }
  if (L.see >= 2) {
    for (var m = 0; m < P.length; m++) {
      if (m === k || P[m].done) { continue; }
      if (P[m].at === i && i > 0) { v += 7.5; }
    }
  }
  if (L.see >= 3) {
    for (var n = 0; n < P.length; n++) {
      if (n === k || P[n].done) { continue; }
      var d = i - P[n].at;
      if (d >= 1 && d <= 6) { v -= 1.2; }
      if (d === 6 || d === 1) { v -= 0.8; }
    }
  }
  return v;
}

function faceScore(P, k, faces, L) {
  var s = 0;
  for (var f = 0; f < faces.length; f++) { s += evalLand(P, k, P[k].at + faces[f], L); }
  return s / faces.length;
}

function chooseDice(P, k, L) {
  if (Math.random() < L.slip) { return Math.random() < 0.5 ? NORMAL : RISKY; }
  if (L.goal) {
    var need = LAST - P[k].at;
    if (need <= 6) {
      var cn = NORMAL.filter(function (f) { return f >= need; }).length / 6;
      var cr = RISKY.filter(function (f) { return f >= need; }).length / 2;
      if (cn !== cr) { return cn > cr ? NORMAL : RISKY; }
    }
  }
  return faceScore(P, k, NORMAL, L) >= faceScore(P, k, RISKY, L) ? NORMAL : RISKY;
}

function chooseBranch(P, k, L) {
  if (Math.random() < L.slip) { return Math.random() < 0.5 ? 0 : 1; }
  var need = LAST - P[k].at;
  if (L.goal && need <= CUT_NOW) { return 0; }
  var cut = evalLand(P, k, P[k].at + CUT_NOW, L) + (CUT_MIN + CUT_MAX) / 2 * 0.55;
  var lng = evalLand(P, k, P[k].at + LONG_NOW, L) + (LONG_MIN + LONG_MAX) / 2 * 0.55;
  return cut >= lng ? 0 : 1;
}

/* ---- マスのはたらき（game/sugoroku.html の land と同じ） ---- */
function land(P, k) {
  var i = P[k].at;
  if (MAP[i] === 'g') { P[k].at = clamp(i + GOOD, 0, LAST); }
  else if (MAP[i] === 'b') { P[k].at = clamp(i + BAD, 0, LAST); }
  if (P[k].at >= LAST) { return; }
  for (var m = 0; m < P.length; m++) {
    if (m === k || P[m].done) { continue; }
    if (P[m].at === P[k].at && P[k].at > 0 && P[k].at < LAST) {
      P[m].at = clamp(P[m].at - BUMP, 0, LAST);
    }
  }
}

/* ---- 1局。me が人、のこり3頭が LV[lvIdx] ---- */
function play(meSkill, lvIdx) {
  var L = LV[lvIdx];
  var P = [];
  for (var i = 0; i < 4; i++) { P.push({ at: 0, done: false, force: null, rolls: 0 }); }

  var order = [], cur = 0, guard = 0;
  while (guard++ < 4000) {
    if (P[cur].done) { cur = (cur + 1) % 4; continue; }
    var me = cur === 0;
    var S = me ? meSkill : L;

    var faces;
    if (P[cur].force) {
      faces = [];
      for (var v = P[cur].force[0]; v <= P[cur].force[1]; v++) { faces.push(v); }
      P[cur].force = null;
    } else {
      faces = chooseDice(P, cur, S);
    }
    P[cur].rolls++;
    P[cur].at = clamp(P[cur].at + pick(faces), 0, LAST);

    if (P[cur].at < LAST) {
      land(P, cur);
      if (P[cur].at < LAST && MAP[P[cur].at] === 'y') {
        var b = chooseBranch(P, cur, S);
        P[cur].force = b === 0 ? [CUT_MIN, CUT_MAX] : [LONG_MIN, LONG_MAX];
        P[cur].at = clamp(P[cur].at + (b === 0 ? CUT_NOW : LONG_NOW), 0, LAST);
        if (P[cur].at < LAST) { land(P, cur); }
      }
    }

    if (P[cur].at >= LAST && !P[cur].done) {
      P[cur].done = true;
      order.push(cur);
      if (cur === 0) { break; }          /* 自分が着いたら終わり（本編と同じ） */
    }
    cur = (cur + 1) % 4;
  }
  return { rolls: P[0].rolls, place: order.indexOf(0) + 1 };
}

function med(a) {
  a = a.slice().sort(function (x, y) { return x - y; });
  return a[a.length >> 1];
}

var Nrun = parseInt(process.argv[2], 10) || 1000;

console.log('アフロすごろく 実測　' + Nrun + '回ずつ　盤 ' + N + 'マス');
console.log('');
console.log('■ レベル5のあいてに対して、ゴールまでに振った回数（少ないほどよい）');
console.log('  腕前                  回(中央)  回(平均)  一番乗り  いちばん少なかった回');
SKILLS.forEach(function (s) {
  var rs = [], win = 0, best = 99;
  for (var i = 0; i < Nrun; i++) {
    var r = play(s, 4);
    rs.push(r.rolls);
    if (r.place === 1) { win++; }
    if (r.rolls < best) { best = r.rolls; }
  }
  console.log('  ' + s.nm.padEnd(22) +
    String(med(rs)).padStart(7) +
    (rs.reduce(function (a, b) { return a + b; }, 0) / Nrun).toFixed(1).padStart(10) +
    (win * 100 / Nrun).toFixed(0).padStart(9) + '%' +
    String(best).padStart(16));
});

console.log('');
console.log('■ レベルごとの一番乗り率（人から見た勝率。低いほどあいてが強い）');
console.log('  Lv  名まえ      てきとうに選ぶ人   うまく選ぶ人   うまい人の回(中央)');
for (var l = 0; l < LV.length; l++) {
  var wA = 0, wC = 0, rc = [];
  var n2 = Math.max(200, Math.round(Nrun / 2));
  for (var i2 = 0; i2 < n2; i2++) {
    if (play(SKILLS[0], l).place === 1) { wA++; }
    var r2 = play(SKILLS[2], l);
    if (r2.place === 1) { wC++; }
    rc.push(r2.rolls);
  }
  console.log('  ' + String(l + 1).padStart(2) + '  ' + LV[l].nm.padEnd(10) +
    (wA * 100 / n2).toFixed(0).padStart(14) + '%' +
    (wC * 100 / n2).toFixed(0).padStart(14) + '%' +
    String(med(rc)).padStart(17));
}
