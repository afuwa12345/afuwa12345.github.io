/* ============================================================
   アフロおどり（4レーンの音ゲー）の、譜面と採点

   **ゲーム（game/odori.html）と実測（_art/odori/measure.js）が、
   このファイルを読む。** ばくだん・めいろと同じやりかた。
   きまりを2か所に写すと、片方だけ直したときに測った数字が嘘になる。

   **譜面はここで作らない。曲から作る。**
   `js/afro-sfx.js` の SONGS['odori'] の lead / kick / hat（16歩）が、
   そのまま音ぷの位置になる。だから鳴っている音と落ちてくる音ぷは、
   ぜったいにずれない。別々に書いたら、かならずずれる。

   ここには絵・音・画面のことは書かない。時間は**歩（16分音符）の番号**で
   返す。秒に直すのは呼ぶ側（1歩が何秒かは曲のテンポで決まる）。
   ============================================================ */
(function (root) {
  'use strict';

  var LANES = 4;
  var STEPS = 16;                 /* 1小節の歩数。afro-sfx.js のループと同じ */
  var BARS = 24;                  /* 1曲の長さ。bpm 108 で約53秒 */

  /* 判定の幅（秒）。ぴったり／よし／おしい。これを外したらミス。
     スマホを指で叩くので、本家の音ゲーより少しあまくしてある */
  var W_PERF = 0.050, W_GOOD = 0.100, W_OK = 0.160;

  /* 取れる点。つながっているあいだは上乗せが増える（上限つき） */
  var P_PERF = 300, P_GOOD = 200, P_OK = 100;
  var COMBO_PT = 5, COMBO_CAP = 20;

  /* 音ぷが落ちてくる時間（秒）。曲が進むと短くなる＝速くなる。
     歩の長さではなく**見える時間**を縮める。テンポを上げると曲が壊れる */
  function approach(bar) {
    var a = 1.55 - bar * 0.028;
    return a < 0.80 ? 0.80 : a;
  }

  /* 1小節に音ぷをどれだけ入れるか。曲が進むほど増える。
       0 … 4分音符だけ（覚える小節）
       1 … lead ぜんぶ（8分）
       2 … lead ＋ kick、奇数小節は hat も（うらが入る） */
  function level(bar) { return bar < 4 ? 0 : bar < 12 ? 1 : 2; }

  function filled(v) { return v !== null && v !== undefined; }

  /* その歩に音ぷを置くか。**ここだけが「譜面」** */
  function wanted(pat, bar, step) {
    var lv = level(bar);
    var lead = filled(pat.lead[step]);
    if (lv === 0) return lead && step % 4 === 0;
    if (lv === 1) return lead;
    if (lead || pat.kick[step]) return true;
    return (bar % 2 === 1) && !!pat.hat[step];
  }

  /* どのレーンに落とすか。
     lead のある歩は音の高さから決める。2小節ごとに横へずらして、
     おなじ並びが続かないようにする（音は変えないので曲は壊れない）。
     lead の無い歩（kick / hat だけ）は、歩と小節から決める */
  function laneOf(pat, bar, step) {
    if (filled(pat.lead[step])) return (pat.lead[step] + (bar >> 1)) % LANES;
    return (step + bar * 3) % LANES;
  }

  /* 譜面をぜんぶ作る。t は曲のはじめから数えた**歩の番号** */
  function chart(pat) {
    var out = [], bar, step;
    for (bar = 0; bar < BARS; bar++) {
      for (step = 0; step < STEPS; step++) {
        if (!wanted(pat, bar, step)) continue;
        out.push({ t: bar * STEPS + step, bar: bar, lane: laneOf(pat, bar, step) });
      }
    }
    return out;
  }

  /* ---------- 判定 ---------- */

  /* ずれ（秒）から判定を返す。遅くても早くてもおなじ幅 */
  function judge(dt) {
    var a = dt < 0 ? -dt : dt;
    if (a <= W_PERF) return 'perfect';
    if (a <= W_GOOD) return 'good';
    if (a <= W_OK) return 'ok';
    return null;
  }

  function start(total) {
    return {
      score: 0, combo: 0, best: 0, done: 0, total: total || 0,
      n: { perfect: 0, good: 0, ok: 0, miss: 0 }
    };
  }

  /* 当てた。j は judge() の返り */
  function hit(st, j) {
    var base = j === 'perfect' ? P_PERF : j === 'good' ? P_GOOD : P_OK;
    var bonus = (st.combo < COMBO_CAP ? st.combo : COMBO_CAP) * COMBO_PT;
    st.score += base + bonus;
    st.combo++;
    if (st.combo > st.best) st.best = st.combo;
    st.n[j]++;
    st.done++;
    return base + bonus;
  }

  /* 外した（叩かなかった／幅の外） */
  function miss(st) {
    st.combo = 0;
    st.n.miss++;
    st.done++;
  }

  /* ぜんぶ当てたときの点。成績の境目を考えるときの目安に使う */
  function perfectScore(total) {
    var st = start(total), i;
    for (i = 0; i < total; i++) hit(st, 'perfect');
    return st.score;
  }

  root.OdoriCore = {
    LANES: LANES, STEPS: STEPS, BARS: BARS,
    W_PERF: W_PERF, W_GOOD: W_GOOD, W_OK: W_OK,
    P_PERF: P_PERF, P_GOOD: P_GOOD, P_OK: P_OK,
    COMBO_PT: COMBO_PT, COMBO_CAP: COMBO_CAP,
    approach: approach, level: level, chart: chart, laneOf: laneOf,
    judge: judge, start: start, hit: hit, miss: miss, perfectScore: perfectScore
  };
})(typeof window !== 'undefined' ? window : module.exports);
