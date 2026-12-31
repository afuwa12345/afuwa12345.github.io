# Codex 一括生成指示：ゲーム「アフロもちつき」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/fukuwarai/sheets/FUKUWARAI_ICON2.png` と `_art/daruma/sheets/DARUMA_ICON.png` を添付する。
- 保存先は `_art/mochi/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「もちつき」。** アフワが杵（きね）を振り下ろしてもちをつく。
**つく人と返す人を、ひとりで両方やる。** 拍に合わせて画面をタップするとつく。
つくのとつくのの間に、横へスワイプしてもちを返す。返し忘れるともちが固くなり、
返している最中についてしまうと、自分の手を叩いて失敗。だんだん速くなる。

## 0. いちばん大事な作りの決まり

スマホの画面で、アフワは **160px 四方くらい**。臼（うす）は **150px くらい**。
アフワは臼の**うしろ**に立ち、杵をこちらから見て振り上げる（横向き）。

- **杵の上がり下がりは code で動かす。** 絵は「上げた形」と「下ろした形」の2枚だけでよい。
  間の動きは入れない
- 4コマは**同じ大きさ・同じ立ち位置**で描く。入れかわるのは腕と杵だけ。
  足の位置が動くと、アフワが跳ねているように見える
- **臼の高さを4枚でそろえる。** 臼が上下すると、もちが跳ねて見える
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/mochi/sheets/MOCHI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/mochi/sheets/MOCHI_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/mochi/sheets/MOCHI_USU.png` | 臼ともち4コマ（2x2・透過） | ― |
| 4 | `_art/mochi/sheets/MOCHI_BG.png` | お正月の庭1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の USU（アフワは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 MOCHI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, seen from the side, swinging a big wooden mochi-pounding mallet (kine) high over her head with both front hooves, mouth open in a cheerful shout, eyes bright and determined. In front of her sits a chunky wooden mortar (usu) with a glossy white lump of pounded rice cake in it, a few small white specks flying up. Behind them, a flat Japanese New Year garden: a red torii shape or a pine branch, a warm gold sky and a couple of gold sparkles.

Her face is normal, correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful smile. The attached character sheet (AFRO_MASTER) is the authoritative model for her colours, her afro and her head shape.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロもちつき」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large — about 88% of the circle's width — evenly spaced and perfectly legible.

**The title must be exactly 「アフロもちつき」** — seven characters, no more, no fewer — and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 MOCHI_AFUWA　アフワ4コマ（2x2・透過）

**4コマは入れかわって使う。** 振り上げ→振り下ろし→返す→失敗、の順に出る。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA standing and seen from the SIDE, facing to the right, a chibi afro horse, cream / pale ivory body, dark chocolate-brown afro, short tuft tail. Whole body in frame, nothing cut off. There is NO mortar and NO rice cake in any cell — only the horse and the mallet she holds.

**THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, standing with her hooves at the SAME HEIGHT in every cell.** These four swap from one to the next during play, so a change in size or foot height makes her jump.

Reading left to right, top row then bottom row:
1. UP:   holding a big wooden mochi mallet (kine) raised high above her head with both front hooves, body stretched tall, mouth open in a shout, eyes bright.
2. DOWN: the mallet swung all the way down in front of her, its head low near the ground, her body crouched forward with the effort, eyes squeezed shut, afro bouncing up.
3. FLIP: the mallet tucked upright under one arm, leaning forward and reaching down and out with her free front hoof, as if quickly turning something over, eyes looking down, a focused little face.
4. OOPS: she has hit her own hoof — sitting back hard, holding the hurt hoof up in front of her, eyes screwed shut, mouth a wide wobbly O, the mallet dropped and lying beside her, one small sweat drop.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no speed lines, no text, no letters, no numbers. Nothing but the four horses and their mallets.
```

### 3枚目 MOCHI_USU　臼ともち4コマ（2x2・透過）

**臼の位置と大きさを4枚でそろえる。** 変わるのは、中のもちだけ。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No horses, no mallets, no hands.

TOP-LEFT, TOP-RIGHT and BOTTOM-LEFT are THREE versions of THE SAME ONE wooden mortar (usu), drawn at EXACTLY the same size, in the same position in its cell, with the bottom of the mortar at exactly the same height in all three cells. Only the rice cake inside it changes. The mortar: a chunky round cartoon mortar carved from warm brown wood, a thick rim, simple wood-grain curves, thick black outlines, flat saturated colours, seen from slightly above and in front.

TOP-LEFT      ROUGH:  the rice inside is a pale lumpy mass, still grainy, uneven.
TOP-RIGHT     SOFT:   the rice has become a smooth rounded white lump.
BOTTOM-LEFT   DONE:   a glossy, springy, pure white mochi dome with a soft shine on it, clearly finished.

BOTTOM-RIGHT  SPECKS: a different object — a small scatter of flying white rice-cake specks and crumbs of different sizes, about eight of them, each with a thin dark outline, spread apart from each other. It does not need to match the mortar's size.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No ground, no shadow, no base plate, no white halo, no frame, no text, no letters, no numbers, no motion lines, no steam, no exclamation marks. Nothing but the four objects.
```

### 4枚目 MOCHI_BG　お正月の庭

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A Japanese New Year garden in the morning, seen straight on. A wide flat stone-and-earth yard across the lower half, where the pounding happens. Behind it, a low wooden fence, a pine tree and a plum branch with small red flowers on one side, a stone lantern on the other, and a glimpse of a tiled roof. Along the top, soft hills with a little snow, a big warm gold sunrise sky and a few flat clouds. A thin scatter of New Year decorations at the EDGES only: a small kadomatsu, a red-and-white rope.

**Keep the whole LOWER MIDDLE of the picture plain and empty** — a horse and a mortar stand there and must stay perfectly readable. No objects, no people, no strong shadows there.

No characters, no horses, no mortars, no mallets, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/mochi/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/mochi/sheets/MOCHI_ICON.png images/icon/mochi.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/daruma/sheets/DARUMA_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ4コマは**足もと**をそろえて切る（`_art/daruma/cut.py` と同じやりかた）。
   臼3コマは**臼の下**をそろえて切る。もちの粒は別に切ってよい。
   切ったあと、位置を数字で出して確かめること

## 4. 遊びの中身（作る側へのメモ）

もちつき。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **指だけ。タップでつく、横スワイプで返す。** 十字ボタンは作らない
- **つく人と返す人を、ひとりで両方やる。** これがこのゲームの芯。
  つく → 返す → つく → 返す、を拍に合わせてくり返す
- **返している最中についたら失敗**（自分の手を叩く）。返さずにつきつづけると、
  もちが固くなって点が下がる
- **だんだん速くなる。** 3幕くらいで拍を上げる
- 臼の中のもちは、ついた回数で **ごつごつ → なめらか → つやつや** と変わる。
  **世界が動いて見えるように**、ここは必ず入れる（絵が1枚きりだとちゃっちく見える）
- 成績の境目は**実測から決める**。`_art/mochi/measure.js` を書いて、
  拍からのずれ（ミリ秒）ちがいの4段で400回まわすこと。目分量で決めない
