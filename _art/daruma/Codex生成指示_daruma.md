# Codex 一括生成指示：ゲーム「アフロだるま」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/tobashi/sheets/TOBASHI_ICON.png` と `_art/odori/sheets/ODORI_ICON.png` を添付する。
- 保存先は `_art/daruma/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「だるまさんがころんだ」。** 画面の下にいるアフワは、**指で押している間だけ**歩く。
畑の向こうに立っている**かかし**が、ときどき振りむく。振りむいた瞬間に動いていたら、
うしろへ戻される。かかしが背を向けている間に進んで、いちばん上のゴールまで行く。

## 0. いちばん大事な作りの決まり

スマホの画面で、アフワは **110px 四方くらい**。かかしは **150px くらい**（上のほうに立つ）。

- **「あぶない」の合図は code で出す。**（かかしの肩がぴくっと動く、画面のふちが赤く光る）
  絵のほうには描かない
- かかしの3コマ（背中・振りむきかけ・こちら向き）は**同じ大きさ・同じ立ち位置**で描く。
  入れかわるのは向きだけ。足の位置が動くと、かかしが歩いているように見えてしまう
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/daruma/sheets/DARUMA_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/daruma/sheets/DARUMA_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/daruma/sheets/DARUMA_KAKASHI.png` | かかし3コマ＋ゴールの旗（2x2・透過） | ― |
| 4 | `_art/daruma/sheets/DARUMA_BG.png` | 夕方の畑の一本道1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ 下の KAKASHI（アフワは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 DARUMA_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm orange outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: a carrot farm path at golden hour. In the FOREGROUND lower left, AFUWA the cream afro horse with the dark chocolate-brown afro is frozen mid-step on one leg, both front hooves held up stiffly, eyes wide, holding her breath, trying very hard not to move. In the BACKGROUND upper right stands a cartoon scarecrow on a pole — a round straw-hat head with a stitched face and two glaring black eyes — turned to face the viewer, with two small white glint marks beside its eyes. A dirt path runs from Afuwa up to the scarecrow between rows of green carrot tops. Warm orange evening sky.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロだるま」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 86% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロだるま」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 DARUMA_AFUWA　アフワ4コマ（2x2・透過）

**4コマは入れかわって使う。** 歩く1→歩く2→止まる→見つかる、の順に出る。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All four cells show AFUWA seen FROM BEHIND or three-quarters from behind, walking AWAY from the viewer up a path: a chibi afro horse, cream / pale ivory body, dark chocolate-brown afro, short tuft tail. Whole body in frame, nothing cut off. Her enormous afro is the main shape we see.

**THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, with the hooves at the SAME HEIGHT in every cell.** These four swap from one to the next during play, so a change in size or foot height makes her jump.

Reading left to right, top row then bottom row:
1. WALK_A: mid stride, left hind leg forward, right hind leg back, body leaning slightly forward, afro bouncing to the left.
2. WALK_B: the opposite stride, right hind leg forward, left hind leg back, afro bouncing to the right.
3. STOP:   frozen stiff mid-step, one hind leg still lifted in the air, both front hooves clamped to her sides, the whole body rigid and squashed down a little, holding her breath.
4. CAUGHT: caught moving — she has whipped her head round to look back over her shoulder at the viewer, eyes huge white circles of shock, mouth a small open O, afro flying, one small sweat drop.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no speed lines, no text, no letters, no numbers. Nothing but the four horses.
```

### 3枚目 DARUMA_KAKASHI　かかし3コマ＋ゴールの旗（2x2・透過）

**上の3つは同じ大きさ・同じ立ち位置で。** 入れかわるのは向きだけ。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No horses.

TOP-LEFT, TOP-RIGHT and BOTTOM-LEFT are THREE poses of THE SAME ONE scarecrow, drawn at EXACTLY the same size, with the bottom of its pole at exactly the same height in all three cells. Only the facing changes. The scarecrow: a friendly cartoon scarecrow standing on a single wooden pole, a round head made of a straw hat over a stitched burlap face, two round black button eyes, a stitched mouth, a patched orange-and-brown shirt with straw sticking out of the sleeves, thick black outlines, flat saturated colours.

TOP-LEFT      BACK:  seen from directly behind. We see the back of the straw hat and the back of the shirt. No face at all.
TOP-RIGHT     TURN:  seen from the side, caught halfway through turning around, hat brim tilted, one button eye just coming into view at the edge of the face.
BOTTOM-LEFT   FACE:  seen from the front, facing the viewer straight on, both button eyes wide and staring, a hard glaring look, the stitched mouth a flat line.

BOTTOM-RIGHT  GOAL: a different object — a cartoon goal marker: a short wooden post with a bright red triangular pennant flag, a few green carrot tops at its base. It does not need to match the scarecrow's size.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No ground, no shadow, no base plate, no white halo, no frame, no text, no letters, no numbers, no motion lines, no glint marks, no exclamation marks. Nothing but the four objects.
```

### 4枚目 DARUMA_BG　夕方の畑の一本道

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A carrot farm at golden hour, seen from behind a walker. A pale dirt path runs from the BOTTOM CENTRE of the picture straight up and slightly narrowing into the distance, ending near the TOP of the picture at a low wooden gate. On both sides of the path, flat rows of brown tilled soil with green carrot tops, and a low wooden fence further out. Along the horizon near the top, soft hills, a windmill silhouette and a big warm orange evening sky with a low sun and a few flat clouds.

**Keep the PATH ITSELF clean and empty from bottom to top** — the horse walks up it and a scarecrow stands beside it, and both must stay perfectly readable. No objects, no people, no scarecrow, no strong shadows on the path.

No characters, no scarecrow, no flags, no arrows, no grid, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/daruma/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/daruma/sheets/DARUMA_ICON.png images/icon/daruma.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/tobashi/sheets/TOBASHI_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ4コマは**足もと**をそろえて切る（地面を歩くので。`_art/odori/cut.py` と同じやりかた）。
   かかし3コマは**棒の下**をそろえて切る。ゴールの旗は別に切ってよい。
   切ったあと、位置を数字で出して確かめること

## 4. 遊びの中身（作る側へのメモ）

だるまさんがころんだ。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **そうさは指1本。押している間だけ歩く。放すと止まる。** それだけ。
  十字ボタンもボタンも付けない。画面のどこを押してもいい
- **かかしが振りむいた瞬間に動いていたら、うしろへ戻される**（ふりだしには戻さない。
  少し戻すだけ。ふりだしに戻すと、もう一度やる気が消える）
- **振りむく前に合図を出す。** かかしの肩がぴくっと動く、画面のふちが光る、音が1つ鳴る。
  合図から振りむくまでの間（ま）を、だんだん短くしていく。
  **合図なしで振りむかせない。**見えない風と同じで、ただの理不尽になる
- **間（ま）はばらつかせる。** いつも同じ秒数だと、数を数えるだけのゲームになる
- **ゴールまでの時間で点を出す。** 速いほど高い。戻されたぶんは時間の損として効く
- 相手はいないので強さの実測は要らないが、**成績の境目は実測から決める**。
  `_art/daruma/measure.js` を書いて、**指を放す反応の遅さ**を腕前3段にしてまわし
  （たとえば 反応 420ms ／ 260ms ／ 170ms、ばらつき付き）、点の中央値から境目を決めること。
  勘で決めない。歩く速さ・間の長さ・戻される距離は `js/daruma-core.js` に置いて、
  **ゲームと実測が同じファイルを読む**こと（めいろ・ばくだん・おどり・とばしと同じ）
- **世界の大きさは、画面に出したい物の大きさから逆算して決める。**
  とばしで 1000x1500 にして的が33pxになり、作りなおした
