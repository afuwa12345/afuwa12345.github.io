/* ============================================================
   アフロばくだん（マインスイーパ）の、盤ときまり

   **ゲーム（game/bakudan.html）と実測（_art/bakudan/measure.js）が、
   このファイルを読む。** めいろと同じやりかた。きまりを2か所に写すと、
   片方だけ直したときに、測った数字が嘘になる。
   ブラウザでは window.BakudanCore、node では require で取れる。

   ここには絵・音・画面のことは何も書かない。盤の上で何が起きたかを
   events として返すだけ。見せかたは呼ぶ側が決める。
   ============================================================ */
(function (root) {
  'use strict';

  var W = 9, H = 11;              /* スマホの横幅で1マス34pxくらい */

  /* 面が進むとばくだんが増える。盤の大きさは変えない。
     99マスに25個で 25%。本家の上級が 20.6% なので、そこそこ無茶 */
  function bombsAt(stage) { return Math.min(25, 10 + (stage - 1) * 3); }

  var PTS_OPEN = 10;              /* 1マス掘るたび */
  var PTS_CLEAR = 1000;           /* 1面ぜんぶ掘れたら */
  var FAST_SEC = 60;              /* これより速く終わらせたぶんだけ上乗せ */
  var PTS_FAST = 20;              /* 1秒あたり */

  /* 同じ種をまけば同じ盤になる（実測で使う） */
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function grid(v) {
    var a = [], y, x;
    for (y = 0; y < H; y++) { a.push([]); for (x = 0; x < W; x++) a[y].push(v); }
    return a;
  }

  function inside(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }

  /* まわり8マス */
  function around(x, y, fn) {
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var nx = x + dx, ny = y + dy;
        if (inside(nx, ny)) fn(nx, ny);
      }
    }
  }

  /* ---------- 局面を作る ---------- */

  function start(stage, seed) {
    var st = {
      stage: stage || 1,
      score: 0, life: 3, over: false,
      rnd: mulberry(seed == null ? (Math.random() * 1e9) | 0 : seed),
      t: 0
    };
    board(st);
    return st;
  }

  /* 面のはじめ。ばくだんはまだ置かない（1手めで死なせないため） */
  function board(st) {
    st.w = W; st.h = H;
    st.bombs = bombsAt(st.stage);
    st.bomb = grid(0);
    st.open = grid(0);
    st.flag = grid(0);
    st.blown = grid(0);            /* 踏んでしまったばくだん */
    st.num = grid(0);
    st.left = W * H - st.bombs;    /* 掘れば終わるマスの数 */
    st.planted = false;
    st.boardT = 0;                 /* この面にかかった秒 */
  }

  /* **はじめの1回は絶対に当たらない。**
     最初に掘ったマスと、そのまわり8マスには置かない。盤はそのあとで作る。
     1手めで死ぬゲームは理不尽になる（手順書の決まり） */
  function plant(st, sx, sy) {
    var cand = [], x, y;
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        if (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1) continue;
        cand.push([x, y]);
      }
    }
    /* かきまぜて前から取る */
    for (var i = cand.length - 1; i > 0; i--) {
      var j = (st.rnd() * (i + 1)) | 0, t = cand[i]; cand[i] = cand[j]; cand[j] = t;
    }
    var n = Math.min(st.bombs, cand.length);
    for (i = 0; i < n; i++) st.bomb[cand[i][1]][cand[i][0]] = 1;

    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        if (st.bomb[y][x]) { st.num[y][x] = -1; continue; }
        var c = 0;
        around(x, y, function (nx, ny) { if (st.bomb[ny][nx]) c++; });
        st.num[y][x] = c;
      }
    }
    st.planted = true;
  }

  /* ---------- 掘る ---------- */

  /* 0のマスは、つながっているぶんを一気に開ける。
     1マスずつ掘らせると作業になる（手順書の決まり）。
     波のように広がるよう、何歩めで開いたかを step として返す */
  function flood(st, x, y, ev) {
    var q = [[x, y, 0]], i = 0, got = 0;
    st.open[y][x] = 1; got++;
    ev.push({ t: 'open', x: x, y: y, n: st.num[y][x], step: 0 });
    while (i < q.length) {
      var c = q[i++];
      if (st.num[c[1]][c[0]] !== 0) continue;
      around(c[0], c[1], function (nx, ny) {
        if (st.open[ny][nx] || st.flag[ny][nx] || st.bomb[ny][nx]) return;
        st.open[ny][nx] = 1; got++;
        ev.push({ t: 'open', x: nx, y: ny, n: st.num[ny][nx], step: c[2] + 1 });
        q.push([nx, ny, c[2] + 1]);
      });
    }
    st.left -= got;
    st.score += PTS_OPEN * got;
    return got;
  }

  function dig(st, x, y) {
    var ev = [];
    if (st.over || !inside(x, y) || st.open[y][x] || st.flag[y][x]) return ev;
    if (!st.planted) plant(st, x, y);

    if (st.bomb[y][x]) {
      /* 踏んだ。1機へって、そのばくだんには印がつく。盤はつづく */
      st.life--;
      st.blown[y][x] = 1;
      st.flag[y][x] = 1;
      ev.push({ t: 'boom', x: x, y: y });
      if (st.life <= 0) { st.over = true; ev.push({ t: 'over' }); }
      return ev;
    }

    flood(st, x, y, ev);
    done(st, ev);
    return ev;
  }

  /* 数字のマスを押す。まわりの旗がその数とそろっていたら、残りを一気に掘る。
     本家にもある「コード」。これが無いと、分かっている所をなぞる作業になる */
  function chord(st, x, y) {
    var ev = [];
    if (st.over || !inside(x, y) || !st.open[y][x]) return ev;
    var n = st.num[y][x];
    if (n <= 0) return ev;
    var f = 0, rest = [];
    around(x, y, function (nx, ny) {
      if (st.flag[ny][nx]) f++;
      else if (!st.open[ny][nx]) rest.push([nx, ny]);
    });
    if (f !== n || !rest.length) return ev;
    for (var i = 0; i < rest.length; i++) {
      var p = rest[i];
      if (st.open[p[1]][p[0]] || st.flag[p[1]][p[0]]) continue;
      if (st.bomb[p[1]][p[0]]) {
        st.life--;
        st.blown[p[1]][p[0]] = 1;
        st.flag[p[1]][p[0]] = 1;
        ev.push({ t: 'boom', x: p[0], y: p[1] });
        if (st.life <= 0) { st.over = true; ev.push({ t: 'over' }); return ev; }
      } else {
        flood(st, p[0], p[1], ev);
      }
    }
    done(st, ev);
    return ev;
  }

  /* 旗を立てる・おろす */
  function mark(st, x, y) {
    var ev = [];
    if (st.over || !inside(x, y) || st.open[y][x] || st.blown[y][x]) return ev;
    st.flag[y][x] = st.flag[y][x] ? 0 : 1;
    ev.push({ t: 'flag', x: x, y: y, on: st.flag[y][x] });
    return ev;
  }

  /* ぜんぶ掘れたか */
  function done(st, ev) {
    if (st.left > 0 || st.over) return;
    var fast = Math.max(0, Math.round(FAST_SEC - st.boardT)) * PTS_FAST;
    st.score += PTS_CLEAR + fast;
    ev.push({ t: 'clear', pts: PTS_CLEAR + fast, fast: fast });
    st.stage++;
    board(st);
    ev.push({ t: 'stage' });
  }

  /* 残りの旗の数（画面に出す） */
  function left(st) {
    var n = 0, x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (st.flag[y][x]) n++;
    return st.bombs - n;
  }

  /* 時間を進める。速く終わらせたぶんの上乗せに使う */
  function tick(st, dt) {
    if (st.over || !st.planted) return;
    st.t += dt; st.boardT += dt;
  }

  root.BakudanCore = {
    W: W, H: H, bombsAt: bombsAt,
    PTS_OPEN: PTS_OPEN, PTS_CLEAR: PTS_CLEAR, FAST_SEC: FAST_SEC, PTS_FAST: PTS_FAST,
    start: start, dig: dig, chord: chord, mark: mark, left: left, tick: tick,
    around: around, inside: inside
  };
})(typeof window !== 'undefined' ? window : module.exports);
