/* アフロたこあげの成績の境目を、実際に遊ばせて決める。
 *
 *     node _art/tako/measure.js 400
 *
 * 目分量で境目を決めない。腕前のちがう4人に何百回も遊んでもらって、
 * 出てきた高さを見てから game/tako.html の grades を書く。
 *
 * 人の模型（このゲームで効くのは「どこまで先を見て、つぎの上昇気流へ
 * 向かいはじめられるか」と「じゃまものに気づく早さ」）:
 *   look  … 上昇気流をどれだけ先まで見つけられるか（m）
 *   dodge … じゃまものをどれだけ手前でよけはじめるか（m）
 *   err   … ねらった横位置のばらつき（画面はば）
 *   react … つぎに考えなおすまでの間（秒）
 */
var path = require('path');
var C = require(path.join(__dirname, '..', '..', 'js', 'tako-core.js'));

/* dodge（よけはじめる手前の距離）は、うまい人ほど大きい、ではない。
   大きくすると、まだ遠いじゃまもののために上昇気流をあきらめてしまって、
   かえって上がらなくなる（実測で、いちばんうまい人が2番目に負けた）。
   人は「間に合うだけ手前で」よける。だから下手な人だけ小さく、
   あとはほぼ同じにしてある。差がつくのは look・err・react のほう。 */
var LEVELS = [
  { name: 'はじめて触る人', look:  60, dodge: 18, err: 0.160, react: 0.60 },
  { name: 'ふつうに遊ぶ人', look: 120, dodge: 32, err: 0.075, react: 0.30 },
  { name: 'ねらって動かす人', look: 190, dodge: 38, err: 0.030, react: 0.15 },
  { name: '［ぴったり］',    look: 300, dodge: 40, err: 0.004, react: 0.05 },
  /* **よけずに、風だけ拾いつづける人。**
     ブラウザで自動で遊ばせたら、よけないほうが高く上がった。
     よける＝上昇気流から離れる、なので、ぶつかるのを覚悟で
     乗りつづけるほうが得かもしれない。上の段の境目を決める前に、
     こちらのほうが強くないかを必ず見ること */
  { name: '［よけない］',    look: 300, dodge:  0, err: 0.004, react: 0.05 }
];

var DT = 1 / 120;

function gauss() {
  var u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* どこへ向かうかを決める。
 *
 * **進んでいる向きの先を見ること。** はじめは上だけ見ていたが、
 * 風が抜けて落ちている間は、下から来るじゃまものをまったくよけず、
 * いちばんうまい人まで事故で終わっていた。人は落ちている時もよける。
 *
 * **よけ方は「となりへずらす」ではなく「通れる所をえらぶ」。**
 * ずらすやり方だと、よけた先にもう1つあって当たる。人は空いている所を
 * 見て、そこへ向かう。
 */
function think(st, lv) {
  var dir = (st.v >= 0) ? 1 : -1;     /* 上がっているか、落ちているか */
  var i, it, d;

  /* 1. 進む先にある上昇気流のうち、いちばん近いものを目あてにする */
  var best = null;
  for (i = 0; i < st.items.length; i++) {
    it = st.items[i];
    if (it.gone || it.bad) continue;
    d = (it.y - st.h) * dir;
    if (d < -it.h / 2 || d > lv.look) continue;
    if (!best || d < best.d) best = { d: d, x: it.x };
  }
  if (!best) {                        /* 先に無ければ、うしろの近いほうへ戻る */
    for (i = 0; i < st.items.length; i++) {
      it = st.items[i];
      if (it.gone || it.bad) continue;
      d = Math.abs(it.y - st.h);
      if (d > lv.look) continue;
      if (!best || d < best.d) best = { d: d, x: it.x };
    }
  }
  var target = best ? best.x : st.x;

  /* 2. 進む先のじゃまものを集める */
  var block = [];
  for (i = 0; i < st.items.length; i++) {
    it = st.items[i];
    if (it.gone || !it.bad) continue;
    var dy = (it.y - st.h) * dir;
    if (dy < 0 || dy > lv.dodge) continue;
    block.push(it);
  }

  /* 3. 通れる場所のうち、目あてにいちばん近い所へ向かう */
  var aim = target, bestGap = null;
  for (i = 0; i < C.SLOT.length; i++) {
    var x = C.SLOT[i], ok = true;
    for (var j = 0; j < block.length; j++) {
      if (Math.abs(block[j].x - x) < (block[j].w + C.KW) / 2 + 0.02) { ok = false; break; }
    }
    if (!ok) continue;
    var gap = Math.abs(x - target);
    if (bestGap === null || gap < bestGap) { bestGap = gap; aim = x; }
  }

  aim += gauss() * lv.err;
  return Math.max(0.08, Math.min(0.92, aim));
}

function play(lv) {
  var st = C.start((Math.random() * 1e9) | 0);
  var aim = st.x, nextThink = 0, guard = 0;
  while (!st.done && guard++ < 300000) {
    if (st.t >= nextThink) {
      aim = think(st, lv);
      nextThink = st.t + lv.react;
    }
    C.step(st, DT, aim);
  }
  return st;
}

function pct(a, p) {
  var b = a.slice().sort(function (x, y) { return x - y; });
  return b[Math.min(b.length - 1, Math.floor(b.length * p))];
}

var N = parseInt(process.argv[2], 10) || 200;
console.log('アフロたこあげ　' + N + '回ずつ　（高さ＝点、メートル）\n');
console.log('  腕前                中ほど    1/4    3/4    下10%   上10%   かかった秒');
console.log('  ' + new Array(74).join('-'));

LEVELS.forEach(function (lv) {
  var sc = [], sec = 0;
  for (var i = 0; i < N; i++) {
    var st = play(lv);
    sc.push(C.score(st));
    sec += st.t;
  }
  var pad = new Array(Math.max(1, 20 - lv.name.length * 2)).join(' ');
  console.log('  ' + lv.name + pad
    + String(pct(sc, 0.5)).padStart(6)
    + String(pct(sc, 0.25)).padStart(7)
    + String(pct(sc, 0.75)).padStart(7)
    + String(pct(sc, 0.10)).padStart(8)
    + String(pct(sc, 0.90)).padStart(8)
    + (sec / N).toFixed(0).padStart(10) + '秒');
});
