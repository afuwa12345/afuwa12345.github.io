# Codex 一括生成指示：ゲーム「アフロおどり」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/bakudan/sheets/BAKUDAN_ICON.png` と `_art/meiro/sheets/MEIRO_ICON.png` を添付する。
- 保存先は `_art/odori/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは音ゲー。** 画面の上から、4本の線（レーン）にそって丸い音ぷが落ちてくる。
下の判定ラインに重なった瞬間にタップすると当たり。アフワはその後ろでずっと踊っている。

**タップだけのゲーム。** 十字ボタンもなぞりも使わない。
絵も「落ちてくる丸」と「後ろで踊るアフワ」の2種類だけでいい。

## 0. いちばん大事な作りの決まり

スマホで、レーン1本の幅は **90px くらい**。落ちてくる音ぷはその中に入る **72px 四方くらい**。

- **判定ラインも、レーンの線も描かない。** 線は code で引く
- 音ぷは4色。**色だけがちがって、形と大きさはまったく同じ**にすること。
  レーンの区別が色なので、形まで変わると、どこを叩くのか分からなくなる
- 小さいので、線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/odori/sheets/ODORI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/odori/sheets/ODORI_AFUWA.png` | 踊るアフワ6コマ（3x2・透過） | MASTER |
| 3 | `_art/odori/sheets/ODORI_NOTE.png` | 落ちてくる音ぷ4色（2x2・透過） | ― |
| 4 | `_art/odori/sheets/ODORI_BG.png` | 夜のステージ1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の NOTE（キャラは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 ODORI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright orange outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a small night-time outdoor stage on a farm. AFUWA the cream afro horse with the dark chocolate-brown afro is dancing in the middle of the stage under a spotlight, up on her hind legs, one front hoof thrown high in the air, the other on her hip, head tilted, eyes squeezed shut in a huge open-mouthed happy grin, her enormous afro bouncing. Around her, a few big round cartoon music notes in orange, pink, blue and green float through the air. Behind her, dark blue night sky with a couple of stars, and two warm spotlight beams crossing from the top corners.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロおどり」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 86% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロおどり」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 ODORI_AFUWA　踊るアフワ6コマ（3x2・透過）

**この6コマが、曲の拍に合わせて入れかわる。** 止まっている絵は1枚も出ない。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 3x2 grid of SIX separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All six cells show AFUWA full body, standing up on her hind legs and dancing, facing the viewer: a chibi afro horse, cream / pale ivory body, dark chocolate-brown afro, pink round cheek dots, light brown muzzle. Whole body in frame, nothing cut off.

**THIS IS THE MOST IMPORTANT RULE: all six must be the SAME CHARACTER at EXACTLY the SAME SIZE, standing on the SAME ground line, with the hooves at the same height in every cell.** These six frames swap from one to the next on every beat, so a change in size or standing height makes the whole horse jump up and down instead of dancing.

Reading left to right, top row then bottom row:
1. BEAT_A:  weight on the left leg, hips tilted left, right front hoof punched straight up above the head, left hoof on the hip, big open grin.
2. BEAT_B:  the mirror of 1 — weight on the right leg, left front hoof punched straight up, right hoof on the hip.
3. CLAP:    both front hooves clapped together in front of the chest, eyes squeezed into happy upward curves, body leaning forward.
4. SPIN:    mid-turn, body twisted, both front hooves swung out wide to one side, the afro trailing, mouth open in a shout.
5. JUMP:    both hind legs off the ground in a small hop, both front hooves thrown up in a V, the afro lifted, the biggest grin of the six. Still drawn standing at the same height in the cell as the others — the hop is shown by the bent legs and the lifted afro, NOT by moving the character up the cell.
6. MISS:    the dance broken: shoulders slumped, both front hooves hanging down, eyes as small worried dots, mouth a wobbly line, one sweat drop, the afro drooping slightly.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no text, no letters, no numbers, no music notes. Nothing but the six horses.
```

### 3枚目 ODORI_NOTE　落ちてくる音ぷ4色（2x2・透過）

**レーン1本に1色。** 4つとも、まったく同じ形・同じ大きさで、色だけちがうこと。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No characters.

Four cartoon game tokens, each drawn straight on, centred in its cell, each filling about 74% of its cell.

**ALL FOUR MUST BE THE EXACT SAME SHAPE AT THE EXACT SAME SIZE. Only the colour changes.** They fall down four side-by-side lanes, and the colour is the only thing that tells them apart, so a difference in shape or size makes the game unreadable.

THE SHAPE (identical in all four cells): a plump round glossy badge, like a big flat button, with a thick black outline, a slightly darker rim inside the outline, a single soft white highlight in the upper left, and a simple solid white cartoon eighth-note sitting dead centre on the face of the badge.

TOP-LEFT      ORANGE badge (bright carrot orange).
TOP-RIGHT     PINK badge (bright warm pink).
BOTTOM-LEFT   BLUE badge (bright sky blue).
BOTTOM-RIGHT  GREEN badge (bright leaf green).

All four colours must be bright and clearly different from each other at thumbnail size, and all four must be light enough that the white note on the face stays readable.

STYLE: Cute chunky hand-drawn cartoon game token. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no text, no letters, no numbers. Nothing but the four badges.
```

### 4枚目 ODORI_BG　夜のステージ

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A small outdoor stage on a farm at night, seen straight on from the audience. A deep blue-to-violet night sky across the top with a scatter of small stars and a thin crescent moon. Along the bottom third, a low wooden stage floor in warm brown, and behind it the dark silhouette of a barn roof, a windmill and a few trees. A string of small round warm bulbs hangs in a gentle curve across the upper part of the picture. Two pale spotlight beams come down from the top corners and meet near the middle of the stage.

**Keep the whole MIDDLE of the picture calm and dark** — four lanes of bright falling tokens are drawn on top of the centre and must stay perfectly readable. Nothing busy, nothing bright, no large shapes and no strong light in the middle band. The spotlight beams must be very faint.

No characters, no lanes, no grid, no music notes, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/odori/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/odori/sheets/ODORI_ICON.png images/icon/odori.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/bakudan/sheets/BAKUDAN_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ6コマは**足もと**をそろえて、おなじ大きさの正方形で切る
   （`_art/meiro/cut.py` とおなじやりかた）。
   音ぷ4色は**中身の外わくをそろえて**切る（`_art/bakudan/cut.py` の小物とおなじ）。
   切ったあと、6コマ・4色それぞれの中身の位置を数字で出して確かめること

## 4. 遊びの中身（作る側へのメモ）

ふつうの4レーンの音ゲー。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **譜面は `js/afro-sfx.js` の SONGS から作る。** 曲はもう20本以上ある。
  `lead` と `kick` の16ステップがそのまま音符の位置になる。
  **音と音ぷがずれないのは、どちらも同じ表から出ているときだけ。**
  別々に書くと、かならずずれる
- **レーンは画面を横に4分割して受ける。** 音ぷの絵の上だけで受けると、
  指の置き場所で効いたり効かなかったりする（「操作性がびみょう」の正体。2026-12-05）。
  十字ボタンは付けない
- **判定は3段＋ミス**（ぴったり／よし／おしい／ミス）。出た判定は字で大きく出す
- **コンボ。** つながっている間は数を出しつづけ、切れたら音と字で分かるようにする
- **アフワは拍ごとに踊る**（6コマを順に回す）。ミスしたら MISS の絵を一瞬だけ出す。
  **顔の時間と、止める時間は別に持つ**（つみきで学んだ。90ms のヒットストップに
  顔を合わせると、まばたきの間に終わる）
- **曲が進むほど速くする。** 1曲の中で音ぷの落ちる速さを上げていく
- **世界を動かす。** 電球を拍に合わせて光らせる／スポットライトを振る

相手はいないので強さの実測は要らないが、**成績の境目は実測から決める**。
`_art/odori/measure.js` を書いて、**タップのずれ（ms）の散らばり**を腕前3段にしてまわし
（たとえば ±120ms / ±55ms / ±22ms。ときどき押し忘れる率も入れる）、
点の中央値から境目を決めること。勘で決めない。
