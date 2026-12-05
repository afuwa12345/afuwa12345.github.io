/* ============================================================
   アフロめいろ（パックマン）のむずかしさを実測する

     node _art/meiro/measure.js [まわす回数]
     node _art/meiro/measure.js --check      迷路の筋だけ見る

   **盤のきまりは js/meiro-core.js を読む。** ゲーム本体と同じファイル。
   つみきでは同じきまりを2か所に写して持たせたが、片方だけ直すと
   食い違うので、今回は1つにした。ここに書くのは「人の打ちかた」だけ。

   腕前を3段ぶんまわして、点の中央値を出す。
   その数字から、結果画面の成績の境目（grades）を決める。
   ============================================================ */

var M = require('../../js/meiro-core.js');
var W = M.W, H = M.H, DX = M.DX, DY = M.DY;

/* ---------- 腕前3段 ----------

   **1手先だけ見る作りでは測れなかった。**
   最初「近い鬼から遠ざかる／ニンジンに寄る」を点数化して1マス先だけ見たら、
   こわがりに作るほど角で行ったり来たりして、**上手い人のほうが低い点**になった
   （てきとう1140点 対 読む人350点）。パックマンは、その場の良し悪しではなく
   **「そこへ行って帰ってこられるか」** のゲームなので、道を数えないと測れない。

   いまは、かべを避けて歩数を数える（幅優先）。
     1. 鬼それぞれから、全マスへの歩数を出す（gd）
     2. 人からも歩数を数えるが、**鬼より先に着けるマスしか通らない**
        （gd[マス] > 人の歩数 + margin）
     3. その中でいちばん近いニンジンへ向かう1歩を返す
     4. 安全に行けるニンジンが無ければ、鬼からいちばん遠ざかる1歩

   腕前の差は margin（どれだけ余裕を見るか）と mis（手が追いつかない率）。
     margin が小さい = 鬼とすれすれを通る＝よく捕まる
     chase          = 青い鬼を追いかけに行くか
*/
/*   save … 大きいニンジンを取っておくか。
       **ここがいちばん効く。** 点の出どころは、ニンジン10点ではなく
       「青くしてから鬼を4頭食べる」200+400+800+1600=3000点のほう。
       margin（安全の余裕）だけを腕前にしたら、慎重な段ほど遠回りして
       点が低く出た（12540 対 17310）。慎重さは生き残りには効くが、
       点には効かない。**取っておいて、鬼が寄ってから食べる**を入れて初めて
       上手さが点になる。 */
var LEVELS = [
  { name: 'てきとうに動かす人', margin: -99, mis: 0.30, chase: false, save: false },
  { name: 'ふつうに遊ぶ人',     margin: 1,   mis: 0.07, chase: true,  save: false },
  { name: '逃げ道を読む人',     margin: 2,   mis: 0.01, chase: true,  save: true }
];

var INF = 1e9;

/* かべを避けて歩数を数える。sources は [[x,y],...] */
function bfs(sources) {
  var dist = [], y, x;
  for (y = 0; y < H; y++) { dist.push([]); for (x = 0; x < W; x++) dist[y].push(INF); }
  var q = [], i = 0;
  for (i = 0; i < sources.length; i++) {
    var s = sources[i];
    if (s[1] < 0 || s[1] >= H) continue;
    dist[s[1]][M.norm(s[0])] = 0;
    q.push([M.norm(s[0]), s[1]]);
  }
  i = 0;
  while (i < q.length) {
    var c = q[i++], d = dist[c[1]][c[0]] + 1;
    for (var k = 0; k < 4; k++) {
      var nx = M.norm(c[0] + DX[k]), ny = c[1] + DY[k];
      if (!M.walk(nx, ny, 'pac')) continue;
      if (dist[ny][nx] <= d) continue;
      dist[ny][nx] = d;
      q.push([nx, ny]);
    }
  }
  return dist;
}

/* いま鬼がいるマス（外に出ているぶんだけ） */
function oniTiles(st, fright) {
  var a = [];
  for (var i = 0; i < st.oni.length; i++) {
    var o = st.oni[i];
    if (o.state !== 'out') continue;
    if (fright != null && ((st.frightT > 0) !== fright)) continue;
    a.push([M.norm(Math.round(M.ex(o))), Math.round(M.ey(o))]);
  }
  return a;
}

/* 人から幅優先でひろげて、ok(x,y) にあたる最初のマスへの「1歩目」を返す。
   pass(x,y,歩数) が false のマスは通らない（＝危ないマスを通らない） */
function routeTo(sx, sy, pass, ok) {
  var seen = {}, q = [], i = 0;
  for (var d = 0; d < 4; d++) {
    var nx = M.norm(sx + DX[d]), ny = sy + DY[d];
    if (!M.walk(nx, ny, 'pac')) continue;
    if (!pass(nx, ny, 1)) continue;
    seen[nx + ',' + ny] = 1;
    q.push({ x: nx, y: ny, d: d, n: 1 });
  }
  while (i < q.length) {
    var c = q[i++];
    if (ok(c.x, c.y)) return c.d;
    for (var k = 0; k < 4; k++) {
      var mx = M.norm(c.x + DX[k]), my = c.y + DY[k];
      if (!M.walk(mx, my, 'pac')) continue;
      var key = mx + ',' + my;
      if (seen[key]) continue;
      if (!pass(mx, my, c.n + 1)) continue;
      seen[key] = 1;
      q.push({ x: mx, y: my, d: c.d, n: c.n + 1 });
    }
  }
  return -1;
}

/* つぎにどっちへ行くか決める */
function think(st, L, rnd) {
  var p = st.pac;
  var x = M.norm(Math.round(M.ex(p))), y = Math.round(M.ey(p));

  var cand = [];
  for (var d = 0; d < 4; d++) {
    var nx = M.norm(x + DX[d]), ny = y + DY[d];
    if (M.walk(nx, ny, 'pac')) cand.push({ d: d, x: nx, y: ny });
  }
  if (!cand.length) return p.dir;

  /* まちがえる。曲がり角で手が追いつかない。
     ただし**引き返す向きは選ばない**。ここを入れないと、まちがえるたびに
     来た道へ戻って、2マスのあいだを行ったり来たりしたまま12分たった */
  if (rnd() < L.mis) {
    var fwd = cand.filter(function (c) { return c.d !== (p.dir + 2) % 4; });
    var pool = fwd.length ? fwd : cand;
    return pool[(rnd() * pool.length) | 0].d;
  }

  /* 青いうちは、近い鬼を食べに行く（点がいちばん伸びるのはここ） */
  if (L.chase && st.frightT > 1.4) {
    var blue = oniTiles(st, true);
    if (blue.length) {
      var bd = bfs(blue);
      var go = routeTo(x, y, function () { return true; },
                       function (tx, ty) { return bd[ty][tx] <= 1; });
      if (go >= 0) return go;
    }
  }

  var ghosts = st.frightT > 0 ? [] : oniTiles(st, false);
  var gd = ghosts.length ? bfs(ghosts) : null;

  /* 鬼より先に着けるマスしか通らない */
  function safeWith(m) {
    return function (tx, ty, n) {
      if (!gd) return true;
      return gd[ty][tx] - n > m;
    };
  }
  function isDot(tx, ty) { return !!st.dots[ty][tx]; }
  function isPow(tx, ty) { return st.dots[ty][tx] === 2; }
  function isSmall(tx, ty) { return st.dots[ty][tx] === 1; }

  /* ---- 大ニンジンを取っておく（save の段だけ） ----
     鬼が2頭以上よってくるまで踏まない。よってきたら取りに行く。
     4頭食べれば 200+400+800+1600=3000点、ニンジン300粒ぶん */
  var wantPower = false;
  if (L.save && st.frightT <= 0) {
    var pd = bfs([[x, y]]), near = 0;
    for (var oi = 0; oi < st.oni.length; oi++) {
      var o = st.oni[oi];
      if (o.state !== 'out') continue;
      var ox = M.norm(Math.round(M.ex(o))), oy = Math.round(M.ey(o));
      if (oy >= 0 && oy < H && pd[oy][ox] <= 9) near++;
    }
    wantPower = near >= 2;
  }
  if (wantPower) {
    var pw = routeTo(x, y, safeWith(L.margin), isPow);
    if (pw < 0) pw = routeTo(x, y, safeWith(0), isPow);
    if (pw >= 0) return pw;
  }

  var keep = L.save && !wantPower;      /* 大ニンジンは踏まずによける */
  function pass(m) {
    var s = safeWith(m);
    return function (tx, ty, n) { return (!keep || !isPow(tx, ty)) && s(tx, ty, n); };
  }
  var target = keep ? isSmall : isDot;

  /* いちばん近いニンジンへ。
     **余裕が取れなければ、取れるぶんまで下げて行く。**
     margin を固定にしたら、上手い段ほど「安全な道が1本も無い」になって
     逃げてばかりになり、ふつうの段より点が低く出た（9340 対 18950）。
     人も、詰まったら多少のリスクは呑んで取りに行く */
  var step = routeTo(x, y, pass(L.margin), target);
  if (step < 0 && L.margin > 0) step = routeTo(x, y, pass(0), target);
  /* 小ニンジンが残っていない（大だけ）＝踏むしかない */
  if (step < 0 && keep) step = routeTo(x, y, safeWith(0), isDot);
  if (step >= 0) return step;

  /* 安全に行けるニンジンが無い。鬼からいちばん遠ざかる1歩 */
  if (gd) {
    var best = cand[0], bv = -1e9;
    for (var i = 0; i < cand.length; i++) {
      var v = gd[cand[i].y][cand[i].x] + rnd() * 0.1;
      if (v > bv) { bv = v; best = cand[i]; }
    }
    return best.d;
  }
  /* それでも無ければ、どこかへ */
  step = routeTo(x, y, function () { return true; },
                 function (tx, ty) { return !!st.dots[ty][tx]; });
  return step >= 0 ? step : cand[(rnd() * cand.length) | 0].d;
}

/* ---------- 1回ぶん遊ぶ ---------- */
function play(L, seed) {
  var st = M.start(1, seed);
  var rnd = st.rnd;
  var dt = 1 / 60, t = 0;
  var lastTile = '';

  while (!st.over && t < 60 * 6) {       /* 6分で打ち切り */
    t += dt;
    /* マスのまん中に来るたびに考える（人が曲がり角で決めるのと同じ） */
    var x = M.norm(Math.round(M.ex(st.pac))), y = Math.round(M.ey(st.pac));
    var key = x + ',' + y;
    if (key !== lastTile) {
      lastTile = key;
      st.want = think(st, L, rnd);
    }
    M.step(st, dt);
  }
  return { score: st.score, stage: st.stage, time: t };
}

/* ---------- 迷路の筋を見る ----------
   **全面まとめて見る。** 面ごとに迷路が変わるので、1面だけ見ても意味がない。
   家のかたちが1面でもずれると、鬼が出られないまま面が終わらなくなる */
function check() {
  var W = M.W, H = M.H, ok = true;
  M.MAZES.forEach(function (MZ, mi) {
    var bad = [], x, y;
    MZ.forEach(function (r, i) { if (r.length !== W) bad.push('row ' + i + ' の長さ ' + r.length); });
    if (MZ.length !== H) bad.push('行数 ' + MZ.length);
    MZ.forEach(function (r, i) {
      for (x = 0; x < W; x++) if (r[x] !== r[W - 1 - x]) { bad.push('row ' + i + ' 左右非対称'); break; }
    });

    /* 家のかたち。全面そろっていないと鬼が出入りできない */
    [[6, '###-###'], [7, '##GGG##'], [8, '#######']].forEach(function (h) {
      if (MZ[h[0]].slice(4, 11) !== h[1]) bad.push('row ' + h[0] + ' の家が "' + MZ[h[0]].slice(4, 11) + '"（"' + h[1] + '" でないと鬼が出られない）');
    });
    if (MZ[5][7] === '#') bad.push('戸の外 (7,5) がふさがっている');
    if (MZ[15][7] === '#') bad.push('アフワの出だし (7,15) がふさがっている');

    function walk(xx, yy) {
      if (yy < 0 || yy >= H) return false;
      var c = MZ[yy].charAt(M.norm(xx));
      return c !== '#' && c !== 'G' && c !== '-';
    }

    var all = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (walk(x, y)) all.push([x, y]);
    var seen = {}, q = [all[0]], cnt = 0;
    seen[all[0]] = 1;
    while (q.length) {
      var p = q.pop(); cnt++;
      for (var d = 0; d < 4; d++) {
        var nx = M.norm(p[0] + DX[d]), ny = p[1] + DY[d];
        if (walk(nx, ny) && !seen[[nx, ny]]) { seen[[nx, ny]] = 1; q.push([nx, ny]); }
      }
    }
    if (cnt !== all.length) bad.push('通れるマスが分断 ' + cnt + '/' + all.length);

    var dead = all.filter(function (p) {
      var n = 0;
      for (var d = 0; d < 4; d++) if (walk(M.norm(p[0] + DX[d]), p[1] + DY[d])) n++;
      return n <= 1;
    });
    if (dead.length) bad.push('行き止まり: ' + dead.map(function (p) { return '(' + p + ')'; }).join(' '));

    var dots = 0, pow = 0;
    MZ.forEach(function (r) {
      for (var i = 0; i < r.length; i++) { if (r[i] === '.') dots++; if (r[i] === 'o') pow++; }
    });
    if (pow !== 4) bad.push('大ニンジンが ' + pow + '個（4個にする）');

    if (bad.length) {
      ok = false;
      console.log((mi + 1) + '面  まずい:');
      bad.forEach(function (b) { console.log('    ' + b); });
    } else {
      console.log((mi + 1) + '面  OK  通れる ' + all.length + ' / ニンジン ' + dots + ' / 大 ' + pow);
    }
  });
  if (ok) console.log(M.MAZES.length + '面ぜんぶ通った');
}

/* ---------- まわす ---------- */
function pick(arr, p) {
  var a = arr.slice().sort(function (x, y) { return x - y; });
  return a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * p)))];
}
function pad(v, n) {
  var s = String(v), w = 0;
  for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2000 ? 2 : 1;
  while (w < n) { s += ' '; w++; }
  return s;
}

if (process.argv[2] === '--check') { check(); return; }

var N = Number(process.argv[2] || 60);
console.log('アフロめいろ むずかしさ実測　' + N + '回ずつ　迷路 ' + W + 'x' + H + '\n');
console.log(pad('腕前', 20) + pad('点(25%)', 11) + pad('点(中央)', 12) +
            pad('点(90%)', 12) + pad('面(中央)', 11) + '1局の長さ(中央)');
console.log('--------------------------------------------------------------------------------');

for (var li = 0; li < LEVELS.length; li++) {
  var L = LEVELS[li], ss = [], gs = [], ts = [];
  for (var i = 0; i < N; i++) {
    var r = play(L, li * 100003 + i * 7919 + 13);
    ss.push(r.score); gs.push(r.stage); ts.push(Math.round(r.time));
  }
  console.log(pad(L.name, 20) + pad(pick(ss, .25), 11) + pad(pick(ss, .5), 12) +
              pad(pick(ss, .9), 12) + pad(pick(gs, .5), 11) + pick(ts, .5) + '秒');
}
