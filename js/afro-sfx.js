/* ============================================================
   ミニゲームの効果音
   音声ファイルは使わず WebAudio で鳴らす（読み込み0秒・軽い）
     Sfx.tap() / good() / bad() / start() / count()
     Sfx.up()  / over() / record()
     Sfx.toggle() … ON/OFF（localStorage に記憶）
     Sfx.enabled()
   ブラウザの制限で、最初のタップまで音は出せない。
   どのイベントでもいいので一度 Sfx.unlock() を通す。
   ============================================================ */
(function () {
  var ctx = null;
  var on = localStorage.getItem('afro.sfx') !== 'off';

  function ready() {
    if (!on) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* 単音。type / 周波数 / 長さ / 音量 / 終わりの周波数 */
  function tone(type, f0, dur, vol, f1, delay) {
    var c = ready();
    if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /* ざらっとしたノイズ（ヒットの芯に使う） */
  function noise(dur, vol, hz) {
    var c = ready();
    if (!c) return;
    var n = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, n, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = hz || 1800;
    var g = c.createGain();
    g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }

  /* ============================================================
     BGM。音声ファイルは使わず、16歩のループを組んで鳴らす。
     曲はゲームごとに別。テンポ・音階・叩き方を変えてある。
       n … 音階の何番目か（null は休み）
       bass/lead は半音の数、kick/hat は 1 で鳴る
     ============================================================ */
  var SCALE_MIN = [0, 3, 5, 7, 10, 12, 15];      /* 短音階（ペンタ） */
  var SCALE_MAJ = [0, 2, 4, 7, 9, 12, 14];       /* 長音階（ペンタ） */

  var SONGS = {
    /* 走る。速くて前に進む感じ */
    jump: {
      bpm: 150, root: 220, scale: SCALE_MIN, wave: 'square',
      lead: [0, 2, 3, 2, 4, 3, 2, 0, 3, 4, 5, 4, 2, 3, 2, 1],
      bass: [0, null, 0, null, 3, null, 0, null, 4, null, 4, null, 2, null, 0, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0]
    },
    /* どんどん上へ。跳ねながら音がのぼっていく */
    /* すごろく。行進のような、のんびりはずむ曲 */
    sugoroku: {
      bpm: 112, root: 233, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, 0, 2, 4, 4, 2, 0, null, 5, 5, 4, 2, 2, 1, 0, null],
      bass: [0, null, 4, null, 0, null, 4, null, 3, null, 5, null, 4, null, 4, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    nobori: {
      bpm: 138, root: 262, scale: SCALE_MAJ, wave: 'square',
      lead: [0, 2, 4, 2, 5, 4, 2, 4, 6, 4, 7, 6, 4, 5, 4, 2],
      bass: [0, null, 0, null, 4, null, 4, null, 5, null, 5, null, 3, null, 3, null],
      kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      hat:  [0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0]
    },
    /* つみき。上から落ちてくるのを、じりじり積む。
       短音階で、拍を刻む。手は急かすが、曲は急かさない速さにした */
    tsumiki: {
      bpm: 128, root: 220, scale: SCALE_MIN, wave: 'square',
      lead: [4, 2, 0, 2, 3, 2, 1, 0, 2, 3, 4, 3, 2, 1, 0, null],
      bass: [0, null, 0, null, 3, null, 3, null, 1, null, 1, null, 2, null, 2, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1]
    },
    /* めいろ。追われながら通路を歩く。
       拍がそのまま足音になるように、裏なしで上り下りさせた */
    meiro: {
      bpm: 150, root: 262, scale: SCALE_MAJ, wave: 'square',
      lead: [0, 4, 7, 4, 0, 4, 7, 4, 1, 5, 8, 5, 1, 5, 8, 7],
      bass: [0, 0, null, 0, 4, null, 4, null, 1, 1, null, 1, 5, null, 5, null],
      kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]
    },
    /* 空から降ってくる。軽くて跳ねる感じ */
    catch: {
      bpm: 116, root: 262, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, 4, null, 2, 0, null, 4, null, 5, 4, null, 2, 0, null],
      bass: [0, null, null, 0, 4, null, null, 4, 2, null, null, 2, 3, null, 3, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
    },
    /* 縁日。太鼓っぽく叩く */
    whack: {
      bpm: 132, root: 196, scale: SCALE_MIN, wave: 'sawtooth',
      lead: [0, 0, 3, null, 2, 2, 0, null, 4, 4, 3, null, 2, 0, 1, null],
      bass: [0, null, 0, 0, null, 0, null, 3, 3, null, 3, 3, null, 0, null, 0],
      kick: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]
    },
    /* 星空。静かでゆったり */
    memory: {
      bpm: 84, root: 330, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, null, 4, null, null, 2, null, 5, null, null, 4, null, 2, null, null],
      bass: [0, null, null, null, null, null, null, null, 4, null, null, null, null, null, null, null],
      kick: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    /* 発走前。息を殺して待つ感じ。心臓の音だけ */
    gate: {
      bpm: 100, root: 175, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, null, null, null, null, null, null, 1, null, null, null, null, null, null, null],
      bass: [0, null, null, null, 0, null, null, null, 0, null, null, null, 0, null, null, null],
      kick: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    /* カードめくり。落ちついて、少しとぼけた感じ */
    pair: {
      bpm: 104, root: 233, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, null, 4, null, 2, null, 3, null, 2, null, 0, null, null, null],
      bass: [0, null, null, null, 3, null, null, null, 4, null, null, null, 3, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
    },
    /* 積み上げる。一歩ずつ上へのぼっていく */
    tower: {
      bpm: 112, root: 196, scale: SCALE_MAJ, wave: 'square',
      lead: [0, null, 1, null, 2, null, 3, null, 4, null, 5, null, 6, null, 5, null],
      bass: [0, null, 0, null, 2, null, 2, null, 4, null, 4, null, 5, null, 3, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1]
    },
    /* よける。せわしなく、追われている感じ */
    dodge: {
      bpm: 162, root: 208, scale: SCALE_MIN, wave: 'sawtooth',
      lead: [0, 1, 0, 2, 0, 3, 2, 1, 0, 1, 0, 2, 4, 3, 2, 1],
      bass: [0, 0, null, 0, 3, null, 3, null, 4, 4, null, 4, 2, null, 2, null],
      kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      hat:  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    },
    /* アフロ盛り。ふくらんでいって、いつ弾けるか分からない感じ */
    mori: {
      bpm: 124, root: 262, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 1, null, 2, null, 3, null, 4, null, 5, null, 6, null, null, null],
      bass: [0, null, null, 0, null, null, 0, null, 2, null, null, 2, null, null, 2, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    /* 追い比べ。前のめりで、ゴールまで押しきる感じ */
    race: {
      bpm: 168, root: 233, scale: SCALE_MIN, wave: 'square',
      lead: [0, 2, 4, 2, 5, 4, 2, 4, 3, 5, 6, 5, 4, 2, 1, 2],
      bass: [0, 0, null, 0, 4, null, 4, null, 3, 3, null, 3, 2, null, 0, null],
      kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      hat:  [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1]
    },
    /* 盤をはさんでにらみ合い。考えながら、ちょっと人を食った感じ */
    osero: {
      bpm: 98, root: 196, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, null, 2, null, 4, null, null, 3, null, null, 2, null, 0, null, null],
      bass: [0, null, null, null, 4, null, null, null, 2, null, null, null, 3, null, 3, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    /* ブロック崩し。はずむ、たたく、転がる。前のめりで休まない */
    kuzushi: {
      bpm: 150, root: 262, scale: SCALE_MAJ, wave: 'square',
      lead: [0, 2, 4, null, 4, 2, 0, null, 1, 3, 5, null, 5, 3, 1, null],
      bass: [0, null, 0, null, 4, null, 4, null, 5, null, 5, null, 3, null, 3, null],
      kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1]
    },
    /* 五目ならべ。畳の部屋。考えながら、じりじり間合いをつめる */
    /* 行列。朝の芝を、軽く走っていく。だんだん長くなるので弾む拍にした */
    /* あわせ。木のテーブルで考えるゲーム。急かさない、ゆったりした拍にした */
    awase: {
      bpm: 92, root: 262, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, null, 4, null, 2, null, 5, null, 4, null, 2, null, 0, null],
      bass: [0, null, null, null, 3, null, null, null, 4, null, null, null, 2, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
    },
    gyoretsu: {
      bpm: 132, root: 294, scale: SCALE_MAJ, wave: 'square',
      lead: [0, 2, 4, null, 4, 2, 0, null, 2, 4, 5, null, 4, 2, 1, null],
      bass: [0, null, 0, null, 4, null, 4, null, 5, null, 5, null, 3, null, 4, null],
      kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1]
    },
    gomoku: {
      bpm: 104, root: 220, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, 2, null, 3, null, 2, null, 4, null, 3, null, 2, null, 0, null],
      bass: [0, null, null, null, 3, null, null, null, 5, null, null, null, 4, null, 3, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1]
    },
    /* 探しもの。こそこそ歩きまわる感じ */
    find: {
      bpm: 126, root: 175, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, null, 1, null, 0, null, null, 2, null, null, 1, null, 0, null, null],
      bass: [0, null, 0, null, null, 0, null, 0, 3, null, 3, null, null, 3, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]
    },
    /* ばくだん。土の下に何かあるのを知りながら掘る。
       せかされると考えられないので、拍は遅く、音はぽつんぽつんと置いた。
       ベースだけ休まずに歩かせて、落ちついた緊張が切れないようにしている */
    bakudan: {
      bpm: 92, root: 165, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, null, 2, null, null, 4, null, 3, null, null, 2, null, 0, null, null],
      bass: [0, null, 0, null, 2, null, 2, null, 4, null, 4, null, 3, null, 3, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1]
    },
    /* おどり。**この曲は譜面でもある。**
       lead が8分で切れ目なく鳴るように置いてある（`js/odori-core.js` が
       この並びを読んで音ぷの位置とレーンを決める）。
       ここをいじると譜面も変わる。音だけ直すつもりで触らないこと。
       lead の値を 0,1,3,2,5,6,3,1 にしてあるのは、4で割った余りが
       0,1,3,2,1,2,3,1 と4レーンにきれいに散るから（同じレーンが続かない） */
    odori: {
      bpm: 108, root: 196, scale: SCALE_MAJ, wave: 'square',
      lead: [0, null, 1, null, 3, null, 2, null, 5, null, 6, null, 3, null, 1, null],
      bass: [0, null, null, 0, 2, null, null, 2, 4, null, null, 4, 1, null, 1, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    /* とばし。昼の空。ゆっくり弧を描いて飛ぶので、急がせない。
       lead を2歩おきに置いて、間をあけてある */
    tobashi: {
      bpm: 104, root: 175, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, null, 4, null, 2, null, 5, null, 4, null, 2, null, 0, null],
      bass: [0, null, null, 0, 4, null, null, 4, 2, null, null, 2, 5, null, 5, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
      hat:  [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1]
    },
    /* ふくわらい。**お正月の曲。** のんびりした調子で、
       手もとを急かさない。置くのを考えている間ずっと鳴るので、
       音を詰めこまない */
    fukuwarai: {
      bpm: 84, root: 196, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, null, 4, null, null, 2, 1, null, null, null, 4, null, 2, null],
      bass: [0, null, null, null, 4, null, null, null, 5, null, null, null, 4, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
    },
    /* だるま。**息をひそめる曲。** 音をうんと減らして、間をあけてある。
       鳴りつづけていると、合図の音（count）が埋もれて聞こえない */
    daruma: {
      bpm: 96, root: 147, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, null, null, 3, null, null, null, 2, null, null, null, null, null, 1, null],
      bass: [0, null, null, null, 0, null, null, null, 4, null, null, null, 3, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0]
    },
    /* もちつき。**拍もののゲームなので、曲の速さをゲームの拍に合わせてある。**
       1臼め96・2臼め120・3臼め152で、game/mochi.html の MochiCore.BPM と
       同じ数字。ここを直したら core も直すこと（かたほうだけ直すと、
       曲とつく拍がずれて、遊べなくなる）。
       音は**4分音符の頭だけ**に置いてある。細かく刻むと、こちらが拍に
       聞こえてしまって、ゲームの合図（count）と取りちがえる */
    mochi1: {
      bpm: 96, root: 175, scale: SCALE_MAJ, wave: 'triangle',
      lead: [null, null, null, null, 4, null, null, null, null, null, null, null, 2, null, null, null],
      bass: [0, null, null, null, null, null, null, null, 4, null, null, null, null, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    mochi2: {
      bpm: 120, root: 175, scale: SCALE_MAJ, wave: 'triangle',
      lead: [null, null, null, null, 4, null, null, null, 5, null, null, null, 2, null, null, null],
      bass: [0, null, null, null, null, null, null, null, 4, null, null, null, null, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    mochi3: {
      bpm: 152, root: 175, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, null, null, 4, null, null, null, 5, null, null, null, 4, null, null, null],
      bass: [0, null, null, null, 2, null, null, null, 4, null, null, null, 2, null, null, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      hat:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    /* こままわし。**まわり続ける曲。** ぐるぐる同じ形が返ってくる音型にして、
       独楽が回っている間じゅう鳴っていても飽きないようにする */
    koma: {
      bpm: 112, root: 247, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, 2, 4, 2, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 0, null],
      bass: [0, null, 0, null, 5, null, 5, null, 3, null, 3, null, 4, null, 4, null],
      kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      hat:  [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]
    },
    /* はねつき。**打ち合いの曲。** 打ち返すたびに速くなるゲームなので、
       曲のほうは走らせず、拍をはっきり刻んで的をつくる */
    hanetsuki: {
      bpm: 126, root: 294, scale: SCALE_MAJ, wave: 'square',
      lead: [0, null, 2, null, 4, null, 2, null, 5, null, 4, null, 2, null, null, null],
      bass: [0, null, null, null, 4, null, null, null, 2, null, null, null, 4, null, null, null],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1]
    },
    /* かきぞめ。**静かな部屋の曲。** 急がせないのがいちばん大事で、
       このゲームは速く書いても1点も増えない。音は少なく、間をあける。
       和風に寄せたいので短調のほう（SCALE_MIN）を使う */
    kakizome: {
      bpm: 76, root: 262, scale: SCALE_MIN, wave: 'triangle',
      lead: [0, null, null, null, null, null, 2, null, 3, null, null, null, 2, null, null, null],
      bass: [0, null, null, null, null, null, null, null, 4, null, null, null, null, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
    },
    /* たこあげ。**空を見上げている曲。** ゆっくりで、音を高いほうへ
       のぼらせてある。90秒ずっと鳴るので、せかさない */
    tako: {
      bpm: 92, root: 262, scale: SCALE_MAJ, wave: 'triangle',
      lead: [0, null, 2, null, 4, null, 5, null, 4, null, null, null, 2, null, null, null],
      bass: [0, null, null, null, null, null, null, null, 3, null, null, null, null, null, null, null],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      hat:  [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0]
    }
  };

  var bgmName = null;      /* いま鳴らしている曲。ミュート解除で戻すため覚える */
  var bgmTimer = null;
  var bgmGain = null;
  var step = 0;
  var nextAt = 0;

  function semi(song, n) {
    var s = song.scale;
    var oct = Math.floor(n / s.length);
    return s[n % s.length] + oct * 12;
  }

  function hz(song, n) {
    return song.root * Math.pow(2, semi(song, n) / 12);
  }

  /* 1音を予約する。at は AudioContext の時刻 */
  function at(type, f, at_, dur, vol) {
    var c = ctx;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at_);
    g.gain.setValueAtTime(0, at_);
    g.gain.linearRampToValueAtTime(vol, at_ + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at_ + dur);
    o.connect(g); g.connect(bgmGain);
    o.start(at_); o.stop(at_ + dur + 0.02);
  }

  function atKick(at_) {
    var c = ctx;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, at_);
    o.frequency.exponentialRampToValueAtTime(48, at_ + 0.12);
    g.gain.setValueAtTime(0.5, at_);
    g.gain.exponentialRampToValueAtTime(0.0001, at_ + 0.16);
    o.connect(g); g.connect(bgmGain);
    o.start(at_); o.stop(at_ + 0.2);
  }

  function atHat(at_) {
    var c = ctx;
    var n = Math.floor(c.sampleRate * 0.03);
    var buf = c.createBuffer(1, n, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500;
    var g = c.createGain(); g.gain.value = 0.16;
    src.connect(f); f.connect(g); g.connect(bgmGain);
    src.start(at_);
  }

  /* 少し先まで予約しておく。止まらない音の作り方 */
  function pump() {
    if (!bgmName || !ctx) return;
    var song = SONGS[bgmName];
    var spb = 60 / song.bpm / 4;               /* 16分音符1歩の秒数 */
    while (nextAt < ctx.currentTime + 0.25) {
      var i = step % 16;
      if (song.lead[i] !== null && song.lead[i] !== undefined) {
        at(song.wave, hz(song, song.lead[i] + 7), nextAt, spb * 1.6, 0.055);
      }
      if (song.bass[i] !== null && song.bass[i] !== undefined) {
        at('triangle', hz(song, song.bass[i]) / 2, nextAt, spb * 2.4, 0.11);
      }
      if (song.kick[i]) atKick(nextAt);
      if (song.hat[i]) atHat(nextAt);
      nextAt += spb;
      step++;
    }
  }

  var Sfx = {
    unlock: function () { ready(); },

    /* BGMを鳴らす。名前は SONGS のキー（jump / catch / whack / memory / gate / pair / tower / dodge / find / race / mori / osero / kuzushi / gomoku / gyoretsu / awase / nobori / sugoroku / tsumiki / meiro / bakudan / odori / tobashi / daruma / fukuwarai / mochi1 / mochi2 / mochi3 / tako / kakizome / hanetsuki / koma） */
    bgm: function (name) {
      if (!SONGS[name]) return;
      this.bgmStop();
      bgmName = name;
      var c = ready();
      if (!c) return;                 /* 音がOFFなら名前だけ覚えて鳴らさない */
      bgmGain = c.createGain();
      bgmGain.gain.value = 0.34;
      bgmGain.connect(c.destination);
      step = 0;
      nextAt = c.currentTime + 0.08;
      pump();
      bgmTimer = setInterval(pump, 60);
    },

    bgmStop: function () {
      clearInterval(bgmTimer);
      bgmTimer = null;
      if (bgmGain && ctx) {
        try {
          bgmGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
          var g = bgmGain;
          setTimeout(function () { try { g.disconnect(); } catch (e) {} }, 400);
        } catch (e) {}
      }
      bgmGain = null;
      bgmName = null;
    },

    /* 曲の16歩の並びを渡す（音ゲーが譜面を作るために読む）。
       **写しを返す。** そのまま返すと、遊んでいる途中に書きかえられて
       音と譜面が食いちがう */
    pattern: function (name) {
      var s = SONGS[name];
      if (!s) return null;
      return {
        bpm: s.bpm,
        lead: s.lead.slice(), bass: s.bass.slice(),
        kick: s.kick.slice(), hat: s.hat.slice()
      };
    },

    /* いま鳴っている曲の時計。音ゲーが、鳴っている音と落ちてくる音ぷを
       そろえるために使う。**画面の時間ではなく、音の時間を返す。**
       performance.now() で数えると、音の時計とだんだんずれて、
       曲の終わりごろには半拍ぶん合わなくなる。
         now  … いまの音の時刻（秒）
         t0   … 1歩めが鳴る音の時刻。step 番の歩は t0 + step * spb
         spb  … 1歩（16分音符）の秒数
       音がOFFのときや、まだ鳴らしていないときは null */
    bgmClock: function () {
      if (!bgmName || !ctx || !bgmGain) return null;
      var song = SONGS[bgmName];
      var spb = 60 / song.bpm / 4;
      return { now: ctx.currentTime, t0: nextAt - step * spb, spb: spb, bpm: song.bpm };
    },


    enabled: function () { return on; },

    toggle: function () {
      var was = bgmName;
      on = !on;
      localStorage.setItem('afro.sfx', on ? 'on' : 'off');
      if (on) {
        ready();
        this.tap();
        if (was) this.bgm(was);       /* 鳴っていた曲を戻す */
      } else {
        var keep = bgmName;
        this.bgmStop();
        bgmName = keep;               /* ONに戻したとき同じ曲を鳴らすため覚えておく */
      }
      return on;
    },

    /* 軽いタップ */
    tap: function () { tone('square', 760, 0.05, 0.12); },

    /* 高さを指定して1音（アフロ記憶で馬ごとに音を変える） */
    note: function (hz) { tone('triangle', hz, 0.2, 0.17); },

    /* 当たり（上に跳ねる2音） */
    good: function () {
      tone('triangle', 660, 0.08, 0.2);
      tone('triangle', 990, 0.12, 0.18, 990, 0.07);
    },

    /* 外れ・減点 */
    bad: function () {
      noise(0.12, 0.18, 900);
      tone('sawtooth', 180, 0.22, 0.2, 90);
    },

    /* 叩いた感触 */
    hit: function () {
      noise(0.07, 0.24, 2600);
      tone('square', 520, 0.07, 0.16, 880);
    },

    /* スタート（3音上がる） */
    start: function () {
      tone('square', 523, 0.1, 0.18, 523, 0);
      tone('square', 659, 0.1, 0.18, 659, 0.11);
      tone('square', 880, 0.18, 0.2, 880, 0.22);
    },

    /* 秒読み */
    count: function () { tone('square', 440, 0.06, 0.1); },

    /* 段が上がった */
    up: function () {
      tone('triangle', 784, 0.09, 0.18);
      tone('triangle', 1046, 0.14, 0.16, 1046, 0.09);
    },

    /* 終了 */
    over: function () {
      tone('sawtooth', 400, 0.16, 0.16, 300, 0);
      tone('sawtooth', 300, 0.16, 0.16, 220, 0.16);
      tone('sawtooth', 220, 0.34, 0.16, 120, 0.32);
    },

    /* 自己ベスト更新 */
    record: function () {
      var n = [523, 659, 784, 1046];
      for (var i = 0; i < n.length; i++) tone('square', n[i], 0.13, 0.19, n[i], i * 0.1);
      tone('square', 1318, 0.3, 0.2, 1318, 0.42);
    }
  };

  window.Sfx = Sfx;
})();
