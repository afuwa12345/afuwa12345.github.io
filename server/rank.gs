/* ============================================================
   アフロホース ミニゲーム共通ランキング（Google Apps Script）

   ■ なぜ置きかえたか
   前のものは「ゲームごとの表」を持っていた。だから新しいゲームを出すたびに
   ここへキーを足して、デプロイしなおす手作業が要った。

   並べる向き（小さいほうが上か）は、ゲーム側がすでに知っている
   （js/afro-score.js の CFG.lower）。それをリクエストで一緒に送ってもらえば、
   こちら側はゲームのことを何も知らなくてよくなる。

   **このファイルは、もうゲームが増えても触らなくてよい。**

   ■ 置きかえかた
   server/README.md を見ること。

   ■ やっていること
   - 書く（POST）… 1行ふやすだけ。記録は消さない
   - 読む（GET）  … そのゲームの行を集めて、言われた向きに並べて、
                    同じIDは一番いい記録だけ残して、上から30件返す
   ============================================================ */

/* ---------- 設定 ---------- */

/* 記録を入れるシートの名前。空にすると「いちばん左のシート」を使う。
   いまのシートの名前を変えたくないので、ふつうは空のままでよい */
var SHEET_NAME = '';

/* 返す件数。画面で使うのは10件だけだが、少し多めに渡しておく */
var TOP = 30;

/* 同じ返事を何秒つかいまわすか。Apps Script は毎回シートを読むと遅いので、
   短くキャッシュする。記録を出した直後は下の bust_() で捨てるので、
   自分の記録はすぐ出る */
var CACHE_SEC = 45;

/* ブラウザが古い afro-score.js をキャッシュしていて lower を送ってこない
   ときだけの保険。**新しいゲームのためにここへ足す必要はない**
   （新しいページは必ず lower を送ってくる） */
var LOWER_FALLBACK = { gate: true, pair: true, race: true };


/* ---------- シートと列 ---------- */

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
  if (!sh) throw new Error('シートが見つからない: ' + SHEET_NAME);
  return sh;
}

/* 1行目を見出しとして、どの列が何かを名前で探す。
   列の並びがどうなっていても、見出しが日本語でも英語でも拾えるようにしてある。
   見出しが無いシート（1行目からもう記録）のときは、
   POST で送っている順番 game, insta, score, date だとみなす */
function cols_(head) {
  var want = {
    game:  ['game', 'ゲーム', 'キー', 'key'],
    insta: ['insta', 'instagram', 'id', 'name', 'なまえ', '名前', 'ユーザー'],
    score: ['score', 'スコア', '点', '記録', 'きろく'],
    date:  ['date', '日', 'とき', '時', 'time', 'timestamp']
  };
  var got = { game: -1, insta: -1, score: -1, date: -1 };
  var k, i, cell;

  for (i = 0; i < head.length; i++) {
    cell = String(head[i] === null || head[i] === undefined ? '' : head[i])
             .toLowerCase().replace(/\s/g, '');
    if (!cell) continue;
    for (k in want) {
      if (got[k] >= 0) continue;
      for (var j = 0; j < want[k].length; j++) {
        if (cell.indexOf(want[k][j]) >= 0) { got[k] = i; break; }
      }
      if (got[k] >= 0) break;     /* 1つの列を2つの役に使わない */
    }
  }

  /* game と insta と score の3つがそろって初めて「見出しがあった」とみなす */
  if (got.game >= 0 && got.insta >= 0 && got.score >= 0) {
    got.header = true;
    return got;
  }
  return { game: 0, insta: 1, score: 2, date: 3, header: false };
}

function read_() {
  var sh = sheet_();
  var n = sh.getLastRow();
  var w = sh.getLastColumn();
  if (n < 1 || w < 1) return { c: cols_([]), rows: [] };

  var all = sh.getRange(1, 1, n, w).getValues();
  var c = cols_(all[0]);
  return { c: c, rows: c.header ? all.slice(1) : all };
}


/* ---------- 読む ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};

  if (p.debug) return json_(debug_());

  var game = slug_(p.game);
  if (!game) return json_({ ok: false, error: 'game がない' });

  /* lower=1 なら小さいほうが上。送られてこないときだけ保険の表を見る */
  var lower = (p.lower === undefined || p.lower === '')
                ? !!LOWER_FALLBACK[game]
                : (p.lower === '1' || p.lower === 'true');

  var ck = 'rank:' + game + ':' + (lower ? 'lo' : 'hi');
  var cache = CacheService.getScriptCache();
  var hit = cache.get(ck);
  if (hit) return ContentService.createTextOutput(hit)
                  .setMimeType(ContentService.MimeType.JSON);

  var out = JSON.stringify({ ok: true, game: game, ranking: rank_(game, lower) });
  try { cache.put(ck, out, CACHE_SEC); } catch (err) {}
  return ContentService.createTextOutput(out)
           .setMimeType(ContentService.MimeType.JSON);
}

/* そのゲームの記録を、並べて、同じIDをまとめて返す */
function rank_(game, lower) {
  var d = read_(), c = d.c, rows = d.rows;
  var best = {};                     /* IDの小文字 -> いちばん良い記録 */
  var i, r, ig, sc, k, cur;

  for (i = 0; i < rows.length; i++) {
    r = rows[i];
    if (slug_(r[c.game]) !== game) continue;

    ig = String(r[c.insta] === null || r[c.insta] === undefined ? '' : r[c.insta])
           .trim().replace(/^@+/, '');
    if (!/^[A-Za-z0-9._]{1,30}$/.test(ig)) continue;

    sc = Number(r[c.score]);
    if (!isFinite(sc)) continue;

    k = ig.toLowerCase();
    cur = best[k];
    if (!cur || (lower ? sc < cur.score : sc > cur.score)) {
      best[k] = { insta: ig, score: sc, date: num_(c.date >= 0 ? r[c.date] : 0) };
    }
  }

  var list = [];
  for (k in best) { list.push(best[k]); }

  list.sort(function (a, b) {
    if (a.score !== b.score) return lower ? a.score - b.score : b.score - a.score;
    return a.date - b.date;          /* 同じ点なら、先に出した人が上 */
  });

  return list.slice(0, TOP);
}


/* ---------- 書く ---------- */

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: '中身が読めない' });
  }

  var game = slug_(body.game);
  var insta = String(body.insta || '').trim().replace(/^@+/, '');
  var score = Number(body.score);

  if (!game) return json_({ ok: false, error: 'game がない' });
  if (!/^[A-Za-z0-9._]{1,30}$/.test(insta) ||
      insta.charAt(0) === '.' || insta.slice(-1) === '.') {
    return json_({ ok: false, error: 'ID がおかしい' });
  }
  if (!isFinite(score)) return json_({ ok: false, error: 'score がおかしい' });

  var date = num_(body.date) || Date.now();

  /* 同時に2人が出しても行が壊れないように、順番待ちする */
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) {
    return json_({ ok: false, error: 'こんでいる' });
  }

  try {
    var sh = sheet_();
    var c = read_().c;

    /* 列の場所どおりに並べて、1行ふやす。記録は消さない */
    var w = Math.max(sh.getLastColumn(), c.game + 1, c.insta + 1,
                     c.score + 1, (c.date >= 0 ? c.date + 1 : 1));
    var row = [];
    for (var i = 0; i < w; i++) { row.push(''); }
    row[c.game] = game;
    row[c.insta] = insta;
    row[c.score] = score;
    if (c.date >= 0) row[c.date] = date;

    sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  bust_(game);
  return json_({ ok: true });
}

/* 出したばかりの記録がすぐ見えるように、そのゲームのキャッシュを捨てる */
function bust_(game) {
  try {
    CacheService.getScriptCache().removeAll(
      ['rank:' + game + ':lo', 'rank:' + game + ':hi']);
  } catch (err) {}
}


/* ---------- 道具 ---------- */

/* ゲームのキーとして使える形だけ通す（英数字と _ の、短い文字列） */
function slug_(v) {
  var s = String(v === null || v === undefined ? '' : v).trim().toLowerCase();
  return /^[a-z0-9_]{1,24}$/.test(s) ? s : '';
}

function num_(v) {
  if (v instanceof Date) return v.getTime();
  var n = Number(v);
  return isFinite(n) ? n : 0;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
           .setMimeType(ContentService.MimeType.JSON);
}


/* ---------- 確かめ用 ----------
   デプロイURLのうしろに ?debug=1 を付けて開くと、
   「列をどう読んだか」と「ゲームごとの件数」が見える。
   列が -1 になっていたら、シートの1行目の見出しを直すこと */
function debug_() {
  var d = read_(), c = d.c, rows = d.rows;
  var count = {}, i, g;

  for (i = 0; i < rows.length; i++) {
    g = slug_(rows[i][c.game]);
    if (g) count[g] = (count[g] || 0) + 1;
  }

  return {
    ok: true,
    sheet: sheet_().getName(),
    見出しの行があるか: c.header,
    列のばんごう: { game: c.game, insta: c.insta, score: c.score, date: c.date },
    記録の行数: rows.length,
    ゲームごとの件数: count
  };
}
