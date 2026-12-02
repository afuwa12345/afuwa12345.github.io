# Codex 一括生成指示：ゲーム「アフロすごろく」

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> くずし・五目・行列と、3回つづけてアイコンだけが手に入らなかった。3回とも指示書の最後に置いていて、
> 生成が途中で打ち切られると、いつもアイコンから落ちていた。順番を変えたら一発で出た。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/race/sheets/RACE_ICON_v4.png` と `_art/nobori/sheets/NOBORI_ICON.png` を添付する。
- 保存先は `_art/sugoroku/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームはすごろく。アフワと相手3頭が、競馬場をかたどった1本道のマスを進んでゴールを目指す。**
**ただのサイコロ運にはしない。毎回「サイコロを2つのうちどちらで振るか」と「分かれ道のどちらへ行くか」を選ぶ。**
**だから、マスの意味がひと目で分かることがいちばん大事になる。**

## 0. いちばん大事な作りの決まり

スマホで、コマは **44px くらい**、マスは **54px 四方くらい**。

- コマ4つは**おなじ大きさ・おなじ置き場所**。盤の上で並ぶので、1つだけ大きいとそこが抜けて見える
- マスは**真上から見た正方形のタイル**。斜めから見た絵にしない（並べたときにつながらない）
- マス4種は**おなじ正方形の枠**に収まること。枠からはみ出すと盤がガタガタになる
- 線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/sugoroku/sheets/SUGOROKU_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/sugoroku/sheets/SUGOROKU_KOMA.png` | コマ4頭（2x2・透過） | MASTER, FACE |
| 3 | `_art/sugoroku/sheets/SUGOROKU_MASU.png` | マス4種（2x2・透過） | — |
| 4 | `_art/sugoroku/sheets/SUGOROKU_DICE.png` | サイコロの目6つ（3x2・透過） | — |
| 5 | `_art/sugoroku/sheets/SUGOROKU_BG.png` | 盤の下になる競馬場1枚 | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL) ＋ 下の KOMA
3枚目 … COMMON ＋ 下の MASU（キャラは出てこない）
4枚目 … COMMON ＋ 下の DICE（キャラは出てこない）
5枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 SUGOROKU_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright green outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a cheerful board-game scene seen from slightly above. A winding path of chunky square tiles curves from the lower left up to the upper right, where a red-and-white chequered goal flag stands. AFUWA the cream afro horse with the dark chocolate-brown afro stands on one of the tiles near the front, seen from the front, one arm raised in delight. Beside it, a single big white die with black pips tumbles in the air with a couple of motion arcs around it. Bright, sunny, playful.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロすごろく」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large — about 85% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロすごろく」 — seven characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 SUGOROKU_KOMA　コマ4頭（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate characters.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same thick line weight. The snout does NOT stick out forward like a real horse. Do NOT invent new characters. Do NOT copy the sheet's text, labels or layout.

Four board-game PIECES, each a chibi afro horse seen FROM THE FRONT, standing upright with both hooves on the ground, head and afro taking up about half the height. These are tokens standing on a board, so each one is a short stubby full-body figure, not a close-up.

**All four must be the SAME HEIGHT and sit in the SAME PLACE in their cell, with their feet on the same line.** They stand side by side on the board, so one being taller or lower makes the row look broken.

TOP-LEFT     AFUWA:    cream body, dark chocolate-brown afro, bright happy open-mouthed smile, one hoof raised in a little wave.
TOP-RIGHT    KUROFUWA: dark grey body, lighter grey muzzle, very dark navy-blue afro, thick angry eyebrows, a stern frown, arms folded.
BOTTOM-LEFT  AKAFUWA:  warm chestnut-red body, bright scarlet-red afro, wide excited grin, both arms thrown up.
BOTTOM-RIGHT AOFUWA:   pale blue-grey body, deep sky-blue afro, calm half-closed eyes and a small gentle smile, arms down at its sides.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no text, no letters, no numbers. Nothing but the four figures.
```

### 3枚目 SUGOROKU_MASU　マス4種（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate tiles.

Four board-game TILES, each a chunky rounded SQUARE seen straight from ABOVE (flat, no perspective, no thickness drawn on the sides). A symbol sits in the middle of each square. The tiles are laid next to each other to build a path, so:

**ALL FOUR SQUARES MUST BE EXACTLY THE SAME SIZE and sit in exactly the same place in their cell.** Each square fills about 70% of its cell with clear empty space around it. Nothing sticks out past the square's edge.

TOP-LEFT     NORMAL: plain pale cream square with a thin warm-brown border and a soft tan inner panel. No symbol — just an empty tile.
TOP-RIGHT    GOOD:   mint-green square, same border, with a bold white upward arrow and two small yellow sparkles in the middle. This one pushes you forward.
BOTTOM-LEFT  BAD:    dusty rose-pink square, same border, with a bold white downward arrow and a small grey puff of dust in the middle. This one pushes you back.
BOTTOM-RIGHT BRANCH: pale lilac square, same border, with a bold white Y-shaped fork symbol — one stem splitting into two arms — in the middle. This is where the path divides.

Thick dark outlines on the symbols, flat colours, no gradients, no gloss, no drop shadow. Transparent background (PNG alpha). No characters, no text, no letters, no numbers. Nothing but the four squares.
```

### 4枚目 SUGOROKU_DICE　サイコロの目6つ（3x2・透過）

```text
Use the built-in image_gen tool. Generate ONE image, 1536x1024 (landscape), laid out as a 3x2 grid of SIX separate dice.

Six faces of one chunky cartoon DIE, drawn straight from the front as a rounded white square with a thick black outline and fat round black pips. These frames replace one another while the die is rolling, so:

**ALL SIX DICE MUST BE EXACTLY THE SAME SIZE and sit in exactly the same place in their cell.** Each die fills about 70% of its cell with clear space around it.

Reading left to right, top row then bottom row, the faces show ONE, TWO, THREE, FOUR, FIVE and SIX pips, in the standard dice arrangement:
- ONE:   a single pip in the centre
- TWO:   two pips on the diagonal from top-left to bottom-right
- THREE: three pips on the diagonal from top-left to bottom-right
- FOUR:  four pips, one in each corner
- FIVE:  four corner pips plus one in the centre
- SIX:   two vertical columns of three pips, left and right

Count the pips in the image you made and check every face before you say it is finished. A wrong number of pips makes the game unplayable.

Flat white face, flat black pips, thick black outline, no gradients, no gloss, no drop shadow. Transparent background (PNG alpha). No characters, no text, no letters, no numbers. Nothing but the six dice.
```

### 5枚目 SUGOROKU_BG　盤の下になる競馬場

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, gentle gradient, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A racecourse infield seen from high above on a bright afternoon: a broad field of neatly mown green grass in soft alternating stripes, filling most of the picture. Scattered around the EDGES only: a small pond with a few ducks, a cluster of round trees, a low white rail fence, a tiny grandstand silhouette near the top, and a few flower beds. 

**Keep the whole MIDDLE of the picture plain mown grass with nothing on it** — a board of tiles is drawn on top of it and must stay readable. The decoration lives in a border around the outside.

No characters, no path, no tiles, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 5枚を `_art/sugoroku/sheets/` に置いて**コミット・push する**。
   push しないとクラウドのルーティンからは見えない
2. アイコンは `python _art/tools/icon.py _art/sugoroku/sheets/SUGOROKU_ICON.png images/icon/sugoroku.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/race/sheets/RACE_ICON_v4.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは作る側（ルーティンか Claude）がやる。
   **コマ4頭・マス4種・サイコロ6面は `split4.py` ではなく、`_art/nobori/cut.py` のやりかたで切ること。**
   1枚ずつ余白を詰めると、入れかわるたびに大きさが変わる。
   コマは**足もと**、マスとサイコロは**セルの中心**を基準に、おなじ大きさの正方形で切る

## 4. 遊びの中身（作る側へのメモ）

すごろくは放っておくと運だけのゲームになる。**選ぶところを2つ入れること。**

- **サイコロを2つから選ぶ。** 「1〜6のふつうのサイコロ」と「1か6しか出ないサイコロ」。
  ゴール前や、止まりたくないマスの手前で、どちらを振るかが読み合いになる
- **分かれ道。** 近道は短いがワルいマスが多い、回り道は長いが良いマスが多い
- 相手が3頭いるので、**強さ10段とふたりようを必ず付ける**。強さは出す前に実測する
  （`_art/sugoroku/measure.js` を書いて、弱・中・強で何回ずつ勝つか数える）
