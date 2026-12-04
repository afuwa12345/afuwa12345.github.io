# Codex 一括生成指示：ゲーム「アフロばくだん」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/tsumiki/sheets/TSUMIKI_ICON.png` と `_art/meiro/sheets/MEIRO_ICON.png` を添付する。
- 保存先は `_art/bakudan/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームはマインスイーパ。** ニンジン畑のマスを掘っていく。掘ったマスに出る数字は
「となり9マスに埋まっているばくだんの数」。ばくだんを掘ったら終わり。ばくだんの無いマスを
ぜんぶ掘れたら勝ち。あやしいマスには旗を立てて目印にする。

**十字ボタンもなぞりも使わない、タップだけのゲーム。** 絵もそのつもりで、
「盤の上に置く小物」と「上で見ている顔」の2種類だけでいい。

## 0. いちばん大事な作りの決まり

スマホで、畑のマス1つは **34px 四方くらい**。盤は横9マス・たて9マスくらい。
マスの中に入る小物（ばくだん・旗・ニンジン）は、その中にぴったり収まる大きさで描く。

- **マスの枠と数字は描かない。** 枠は code で引く（角の丸い四角）。数字はフォントで出す
- 小さいので、線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）
- **ばくだんと旗は、ひとめで見分けがつく色にする。** 盤の上に同時に出るので、
  どちらも暗い色だと、どっちを押したか分からなくなる

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/bakudan/sheets/BAKUDAN_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/bakudan/sheets/BAKUDAN_FACE.png` | アフワの顔4コマ（2x2・透過） | MASTER |
| 3 | `_art/bakudan/sheets/BAKUDAN_ITEM.png` | 盤に置く小物4つ（2x2・透過） | ― |
| 4 | `_art/bakudan/sheets/BAKUDAN_BG.png` | 畑のしたじき1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の FACE
3枚目 … COMMON ＋ 下の ITEM（キャラは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 BAKUDAN_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright orange outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a sunny vegetable patch seen from a low angle. The brown tilled soil is divided into a neat grid of square plots by shallow furrows. AFUWA the cream afro horse with the dark chocolate-brown afro kneels in the middle of the patch, both front hooves in the dirt, having just pulled a fat orange carrot out of the ground and holding it up with a delighted open-mouthed grin. In the plot right next to AFUWA, the top of a round black cartoon bomb with a short lit fuse and a bright spark pokes up out of the soil, unnoticed. A small red triangular flag on a stick stands planted in another plot.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロばくだん」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large — about 88% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロばくだん」 — seven characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 BAKUDAN_FACE　アフワの顔4コマ（2x2・透過）

盤の上に出しっぱなしにして、掘るたびに表情が入れかわる。
**本家マインスイーパのまんなかのニコちゃんボタンと同じ役。**

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA from the chest up, facing the viewer: a chibi afro horse, cream / pale ivory face, dark chocolate-brown afro, pink round cheek dots, light brown muzzle. Head and shoulders only, nothing cut off.

**THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, with the head centred the same way in every cell.** These four frames swap from one to the next while the player digs, so a change in size or position makes the head jump around. Each head fills about 80% of the height of its cell.

Reading left to right, top row then bottom row:
1. CALM:      a relaxed, friendly everyday face, eyes open, mouth a small flat happy line.
2. HAPPY:     beaming with delight, eyes squeezed into upward curves, mouth wide open in a laugh, a fat orange carrot held up beside the face in one hoof.
3. NERVOUS:   eyes wide and round, pupils small, sweat drop on the temple, mouth a wobbly worried line, ears flattened back.
4. BLASTED:   comic defeat after an explosion: eyes as simple X marks, mouth open in a dazed O, a couple of small black soot smudges on the cheeks, the afro slightly frizzed out, a tiny curl of grey smoke rising from the top.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no text, no letters, no numbers. Nothing but the four heads.
```

### 3枚目 BAKUDAN_ITEM　盤に置く小物4つ（2x2・透過）

**1マス 34px に縮めて使う。** どれも、親指の爪ほどの大きさで何か分かること。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No characters.

Four cartoon game objects, each drawn straight on, centred in its cell, each filling about 72% of its cell. **All four must be about the SAME visual weight and the SAME size** — they sit side by side on the same board.

TOP-LEFT     BOMB: a classic round cartoon bomb, glossy pure black sphere with a bright white highlight, a short curved brown fuse on top with an orange and yellow spark burning at the tip.
TOP-RIGHT    FLAG: a small bright red triangular pennant on a short dark brown wooden stick, the stick pushed into a tiny mound of brown soil at its foot, the flag flying to the right.
BOTTOM-LEFT  CARROT: one fat orange carrot with three bright green leaves on top, pointing straight down, the same friendly cartoon carrot as the rest of the game.
BOTTOM-RIGHT BOOM: a comic explosion burst — a jagged orange and yellow star shape with a white hot centre and a few small dark soot specks flying off. No smoke cloud, no text.

The bomb and the flag must be instantly tellable apart at thumbnail size: one is a black ball, one is a red triangle.

STYLE: Cute chunky hand-drawn cartoon game item. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no text, no letters, no numbers. Nothing but the four objects.
```

### 4枚目 BAKUDAN_BG　畑のしたじき

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A vegetable patch on a farm, seen STRAIGHT DOWN FROM ABOVE, in gentle morning light. Mostly bare tilled earth in two or three very close shades of warm brown, raked into wide soft rows, with a few tiny pebbles and stray green sprouts scattered about. Around the very edge of the picture, a narrow border of mown grass, and at the four corners a small object seen from above: a wooden bucket, a watering can, a coil of hose, a pile of three carrots.

**Keep the whole MIDDLE of the picture calm and even** — a grid of square plots with numbers in them is drawn on top of the centre and must stay perfectly readable. Nothing busy, nothing bright, no large shapes and no strong light or shadow in the middle. The soil rows must be very low contrast, almost the same brown, so they never read as grid lines.

No characters, no grid, no bombs, no flags, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/bakudan/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/bakudan/sheets/BAKUDAN_ICON.png images/icon/bakudan.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/tsumiki/sheets/TSUMIKI_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   顔4コマは**頭のてっぺんと目の高さ**をそろえて、おなじ大きさの正方形で切る。
   小物4つは**中身の外わくをそろえて**切る（足もとは関係ない）。
   切ったあと、4コマの中身の位置を数字で出して確かめること

## 4. 遊びの中身（作る側へのメモ）

ふつうのマインスイーパ。自分で考えたルールは足さない（面白くならなかった実績がある）。
9x9・ばくだん10個から。

必ず入れるもの:

- **はじめの1回は絶対に当たらない。** 最初に掘ったマスと、そのとなり9マスには
  ばくだんを置かない。**盤はそのあとで作る。** 1手目で死ぬゲームは理不尽になる
- **0のマスは、つながっているぶんを一気に開ける。** 1マスずつ掘らせると作業になる
- **旗の立てかたは、長押し。** 右クリックはスマホに無い。
  「掘る／旗」を切りかえるボタンも下に置いて、どちらでも立てられるようにする
- **数字は色で分ける**（1=青 2=緑 3=赤 …本家と同じ）。小さいので形だけでは読めない
- **開いた瞬間に、ぱっと土がめくれる動き**（ひと息で全部出さない。波のように広がる）
- **ばくだんを掘った瞬間に、ヒットストップ・画面ゆれ・フラッシュ**（手順書の決まり、3つ以上）
- **世界を動かす。** 畑をゆっくり流す／残りばくだん数をにぎやかに出す

相手はいないので強さの実測は要らないが、**成績の境目は実測から決める**。
`_art/bakudan/measure.js` を書いて、ふつうのマインスイーパ解法（確定マスを順に開ける →
詰まったら確率の低いマスを当てずっぽう）を腕前3段でまわし、
**かかった秒数**の中央値から境目を決めること（点ではなく時間。`lower: true`）。
