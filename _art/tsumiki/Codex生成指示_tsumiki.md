# Codex 一括生成指示：ゲーム「アフロつみき」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> くずし・五目・行列と、3回つづけてアイコンだけが手に入らなかった。3回とも指示書の最後に置いていて、
> 生成が途中で打ち切られると、いつもアイコンから落ちていた。順番を変えたら一発で出た。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/race/sheets/RACE_ICON_v4.png` と `_art/nobori/sheets/NOBORI_ICON.png` を添付する。
- 保存先は `_art/tsumiki/sheets/`（フォルダは作ってある）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームはテトリス。** 上から落ちてくる「アフロのかたまり」を、たての細い箱のなかで
回して寄せて、横1列をうめると消える。つまれて天井までとどいたら終わり。

**だから、この指示でいちばん大事なのは2枚目の「ブロック1個」の絵。**
7色のブロックは4個ずつつながって1つのかたまりになる。**1個の絵をタイルのように
すきまなく並べて使う**ので、形も大きさも置き場所も9枚ぜんぶそろっていないと、
かたまりがバラバラの粒に見える。ここだけは、ていねいに。

## 0. いちばん大事な作りの決まり

スマホで、ブロック1個は **26px 四方くらい**。箱は横10個・たて18個。

- ブロック9枚は**おなじ形・おなじ大きさ・おなじ置き場所**。
  **角のとれた正方形**で、となりとぴったりくっつく。丸や、ふぞろいなもこもこにしない
- まっすぐ正面から見た絵。斜めから見た絵や、横の厚みを描いた絵にしない（並べたときにつながらない）
- 色は7色ぜんぶ**はっきりちがう**こと。小さいので、にた色が2つあると見わけがつかない
- 線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/tsumiki/sheets/TSUMIKI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/tsumiki/sheets/TSUMIKI_BLOCK.png` | ブロック9枚（3x3・透過） | — |
| 3 | `_art/tsumiki/sheets/TSUMIKI_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 4 | `_art/tsumiki/sheets/TSUMIKI_BG.png` | 箱のうしろになる夜の牧場1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … 下の BLOCK（キャラは出てこない。COMMON は使わない）
3枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 TSUMIKI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright purple outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a cheerful stacking-puzzle scene at night. A neat wall of chunky rounded square blocks in bright rainbow colours is stacked across the lower part of the circle, fitted together with no gaps. Two or three more blocks fall from the top of the circle, with short motion streaks behind them. One row of the wall glows bright white with little sparkles, as if it is about to vanish. AFUWA the cream afro horse with the dark chocolate-brown afro stands at the lower right in front of the wall, seen from the front, both arms raised in delight. A deep blue starry sky behind everything.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロつみき」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 85% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロつみき」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 TSUMIKI_BLOCK　ブロック9枚（3x3・透過）

**この9枚が、この指示書のいちばん大事なところ。** 下の注意を守らないとゲームが組めない。

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 3x3 grid of NINE separate blocks.

Nine single PUZZLE BLOCKS. Every block is the SAME SHAPE: a chunky rounded square, drawn straight from the front, flat, with no perspective and no side thickness. Each one has a thick black outline, a flat body colour, a slightly lighter flat band along its top edge and a slightly darker flat band along its bottom edge, and a soft fluffy afro-hair texture suggested inside with three or four simple curved lines. Think "a cube of fluffy afro hair", but keep the outer shape a clean rounded square.

**THIS IS THE MOST IMPORTANT RULE: all nine blocks must be EXACTLY the same shape and EXACTLY the same size, and must sit in EXACTLY the same place inside their cell.** These blocks get laid edge to edge to build bigger shapes, so a block that is a little bigger, a little lower, or a little rounder than the others breaks the whole picture. Each block fills about 70% of its cell, with clear empty space around it. Nothing sticks out past the rounded square.

Reading left to right, top row, middle row, then bottom row, the nine blocks are:
1. CYAN:    bright turquoise-cyan body
2. YELLOW:  warm golden-yellow body
3. PURPLE:  rich violet-purple body
4. GREEN:   fresh grass-green body
5. RED:     bright tomato-red body
6. BLUE:    deep cobalt-blue body
7. ORANGE:  vivid tangerine-orange body
8. WHITE FLASH: pure white body, glowing, with a few short yellow sparkle marks on top of it. This is the version shown the instant a row disappears.
9. GHOST:   no fill at all — only the rounded-square outline, drawn as a medium-thick dashed or dotted pale grey line, completely hollow inside. This shows where a falling shape will land.

The seven colours must be clearly different from each other at a glance, even at thumbnail size. Do not use two similar blues or two similar greens.

Flat colours, no gradients, no gloss highlights, no drop shadows. Transparent background (PNG alpha). No characters, no text, no letters, no numbers. Nothing but the nine blocks.
```

### 3枚目 TSUMIKI_AFUWA　アフワ4コマ（2x2・透過）

箱のよこに立って、ようすを見ている。**この4コマで手ごたえを出すので、顔ではなく体で大きく演じること。**

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same body proportions, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA: a chibi afro horse standing on two legs, cream / pale ivory body and face, dark chocolate-brown afro and tail, pink round cheek dots, light brown muzzle. It is watching a tower of blocks being stacked beside it. Seen FROM THE FRONT, full body, nothing cut off.

**All four poses must be the SAME CHARACTER at the SAME SIZE, with the feet on the same line in every cell.** These four frames swap from one to the next, so a change in size or height makes the character jump around.

TOP-LEFT     WAITING:  standing calmly, arms down at its sides, looking up and slightly to one side, mouth a small flat line, eyebrows level. Relaxed and attentive.
TOP-RIGHT    CHEERING: both arms thrown straight up above the afro, both hooves off the ground in a little jump, eyes squeezed shut with joy, huge open-mouthed grin. Two small dust puffs under its feet are allowed.
BOTTOM-LEFT  WORRIED:  leaning back away from the stack, both arms raised in front of the chest with the hands open as if bracing, worried droopy eyebrows, small frown, one bead of sweat on the temple. A single small sweat drop mark is allowed.
BOTTOM-RIGHT FLATTENED: squashed flat by something heavy landing on it — the whole body compressed to about two-thirds its normal height and spread wider, legs splayed out to the sides, arms out flat, eyes two simple X shapes, mouth a wobbly line, the afro squished down. Two small dust puffs at the sides are allowed.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no blocks, no text, no letters, no numbers. Nothing but the four figures and the dust and sweat marks named above.
```

### 4枚目 TSUMIKI_BG　箱のうしろになる夜の牧場

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A quiet horse pasture at night, seen straight on. The top three-quarters is a deep indigo-to-violet gradient night sky with small pale stars, a few thin flat clouds, and a large soft crescent moon high up on one side. Along the very bottom: a band of dark blue-green grass, a low white rail fence, the simple silhouette of a barn with one warm yellow lit window on the far left, and two or three round trees on the far right.

**Keep the whole MIDDLE of the picture plain, calm, empty sky** — a tall narrow box of bright coloured blocks is drawn on top of the centre and must stay perfectly readable. Put every piece of scenery along the bottom edge or far out at the left and right edges. Nothing busy, nothing bright, and no large shapes in the middle third.

No characters, no blocks, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/tsumiki/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/tsumiki/sheets/TSUMIKI_ICON.png images/icon/tsumiki.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/race/sheets/RACE_ICON_v4.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   ブロック9枚は**中身の外わくのまん中**、アフワ4コマは**足もと**を基準に、
   おなじ大きさの正方形で切る（`_art/sugoroku/cut.py` のやりかた）。
   ブロックだけは切ったあと、9枚の中身の外わくを数字で出して、
   **1pxでもずれていないか確かめること**（並べて使うので、ここだけは目で見ても分からない）

## 4. 遊びの中身（作る側へのメモ）

ふつうのテトリス。自分で考えたルールは足さない（面白くならなかった実績がある）。
7種のかたまり（I・O・T・S・Z・J・L）、回す、左右へ寄せる、下へ落とす、横1列そろうと消える。

必ず入れるもの:

- **つぎのかたまりを見せる。** 見せないと、置き場所を考える遊びにならない
- **落ちる先の影（ghost）を出す。** 2枚目の9番の絵がそれ。スマホでは、これが無いと置きまちがう
- **消えるときに白くする。** 2枚目の8番の絵に差しかえて 60〜90ms 止めてから落とす。
  画面ゆれ・フラッシュ・粒・ヒットストップ・イージングのうち3つ以上（手順書の決まり）
- **アフワを箱のよこに立たせて、4コマを使い分ける。**
  ふだんは WAITING、列が消えたら CHEERING、てっぺんまで3段以内になったら WORRIED、
  終わったら FLATTENED。これが「同じキャラの2コマ以上」の決まりのぶん
- **世界を動かす。** 夜空をゆっくり流して、月とまわりの絵をパララックスで。
  列が消えたら星をいくつか光らせる

1人で遊ぶゲームなので、強さ10段とふたりようは**要らない**。
ただし**むずかしさは実測する**。`_art/tsumiki/measure.js` を書いて、
置き場所を決める考えかた（あいた穴の数・いちばん高いところ・でこぼこ・消せる列数で点をつける）を
3段の腕前でまわし、ゲームオーバーまでの点と消した列数の中央値から成績の境目を決めること。
勘で決めると、ほとんどの人が新馬か、逆に全員 G1 になる。
