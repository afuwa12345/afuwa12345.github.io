/* ============================================================
   今週の記念チケット

   ▼ 新しい週を出すとき
     TICKETS のいちばん上に1つ足すだけ。並べ替えは自動です。

       race   … レース名
       en     … 英語表記（無ければ ''）
       grade  … GI / GII / GIII など
       date   … 開催日（YYYY-MM-DD）
       place  … 競馬場
       course … 距離
       no     … セブンのプリント予約番号（8文字）
       until  … 番号の期限（YYYY-MM-DD HH:MM）。過ぎると自動で「受付終了」になる
       done   … true にすると、期限前でもすぐ「受付終了」にできる（消したときなど）
       paper  … 用紙のえらび方（コピー機で選ぶもの）
       qr     … QRの画像
       pics   … チケットの絵。2枚でも1枚でもOK

   ▼ 画像の置き場所
     images/ticket/ に入れる。名前は 日付_a.webp のようにしておくと分かりやすい。
   ============================================================ */

var TICKETS = [
  {
    race: '有馬記念',
    en: 'ARIMA KINEN',
    grade: 'GI',
    date: '2026-12-27',
    place: '中山競馬場',
    course: '芝 2500m',
    no: 'K4253ULB',
    until: '2026-12-26 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-12-27_qr.webp',
    pics: ['images/ticket/2026-12-27.webp']
  },
  {
    race: 'ホープフルステークス',
    en: 'HOPEFUL STAKES',
    grade: 'GI',
    date: '2026-12-26',
    place: '中山競馬場',
    course: '芝 2000m',
    no: 'R757NGGY',
    until: '2026-12-26 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-12-26_qr.webp',
    pics: ['images/ticket/2026-12-26.webp']
  },
  {
    race: '朝日杯フューチュリティステークス',
    en: 'ASAHI HAI FUTURITY STAKES',
    grade: 'GI',
    date: '2026-12-20',
    place: '阪神競馬場',
    course: '芝 1600m',
    no: 'S2LQ2K2Z',
    until: '2026-12-20 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-12-20_qr.webp',
    pics: ['images/ticket/2026-12-20.webp']
  },
  {
    race: '阪神ジュベナイルフィリーズ',
    en: 'HANSHIN JUVENILE FILLIES',
    grade: 'GI',
    date: '2026-12-13',
    place: '阪神競馬場',
    course: '芝 1600m',
    no: 'JYK2AEDA',
    until: '2026-12-13 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-12-13_qr.webp',
    pics: ['images/ticket/2026-12-13.webp']
  },
  {
    race: 'チャンピオンズカップ',
    en: 'CHAMPIONS CUP',
    grade: 'GI',
    date: '2026-12-06',
    place: '中京競馬場',
    course: 'ダート 1800m',
    no: '8B2D8DDE',
    until: '2026-12-06 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-12-06_qr.webp',
    pics: ['images/ticket/2026-12-06.webp']
  },
  {
    race: 'ジャパンカップ',
    en: 'JAPAN CUP',
    grade: 'GI',
    date: '2026-11-29',
    place: '東京競馬場',
    course: '芝 2400m',
    no: 'JM86QPZX',
    until: '2026-11-29 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-11-29_qr.webp',
    pics: ['images/ticket/2026-11-29.webp']
  },
  {
    race: 'マイルチャンピオンシップ',
    en: 'MILE CHAMPIONSHIP',
    grade: 'GI',
    date: '2026-11-22',
    place: '京都競馬場',
    course: '芝 1600m',
    no: 'Z75QURS2',
    until: '2026-11-22 23:59',
    paper: 'フォト用紙L・カラー',
    qr: 'images/ticket/2026-11-22_qr.webp',
    pics: ['images/ticket/2026-11-22.webp']
  }
];

(function () {
  var box = document.getElementById('tkNow');
  var all = document.getElementById('tkAll');
  /* 今週のぶんを出す場所も、ぜんぶ出す場所も無ければ、何もしない */
  if ((!box && !all) || typeof TICKETS === 'undefined' || !TICKETS.length) return;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 「2026-11-15」→「11月15日（日）」 */
  var YOUBI = ['日', '月', '火', '水', '木', '金', '土'];
  function wareki(s) {
    var p = String(s).split('-');
    if (p.length < 3) return s;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '月' + (+p[2]) + '日（' + YOUBI[d.getDay()] + '）';
  }

  /* 期限を過ぎているか。時計がずれていても大きくは外れないよう、分まで見る */
  function over(until) {
    if (!until) return false;
    var m = String(until).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (!m) return false;
    var t = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    return Date.now() > t.getTime();
  }

  function until(s) {
    var m = String(s).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (!m) return s;
    return (+m[2]) + '月' + (+m[3]) + '日 ' + m[4] + ':' + m[5] + ' まで';
  }

  /* 並べ替え（新しい順） */
  var list = TICKETS.slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  /* 期限内のものは全部ならべる。年末のように2日つづけてGIがある週は2枚出る。
     ぜんぶ期限切れなら、いちばん新しい1枚を「受付終了」の形で出す */
  var ima = list.filter(function (t) { return !(over(t.until) || t.done === true); });
  var deru = ima.length
    ? ima.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })
    : [list[0]];

  /* 1枚ぶん。ticket.html の上に出すほう */
  function omote(t) {
    var done = over(t.until) || t.done === true;

    /* 絵はそのまま持っていかれないように、原寸へのリンクを張らず、
       上に透明のふたを重ねる（長押しの「画像を保存」を出させない） */
    var pics = (t.pics || []).map(function (p) {
      return '<span class="tk-pic">' +
               '<img src="' + esc(p) + '" alt="' + esc(t.race) + ' の記念チケット">' +
               '<span class="tk-guard"></span>' +
             '</span>';
    }).join('');

    return '<div class="tk-one">' +
      '<div class="tk-head">' +
        '<span class="tk-grade">' + esc(t.grade) + '</span>' +
        '<div>' +
          '<h2 class="tk-race">' + esc(t.race) + '</h2>' +
          (t.en ? '<p class="tk-en">' + esc(t.en) + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<p class="tk-when">' + wareki(t.date) + '　' + esc(t.place) + '　' + esc(t.course) + '</p>' +
      '<div class="tk-pics">' + pics + '</div>' +
      '<div class="tk-print' + (done ? ' is-done' : '') + '">' +
        (done
          ? '<p class="tk-done">この回の受付は終わりました</p>' +
            '<p class="tk-note">つぎの開催までお待ちください。絵は上で見られます。</p>'
          : '<p class="tk-sub">セブン‐イレブンでプリントできます</p>' +
            '<div class="tk-no-row">' +
              '<span class="tk-no">' + esc(t.no) + '</span>' +
              '<button type="button" class="tk-copy" data-no="' + esc(t.no) + '">番号をコピー</button>' +
            '</div>' +
            (t.qr ? '<img class="tk-qr" src="' + esc(t.qr) + '" alt="プリント予約のQRコード">' : '') +
            '<p class="tk-until">' + until(t.until) + '</p>' +
            '<p class="tk-paper">' + esc(t.paper) + '</p>'
        ) +
      '</div>' +
    '</div>';
  }

  if (box) {
    box.innerHTML = deru.map(omote).join('');
  }  /* ← 今週のぶん、ここまで */

  /* 右クリックと引っぱり出しを止める（絵のあるところ全部） */
  function mamoru(el) {
    if (!el) return;
    el.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.tk-pic')) e.preventDefault();
    });
    el.addEventListener('dragstart', function (e) {
      if (e.target.closest('.tk-pic')) e.preventDefault();
    });
  }
  mamoru(box);
  mamoru(all);

  /* 番号をコピー。札が2枚ならぶ週もあるので、ボタンは全部につなぐ */
  Array.prototype.forEach.call(
    (box || document).querySelectorAll('.tk-copy'),
    function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('data-no') || '';
        var modosu = function () {
          setTimeout(function () { btn.textContent = '番号をコピー'; }, 1800);
        };
        var ok = function () { btn.textContent = 'コピーしました'; modosu(); };
        var ng = function () {
          /* 新しいやり方が断られたときは、古いやり方でもう一度 */
          var ta = document.createElement('textarea');
          ta.value = v; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
          document.body.appendChild(ta); ta.focus(); ta.select();
          var done2 = false;
          try { done2 = document.execCommand('copy'); } catch (e) { done2 = false; }
          document.body.removeChild(ta);
          btn.textContent = done2 ? 'コピーしました' : 'コピーできません';
          modosu();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(ok, ng);
        } else { ng(); }
      });
    }
  );

  /* 「2026-12-06」→「12/6(日)」。コレクションは枚数が増えるので、
     札の中では日付をできるだけ短くする */
  function mijikai(d) {
    var p = String(d).split('-');
    if (p.length < 3) return d;
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '/' + (+p[2]) + '(' + YOUBI[dt.getDay()] + ')';
  }

  /* 1枚ぶんの札。コレクションのページ（collection.html）だけで使う。

     ここは「並べて眺める」ところなので、絵を主役にして字はぎりぎりまで削る。
     競馬場と距離は絵の中に刷ってあるので出さない。
     「配布おわり」も、ほとんどの札がそうなので出さない（配布中だけ出す）。 */
  function fuda(t) {
    var p = (t.pics || [])[0] || '';
    var ima = !(over(t.until) || t.done === true);
    return '<div class="tk-card">' +
             (p ? '<span class="tk-pic">' +
                    '<img src="' + esc(p) + '" alt="' + esc(t.race) + ' の記念チケット" loading="lazy">' +
                    '<span class="tk-guard" data-pic="' + esc(p) + '" ' +
                          'data-race="' + esc(t.race) + '" role="button" tabindex="0"></span>' +
                  '</span>' : '') +
             '<div class="tk-card-b">' +
               '<b>' + (t.grade ? '<em>' + esc(t.grade) + '</em>' : '') + esc(t.race) + '</b>' +
               '<i>' + mijikai(t.date) +
                 (ima ? '<span class="tk-badge">配布中</span>' : '') +
               '</i>' +
             '</div>' +
           '</div>';
  }

  /* ぜんぶ出す（コレクションのページ） */
  if (all) {
    all.innerHTML = list.map(fuda).join('');
    var cnt = document.getElementById('tkCount');
    if (cnt) cnt.textContent = list.length;
  }
})();
