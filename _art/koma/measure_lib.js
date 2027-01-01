/* measure.js の中身を、べつのコアでも回せるように切り出したもの */
var DT = 1 / 60, MAX_T = 600;

var PLAYERS = [
  { name: 'はじめて触る人', react: 0.42, aim: 0.55, out: 0.72, ring: 0.15, wind: 2.2, miss: 0.22 },
  { name: 'ふつうに遊ぶ人', react: 0.24, aim: 0.26, out: 0.52, ring: 0.55, wind: 4.0, miss: 0.08 },
  { name: 'うまい人',       react: 0.13, aim: 0.10, out: 0.38, ring: 0.85, wind: 5.6, miss: 0.02 }
];

function play(C, p, seed, rnd) {
  var st = C.start(seed);
  C.wind(st, p.wind * Math.PI * 2);
  C.release(st);
  var wait = 0, guard = 0;
  while (!st.over && st.t < MAX_T && guard++ < 200000) {
    C.step(st, DT);
    if (st.over) break;
    wait -= DT;
    if (wait > 0) continue;
    var d = Math.sqrt(st.x * st.x + st.y * st.y);
    var tx, ty;
    if (st.ring && rnd() < p.ring) { tx = st.ring.x - st.x; ty = st.ring.y - st.y; }
    else if (d > p.out) { tx = -st.x; ty = -st.y; }
    else continue;
    wait = p.react;
    if (rnd() < p.miss) continue;
    var a = Math.atan2(ty, tx) + (rnd() * 2 - 1) * p.aim;
    C.push(st, Math.cos(a), Math.sin(a));
  }
  return st;
}

function mkRnd(seed) {
  var s = seed || 12345;
  return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}

function run(C, N) {
  return PLAYERS.map(function (p, pi) {
    var sc = [], secs = [], rings = [], offs = 0;
    var rnd = mkRnd(999 + pi * 77);
    for (var i = 0; i < N; i++) {
      var st = play(C, p, (pi + 1) * 100003 + i * 7919 + 1, rnd);
      sc.push(C.score(st)); secs.push(st.t); rings.push(st.rings);
      if (st.why === 'off') offs++;
    }
    return { p: p, sc: sc, secs: secs, rings: rings, offs: offs };
  });
}

function med(a) {
  var b = a.slice().sort(function (x, y) { return x - y; });
  return b[Math.floor(b.length / 2)];
}
function pct(a, q) {
  var b = a.slice().sort(function (x, y) { return x - y; });
  return b[Math.min(b.length - 1, Math.floor(b.length * q))];
}

module.exports = { PLAYERS: PLAYERS, run: run, med: med, pct: pct, MAX_T: MAX_T };
