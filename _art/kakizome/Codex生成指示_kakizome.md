# Codex 一括生成指示：ゲーム「アフロかきぞめ」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
  **鼻先を前に突き出さない。丸い顔に、小さい楕円の口もと。**
- 題字のお手本に `_art/tako/sheets/TAKO_ICON.png` と `_art/mochi/sheets/MOCHI_ICON.png` を添付する。
- 保存先は `_art/kakizome/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「書き初め」。** アフワが半紙に筆で字を書く。
**お手本の線を、指でなぞる。** なぞった道がお手本からどれだけ外れたかで点が決まる。
線の順番（書き順）も決まっていて、順番どおりになぞる。
**字そのものは絵で描かせない。コードで線を引く。** だから字の絵はいらない。

## 0. いちばん大事な作りの決まり

スマホの画面で、半紙が画面のほとんどを占める。アフワは **80px くらい**で、
**画面のすみ**に小さく座っている（主役は半紙と筆あと）。

- **筆あと（なぞった線）はコードで描く。** 絵は「墨のかすれ」の見本だけでよい
- アフワ4コマは**同じ大きさ・同じ座り位置**で描く。入れかわるのは腕と顔だけ。
  **お尻の位置が動くと、アフワが跳ねて見える**
- 半紙は**無地**。字も線も枠も入れない（コードで引くので、絵に入っていると二重になる）
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/kakizome/sheets/KAKI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/kakizome/sheets/KAKI_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/kakizome/sheets/KAKI_SUMI.png` | 墨まわり4コマ（2x2・透過） | ― |
| 4 | `_art/kakizome/sheets/KAKI_BG.png` | たたみの部屋1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の SUMI（アフワは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 KAKI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, kneeling on a tatami floor seen from the front, holding a big black calligraphy brush upright in both front hooves, a bold happy grin, eyes bright. In front of her lies a white sheet of calligraphy paper with one thick black brush stroke swooshed across it and a few ink droplets flying. Beside her a black ink stone and a small red seal. Behind her a warm gold folding screen and a sprig of pine. A couple of gold sparkles.

Her face is normal, correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful smile. The attached character sheet (AFRO_MASTER) is the authoritative model for her colours, her afro and her head shape. The snout must NOT stick out forward like a real horse's.

Do NOT write any Japanese character on the paper — just an abstract brush swoosh.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロかきぞめ」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large — about 88% of the circle's width — evenly spaced and perfectly legible.

**The title must be exactly 「アフロかきぞめ」** — seven characters, no more, no fewer — and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 KAKI_AFUWA　アフワ4コマ（2x2・透過）

**4コマは入れかわって使う。** 構える→書いている→はねる→墨だらけ、の順に出る。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, two large round eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA KNEELING (seiza) on the floor, seen from the side at a slight angle, facing to the right, a chibi afro horse, cream / pale ivory body, dark chocolate-brown afro, short tuft tail, holding a big black calligraphy brush. Whole body in frame, nothing cut off. There is NO paper and NO desk in any cell — only the horse and her brush.

**THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, kneeling with the bottom of her folded legs at the SAME HEIGHT in every cell.** These four swap from one to the next during play, so a change in size or seat height makes her jump.

Reading left to right, top row then bottom row:
1. READY: holding the brush upright in both front hooves in front of her chest, back straight, taking a breath, eyes calm and focused, mouth a small determined line.
2. WRITE: leaning forward, the brush held low and angled down as if pressed to paper, one hoof steadying the other, eyes narrowed in concentration, tongue poking out of the corner of her mouth.
3. FLICK: the brush whipped up and away to finish a stroke, body leaning back, afro bouncing, eyes wide and bright, mouth open in a delighted shout.
4. SPLAT: she has made a mess — the brush dropped, both front hooves up in surprise, eyes screwed shut, mouth a wide wobbly O, three or four black ink blobs splattered on her cheek and chest.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no tatami, no shadow, no base, no white halo, no frame, no speed lines, no text, no letters, no numbers. Nothing but the four horses and their brushes.
```

### 3枚目 KAKI_SUMI　墨まわり4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No horses, no people, no hands.

TOP-LEFT      BLOT:   a single irregular black ink blot with three or four small droplets flicked off one side, glossy black, a thin soft edge.
TOP-RIGHT     MARU:   a big bold red brush-drawn circle (a Japanese teacher's "well done" maru), drawn as one confident sweep with a slight overlap where it closes, the brush texture showing.
BOTTOM-LEFT   STONE:  a black calligraphy ink stone (suzuri) seen from slightly above, a shallow rounded rectangular stone dish with a pool of glossy black ink at one end, drawn WIDE.
BOTTOM-RIGHT  SEAL:   a small square red stone seal (hanko) standing upright, with a bright red stamped square mark beside it.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines on the stone and seal; the blot and the red circle are brush shapes and need no outline. Flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No paper, no ground, no shadow, no base plate, no white halo, no frame, no text, no letters, no numbers, no Japanese characters. Nothing but the four objects.
```

### 4枚目 KAKI_BG　たたみの部屋

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A quiet Japanese tatami room in the New Year morning, seen straight on from above and in front. Most of the picture is the warm pale-green tatami floor, its mats drawn as soft flat panels with darker cloth edges. Along the TOP of the picture, a shoji paper screen glowing with morning light, a low wooden shelf with a small pine-and-plum arrangement and a stacked rice cake offering, and a narrow hanging scroll — all of it kept to the top quarter.

**Keep the whole MIDDLE and LOWER part of the picture plain tatami** — a big sheet of white paper is laid there and must stay perfectly readable. No objects, no patterns, no people, no strong shadows there.

No characters, no horses, no paper sheet, no brushes, no text, no letters, no numbers, no Japanese characters, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/kakizome/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/kakizome/sheets/KAKI_ICON.png images/icon/kakizome.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/tako/sheets/TAKO_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ4コマは**お尻（下の端）**をそろえて切る（`_art/mochi/cut.py` と同じやりかた）。
   墨まわりは1つずつ、自分の形のまま切ってよい。
   切ったあと、位置を数字で出して確かめること
4. **半紙はコードで描く。** 絵にしない（白い四角なので、画像にすると
   機種ごとに色がずれる）

## 4. 遊びの中身（作る側へのメモ）

書き初め。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **指だけ。お手本の線を、指でなぞる。十字ボタンは作らない**
- **書き順がある。** 線は1本ずつ。つぎの線の書き出しに丸い印を出して、
  そこから引きはじめる
- **お手本からどれだけ外れたかが点。** なぞった道の各点から、お手本の線までの
  距離を測って平均する。**速さではなく、正確さで決める**
- 線の形は**データで持つ**（`js/kakizome-core.js` に、字ごとの線の配列）。
  3文字くらい。やさしい字から（「一」→「人」→「犬」のように）
- **書いた字は最後に残して見せる。** 自分の字とお手本を並べる
  （ふくわらいと同じ。**自分の作ったものが見えると、もう一回やりたくなる**）
- はみ出すと墨が飛ぶ。**世界が動いて見えるように**、墨のしみと
  アフワの顔が変わるところは必ず入れる
- 成績の境目は**実測から決める**。`_art/kakizome/measure.js` を書いて、
  指のぶれ（お手本からのずれ）ちがいの4段で400回まわすこと。目分量で決めない

### たこあげで分かったこと（かきぞめにも効く）

- **「放っておくと下がる」仕組みは、釣りあう所で止まってしまう。**
  たこあげは、風が入る時間と抜ける時間がちょうど釣りあう高さで
  どの腕前も頭打ちになり、差がまったく出なかった。
  上がり下がりの境目を**うんと低い側に寄せて**、
  「できている人は伸びつづける／できていない人はゆっくり落ちる」と
  **はっきり二つに分かれる**ようにして直した。
- **終わりの条件が無いと、うまい人ほど終わらない。**
  たこあげは90秒で切った。切る前は、いちばんうまい模型が20分飛びつづけた。
- **腕前の模型は、人より下手になっていないか疑うこと。**
  「落ちている間は下から来るものをよけない」模型にしていたせいで、
  うまい人まで事故で終わっていた。人はよける。
