# Codex 一括生成指示：ゲーム「アフロのぼり」（Doodle Jump）

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> くずし・五目・行列と、3回つづけてアイコンだけが手に入らなかった。3回とも指示書の最後に置いていて、
> 生成が途中で打ち切られると、いつもアイコンから落ちていた。順番を変えたら一発で出た（11/30）。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/race/sheets/RACE_ICON_v4.png` と `_art/mori/sheets/MORI_ICON_v2.png` を添付する。
- 保存先は `_art/nobori/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは Doodle Jump。アフワが下から上へ、足場をつぎつぎ跳ねてのぼっていく。**
**左右に動かすだけで、跳ねるのは勝手。下に落ちたら終わり。**
**見せ場は「上へ上へ、どんどん高いところへ行く」こと。だから足場と背景が主役になる。**

## 0. いちばん大事な作りの決まり

スマホで、アフワは **70px くらい**、足場は **横 90px・縦 22px くらい**。

- アフワは**跳ねるコマ**。縮んだところ・のびたところ・落ちるところが要る
- **4コマとも、おなじ大きさ・おなじ置き場所**にすること。
  コマが入れかわるたびに大きさが変わると、跳ねているのか伸びているのか分からなくなる
- 足場は**真横から見た板**。上の面がはっきり見えること（そこに乗るので）
- 線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/nobori/sheets/NOBORI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/nobori/sheets/NOBORI_AFUWA.png` | アフワ 4コマ（2x2・透過） | MASTER, FACE |
| 3 | `_art/nobori/sheets/NOBORI_PLATE.png` | 足場 4種（2x2・透過） | — |
| 4 | `_art/nobori/sheets/NOBORI_ITEM.png` | 拾うもの・じゃまもの 4種（2x2・透過） | MASTER |
| 5 | `_art/nobori/sheets/NOBORI_BG.png` | のぼっていく空の下地1枚 | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の PLATE（キャラは出てこない）
4枚目 … COMMON ＋ CHARACTERS(ALL) ＋ 下の ITEM
5枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 NOBORI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright blue outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, seen from the front, flying UPWARD with both arms thrown up and a delighted open-mouthed face, legs tucked. Below and behind it, three or four small green plank platforms recede downward into a bright blue sky with fluffy white clouds, getting smaller as they go, suggesting a long climb. A few speed lines and a sparkle under its hooves where it just bounced. Bright, airy, upward-feeling.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロのぼり」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 80% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロのぼり」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 NOBORI_AFUWA　アフワ 4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate poses.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same cream body and dark chocolate-brown afro, the same thick line weight. The snout does NOT stick out forward like a real horse. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

Four poses of AFUWA, seen FROM THE FRONT, as frames of one bouncing jump. The character must be the SAME SIZE and sit in the SAME PLACE in all four cells, so the frames can replace one another without anything jumping.

TOP-LEFT     SQUASH: landing on something. Body squashed wide and low, legs bent right up, arms out sideways for balance, eyes squeezed shut, the afro flattened a little and spread wide.
TOP-RIGHT    LAUNCH: the moment of springing up. Body stretched tall and thin, legs straight down and together, arms thrown straight up, mouth open in a happy shout, the afro pulled slightly downward by the speed.
BOTTOM-LEFT  RISE:   floating upward. Body normal proportions, arms up and a little out, legs tucked, a pleased open-mouthed smile, the afro round and bouncy.
BOTTOM-RIGHT FALL:   dropping. Arms flung up above the head, legs dangling loose, worried droopy eyebrows and a small frown, the afro pushed UPWARD by the wind.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no white halo. No speed lines, no text, no letters, no numbers. Nothing but the four poses.
```

### 3枚目 NOBORI_PLATE　足場 4種（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate objects.

Four PLATFORMS for a jumping game, each drawn as a wide flat plank seen almost straight from the side, slightly from above so the TOP SURFACE is clearly visible — that is where the character lands. Each plank is about three times as wide as it is tall.

ALL FOUR MUST BE THE SAME WIDTH AND HEIGHT and sit in the same place in their cell, so they can replace one another without anything jumping.

TOP-LEFT     NORMAL:  a solid plank of bright grass-green turf with a brown earth underside, a few short grass blades along the top edge. Sturdy and plain.
TOP-RIGHT    MOVING:  the same plank but painted sky-blue with white stripes, and a small white arrow shape on each end pointing left and right. It slides sideways.
BOTTOM-LEFT  CRUMBLY: the same plank in pale dry sand colour, visibly cracked across the middle, with two or three small chips breaking off. It gives way when stepped on.
BOTTOM-RIGHT SPRING:  the same plank in bright orange, with a small chunky coiled spring standing on top of it in the middle. It bounces you much higher.

Thick dark outlines, flat colours, no gradients, no gloss, no drop shadow. Transparent background (PNG alpha). No characters, no text, no letters, no numbers. Nothing but the four planks.
```

### 4枚目 NOBORI_ITEM　拾うもの・じゃまもの 4種（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate objects.

Four small objects for a jumping game. Each sits in the middle of its cell with generous space around it. They are picked up or avoided in mid-air, so each must read instantly at about 60 pixels.

TOP-LEFT     CARROT:   a single plump orange carrot with bright green leafy tops, drawn at a slight angle, with three short yellow sparkle lines around it.
TOP-RIGHT    SPRING_HAT: a cheerful red propeller beanie — a small round cap with a yellow propeller on top. It makes you fly up.
BOTTOM-LEFT  CLOUD:    a small grumpy dark-grey storm cloud with angry eyebrows and a tiny blue lightning bolt under it. This one is dangerous.
BOTTOM-RIGHT KUROFUWA: the head and shoulders only of KUROFUWA — dark grey body, lighter grey muzzle, a very dark NAVY-BLUE afro, thick angry eyebrows and a stern frown — floating as a round obstacle. Follow the attached character sheet (AFRO_MASTER) exactly for the face and afro.

Thick dark outlines, flat colours, no gradients, no drop shadow. Transparent background (PNG alpha). No text, no letters, no numbers. Nothing but the four objects.
```

### 5枚目 NOBORI_BG　のぼっていく空の下地

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A TALL vertical sky, seen as one continuous climb from the ground up to high altitude. At the very BOTTOM, a thin strip of green turf with a white running-track rail and a few small trees. Above that, warm morning sky. Going up, the blue deepens steadily; soft flat clouds drift past at several heights, smaller and sparser the higher you go; near the TOP the blue is deep and a few tiny stars begin to show.

**This image is scrolled upward behind the game, and the top edge must join the bottom edge seamlessly is NOT required — but keep both the very top and the very bottom simple and uncluttered** so the joins are not distracting.

Keep the MIDDLE band plain and uncluttered so cartoon characters and platforms drawn on top stay readable. No characters, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 5枚を `_art/nobori/sheets/` に置いて**コミット・push する**。
   push しないとクラウドのルーティンからは見えない（11/29 はこれで、せっかくの絵が使われなかった）
2. アイコンは `python _art/tools/icon.py _art/nobori/sheets/NOBORI_ICON.png images/icon/nobori.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/race/sheets/RACE_ICON_v4.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは作る側（ルーティンか Claude）がやる。
   **アフワの4コマと足場の4種は `split4.py` ではなく、`_art/awase/cut.py` のやりかたで切ること。**
   1枚ずつ余白を詰めると、コマが入れかわるたびに大きさが変わって、跳ねかたが読めなくなる。
   セルの中の決まった1点を中心に、おなじ大きさの正方形で切る
