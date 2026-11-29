# Codex 一括生成指示：ゲーム「アフロ行列」（スネーク）

> **残っているのは5枚目（GYORETSU_ICON）だけ。**（2026-11-30 時点）
> 1〜4枚目は 11/29 に出してもらって、もう切って本番に入っている。ゲームも出した。
> アイコンだけ、つなぎとして本物の絵を組み合わせた題字なしの丸バッジが入っている。
> 下の5枚目を描いてもらって、
> `python _art/tools/icon.py _art/gyoretsu/sheets/GYORETSU_ICON.png images/icon/gyoretsu.webp`
> で差しかえること。

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 保存先は `_art/gyoretsu/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームはスネーク。アフワが走り、ニンジンを食べるたびに、うしろにアフロ馬が1頭ずつ
つながって行列が長くなる。自分の行列にぶつかると終わり。**
**見せ場は「どんどん長くなる行列」なので、先頭と、うしろにつながる体を、**
**上から見た同じ大きさ・同じ向きで描いてもらうのが一番大事。**

## 0. いちばん大事な作りの決まり

スマホで1マスが **22〜26px くらい**にしかならない。細かい描き込みは全部つぶれる。

- **真上から見た絵**にする。横から見た絵だと、曲がったときにつながらない
- 線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 顔は入れるが、**目と口だけ**。鼻・ほっぺ・まつげは省く
- **4つのセルで、体の直径を完全に同じにすること。**
  そろっていないと、行列がつながらずガタガタになる
- 1枚目と2枚目は**同じ大きさ・同じ中心**で描く。先頭と体が入れかわっても段差が出ないように

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/gyoretsu/sheets/GYORETSU_HEAD.png` | 先頭のアフワ4方向（2x2・透過） | MASTER, FACE |
| 2 | `_art/gyoretsu/sheets/GYORETSU_BODY.png` | うしろにつながる4頭（2x2・透過） | MASTER |
| 3 | `_art/gyoretsu/sheets/GYORETSU_ITEM.png` | 拾うもの4種（2x2・透過） | — |
| 4 | `_art/gyoretsu/sheets/GYORETSU_BG.png` | 走る場所の下地1枚 | BG |
| 5 | `_art/gyoretsu/sheets/GYORETSU_ICON.png` | アイコン1枚 | ICON, MASTER |

1枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の HEAD
2枚目 … COMMON ＋ CHARACTERS(ALL) ＋ 下の BODY
3枚目 … COMMON ＋ 下の ITEM（キャラは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）
5枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON

## 2. 個別指示

### 1枚目 GYORETSU_HEAD　先頭のアフワ4方向（2x2・透過）

```text
Draw the SAME afro horse mascot AFUWA four times, seen from DIRECTLY ABOVE (top-down, bird's eye view), facing four different directions. This is the head of a snake-like line of horses in a game, so it must read clearly as "the one in front, looking this way".

From above you mainly see the big round brown afro, with the muzzle and two eyes poking out towards the direction it faces, and two small front hooves. Keep it simple and chunky.

ALL FOUR MUST BE EXACTLY THE SAME DIAMETER and sit in exactly the same place in their cell, so they can be swapped without anything jumping.

TOP-LEFT     HEAD_RIGHT: facing RIGHT (muzzle and eyes towards the right edge).
TOP-RIGHT    HEAD_UP:    the SAME horse facing UP (muzzle and eyes towards the top edge).
BOTTOM-LEFT  HEAD_LEFT:  the SAME horse facing LEFT.
BOTTOM-RIGHT HEAD_DOWN:  the SAME horse facing DOWN (towards the viewer, so you see the face best here).

Thick dark outlines, flat colours, no gradients, no gloss, no drop shadow. Afuwa's eyes are big and a little worried, mouth small. Transparent background (PNG alpha). Nothing but the four horses.
```

### 2枚目 GYORETSU_BODY　うしろにつながる4頭（2x2・透過）

```text
Draw four DIFFERENT afro horse mascots seen from DIRECTLY ABOVE (top-down, bird's eye view), each curled into a round ball shape so they can be chained one behind another in a line. These are the followers in the line, not the leader, so they are simpler than the leader: mostly just the round afro seen from above, with a tiny muzzle and two small closed-looking eyes.

ALL FOUR MUST BE EXACTLY THE SAME DIAMETER as each other AND the same diameter as the leader in the other sheet, and sit in exactly the same place in their cell.

TOP-LEFT     BODY_BURUMA:  bright sky-blue afro, white body. Cheeky.
TOP-RIGHT    BODY_CHAFUWA: orange-brown afro, tan body. Soft and round.
BOTTOM-LEFT  BODY_KURO:    very dark charcoal afro, dark grey body. A bit grumpy.
BOTTOM-RIGHT BODY_GINMA:   pale silver-grey afro, white-grey body. Calm.

Thick dark outlines, flat colours, no gradients, no drop shadow. Transparent background (PNG alpha). Nothing but the four horses.
```

### 3枚目 GYORETSU_ITEM　拾うもの4種（2x2・透過）

```text
Draw four GAME PICKUP ITEMS seen from directly above, in the same thick-outline flat-colour cartoon style, each the same size and in the same place in its cell. No characters.

TOP-LEFT     ITEM_CARROT: a plump orange carrot with bright green leafy top, lying flat. This is the normal pickup, so it must be instantly readable at 24 pixels.
TOP-RIGHT    ITEM_APPLE:  a shiny red apple with a short brown stalk and one green leaf. The bonus pickup.
BOTTOM-LEFT  ITEM_STAR:   a fat five-pointed golden star with a thick dark outline and four short sparkle lines around it. The rare pickup.
BOTTOM-RIGHT ITEM_ROCK:   a chunky grey boulder with a few darker cracks, clearly an obstacle and clearly NOT food — cold grey, no warm colours at all.

Thick dark outlines, flat colours, no gradients, no drop shadow. Transparent background (PNG alpha). Nothing but the four items.
```

### 4枚目 GYORETSU_BG　走る場所の下地

```text
A wide background scene, 1536x1024, no transparency. This is the floor a game is played on top of, seen from DIRECTLY ABOVE (top-down).

A green racecourse turf seen from straight above on a bright early morning: mown grass in very subtle alternating light and dark stripes running left to right, a few scattered darker tufts, and a pale sandy running rail along the very top and bottom edges. Soft morning light, long faint shadows from the rails.

**Keep the MIDDLE of the image calm and almost empty** — the game's grid and horses are drawn on top of it, so nothing busy, no large objects, no text, no characters, no strong patterns that would fight with the horses. It should read as a pleasant empty field.

Same soft flat cartoon style as the attached background reference.
```

### 5枚目 GYORETSU_ICON　丸バッジ（題字つき）

```text
Inside the circular badge: AFUWA the brown afro horse running towards the viewer with a happy determined face, and behind it a LONG CURVING LINE of other afro horses — blue, orange-brown, charcoal, silver — trailing away into the distance like a train, getting smaller as they go. A big orange carrot floats in front of Afuwa with a few sparkle lines. Bright green turf under them. Bright and punchy.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロ行列」 across the bottom of the badge, exactly as described in COMMON_ICON — heavy rounded gothic, yellow fill, thick black outline with a white outer outline, on a gentle upward arc. Spell it exactly, and put no other text anywhere in the image.

**The title text is required.** The last two icons came back with no title on them at all. Before you say this one is finished, look at the image and check that the five characters 「アフロ行列」 are actually there and spelled right. If they are missing or wrong, generate it again.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 5枚を `_art/gyoretsu/sheets/` に置いて**コミット・push する**。
   push しないとクラウドのルーティンからは見えない（11/29 はこれで、せっかくの絵が使われなかった）
2. アイコンは `python _art/tools/icon.py _art/gyoretsu/sheets/GYORETSU_ICON.png images/icon/gyoretsu.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/race/sheets/RACE_ICON_v4.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは作る側（ルーティンか Claude）がやる。
   **先頭と体は、`split4.py` ではなく `_art/gomoku/cut.py` のやりかたで切ること。**
   1枚ずつ余白を詰めると、4方向で大きさが変わって行列がつながらない。
   いちばん大きなかたまりの重心を中心に、おなじ大きさの正方形で切る
