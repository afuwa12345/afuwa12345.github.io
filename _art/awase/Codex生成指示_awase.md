# Codex 一括生成指示：ゲーム「アフロあわせ」（2048）

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> くずし・五目・行列と、3回つづけてアイコンだけが出てこなかった。3回とも指示書の最後に置いていて、
> 生成が途中で打ち切られると、いつもアイコンから落ちていた。だから順番を入れかえた。
パスはすべて `00_サイト本体/` からの相対パス。

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 保存先は `_art/awase/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは 2048。4x4 のマスに置かれたアフロ馬を、上下左右へすべらせて寄せる。**
**おなじ馬どうしがぶつかると合体して、1段えらい馬になる。**
**見せ場は「合体するたびに、どんどん豪華な馬になっていく」こと。**
**だから12枚は、下から上へ、ひと目で「えらくなった」と分かる順番に描いてもらうのが一番大事。**

## 0. いちばん大事な作りの決まり

スマホで1マスが **72〜80px くらい**。顔はしっかり見えるが、こまかい模様はつぶれる。

- **12枚ぜんぶ、まん丸のコマ**にする。四角いタイルにはしない
- **12枚ぜんぶ、直径を完全に同じにすること。** セルの中の置き場所も同じにすること。
  合体したときに大きさが変わると、画面じゅうが跳ねて読めなくなる
- 線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- **段があがるほど、色を強く・飾りを増やす。** 下の段は地味に、上の段は金ぴかに
- 字は入れない。数字もローマ字も書かない（数字はゲーム側で出す）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/awase/sheets/AWASE_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/awase/sheets/AWASE_T1.png` | 下の段 4コマ（2x2・透過） | MASTER, FACE |
| 3 | `_art/awase/sheets/AWASE_T2.png` | 中の段 4コマ（2x2・透過） | MASTER |
| 4 | `_art/awase/sheets/AWASE_T3.png` | 上の段 4コマ（2x2・透過） | MASTER |
| 5 | `_art/awase/sheets/AWASE_BG.png` | 盤を置く場所の下地1枚 | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の T1
3枚目 … COMMON ＋ CHARACTERS(ALL) ＋ 下の T2
4枚目 … COMMON ＋ CHARACTERS(ALL) ＋ 下の T3
5枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 2枚目 AWASE_T1　下の段（2x2・透過）

```text
Draw four ROUND GAME PIECES, each showing the face of an afro horse mascot seen from the front, filling a perfect circle. These are the lowest four ranks in a merging puzzle, so they must look plain and humble — they get fancier in the other sheets.

ALL FOUR MUST BE EXACTLY THE SAME DIAMETER and sit in exactly the same place in their cell, so they can replace one another without anything jumping.

TOP-LEFT     T_2:  AFUWA, cream face, small plain brown afro. Sleepy half-closed eyes. The humblest one.
TOP-RIGHT    T_4:  BURUMA, white face, small sky-blue afro. Cheeky grin.
BOTTOM-LEFT  T_8:  CHAFUWA, tan face, small orange-brown afro. Soft and round, gentle smile.
BOTTOM-RIGHT T_16: GINMA, pale face, small silver-grey afro. Calm, eyes open.

Thick dark outlines, flat colours, no gradients, no gloss, no drop shadow. Transparent background (PNG alpha). Nothing but the four round pieces.
```

### 3枚目 AWASE_T2　中の段（2x2・透過）

```text
Draw four ROUND GAME PIECES in the same style and EXACTLY the same diameter and position as the attached lower-rank sheet. These are the middle four ranks of a merging puzzle, so each is clearly grander than the last: bigger hair, brighter colours, one small accessory each.

TOP-LEFT     T_32:  an afro horse with a big bright red afro and a yellow headband.
TOP-RIGHT    T_64:  an afro horse with a huge purple afro and round black sunglasses.
BOTTOM-LEFT  T_128: an afro horse with an enormous green afro and a single white flower tucked in it.
BOTTOM-RIGHT T_256: an afro horse with a towering hot-pink afro and a thin gold chain necklace.

The face underneath is the same simple horse face every time — only the hair, colour and the one accessory change. Each looks a little prouder than the one before.

Thick dark outlines, flat colours, no gradients, no drop shadow. Transparent background (PNG alpha). Nothing but the four round pieces.
```

### 4枚目 AWASE_T3　上の段（2x2・透過）

```text
Draw four ROUND GAME PIECES in the same style and EXACTLY the same diameter and position as the attached lower-rank sheets. These are the four highest ranks of a merging puzzle — the rewards — so they must look spectacular, like trophies.

TOP-LEFT     T_512:  an afro horse with a gleaming metallic GOLD afro and a tiny gold crown sitting on top.
TOP-RIGHT    T_1024: an afro horse with a RAINBOW afro in clean flat bands of colour, and three sparkle stars around the head.
BOTTOM-LEFT  T_2048: an afro horse with a blazing FLAME afro in flat orange, yellow and white, eyes bright and determined. The big one everybody is aiming for.
BOTTOM-RIGHT T_4096: an afro horse with a deep starry NIGHT-SKY afro — dark indigo with small yellow stars in it — and a thin gold halo ring above the head. Serene, almost holy.

Thick dark outlines, flat colours, no soft gradients, no drop shadow. Keep them readable at 72 pixels: big shapes, few details. Transparent background (PNG alpha). Nothing but the four round pieces.
```

### 5枚目 AWASE_BG　盤を置く場所の下地

```text
A wide background scene, 1536x1024, no transparency. This is what a square game board is placed on top of, so it is furniture, not a landscape.

A warm sunlit wooden table seen from almost directly above: honey-coloured planks running left to right, a soft shadow at the edges, and in the corners a few small homely things far from the middle — a folded checked cloth in one corner, a small green plant in another. Morning light from the upper left.

**Keep the MIDDLE of the image calm and almost empty** — the board and the pieces are drawn on top of it, so nothing busy, no large objects, no text, no characters, no strong patterns. Warm and inviting, like a table you would sit down at.

Same soft flat cartoon style as the attached background reference.
```

### 1枚目 AWASE_ICON　丸バッジ（題字つき）

```text
Inside the circular badge: a 2x2 cluster of round afro-horse game pieces on a warm wooden board — two plain ones at the bottom, a gold-crowned one and a flame-haired one at the top — with the two top ones merging in a burst of yellow light and sparkles between them. Bright, punchy, celebratory.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロあわせ」 across the bottom of the badge, exactly as described in COMMON_ICON — heavy rounded gothic, solid bright yellow fill with no gradient, a thick black outline with a thick white outer outline around that, on a gentle upward arc, OVERLAPPING the lower edge of the circle and sticking out slightly past it. About 80% of the circle's width.

**The title is required and it is the whole point of this image.** Spell it EXACTLY 「アフロあわせ」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again. The reference badges `RACE_ICON_v4.png` and `MORI_ICON_v2.png` show exactly the title style that works — attach them and match them.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 5枚を `_art/awase/sheets/` に置いて**コミット・push する**。
   push しないとクラウドのルーティンからは見えない（11/29 はこれで、せっかくの絵が使われなかった）
2. アイコンは `python _art/tools/icon.py _art/awase/sheets/AWASE_ICON.png images/icon/awase.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/race/sheets/RACE_ICON_v4.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは作る側（ルーティンか Claude）がやる。
   **コマ12枚は `split4.py` ではなく、`_art/gyoretsu/cut.py` のやりかたで切ること。**
   1枚ずつ余白を詰めると、段ごとに大きさが変わって、合体のたびに画面が跳ねる。
   セルの中の決まった1点を中心に、おなじ大きさの正方形で切る
