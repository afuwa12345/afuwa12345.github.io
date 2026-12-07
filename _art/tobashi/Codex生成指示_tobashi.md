# Codex 一括生成指示：ゲーム「アフロとばし」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/odori/sheets/ODORI_ICON.png` と `_art/bakudan/sheets/BAKUDAN_ICON.png` を添付する。
- 保存先は `_art/tobashi/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「ひっぱって放す」。** 画面の下にいるアフワを指でうしろへひっぱり、
放すと弧を描いて空へ飛ぶ。空に浮かんだ的に当てて点を取る。1面で5回飛ばせる。

**物理エンジンは入れない。** 放物線と、丸どうしの当たりだけで作る。
ころがる・積みくずれる は作らない（作ると1日で終わらない）。

## 0. いちばん大事な作りの決まり

スマホの画面で、飛んでいるアフワは **96px 四方くらい**。的は **80px 四方くらい**。

- **ねらいの線も、力のメーターも描かない。** どちらも code で引く
- 的は4種類。**大きさをそろえる。**1つだけ大きいと、そこしか狙わなくなる
- 小さいので、線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/tobashi/sheets/TOBASHI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/tobashi/sheets/TOBASHI_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/tobashi/sheets/TOBASHI_ITEM.png` | 的など4つ（2x2・透過） | ― |
| 4 | `_art/tobashi/sheets/TOBASHI_BG.png` | 昼の空と畑1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の ITEM（キャラは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 TOBASHI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright sky-blue outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a bright blue daytime sky over a carrot farm. AFUWA the cream afro horse with the dark chocolate-brown afro is flying through the air from the lower left to the upper right, her legs tucked, her enormous afro streaming behind her, eyes wide and mouth open in a delighted shout. A curved dashed white arc trails behind her showing the path she flew. In the upper right, two big round cartoon targets float in the sky: one red-and-white bullseye and one orange carrot. A couple of fluffy white clouds behind everything.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロとばし」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 86% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロとばし」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 TOBASHI_AFUWA　アフワ4コマ（2x2・透過）

**4コマは入れかわって使う。** ためる→飛ぶ→ぶつかる→よろこぶ、の順に出る。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA: a chibi afro horse, cream / pale ivory body, dark chocolate-brown afro, pink round cheek dots, light brown muzzle. Whole body in frame, nothing cut off.

**THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, drawn to fill the same amount of its cell.** These four swap from one to the next during play, so a change in size makes her jump.

Reading left to right, top row then bottom row:
1. READY: crouched low and squashed down, braced, front hooves dug in, eyes narrowed and determined, mouth a flat line of effort, the afro pressed down and squashed wide. She is being pulled backwards like a slingshot.
2. FLY:   stretched out flying through the air, body horizontal and pointing to the RIGHT, all four legs tucked in close, the afro streaming out behind her to the left, eyes wide open, mouth open in a happy shout.
3. BONK:  just hit something: body compressed, legs splayed out in four directions, eyes replaced by two spiral swirls, mouth a small open O, the afro flattened on the side of impact.
4. CHEER: landed and delighted: standing up on her hind legs, both front hooves thrown up in a V, eyes squeezed into happy upward curves, huge open grin, the afro bouncing up.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no speed lines, no stars, no text, no letters, no numbers. Nothing but the four horses.
```

### 3枚目 TOBASHI_ITEM　的など4つ（2x2・透過）

**4つとも、おなじ大きさに描くこと。** 1つだけ大きいと、そこしか狙われない。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No characters.

Four cartoon game objects, each drawn straight on, centred in its cell, **each filling about 72% of its cell so that all four come out the same size**.

TOP-LEFT      TARGET: a round red-and-white bullseye target board, three rings, a bright yellow centre dot, a thick black outline.
TOP-RIGHT     CARROT: a plump orange carrot with bright green leafy tops, drawn pointing straight down, a thick black outline. It must fit the same round footprint as the others.
BOTTOM-LEFT   BALLOON: a round sky-blue balloon with a small knot and a short curly string, a single white highlight, a thick black outline.
BOTTOM-RIGHT  SPRING: a chunky metal coil spring standing upright on a small flat base, grey-silver with a few darker coils, a thick black outline. This is a bumper that bounces her away.

STYLE: Cute chunky hand-drawn cartoon game object. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base plate under the objects, no white halo, no frame, no text, no letters, no numbers. Nothing but the four objects.
```

### 4枚目 TOBASHI_BG　昼の空と畑

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A carrot farm on a clear afternoon, seen from the side. The bottom fifth is a brown tilled field with rows of green carrot tops and a low wooden fence. Above it, a wide bright blue sky filling most of the picture, with a few soft flat white clouds placed LOW and HIGH but not across the middle, a small pale sun glow in one upper corner, and the faint silhouette of hills and a windmill along the horizon.

**Keep the whole MIDDLE of the picture calm and empty** — the horse flies across the centre and the targets float there, and both must stay perfectly readable. Nothing busy, no large shapes, no strong contrast in the middle band.

No characters, no targets, no balloons, no arcs, no grid, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/tobashi/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/tobashi/sheets/TOBASHI_ICON.png images/icon/tobashi.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/odori/sheets/ODORI_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ4コマは**中身の外わく**をそろえて、おなじ大きさの正方形で切る
   （空を飛ぶので足もとは合わせない。`_art/bakudan/cut.py` の小物とおなじやりかた）。
   的4つも外わくをそろえて切る。
   切ったあと、4コマ・4つそれぞれの中身の位置を数字で出して確かめること

## 4. 遊びの中身（作る側へのメモ）

ひっぱって放す、だけのゲーム。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **そうさは指1本。** アフワの近くを押して、好きな方向へひっぱり、放す。
  ひっぱった**むきの逆**へ、**長さのぶんだけ**強く飛ぶ。
  ひっぱっている間は、通る道を点線で出す（**点線は code で引く**）。
  十字ボタンもボタンも付けない
- **物理エンジンは入れない。** 位置は放物線（`x += vx*dt; y += vy*dt; vy += g*dt`）、
  当たりは**丸どうしの距離**だけ。ころがり・積みくずれは作らない
- **1面5回飛ばせる。** 当たった的は消える。ぜんぶ消したら、のこり回数ぶんのボーナスを足して次の面
- **的は4種類。** 的（まと）＝基本の点、ニンジン＝高得点、風船＝当たると割れて点が倍のあいだが続く、
  バネ＝当たると跳ね返って、そこからもう一度飛ぶ（**連鎖が気もちいいのはこれのおかげ**）
- **手ごたえ。** 当たった瞬間に、ヒットストップ・画面ゆれ・粒・音。
  **顔の時間と止める時間は別に持つ**（つみき・おどりで学んだ）
- **世界を動かす。** 雲をゆっくり流す。面が進むと風が吹いて、飛んでいる間、横へ押される
  （風の強さと向きは画面の上に矢印で出す。**見えない風は、ただの理不尽**）

相手はいないので強さの実測は要らないが、**成績の境目は実測から決める**。
`_art/tobashi/measure.js` を書いて、**ねらいのずれ（角度と力）の散らばり**を腕前3段にしてまわし
（たとえば 角度±12°/力±25% ／ ±5°/±10% ／ ±2°/±4%）、点の中央値から境目を決めること。
勘で決めない。放物線と当たり判定は `js/tobashi-core.js` に置いて、
**ゲームと実測が同じファイルを読む**こと（めいろ・ばくだん・おどりと同じ）。
