# Codex 一括生成指示：ゲーム「アフロななくさ」

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。**
  **鼻先を前に突き出さない。丸い顔に、小さい楕円の口もと。**
- 題字のお手本に `_art/koma/sheets/KOMA_ICON.png` と `_art/hanetsuki/sheets/HANE_ICON.png` を添付する。
- 保存先は `_art/nanakusa/sheets/`。上書きしない。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**1月7日は七草。** 春の七草を摘んで、七草がゆに入れるゲーム。
画面はたて。上から草が流れてきて、**七草だけを摘む。よく似た雑草を摘むとだめ。**
七草がそろうと、ひと椀ぶんのおかゆができあがる。

## 0. いちばん大事な作りの決まり

- **草は「当たり」と「はずれ」が、ぱっと見で見分けられてはいけない。**
  見分けがつかないと運ゲーになるが、**一目で分かると遊びにならない。**
  よく見れば違う、くらいにそろえる。葉の形と色味を近づけ、同じ描きかたで描く。
- **7つの草は、ぜんぶ同じ大きさの枠に収める。** 1つだけ大きいと、
  それだけ当たりやすくなってしまう。
- **4コマは足もとの高さをそろえる。** もちつき・かきぞめ・はねつきで3回外しかけた。
- **顔は見えるように。** 後ろ姿にしない。斜め横から、顔はこちらを向いているように。

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/nanakusa/sheets/NANA_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/nanakusa/sheets/NANA_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/nanakusa/sheets/NANA_KUSA.png` | 春の七草7つ＋枠（4x2・透過） | ― |
| 4 | `_art/nanakusa/sheets/NANA_ZATSU.png` | まぎらわしい雑草4つ＋お椀（2x2・透過） | ― |
| 5 | `_art/nanakusa/sheets/NANA_BG.png` | 野原1枚（たて長） | BG |

## 2. 個別指示

### 1枚目 NANA_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, crouching in a bright green spring field, holding up a small bundle of fresh green herbs in one hoof with a delighted open-mouthed smile, a woven bamboo basket beside her with more green leaves in it. Behind her, low green hills, a few tiny white and yellow wildflowers, and a soft blue sky with one round cloud. A steaming bowl of white rice porridge sits in the lower corner. A couple of gold sparkles.

Her face is normal, correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful open-mouthed smile. The attached character sheet (AFRO_MASTER) is the authoritative model. The snout must NOT stick out forward like a real horse's.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title exactly as these seven characters: アフロななくさ
across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large - about 88% of the circle's width - evenly spaced and perfectly legible.

The title must be exactly アフロななくさ - seven characters, no more, no fewer - and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 NANA_AFUWA　アフワ4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, two large round eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's.

If you find yourself drawing a profile with a nose sticking out, you have it wrong - turn her head more towards the viewer and flatten the face.

THE CHARACTER: AFUWA, a small cream-coloured horse standing on two legs, with a huge round dark chocolate-brown afro. Chibi proportions, big head, short body. Seen from a three-quarter view, turned slightly to the left, with her face toward the viewer so her expression is always readable. She carries a small woven bamboo basket on one arm.

THE FOUR CELLS, left to right, top row then bottom row:

1. TOP-LEFT - LOOKING. Standing upright, one hoof raised to shade her eyes, peering ahead with bright curious eyes and a small closed smile. Searching.

2. TOP-RIGHT - PICKING. Reaching forward and down with one hoof open, as if just plucking something, eyes bright and mouth open in a happy "got it" shape. Leaning forward.

3. BOTTOM-LEFT - PLEASED. Standing upright holding the basket up with both hooves, eyes squeezed into happy upward curves, big open smile. Delighted.

4. BOTTOM-RIGHT - YUCK. Recoiling slightly, both hooves up near her face, eyes wide, mouth pulled into a wavy grimace, tongue out a little. She has picked a weed by mistake. Comic dismay, not real distress.

CRITICAL LAYOUT RULES:
- All four poses must be the SAME CHARACTER at the SAME SCALE. Her head must be the same size in all four cells.
- **The ground line must be identical in all four cells.** Her feet must sit at the SAME height from the bottom of each cell. Do not let one pose float higher than another.
- Each pose must be fully inside its own quarter of the image, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere. No ground shadow, no floor, no colour wash.
```

### 3枚目 NANA_KUSA　春の七草（4x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 4x2 grid (four columns, two rows) of EIGHT cells. Seven cells hold a herb; the eighth is described at the end.

These are the seven spring herbs of Japan (春の七草), each drawn as a single small fresh sprig, seen flat from above, lying as if just picked. Thick black outlines, bold flat saturated greens, glossy sticker look, no gradients, no pots, no soil, no hands.

Reading order, left to right, top row then bottom row:

1. SERI - water dropwort: a slender stem with several small jagged-edged leaflets in a feathery spray, bright fresh green.
2. NAZUNA - shepherd's purse: a thin upright stem with tiny white flowers at the tip and small flat heart-shaped seed pods down the stem, light green.
3. GOGYO - cudweed: a soft stem with narrow furry grey-green leaves and a small cluster of tiny pale yellow flower heads at the top.
4. HAKOBERA - chickweed: a trailing stem with many small rounded pointed leaves in opposite pairs and one tiny white star flower, mid green.
5. HOTOKENOZA - nipplewort: a short stem with rounded scalloped leaves stacked in flat tiers, slightly blue-green.
6. SUZUNA - turnip: a small round white turnip root with a short purple-tinged neck and two or three broad green leaves on top.
7. SUZUSHIRO - daikon radish: a slim white tapering radish root with a few long notched green leaves on top.

8. BOTTOM-RIGHT CELL - a plain woven bamboo basket seen from above at a shallow angle, empty, light tan with a darker rim.

CRITICAL LAYOUT RULES:
- **All seven herbs must be drawn at the SAME overall scale and fill roughly the SAME amount of their cell.** Do not make one herb much larger or much bolder than the others - in the game any one of them can appear, and a herb that stands out is easier to catch, which is unfair.
- Keep all seven in the SAME green family and the SAME drawing style, so they must be told apart by leaf shape, not by colour. Only the turnip and the radish may show white roots.
- Each object must be fully inside its own cell, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere. No shadow, no ground.
```

### 4枚目 NANA_ZATSU　まぎらわしい雑草とお椀（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. Thick black outlines, bold flat saturated colours, glossy sticker look, no gradients.

The first three are ORDINARY WEEDS that must look like they belong with the seven spring herbs. They are drawn in EXACTLY the same style, the same green family, the same scale and the same flat-from-above view as the herb sheet. A player should have to look at the leaf shape to tell them apart - **they must not be obviously different at a glance, and they must not look wilted, dead, spiky or dangerous.** They are simply the wrong plant.

1. TOP-LEFT - a sprig of clover: three rounded heart-shaped leaflets on one thin stem, fresh mid green.
2. TOP-RIGHT - a sprig of dandelion greens: one stem with long deeply toothed saw-edged leaves, fresh mid green.
3. BOTTOM-LEFT - a sprig of plantain: a small rosette of broad oval leaves with strong parallel veins, and one slim upright flower spike, fresh mid green.

4. BOTTOM-RIGHT - A BOWL OF RICE PORRIDGE: a round pale celadon-green bowl, seen from slightly above and in front, filled with soft white rice porridge, with three or four small bright green herb pieces scattered on top and two curling wisps of steam rising. Warm and appetising.

CRITICAL LAYOUT RULES:
- Each object must be fully inside its own quarter, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Fill its own cell generously - do not draw tiny objects floating in a large empty square.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere. No shadow, no ground.
```

### 5枚目 NANA_BG　野原（たて長）

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536, portrait orientation. This is a single background illustration, NOT a grid.

An early spring field seen from slightly above, in the same flat, bold, thick-outlined picture-book style as the other backgrounds: a wide expanse of soft fresh green grass running up the image, drawn with gentle horizontal bands of slightly different greens and a few short grass tufts.

THE MIDDLE OF THE IMAGE MUST BE PLAIN. Herbs fall down the screen through the middle, so keep the middle 70% of the picture an even, uncluttered green field with no plants, no patterns, no objects and no strong shading. Gentle, almost flat lighting. **Above all, do not scatter small green plants across the field - they would be mistaken for the herbs the player is trying to catch.**

Decoration only around the edges:
- Across the TOP: low rounded green hills, a pale blue sky with two or three round white clouds, and one bare plum branch with a few pink blossoms reaching in from a corner.
- Down the LEFT and RIGHT edges: a narrow band of taller grass and a few tiny white and yellow wildflowers, kept close to the edge.
- Across the BOTTOM: a woven bamboo basket resting on the grass in one corner and a folded cloth in the other.

Soft New Year morning light. No people, no animals, no characters, no text anywhere.
```

## 3. 生成がおわったら（Claude がやる）

1. `_art/nanakusa/cut.py` を書いて、シートを切り出す
   - アフワ4コマは**お尻の高さで**そろえて共通の箱で切る
   - **七草7つと雑草3つは、ぜんぶ同じ箱で切る。**
     1つでも大きいと、それだけ当たりやすくなって不公平になる
   - お椀と籠はそれぞれの bbox で切る
   - 背景は `images/bg/nanakusa.webp` へ
2. `js/nanakusa-core.js` に落ちてくる草と判定を書く
3. `_art/nanakusa/measure.js` で**腕前ちがいの3人**の点を実測し、境目を決める
   - **見分けのつきにくさを数字で持つこと。**「よく見れば分かる」を
     どのくらいの時間で見分けられるか、で腕前の差を出す
4. `game/nanakusa.html` を書く。**相手がいないので強さ10段とふたりようは要らない**
5. `game.html` にカードと UNIT を足す（`data-date="2027-01-07"`）
6. `js/afro-sfx.js` に `nanakusa` の曲を足す
7. `python -I _art/tools/sitemap.py`
