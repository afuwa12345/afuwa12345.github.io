# Codex 一括生成指示：ゲーム「アフロたこあげ」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
  **鼻先を前に突き出さない。丸い顔に、小さい楕円の口もと。** もちつきの1回目で、
  ここを外して描きなおしになった。
- 題字のお手本に `_art/mochi/sheets/MOCHI_ICON.png` と `_art/daruma/sheets/DARUMA_ICON.png` を添付する。
- 保存先は `_art/tako/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「凧あげ」。** アフワが地上で糸を持ち、凧が空を上がっていく。
**指で凧を左右に動かし、上昇気流に乗せて高く上げる。** 風は横へ流れていて、
放っておくと凧は流されて落ちる。木のてっぺん・電線・鳥に当たると落ちる。
どこまで高く上げられるかを競う。

## 0. いちばん大事な作りの決まり

スマホの画面で、凧は **110px 四方くらい**。アフワは **90px くらい**で、
**画面のいちばん下**に小さく立っている（上げているのは凧で、アフワではない）。

- **凧の傾きは code で回す。** 絵は「まっすぐ」「左へ」「右へ」「落ちる」の4枚だけでよい。
  間の動きは入れない
- 4コマは**同じ大きさ・同じ中心**で描く。入れかわるのは傾きと尾の流れだけ。
  **凧の中心がコマごとにずれると、動かしていないのに凧が跳ねる**
- じゃまもの（木・電線・鳥）は、**どれも横長**に描く。縦長だと、
  画面の下から上へ流れてきたときに、よけられる幅が無くなる
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/tako/sheets/TAKO_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/tako/sheets/TAKO_KITE.png` | 凧4コマ（2x2・透過） | MASTER |
| 3 | `_art/tako/sheets/TAKO_SORA.png` | じゃまもの4コマ（2x2・透過） | ― |
| 4 | `_art/tako/sheets/TAKO_BG.png` | お正月の空1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の KITE
3枚目 … COMMON ＋ 下の SORA（アフワは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 TAKO_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: a traditional Japanese rectangular kite (wa-dako) flying high in a bright winter sky, tilted jauntily, with a long streaming tail of paper tufts. Painted on the face of the kite is AFUWA the cream afro horse's round smiling face with her dark chocolate-brown afro — drawn as kite art, bold and flat. Down at the bottom of the circle, small, stands the real AFUWA seen from behind and below, cream body and brown afro, both front hooves up holding the taut kite string, looking up. Behind them a crisp pale-blue New Year sky with a few flat white clouds, a distant pine branch at one edge and a couple of gold sparkles.

The face painted on the kite must be correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful smile. The attached character sheet (AFRO_MASTER) is the authoritative model for her colours, her afro and her head shape. The snout must NOT stick out forward like a real horse's.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロたこあげ」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large — about 88% of the circle's width — evenly spaced and perfectly legible.

**The title must be exactly 「アフロたこあげ」** — seven characters, no more, no fewer — and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 TAKO_KITE　凧4コマ（2x2・透過）

**4コマは入れかわって使う。** まっすぐ→左へ→右へ→落ちる、の順に出る。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR versions of THE SAME ONE OBJECT.

REFERENCE: the attached character sheet (AFRO_MASTER) is the authoritative model for the horse face painted on the kite. Copy it exactly: a round flat face, a small soft oval muzzle inside the lower face, two large round eyes, a dark chocolate-brown afro. The snout does NOT stick out forward like a real horse's.

All four cells show THE SAME traditional Japanese rectangular kite (wa-dako), seen flat-on from the front: a slightly taller-than-wide paper rectangle with a bamboo cross-frame showing, a bold hand-painted cream horse face with a brown afro filling its face, a red-and-white border, and a long tail of small paper tufts streaming from the bottom.

**THE MOST IMPORTANT RULE: the kite must be the SAME SIZE in all four cells, and the CENTRE OF THE KITE'S PAPER must sit at EXACTLY the same spot in every cell.** These four swap from one to the next while the player steers, so a shift in size or position makes the kite jump on its own. Only the tilt and the way the tail streams may change.

Reading left to right, top row then bottom row:
1. STRAIGHT: the kite upright and square-on, tail hanging straight down with a gentle wave, the painted face smiling calmly.
2. LEFT:  the same kite tilted about 20 degrees to the left, its tail swinging out to the right, the painted face leaning into it with a determined little grin.
3. RIGHT: the same kite tilted about 20 degrees to the right, its tail swinging out to the left, the painted face grinning the other way.
4. FALL:  the kite tumbling — upside-down-ish, rolled about 150 degrees, its tail curled and tangled, the painted face with eyes screwed shut and a wobbly O mouth, two or three small motion puffs around it.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines, flat saturated colours, almost no shading. Transparent background (PNG alpha). No sky, no clouds, no string, no hand, no ground, no shadow, no frame, no grid lines, no text, no letters, no numbers. Nothing but the four kites and their tails.
```

### 3枚目 TAKO_SORA　じゃまもの4コマ（2x2・透過）

**どれも横長に。** 縦長だと、よけられる幅が無くなる。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1536 is WRONG — generate 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No horses, no kites, no people.

Each object is drawn WIDE — clearly wider than it is tall — and centred in its own cell, because they slide across the screen and the player steers around them.

TOP-LEFT      TREE:   the top of a dark-green pine tree, a wide flat spreading crown with chunky needle clumps and a glimpse of brown trunk below, a little snow on top.
TOP-RIGHT     WIRE:   a long horizontal power line: two taut dark cables running right across the cell with a small wooden pole stub at one end and three or four tiny birds perched on them.
BOTTOM-LEFT   BIRD:   a single plump cartoon crow seen from the side in flight, wings spread WIDE to both sides, beak open in a caw, a cheeky eye.
BOTTOM-RIGHT  WIND:   a different kind of object — a rising-wind marker: three or four pale blue-white swirling updraught curls stacked into a wide soft column, light and airy, with little sparkles. This is the GOOD one the kite wants to touch, so make it look friendly and bright, not dangerous.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines on the tree, wire and bird; the wind marker may have thinner, softer outlines. Flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No sky, no ground, no shadow, no base plate, no white halo, no frame, no text, no letters, no numbers. Nothing but the four objects.
```

### 4枚目 TAKO_BG　お正月の空

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A crisp New Year winter sky, seen looking straight up and out. The picture is mostly SKY: a clear pale blue that grows lighter towards the top, with a scatter of soft flat white clouds and a thin high haze. Across the very BOTTOM of the picture, small and far below, a flat snowy field with a low row of houses, a shrine roof, a bare tree and a couple of kadomatsu — just a thin strip, no more than the bottom eighth of the image.

**Keep everything above that bottom strip plain and open** — a kite flies up through the whole picture and must stay perfectly readable. No large clouds in the middle, no birds, no wires, no strong shapes, no strong shadows there.

No characters, no horses, no kites, no people, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/tako/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/tako/sheets/TAKO_ICON.png images/icon/tako.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/mochi/sheets/MOCHI_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   凧4コマは**紙のまんなか**をそろえて切る（`_art/mochi/cut.py` の cut_feet を
   「下の端」ではなく「まんなか」に直したもの）。
   じゃまものは1つずつ、自分の形のまま切ってよい。
   切ったあと、位置を数字で出して確かめること
4. **背景は空なので、たて方向にスクロールさせる。** 1枚を上へ流して、
   つなぎ目が出ないように端どうしを合わせること。
   `background-size: 100% 100%` ではなく、ここだけは縦に繰り返す

## 4. 遊びの中身（作る側へのメモ）

凧あげ。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **指だけ。画面を横になぞると凧がその方へ動く。十字ボタンは作らない**
- **放っておくと凧は落ちる。** 風は横へ流れていて、何もしないと流されて高さを失う
- **上昇気流（WIND）に重ねている間だけ、ぐんぐん上がる。** これを拾いにいくのが芯
- **木のてっぺん・電線・鳥に当たると落ちる。** 3回落ちたら終わり
- **高さが点。** 上がるほど空の色が変わって、**世界が動いて見えるように**する
  （絵が1枚きりだとちゃっちく見える）
- 成績の境目は**実測から決める**。`_art/tako/measure.js` を書いて、
  指の正確さちがいの4段で400回まわすこと。目分量で決めない
