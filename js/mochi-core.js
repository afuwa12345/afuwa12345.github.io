/* アフロもちつき — 遊びの中身だけ。絵も音も出さない。
 *
 * このファイルは2か所から読む。ここが元で、どちらも同じ数字で動く:
 *   game/mochi.html      … 人が遊ぶほう
 *   _art/mochi/measure.js … 成績の境目を測るほう
 * 片方だけ直すと、成績の境目がずれる。
 *
 * つく人と返す人を、ひとりで両方やる。
 *   拍がきざまれる。ぐう数の拍が「つく」、き数の拍が「かえす」。
 *   つく  … 画面をタップ
 *   かえす … 横へスワイプ
 *   返している最中についたら、自分の手を叩いて失敗。
 *   返さずにつきつづけると、もちが固くなって上がりが悪くなる。
 *   3臼（3幕）あって、だんだん速くなる。
 */
var MochiCore = (function () {
  'use strict';

  var ACTS = 3;          /* 3臼つく */
  var BEATS = 16;        /* 1臼の拍。つく8・かえす8 */
  var BPM = [96, 120, 152];
  var LEAD = 4;          /* 臼のあたま、空ぶり4拍。拍を体に入れてもらう */
  var TAIL = 1.3;        /* 最後の拍のあとの間（秒） */

  /* 拍からのずれ（秒）。ここが成績のほとんどを決める */
  var PERFECT = 0.065, GOOD = 0.125, OK = 0.21;
  var PT = { perfect: 500, good: 300, ok: 120 };

  /* もちの出来 0〜100 */
  var MOCHI_MAX = 100;
  var RISE = { perfect: 15, good: 10, ok: 5 };
  var HARD = 0.3;        /* 返し忘れたあとにつくと、この割合しか上がらない */
  var MISS_DROP = 6;     /* 返しそこねて固くなるぶん */
  var OOPS_DROP = 14;    /* 自分の手を叩いたぶん */
  var SOFT_AT = 34, DONE_AT = 72;
  var BONUS = { rough: 0, soft: 700, done: 1500 };

  var LABEL = { pound: 'つく', flip: 'かえす' };
  var GRADE_JA = { perfect: 'ぴったり', good: 'いいね', ok: 'おしい' };

  function kindOf(i) { return (i % 2 === 0) ? 'pound' : 'flip'; }

  function beatTime(st, i) { return (LEAD + i) * st.spb; }

  function stage(mochi) {
    if (mochi >= DONE_AT) return 'done';
    if (mochi >= SOFT_AT) return 'soft';
    return 'rough';
  }

  function start() {
    return {
      act: 0,
      spb: 60 / BPM[0],
      t: 0,
      beat: 0,           /* まだ決着していない拍の番号 */
      tick: 0,           /* 鳴らした拍の数（空ぶりも入る） */
      score: 0,
      mochi: 0,
      flipped: true,     /* 前についてから、もちを返したか */
      acts: [],          /* 臼ごとの {mochi, bonus} */
      hits: { perfect: 0, good: 0, ok: 0, miss: 0, oops: 0 },
      done: false
    };
  }

  function nextAct(st) {
    st.act += 1;
    st.spb = 60 / BPM[st.act];
    st.t = 0;
    st.beat = 0;
    st.tick = 0;
    st.mochi = 0;
    st.flipped = true;
  }

  /* 時間を進める。返すのは、この間に起きたこと */
  function step(st, dt) {
    var ev = [];
    if (st.done) return ev;
    st.t += dt;

    /* 拍の音。空ぶりの4拍も鳴らす */
    while (st.t >= st.tick * st.spb && st.tick <= LEAD + BEATS - 1) {
      var i = st.tick - LEAD;
      ev.push({ type: 'tick', lead: i < 0, beat: i,
                kind: i < 0 ? null : kindOf(i) });
      st.tick += 1;
    }

    /* 間に合わなかった拍 */
    while (st.beat < BEATS && st.t > beatTime(st, st.beat) + OK) {
      var k = kindOf(st.beat);
      st.hits.miss += 1;
      if (k === 'flip') {
        st.flipped = false;
        st.mochi = Math.max(0, st.mochi - MISS_DROP);
      }
      ev.push({ type: 'miss', beat: st.beat, kind: k });
      st.beat += 1;
    }

    /* 臼の終わり */
    if (st.beat >= BEATS && st.t > beatTime(st, BEATS - 1) + TAIL) {
      var sg = stage(st.mochi);
      var bonus = BONUS[sg];
      st.score += bonus;
      st.acts.push({ act: st.act, mochi: st.mochi, stage: sg, bonus: bonus });
      ev.push({ type: 'actend', act: st.act, mochi: st.mochi,
                stage: sg, bonus: bonus });
      if (st.act + 1 < ACTS) {
        nextAct(st);
        ev.push({ type: 'actstart', act: st.act, bpm: BPM[st.act] });
      } else {
        st.done = true;
        ev.push({ type: 'end', score: st.score });
      }
    }
    return ev;
  }

  /* 指が動いた。kind は 'pound'（タップ）か 'flip'（横スワイプ）
   *
   * at … その指が動いた時刻（秒）。省くと「いま」。
   *   タップとスワイプは、指が降りた時点では見分けがつかない。
   *   画面のほうは少し待ってから決めるので、**待った時間ぶん点を損させない**
   *   ように、指が降りた時刻をここへ渡す。 */
  function input(st, kind, at) {
    if (st.done || st.beat >= BEATS) return [{ type: 'wild', kind: kind }];
    var now = (typeof at === 'number') ? at : st.t;
    var i = st.beat;
    var dt = now - beatTime(st, i);
    if (dt < -OK) return [{ type: 'wild', kind: kind }];   /* 早すぎ。拍の外 */

    var want = kindOf(i);
    st.beat += 1;

    if (kind !== want) {
      if (kind === 'pound') {
        /* 返している最中についた＝自分の手を叩いた */
        st.hits.oops += 1;
        st.flipped = false;
        st.mochi = Math.max(0, st.mochi - OOPS_DROP);
        return [{ type: 'oops', beat: i }];
      }
      /* つく拍にこねただけ。もちは上がらない */
      st.hits.miss += 1;
      return [{ type: 'wrong', beat: i, kind: kind }];
    }

    var a = Math.abs(dt);
    var g = (a <= PERFECT) ? 'perfect' : (a <= GOOD) ? 'good' : 'ok';
    st.hits[g] += 1;
    st.score += PT[g];

    if (want === 'pound') {
      var hard = !st.flipped;
      var rise = RISE[g] * (hard ? HARD : 1);
      st.mochi = Math.min(MOCHI_MAX, st.mochi + rise);
      st.flipped = false;
      return [{ type: 'pound', beat: i, grade: g, pt: PT[g],
                hard: hard, dt: dt }];
    }
    st.flipped = true;
    return [{ type: 'flip', beat: i, grade: g, pt: PT[g], dt: dt }];
  }

  /* つぎの拍まで何秒か。画面の合図に使う */
  function cue(st) {
    if (st.done || st.beat >= BEATS) return null;
    return { beat: st.beat, kind: kindOf(st.beat),
             left: beatTime(st, st.beat) - st.t };
  }

  function maxScore() {
    return ACTS * (BEATS * PT.perfect + BONUS.done);
  }

  return {
    ACTS: ACTS, BEATS: BEATS, BPM: BPM, LEAD: LEAD, TAIL: TAIL,
    PERFECT: PERFECT, GOOD: GOOD, OK: OK, PT: PT,
    SOFT_AT: SOFT_AT, DONE_AT: DONE_AT, BONUS: BONUS,
    LABEL: LABEL, GRADE_JA: GRADE_JA,
    start: start, step: step, input: input, cue: cue,
    kindOf: kindOf, beatTime: beatTime, stage: stage, maxScore: maxScore
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MochiCore;
}
