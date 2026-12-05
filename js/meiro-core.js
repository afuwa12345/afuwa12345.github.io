/* ============================================================
   アフロめいろ（パックマン）の、迷路と動きのきまり

   **ゲーム（game/meiro.html）と実測（_art/meiro/measure.js）が、
   このファイルを読む。** つみきでは同じきまりを2か所に写して持たせたが、
   片方だけ直して食い違う危険があるので、今回は1つにした。
   ブラウザでは window.MeiroCore、node では require で取れる。

   ここには絵・音・画面のことは何も書かない。盤の上で何が起きたかを
   events として返すだけ。見せかたは呼ぶ側が決める。
   ============================================================ */
(function (root) {
  'use strict';

  /* 0=右 1=下 2=左 3=上 */
  var DX = [1, 0, -1, 0];
  var DY = [0, 1, 0, -1];

  /* # かべ ／ . ニンジン ／ o 大きいニンジン ／ - 鬼の家の戸 ／ G 家の中

     **面ごとに迷路が変わる。** 5面ぶんあって、6面めからはまた1面にもどる。
     どれも 15x17・左右対称・行き止まり無し・ぜんぶつながっている。
     7行目の左右のはしは開いていて、画面の外へ出ると反対から出てくる。

     **鬼の家（6・7・8行目の x4-10）と、戸の外(7,5)・アフワの出だし(7,15)は
     全面おなじにすること。** ここを面ごとに変えると、鬼が家から出られなくなる。
     筋は `node _art/meiro/measure.js --check` で全面まとめて確かめられる。 */
  var MAZES = [
    /* 1面 ひろば … 本家にいちばん近い。まん中に家、まわりをぐるりと回れる */
    [
      '###############',
      '#......#......#',
      '#o####.#.####o#',
      '#.............#',
      '#.####...####.#',
      '#.#.........#.#',
      '#.#.###-###.#.#',
      '....##GGG##....',
      '#...#######...#',
      '#.###########.#',
      '#.............#',
      '#.##.#.#.#.##.#',
      '#o.#.......#.o#',
      '##.#.#.#.#.#.##',
      '#.............#',
      '#...#.....#...#',
      '###############'
    ],
    /* 2面 よこ長 … 長い横の通路が多い。左右に走ってまく */
    [
      '###############',
      '#......#......#',
      '#.####.#.####.#',
      '#o...........o#',
      '##..#.#.#.#..##',
      '#...#.....#...#',
      '#.#####-#####.#',
      '....##GGG##....',
      '#.#.#######.#.#',
      '#.#.........#.#',
      '#.##.##.##.##.#',
      '#.............#',
      '#o###.#.#.###o#',
      '#.....#.#.....#',
      '#.###.#.#.###.#',
      '#.............#',
      '###############'
    ],
    /* 3面 たてじま … 細いたての通路。曲がる回数が多く、鬼をまきにくい */
    [
      '###############',
      '#o...........o#',
      '#.#.#.###.#.#.#',
      '#.............#',
      '#.#.##...##.#.#',
      '#.#.........#.#',
      '#.#.###-###.#.#',
      '....##GGG##....',
      '#.#.#######.#.#',
      '#.#.........#.#',
      '#.#.#.#.#.#.#.#',
      '#.............#',
      '#o##.##.##.##o#',
      '#.............#',
      '#.###.###.###.#',
      '#.............#',
      '###############'
    ],
    /* 4面 ロの字 … 外も内もぐるりと回れる。追われても一周できる */
    [
      '###############',
      '#.............#',
      '#o##.#####.##o#',
      '#.##.#...#.##.#',
      '#....#.#.#....#',
      '#.##.......##.#',
      '#..####-####..#',
      '....##GGG##....',
      '#...#######...#',
      '#.#.#######.#.#',
      '#.............#',
      '#.####.#.####.#',
      '#o...#...#...o#',
      '##.#..#.#..#.##',
      '#.............#',
      '#....#...#....#',
      '###############'
    ],
    /* 5面 あみだ … たてとよこのはしごが組んである。いちばん入り組んでいる */
    [
      '###############',
      '#.............#',
      '#.#.###.###.#.#',
      '#o#...#.#...#o#',
      '#.....#.#.....#',
      '#.###.....###.#',
      '#..####-####..#',
      '....##GGG##....',
      '#...#######...#',
      '#.#.#######.#.#',
      '#.#.........#.#',
      '#.###.#.#.###.#',
      '#o....#.#....o#',
      '##.##.#.#.##.##',
      '#.............#',
      '#....#...#....#',
      '###############'
    ]
  ];

  /* いま使っている迷路。layout() が面に合わせて差しかえる */
  var MAZE = MAZES[0];
  function mazeOf(stage) {
    var n = MAZES.length;
    return MAZES[(((stage - 1) % n) + n) % n];
  }

  var W = MAZES[0][0].length, H = MAZES[0].length;

  /* 家の出口（ここへ出たら「外」）と、家のまん中（やられた鬼が帰る所） */
  var GATE = { x: 7, y: 5 };
  var HOME = { x: 7, y: 7 };

  /* 鬼4頭。並びは images/meiro/oni_*.webp と同じ
     0 クロフワ … まっすぐ追う
     1 ブルマ   … 4マス先回りする
     2 ヤンチャ … 遠いときだけ寄ってくる
     3 ギンマ   … クロフワの位置を使って、はさみに来る */
  var CORNER = [{ x: W - 2, y: 1 }, { x: 1, y: 1 }, { x: W - 2, y: H - 2 }, { x: 1, y: H - 2 }];
  var START = [{ x: 7, y: 5 }, { x: 6, y: 7 }, { x: 7, y: 7 }, { x: 8, y: 7 }];
  var WAIT = [0, 1.5, 4.0, 7.0];              /* 家から出るまでの秒 */

  /* ちらばる／追いかける の切りかえ（秒）。偶数番がちらばる */
  var MODES = [7, 20, 7, 20, 5, 20, 5, 1e9];

  var PTS_DOT = 10, PTS_POWER = 50, PTS_CLEAR = 1000;
  var PTS_ONI = [200, 400, 800, 1600];

  function norm(x) { return ((x % W) + W) % W; }

  function at(x, y) {
    if (y < 0 || y >= H) return '#';
    return MAZE[y].charAt(norm(x));
  }

  /* who: 'pac' ふつうに歩く人 ／ 'house' 家から出る鬼 ／ 'out' 外にいる鬼 ／ 'eye' 目だけ
     家の中と戸は、出るときと帰るときしか通れない。
     これを分けないと、外の鬼が家にこもって出てこなくなる */
  function walk(x, y, who) {
    var c = at(x, y);
    if (c === '#') return false;
    if (c === 'G' || c === '-') return who === 'house' || who === 'eye';
    return true;
  }

  function canGo(x, y, d, who) { return walk(x + DX[d], y + DY[d], who); }

  function ent(x, y, dir) {
    return { fx: x, fy: y, tx: x, ty: y, p: 0, dir: dir };
  }
  function ex(e) { return e.fx + (e.tx - e.fx) * e.p; }
  function ey(e) { return e.fy + (e.ty - e.fy) * e.p; }

  /* マスとマスのあいだを進む。1マス渡りきったら choose に次を決めさせる。
     choose が false を返したら、そこで止まる（かべに向かって押しているとき） */
  function advance(e, speed, dt, choose) {
    e.p += speed * dt;
    var guard = 0;
    while (e.p >= 1 && guard++ < 8) {
      e.p -= 1;
      e.fx = norm(e.tx); e.fy = e.ty;
      if (!choose(e)) { e.tx = e.fx; e.ty = e.fy; e.p = 0; return false; }
    }
    return true;
  }

  /* 引き返す。マスの途中でも、来た道へすぐ向きを変えられる。
     これが無いと、鬼に出会ってから曲がり角まで逃げられない */
  function flip(e) {
    var fx = e.fx, fy = e.fy;
    e.fx = norm(e.tx); e.fy = e.ty;
    e.tx = fx; e.ty = fy;
    e.p = 1 - e.p;
    e.dir = (e.dir + 2) % 4;
  }

  /* ---------- 局面を作る ---------- */

  function start(stage, seed) {
    var st = {
      stage: stage || 1,
      score: 0, life: 3, over: false,
      rnd: mulberry(seed == null ? (Math.random() * 1e9) | 0 : seed),
      dots: [], left: 0,
      pac: null, want: -1, pacStop: false,
      oni: [], frightT: 0, eaten: 0,
      modeI: 0, modeT: MODES[0],
      ready: 0
    };
    layout(st);
    place(st);
    return st;
  }

  function layout(st) {
    MAZE = mazeOf(st.stage);          /* ここで面の迷路に差しかわる */
    st.dots = []; st.left = 0;
    for (var y = 0; y < H; y++) {
      var row = [];
      for (var x = 0; x < W; x++) {
        var c = MAZE[y].charAt(x);
        var v = c === '.' ? 1 : (c === 'o' ? 2 : 0);
        row.push(v);
        if (v) st.left++;
      }
      st.dots.push(row);
    }
  }

  /* やられたあと・面のはじめに、みんなを持ち場へ戻す */
  function place(st) {
    st.pac = ent(7, 15, 2);
    st.want = -1;
    st.frightT = 0; st.eaten = 0;
    st.modeI = 0; st.modeT = MODES[0];
    st.oni = [];
    for (var i = 0; i < 4; i++) {
      var o = ent(START[i].x, START[i].y, i === 0 ? 2 : 3);
      o.i = i;
      o.state = i === 0 ? 'out' : 'house';
      o.wait = WAIT[i];
      st.oni.push(o);
    }
  }

  /* ---------- 速さ ----------
     **鬼は、人より少しだけ遅くする。** 同じ速さにすると、後ろから追われた
     時点で詰みになって、どの腕前でも同じ点になる（手順書の決まり）。
     面が進むと両方すこし速くなるが、差は保つ */
  function pacSpeed(st) { return Math.min(6.2, 5.2 + (st.stage - 1) * 0.09); }
  function oniSpeed(st) {
    return Math.min(pacSpeed(st) - 0.3, 4.55 + (st.stage - 1) * 0.26);
  }
  function frightSpeed(st) { return 3.0; }
  function eyeSpeed() { return 9.5; }
  /* 青くなっている時間。面が進むほど短い */
  function frightTime(st) { return Math.max(2, 7 - (st.stage - 1) * 0.8); }

  /* ---------- 鬼のねらい ---------- */
  function target(st, o) {
    if (o.state === 'eye') return HOME;
    if (st.frightT > 0) return CORNER[o.i];
    var scatter = (st.modeI % 2) === 0;
    if (scatter) return CORNER[o.i];

    var p = st.pac, px = norm(p.fx), py = p.fy, pd = p.dir;
    if (o.i === 0) return { x: px, y: py };
    if (o.i === 1) return { x: px + DX[pd] * 4, y: py + DY[pd] * 4 };
    if (o.i === 2) {
      var dx = norm(o.fx) - px, dy = o.fy - py;
      return (dx * dx + dy * dy > 64) ? { x: px, y: py } : CORNER[2];
    }
    /* ギンマ。クロフワから見て、人の2マス先の点の反対がわへ回りこむ */
    var ax = px + DX[pd] * 2, ay = py + DY[pd] * 2;
    var b = st.oni[0];
    return { x: ax + (ax - norm(b.fx)), y: ay + (ay - b.fy) };
  }

  function oniChoose(st, o) {
    if (o.state === 'house') {
      /* 家から出る。出口に着いたら「外」になる */
      if (o.wait > 0) { o.tx = o.fx; o.ty = o.fy; o.p = 0; return false; }
      if (o.fx === GATE.x && o.fy === GATE.y) { o.state = 'out'; }
    }
    if (o.state === 'eye' && o.fx === HOME.x && o.fy === HOME.y) {
      o.state = 'house'; o.wait = 0.6;
      o.tx = o.fx; o.ty = o.fy; o.p = 0;
      return false;
    }

    var who = o.state === 'eye' ? 'eye' : (o.state === 'house' ? 'house' : 'out');
    var tg = o.state === 'house' ? GATE : target(st, o);
    var back = (o.dir + 2) % 4;
    var best = -1, bd = 1e9;
    /* 同じ点のときは 上→左→下→右 の順にする（本家と同じ。迷ったときの癖） */
    var order = [3, 2, 1, 0];
    for (var k = 0; k < 4; k++) {
      var d = order[k];
      if (d === back) continue;
      if (!canGo(o.fx, o.fy, d, who)) continue;
      var nx = norm(o.fx + DX[d]), ny = o.fy + DY[d];
      var dd;
      if (st.frightT > 0 && o.state === 'out') dd = st.rnd() * 1000;   /* 逃げるときは気まぐれ */
      else dd = (nx - tg.x) * (nx - tg.x) + (ny - tg.y) * (ny - tg.y);
      if (dd < bd) { bd = dd; best = d; }
    }
    if (best < 0) best = back;                       /* 行き止まりなら引き返す */
    if (!canGo(o.fx, o.fy, best, who)) { o.tx = o.fx; o.ty = o.fy; o.p = 0; return false; }
    o.dir = best;
    o.tx = o.fx + DX[best]; o.ty = o.fy + DY[best];
    return true;
  }

  function pacChoose(st, e) {
    if (st.want >= 0 && canGo(e.fx, e.fy, st.want, 'pac')) e.dir = st.want;
    if (canGo(e.fx, e.fy, e.dir, 'pac')) {
      e.tx = e.fx + DX[e.dir]; e.ty = e.fy + DY[e.dir];
      return true;
    }
    return false;
  }

  /* ---------- 1こま進める ---------- */
  /* 返すのは、この間に起きたことの一覧。
       {t:'dot'|'power'|'eat'|'die'|'clear'|'stage', x, y, pts} */
  function step(st, dt) {
    var ev = [], i;
    if (st.over) return ev;
    if (dt > 0.05) dt = 0.05;            /* 重い端末でコマが落ちても、すり抜けない */

    /* ちらばる／追いかける の切りかえ。青くなっているあいだは止める */
    if (st.frightT > 0) {
      st.frightT -= dt;
      if (st.frightT <= 0) { st.frightT = 0; st.eaten = 0; }
    } else {
      st.modeT -= dt;
      if (st.modeT <= 0 && st.modeI < MODES.length - 1) {
        st.modeI++;
        st.modeT = MODES[st.modeI];
        /* 切りかわった瞬間、外の鬼はいっせいに向きを変える（本家と同じ） */
        for (i = 0; i < st.oni.length; i++) if (st.oni[i].state === 'out') flip(st.oni[i]);
      }
    }

    /* 人。マスの途中でも引き返せる */
    var p = st.pac;
    if (st.want >= 0 && st.want === (p.dir + 2) % 4 && (p.fx !== p.tx || p.fy !== p.ty)) {
      flip(p); st.want = -1;
    }
    st.pacStop = !advance(p, pacSpeed(st), dt, function (e) { return pacChoose(st, e); });

    /* 食べる */
    var cx = norm(Math.round(ex(p))), cy = Math.round(ey(p));
    if (cy >= 0 && cy < H && st.dots[cy][cx]) {
      var kind = st.dots[cy][cx];
      st.dots[cy][cx] = 0;
      st.left--;
      if (kind === 2) {
        st.score += PTS_POWER;
        st.frightT = frightTime(st);
        st.eaten = 0;
        for (i = 0; i < st.oni.length; i++) if (st.oni[i].state === 'out') flip(st.oni[i]);
        ev.push({ t: 'power', x: cx, y: cy });
      } else {
        st.score += PTS_DOT;
        ev.push({ t: 'dot', x: cx, y: cy });
      }
    }

    /* 鬼 */
    for (i = 0; i < st.oni.length; i++) {
      var o = st.oni[i];
      if (o.state === 'house' && o.wait > 0) { o.wait -= dt; continue; }
      var sp = o.state === 'eye' ? eyeSpeed()
             : (st.frightT > 0 && o.state === 'out' ? frightSpeed(st) : oniSpeed(st));
      if (o.state === 'house') sp = 4.5;
      advance(o, sp, dt, function (e) { return oniChoose(st, e); });
    }

    /* ぶつかった */
    var pxf = ex(p), pyf = ey(p);
    for (i = 0; i < st.oni.length; i++) {
      var g = st.oni[i];
      if (g.state === 'eye') continue;
      /* 横の近さは、トンネルをまたいだぶんを折りたたんで見る。
         片方が -1、もう片方が 14 のとき、ほんとうは となり同士 */
      var dx = Math.abs(ex(g) - pxf);
      dx = Math.min(dx, W - dx);
      if (dx > 0.62 || Math.abs(ey(g) - pyf) > 0.62) continue;

      if (st.frightT > 0 && g.state === 'out') {
        var pts = PTS_ONI[Math.min(3, st.eaten)];
        st.eaten++;
        st.score += pts;
        g.state = 'eye';
        ev.push({ t: 'eat', x: Math.round(ex(g)), y: Math.round(ey(g)), pts: pts });
      } else if (g.state === 'out') {
        st.life--;
        ev.push({ t: 'die', x: Math.round(pxf), y: Math.round(pyf) });
        if (st.life <= 0) { st.over = true; }
        else place(st);
        return ev;
      }
    }

    /* ぜんぶ食べた */
    if (st.left <= 0) {
      st.score += PTS_CLEAR;
      st.stage++;
      layout(st);
      place(st);
      ev.push({ t: 'clear' });
      ev.push({ t: 'stage' });
    }
    return ev;
  }

  /* 同じ種をまけば同じ道をたどる（実測で使う） */
  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var API = {
    MAZES: MAZES, mazeOf: mazeOf, W: W, H: H, DX: DX, DY: DY,
    GATE: GATE, HOME: HOME, CORNER: CORNER,
    start: start, step: step,
    walk: walk, canGo: canGo, norm: norm, at: at,
    ex: ex, ey: ey, flip: flip,
    pacSpeed: pacSpeed, oniSpeed: oniSpeed
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.MeiroCore = API;

})(typeof window !== 'undefined' ? window : this);
