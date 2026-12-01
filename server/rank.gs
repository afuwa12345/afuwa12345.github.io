/* =========================================================================
   AFRO Horse ミニゲーム ランキング用 Apps Script

   ■ 前のものとの違い（2026-12-01）
   前は先頭に GAMES という表があって、新しいゲームを出すたびにここへ1行足して
   デプロイしなおす手作業が要った。毎日ゲームを出すうえで一番面倒だった。

   表が必要だったのは、**並べる向き**（ゲート発走は小さいほうが上、
   あわせは大きいほうが上）をサーバーが知らないと並べられなかったから。

   向きはゲーム側がすでに持っている（afro-score.js の `CFG.lower`）。
   - 読むとき（GET）… `?lower=0|1` で一緒に送ってもらう
   - 書くとき（POST）… 同じものを送ってもらい、**こちらで覚えておく**
     （ScriptProperties に `dir.<game>` として残す）

   覚えておくので `?game=_top`（一覧の👑スタンプ）も自分で向きが分かる。
   **これで表が1つも要らなくなった。もうこのファイルを触らなくてよい。**

   ■ しくみ（ここは前と同じ。シートはそのまま使える）
     ・ゲームごとにシートが自動で作られる（jump / catch / whack / quiz / …）
     ・列は date / insta / score の3つ
     ・GET  … ?game=jump&lower=0  でそのゲームの上位20件
     ・GET  … ?game=_top          で全ゲームの1位と、あそばれた回数
     ・GET  … ?hit=jump           あそばれた回数を1つ足す（終わったときに1回）
     ・GET  … ?debug=1            いまの状態を見る（確かめ用）
     ・POST … {game, insta, score, lower} を1行追加する
     ・登録は Instagram のIDだけ。同じIDは一番いい記録だけ残る
     ・記録は消えない。ずっと残る

   ■ 新しいゲームを足すとき
     **何もしない。** ゲーム側に setup({ game:'<key>', lower:… }) を書くだけ。

   ■ 入れかえかた
     server/README.md
   ========================================================================= */

var TOP_N = 20;

/* ありえない点をはじく、ゆるい関所。
   前はゲームごとに min / max を書いていたが、それが手作業の正体だったので
   共通の範囲だけにした。そもそも URL を直に叩けば誰でも何でも送れるので、
   これは「不正ふせぎ」ではなく「バグやいたずらで変な行が入らないように」。 */
var SCORE_MIN = 0;
var SCORE_MAX = 100000000;

/* どうしても範囲をしぼりたいゲームだけ、ここに書ける。
   **空のままでよい。新しいゲームのために足す必要はない。**
   例: gate: { min: 100, max: 100000 }   ← 100ms未満は人には無理 */
var LIMITS = {
  gate: { min: 100,  max: 100000 },   /* ms */
  pair: { min: 200,  max: 60000 },    /* 0.1秒きざみ */
  race: { min: 100,  max: 100000 }    /* 0.01秒きざみ */
};


/* ---------- 向きの覚えがき ----------
   ゲームごとの「小さいほうが上か」を、記録が送られてきたときに覚える。
   _top（一覧の1位スタンプ）のときに使う。読むときは送られてくるので要らない */

function dirKey_(game) { return 'dir.' + game; }

function remember_(game, lower) {
  try {
    var pr = PropertiesService.getScriptProperties();
    var want = lower ? '1' : '0';
    if (pr.getProperty(dirKey_(game)) !== want) pr.setProperty(dirKey_(game), want);
  } catch (err) {}
}

/* 最初から分かっているぶん。覚えがきがまだ無いときだけ見る。
   **新しいゲームのためにここへ足す必要はない**（記録が1回出れば自動で覚える）。
   これがあるので、入れかえたその場から一覧の👑スタンプが正しく出る */
var LOWER_SEED = { gate: true, pair: true, race: true };

function recall_(game) {
  try {
    var v = PropertiesService.getScriptProperties().getProperty(dirKey_(game));
    if (v !== null) return v === '1';
  } catch (err) {}
  return !!LOWER_SEED[game];
}


/* ---------- あそばれた回数 ----------
   2026-12-01 に足した。ゲーム一覧に「よく遊ばれている」を出すため。

   なぜ記録の数を使わないか: ランキングに載るのはインスタのIDを入れた人だけで、
   実際には17本ぜんぶで0〜5件しかない。それを人気として出すと、
   かえって誰も遊んでいないサイトに見える。だから**遊ばれた回数を数えなおす**。

   数えかた: ゲームが終わったときに ?hit=<key> を1回叩いてもらうだけ。
   ScriptProperties に n.<game> として足していく。
   鍵はかけていない。同時に終わったぶんが数回落ちることはあるが、
   これは順位でも記録でもなく、ただの目安なので、速さを取る。
   （URLを直に叩けば誰でも増やせるのも承知のうえ。記録とは別ものとして扱う） */

function bump_(game) {
  try {
    var pr = PropertiesService.getScriptProperties();
    var k = 'n.' + game;
    pr.setProperty(k, String(Number(pr.getProperty(k) || 0) + 1));
  } catch (err) {}
}

function playsAll_() {
  var out = {};
  try {
    var all = PropertiesService.getScriptProperties().getProperties();
    for (var k in all) {
      if (k.indexOf('n.') !== 0) continue;
      var n = Number(all[k]);
      if (n > 0) out[k.slice(2)] = n;
    }
  } catch (err) {}
  return out;
}


/* ---------- 取得 ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};

  if (p.debug) return json(debugInfo_());

  /* あそばれた回数を1つ足す。返事は見られていないので軽くしておく */
  if (p.hit) {
    var hg = slug_(p.hit);
    if (hg) bump_(hg);
    return json({ ok: !!hg });
  }

  var game = String(p.game || '');
  if (game === '_top') return json({ ok: true, top: topAll(), plays: playsAll_() });

  game = slug_(game);
  if (!game) return json({ ok: false, error: 'bad game' });

  /* 向きはゲーム側が送ってくる。
     送られてこないとき（古い afro-score.js がキャッシュされている等）は
     覚えておいたものを使う */
  var lower = (p.lower === undefined || p.lower === '')
                ? recall_(game)
                : (p.lower === '1' || p.lower === 'true');

  return json({ ok: true, game: game, ranking: rank_(readRows_(game), lower) });
}

/* 全ゲームの1位だけをまとめて返す。ゲーム一覧に出すスタンプ用。
   GAMES の表を回すのをやめて、**実際にあるシートを回す**ようにした。
   だから新しいゲームは、だれかが1回記録を出した時点でひとりでに出てくる。
   1回の読みで済むよう、60秒だけ結果を覚えておく */
function topAll() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('top');
  if (hit) {
    try { return JSON.parse(hit); } catch (err) {}
  }

  var out = {};
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var g = slug_(sheets[i].getName());
    if (!g) continue;                        /* ゲームのシートではない */
    var r = rank_(rowsOf_(sheets[i]), recall_(g));
    if (r.length) out[g] = { insta: r[0].insta, score: r[0].score };
  }

  try { cache.put('top', JSON.stringify(out), 60); } catch (err) {}
  return out;
}


/* ---------- 送信 ---------- */

function doPost(e) {
  var d;
  try {
    d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json({ ok: false, error: 'bad json' });
  }

  var game = slug_(d.game);
  if (!game) return json({ ok: false, error: 'bad game' });

  var score = Number(d.score);
  var lim = LIMITS[game] || { min: SCORE_MIN, max: SCORE_MAX };
  if (!isFinite(score) || score < lim.min || score > lim.max) {
    return json({ ok: false, error: 'bad score' });
  }

  var insta = cleanInsta(d.insta);
  if (!insta) return json({ ok: false, error: 'bad insta' });

  /* 向きを覚える。_top のときに使う */
  if (d.lower !== undefined && d.lower !== null && d.lower !== '') {
    remember_(game, d.lower === true || d.lower === 1 ||
                    d.lower === '1' || d.lower === 'true');
  }

  /* 同時に送られても行がずれないように、書くあいだだけ鍵をかける */
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(8000);
    sheet_(game).appendRow([new Date(), insta, Math.round(score)]);
  } catch (err) {
    return json({ ok: false, error: 'busy' });
  } finally {
    try { lock.releaseLock(); } catch (err2) {}
  }

  try { CacheService.getScriptCache().remove('top'); } catch (err3) {}
  return json({ ok: true });
}


/* ---------- ここから中身 ---------- */

/* ゲームのキーとして使える形だけ通す。
   前は GAMES の表が関所だったが、表をなくしたのでここが関所になる。
   シートの名前にそのまま使うので、変な名前のシートが増えないようにする */
function slug_(v) {
  var s = String(v == null ? '' : v).trim().toLowerCase();
  return /^[a-z0-9_]{1,24}$/.test(s) ? s : '';
}

/* @ を外して、Instagram で使える文字だけにする（英数字と . と _） */
function cleanInsta(v) {
  var s = String(v == null ? '' : v).trim().replace(/^@+/, '').slice(0, 30);
  if (!/^[A-Za-z0-9._]{1,30}$/.test(s)) return '';
  if (s.charAt(0) === '.' || s.slice(-1) === '.') return '';
  return s;
}

/* 書くとき用。無ければ作る */
function sheet_(game) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(game);
  if (!sh) {
    sh = ss.insertSheet(game);
    sh.appendRow(['date', 'insta', 'score']);
  }
  return sh;
}

/* 読むとき用。無ければ空っぽを返すだけで、シートは作らない
   （前は読むだけで空のシートができてしまっていた） */
function readRows_(game) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(game);
  return sh ? rowsOf_(sh) : [];
}

function rowsOf_(sh) {
  var n = sh.getLastRow();
  if (n < 2) return [];
  var vals = sh.getRange(2, 1, n - 1, 3).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var insta = cleanInsta(vals[i][1]);
    if (!insta) continue;
    var date = vals[i][0];
    out.push({
      date:  date instanceof Date ? date.getTime() : Number(date) || 0,
      insta: insta,
      score: Number(vals[i][2])
    });
  }
  return out;
}

/* 良い順に並べる → 同じIDは1件だけ → 上位を返す */
function rank_(rows, lower) {
  var live = rows.filter(function (r) { return isFinite(r.score); });

  live.sort(function (a, b) {
    if (a.score !== b.score) return lower ? a.score - b.score : b.score - a.score;
    return a.date - b.date;                /* 同点なら先に出した方が上 */
  });

  var seen = {}, out = [];
  for (var i = 0; i < live.length; i++) {
    var r = live[i];
    var who = r.insta.toLowerCase();
    if (seen[who]) continue;
    seen[who] = true;
    out.push({ insta: r.insta, score: r.score, date: r.date });
    if (out.length >= TOP_N) break;
  }
  return out;
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


/* ---------- 確かめ用 ----------
   デプロイURLのうしろに ?debug=1 を付けて開くと、
   シートごとの件数と、覚えている向きが見える */
function debugInfo_() {
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  var out = {};
  for (var i = 0; i < sheets.length; i++) {
    var sh = sheets[i];
    var g = slug_(sh.getName());
    out[sh.getName()] = {
      ゲームとして読めるか: !!g,
      記録の数: Math.max(0, sh.getLastRow() - 1),
      小さいほうが上: g ? recall_(g) : null
    };
  }
  return { ok: true, シート: out, あそばれた回数: playsAll_() };
}
