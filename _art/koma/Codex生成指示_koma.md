# Codex 一括生成指示：ゲーム「アフロこままわし」

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。**
  **鼻先を前に突き出さない。丸い顔に、小さい楕円の口もと。**
- 題字のお手本に `_art/hanetsuki/sheets/HANE_ICON.png` と `_art/kakizome/sheets/KAKI_ICON.png` を添付する。
- 保存先は `_art/koma/sheets/`。上書きしない。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「こままわし」。** アフワが独楽をまわして、どれだけ長くまわし続けられるかを競う。
画面はたて。まるい盤の上で独楽がまわり、だんだん外へ寄っていくのを指で中へ押しもどす。
**相手は出てこない。ひとりで遊ぶゲーム。**

## 0. いちばん大事な作りの決まり

- **4コマは足もとの高さをそろえる。** もちつき・かきぞめ・はねつきで3回つづけてここを外しかけている。
  `cut.py` は お尻の高さで4コマを合わせるので、**足の位置がばらばらだと背の高さが揃わない。**
- **独楽は真上やや手前から見た角度で描く。** 盤を見おろす画面なので、真横から描くと乗らない。
  4コマとも**同じ大きさ・同じ角度**で、傾きだけを変えること。
- **顔は見えるように。** 後ろ姿にしない。斜め横から、顔はこちらを向いているように。
- アフワが持つ独楽とひもは、独楽シートの独楽と**同じ形・同じ色**にすること。

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/koma/sheets/KOMA_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/koma/sheets/KOMA_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/koma/sheets/KOMA_TOP.png` | 独楽4つ（2x2・透過） | ― |
| 4 | `_art/koma/sheets/KOMA_ITEM.png` | 小物4つ（2x2・透過） | ― |
| 5 | `_art/koma/sheets/KOMA_BG.png` | 板の間1枚（たて長） | BG |

## 2. 個別指示

### 1枚目 KOMA_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, crouching low on two legs, one hoof just released a spinning top (koma) onto the ground, the winding string still trailing from her other hoof. Her mouth is open in an excited shout, eyes bright and wide. The wooden spinning top is below and in front of her, tilted and spinning fast, drawn with curved white speed arcs around it and a small puff of dust at its tip. The top is a classic Japanese wooden koma: a squat cone with a metal tip, painted in concentric rings of red, cream and dark blue. Behind her, a warm wooden floor and a paper shoji screen. A couple of gold sparkles.

Her face is normal, correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful open-mouthed smile. The attached character sheet (AFRO_MASTER) is the authoritative model. The snout must NOT stick out forward like a real horse's.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title exactly as these eight characters: アフロこままわし
across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The characters must be large - about 90% of the circle's width - evenly spaced and perfectly legible.

The title must be exactly アフロこままわし - eight characters, no more, no fewer - and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 KOMA_AFUWA　アフワ4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, two large round eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's.

THE CHARACTER: AFUWA, a small cream-coloured horse standing on two legs, with a huge round dark chocolate-brown afro. Chibi proportions, big head, short body. Seen from a three-quarter view, turned slightly to the left, with her face toward the viewer so her expression is always readable. She wears nothing special - she is just herself.

THE FOUR CELLS, left to right, top row then bottom row:

1. TOP-LEFT - WINDING. Standing upright, holding a squat wooden spinning top in one hoof and winding a red string around it with the other. Looking down at her hooves, tongue poking out in concentration, brow furrowed slightly. Calm, careful.

2. TOP-RIGHT - THROWING. Crouched low, one arm sweeping forward and down in a big throwing motion, the red string snapping out behind. Mouth wide open in a shout, eyes squeezed with effort. Dynamic, leaning forward.

3. BOTTOM-LEFT - WATCHING. Standing upright, both hooves clasped together in front of her chest, leaning forward slightly, watching something on the ground below with wide hopeful eyes and a small open-mouthed smile. Tense, excited.

4. BOTTOM-RIGHT - DISAPPOINTED. Slumped, shoulders dropped, both arms hanging loose, head tipped forward, eyes closed into downward curves, mouth a small flat wobble. A single small sweat-drop by her head. Deflated but cute, not sad enough to be upsetting.

CRITICAL LAYOUT RULES:
- All four poses must be the SAME CHARACTER at the SAME SCALE. Her head must be the same size in all four cells.
- **The ground line must be identical in all four cells.** Her feet (or her lowest point when crouching) must sit at the SAME height from the bottom of each cell. Do not let one pose float higher than another.
- Each pose must be fully inside its own quarter of the image, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere, including between and behind the characters. No ground shadow, no floor, no colour wash.
```

### 3枚目 KOMA_TOP　独楽4つ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects.

All four are THE SAME wooden Japanese spinning top (koma) in four different states. It is a squat cone: a wide flat-ish top surface painted in concentric rings of deep red, cream and dark navy, tapering down to a short polished metal tip. Thick black outlines, bold flat saturated colours, glossy sticker look, no gradients.

Seen from slightly ABOVE and in front - a three-quarter overhead view, so you can see both the painted top surface and a little of the side. This is important: the game looks down at the floor.

THE FOUR CELLS, left to right, top row then bottom row:

1. TOP-LEFT - STILL. The top standing upright and motionless, perfectly vertical, resting on its tip. Crisp and clean, no motion lines.

2. TOP-RIGHT - SPINNING FAST. The same top, upright, with the painted rings blurred into smooth bands of colour, three or four curved white speed arcs around its middle, and a small white puff of dust at the tip. It should read as spinning hard.

3. BOTTOM-LEFT - WOBBLING. The same top leaning over to one side at about 25 degrees, one curved white arc trailing it, the rings only slightly blurred, and a small wobble line under the tip. It should read as about to fall.

4. BOTTOM-RIGHT - GOLDEN. The same shape, but entirely polished gold with bright highlights and darker gold rings, upright and spinning, with white speed arcs and several gold sparkles around it. The special version.

CRITICAL LAYOUT RULES:
- All four must be the SAME top at the SAME SCALE and the SAME viewing angle. Only the lean and the motion change.
- Each object must be fully inside its own quarter, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere. No shadow, no floor.
```

### 4枚目 KOMA_ITEM　小物4つ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. Thick black outlines, bold flat saturated colours, glossy sticker look, no gradients.

THE FOUR CELLS, left to right, top row then bottom row:

1. TOP-LEFT - GOLD RING. A flat golden hoop lying on the ground, drawn as a squashed ellipse seen from above at a shallow angle, thick and bright, with a few gold sparkles around it. It is a target the player steers the top through.

2. TOP-RIGHT - RING OF DUST. A ring-shaped puff of pale grey-white dust, drawn as a squashed ellipse seen from above, soft and billowy with rounded lobes, slightly transparent at the edges. Used where the top scrapes the floor.

3. BOTTOM-LEFT - SPARK BURST. A bright burst for the moment the top is nudged: a chunky eight-pointed star of warm yellow with a white centre and a thin black outline, with three or four short motion dashes flying off it.

4. BOTTOM-RIGHT - RED STRING. A length of red winding cord, coiled into a loose open spiral with one end trailing free and a small wooden toggle on that end. Seen flat, from above.

CRITICAL LAYOUT RULES:
- Each object must be fully inside its own quarter, with clear empty space around it. Nothing may touch or cross into a neighbouring cell.
- Fill its own cell generously - do not draw tiny objects floating in a large empty square.
- Do NOT draw the grid lines, frames, borders, numbers, labels or any text.
- BACKGROUND: fully transparent (PNG alpha) everywhere. No shadow, no floor.
```

### 5枚目 KOMA_BG　板の間（たて長）

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536, portrait orientation. This is a single background illustration, NOT a grid.

A traditional Japanese room floor seen from above and slightly in front, in the same flat, bold, thick-outlined picture-book style as the other backgrounds: a wide expanse of warm honey-coloured wooden floorboards running up the image, their seams drawn as clean dark lines converging very gently toward the top.

THE MIDDLE OF THE IMAGE MUST BE PLAIN. The spinning top moves around the centre, so keep the middle 70% of the picture an even, uncluttered wooden floor with no furniture, no patterns, no objects and no strong shading. Gentle, almost flat lighting.

Decoration only around the edges:
- Across the TOP: a pale cream paper shoji screen with a dark lattice, and below it a low step up to it. A small potted pine in one corner.
- Down the LEFT and RIGHT edges: a narrow dark wooden threshold beam, and on one side a folded cushion and a stacked pair of tangerines on a tray.
- Across the BOTTOM: the near edge of the floor and a strip of dark shadow, with a coiled red string and a small cloth bag resting there.

Warm New Year daylight. No people, no animals, no characters, no text anywhere.
```

## 3. 生成がおわったら（Claude がやる）

1. `_art/koma/cut.py` を書いて、シートを切り出す
   - アフワ4コマは**お尻の高さで**そろえて共通の箱で切る
   - 独楽4つは**同じ箱**で切る（傾きだけが違うので、個別bboxだと大きさがズレる）
   - 小物4つはそれぞれの bbox で切る
   - 背景は `images/bg/koma.webp` へ
2. `js/koma-core.js` に回転と移動を書く（ページと `measure.js` が同じものを読む）
3. `_art/koma/measure.js` で**腕前ちがいの3人**の点を実測し、そこから成績の境目を決める
4. `game/koma.html` を書く。**相手がいないので、強さ10段とふたりようは要らない**
5. `game.html` にカードと UNIT を足す（`data-date="2027-01-06"`）
6. `js/afro-sfx.js` に `koma` の曲を足す
7. `python -I _art/tools/sitemap.py`
