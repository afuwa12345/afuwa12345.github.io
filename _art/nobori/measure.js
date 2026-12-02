/* =========================================================================
   アフロのぼり のむずかしさを実測する

       node _art/nobori/measure.js [回数]      （既定 400）

   game/nobori.html の決まりと数字をそのまま写してある。
   変えたときは、こちらも合わせて直して測りなおすこと。

   「相手がいるゲームは強さを実測してから出す」の決まりは CPU だけの話ではなく、
   成績の境目（grades）を勘で決めると、ほとんどの人が新馬か、逆に全員 G1 になる。
   腕前を3段に分けて自動で遊ばせ、その中央値から境目を決める。

   腕前のちがいは、次の3つだけで出している:
     aim   … ねらった足場からどれだけ横にずれるか（px）
     see   … 上の足場を何枚先まで見て選ぶか
     care  … じゃま（雲・クロフワ）をよけようとする割合
   ========================================================================= */

var W = 360, H = 560;                 /* スマホでよくある筒の大きさ */
var G = 1900, HOP = 0.40;
var V0 = Math.sqrt(2 * G * (H * HOP));
var SPRING = 1.95, CARROT_UP = 1.18, STOMP = 0.78;
var MOVE = 430, FOLLOW = 14;
var FLY_SEC = 1.45, FLY_V = -920;
var PX_PER_M = 22, PT_CARROT = 25, PT_STOMP = 50;
var PW = 92, MHIT = 26, MW = 76;
var WALL = MW * 0.40;                 /* はしで止まる（画面外へ出さない） */
var DT = 1 / 60;

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function rnd(a, b) { return a + Math.random() * (b - a); }

function gapFor(m) {
  var base = H * 0.13 + Math.min(H * 0.22, m * 0.13);
  return clamp(rnd(base * 0.75, base * 1.30), 54, H * HOP * 0.88);
}

function kindFor(m) {
  var r = Math.random();
  var spring = 0.07;
  var moving = Math.min(0.34, m / 1400);
  var crumbly = Math.min(0.26, Math.max(0, (m - 60) / 2000));
  if (r < spring) return 'spring';
  if (r < spring + moving) return 'moving';
  if (r < spring + moving + crumbly) return 'crumbly';
  return 'normal';
}

function play(skill) {
  var plates = [], items = [];
  var startY = 0, topY = 0, cam = -H * 0.5;
  var me = { x: W / 2, y: -1, vx: 0, vy: -V0 };
  var score = 0, metres = 0, flyT = 0, t = 0;

  plates.push({ x: W / 2 - PW / 2, y: 0, kind: 'normal', vx: 0 });

  function addPlate(y, m) {
    var kind = kindFor(m);
    plates.push({
      x: rnd(6, W - PW - 6), y: y, kind: kind,
      vx: kind === 'moving' ? (Math.random() < 0.5 ? -1 : 1) * rnd(55, 45 + m * 0.14) : 0
    });
    var p = plates[plates.length - 1];
    var r = Math.random();
    var danger = Math.min(0.16, Math.max(0, (m - 120) / 2600));
    if (r < 0.030) items.push({ kind: 'hat', x: p.x + PW / 2, y: y - 34, size: 42, dead: false });
    else if (r < 0.030 + danger) {
      var side = p.x + PW / 2 < W / 2 ? rnd(W * 0.55, W - 36) : rnd(36, W * 0.45);
      items.push({ kind: 'bad', x: side, y: y - rnd(40, 100), size: 55, dead: false });
    } else if (r < 0.030 + danger + 0.17) {
      items.push({ kind: 'carrot', x: p.x + PW / 2, y: y - 36, size: 42, dead: false });
    }
  }

  function grow() {
    while (topY > cam - H * 1.6) {
      var m = Math.max(0, (startY - topY) / PX_PER_M);
      topY -= gapFor(m);
      addPlate(topY, m);
    }
  }
  grow();

  /* ---- 自動で遊ぶ人 ---- */
  function pick() {
    /* 人は「いま上にある足場」ではなく、**これから落ちていく先**をねらう。
       のぼっている最中でも、頂点がどこかは分かるので、そこから下を見る。
       （最初ここを「自分より上の足場」にしていたら、頂点より上の届かない足場を
        追いかけつづけて、どの腕前でも5秒で落ちた） */
    var apexY = me.vy < 0 ? me.y - (me.vy * me.vy) / (2 * G) : me.y;
    var down = [];
    for (var i = 0; i < plates.length; i++) {
      var p = plates[i];
      if (p.y <= apexY + 4 || p.y >= apexY + H * 1.1) continue;
      /* **いま乗っている足場より上**だけをねらう。
         これを入れないと、上手い人ほど同じ足場に戻りつづけて、
         5分間ずっと足ぶみしたまま終わった（中央値 300秒なのに 145m しか上がらない） */
      if (p.y > lastY - 8) continue;
      down.push(p);
    }
    if (!down.length) {
      for (var i2 = 0; i2 < plates.length; i2++) {
        var q = plates[i2];
        if (q.y > apexY + 4 && q.y < apexY + H * 1.1) down.push(q);
      }
    }
    down.sort(function (a, b) { return a.y - b.y; });     /* 上から順 */
    if (!down.length) return null;

    var cand = down.slice(0, skill.see);
    var best = null, bestV = -1e9;
    for (var k = 0; k < cand.length; k++) {
      var p2 = cand[k];
      var cx = p2.x + PW / 2;
      var v = -Math.abs(cx - me.x) * 0.45                   /* 横に近いほうがよい */
              - (p2.y - apexY) * 0.30;                    /* 高いほうがよい */
      if (p2.kind === 'spring') v += 120;                  /* バネは得 */
      if (p2.kind === 'crumbly') v -= 40;
      /* じゃまが近いところは避ける */
      if (Math.random() < skill.care) {
        for (var j = 0; j < items.length; j++) {
          var it = items[j];
          if (it.dead || it.kind !== 'bad') continue;
          if (Math.abs(it.y - p2.y) < 110 && Math.abs(it.x - cx) < 70) v -= 200;
        }
      }
      if (skill.greedy) {
        for (var j2 = 0; j2 < items.length; j2++) {
          var it2 = items[j2];
          if (it2.dead) continue;
          if (it2.kind === 'carrot' && Math.abs(it2.y - p2.y) < 60 && Math.abs(it2.x - cx) < 60) v += 70;
          if (it2.kind === 'hat' && Math.abs(it2.y - p2.y) < 60 && Math.abs(it2.x - cx) < 60) v += 150;
        }
      }
      if (v > bestV) { bestV = v; best = p2; }
    }
    return best;
  }

  var aimX = W / 2, retarget = 0, lastY = 1e9;

  while (t < 300) {                                        /* 5分で打ち切り */
    t += DT;

    /* ねらいを決めなおす */
    retarget -= DT;
    if (retarget <= 0) {
      retarget = skill.lag;
      var tg = pick();
      if (tg) aimX = tg.x + PW / 2 + rnd(-skill.aim, skill.aim);
    }

    var target = clamp((aimX - me.x) * FOLLOW, -MOVE, MOVE);
    me.vx += (target - me.vx) * Math.min(1, DT * 16);
    me.x += me.vx * DT;
    if (me.x < WALL) { me.x = WALL; if (me.vx < 0) me.vx = 0; }
    if (me.x > W - WALL) { me.x = W - WALL; if (me.vx > 0) me.vx = 0; }

    var prevFoot = me.y;
    if (flyT > 0) {
      flyT -= DT; me.vy = FLY_V;
      if (flyT <= 0) me.vy = -V0 * 0.6;
    } else {
      me.vy += G * DT;
    }
    me.y += me.vy * DT;

    for (var i = 0; i < plates.length; i++) {
      var p = plates[i];
      if (p.vx) {
        p.x += p.vx * DT;
        if (p.x < 4) { p.x = 4; p.vx = -p.vx; }
        if (p.x > W - PW - 4) { p.x = W - PW - 4; p.vx = -p.vx; }
      }
      if (me.vy <= 0 || flyT > 0) continue;
      if (prevFoot > p.y || me.y < p.y) continue;
      if (me.x < p.x - MHIT * 0.5 || me.x > p.x + PW + MHIT * 0.5) continue;
      var boost = p.kind === 'spring' ? SPRING : (p.kind === 'crumbly' ? 0.92 : 1);
      if (p.kind === 'crumbly') plates.splice(i, 1);
      me.y = p.y; me.vy = -V0 * boost; lastY = p.y;
      break;
    }

    var dead = false;
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it.dead) continue;
      if (Math.abs(me.x - it.x) > it.size * 0.46 + MHIT) continue;
      if (Math.abs((me.y - MW * 0.32) - it.y) > it.size * 0.46 + MW * 0.30) continue;
      if (it.kind === 'carrot') {
        it.dead = true; score += PT_CARROT;
        if (me.vy > -V0 * CARROT_UP) me.vy = -V0 * CARROT_UP;
      } else if (it.kind === 'hat') {
        it.dead = true; flyT = FLY_SEC;
      } else {
        var stomped = me.vy > 0 && prevFoot <= it.y + it.size * 0.1;
        if (stomped || flyT > 0) {
          it.dead = true; score += PT_STOMP;
          if (flyT <= 0) me.vy = -V0 * STOMP;
        } else { dead = true; }
      }
    }
    if (dead) break;

    var want = me.y - H * 0.56;
    if (want < cam) { cam = want; grow(); }

    var m2 = Math.max(0, Math.round((startY - me.y) / PX_PER_M));
    if (m2 > metres) { score += (m2 - metres); metres = m2; }

    if (me.y > cam + H + MW) break;
  }
  return { score: score, metres: metres, sec: t };
}

/* 腕前3段。足場は92px幅なので、ねらいのずれ aim が 40px を切ると
   ほとんど外さなくなる。スマホの親指でそこまで正確な人は「上手い人」だけ。
   ここを甘くすると、ふつうの人と上手い人の点がほぼ同じになって、
   成績の境目が決められなくなる（最初 aim:34 にしていて、そうなった） */
var SKILLS = [
  { nm: 'てきとうに動かす人', aim: 115, see: 1, care: 0.00, greedy: false, lag: 0.50 },
  { nm: 'ふつうに遊ぶ人',     aim:  58, see: 2, care: 0.35, greedy: false, lag: 0.28 },
  { nm: '上手い人',           aim:  14, see: 5, care: 1.00, greedy: true,  lag: 0.09 }
];

function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }

var N = parseInt(process.argv[2], 10) || 400;
console.log('アフロのぼり むずかしさ実測　' + N + '回ずつ');
console.log('  V0=' + V0.toFixed(0) + 'px/s  ひと跳ね=' + (H * HOP).toFixed(0) + 'px  筒=' + W + 'x' + H);
console.log('');
console.log('  腕前                 点(中央)   点(平均)   高さm(中央)  秒(中央)   最高点');
SKILLS.forEach(function (s) {
  var sc = [], mt = [], se = [];
  for (var i = 0; i < N; i++) {
    var r = play(s);
    sc.push(r.score); mt.push(r.metres); se.push(r.sec);
  }
  console.log('  ' + s.nm.padEnd(20) +
    String(med(sc)).padStart(8) +
    String(Math.round(sc.reduce(function (a, b) { return a + b; }, 0) / N)).padStart(11) +
    String(med(mt)).padStart(12) +
    med(se).toFixed(0).padStart(10) +
    String(Math.max.apply(null, sc)).padStart(9));
});
