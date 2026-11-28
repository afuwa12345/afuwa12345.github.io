# Codex 生成指示：アイコンの題字やりなおし（kuzushi・gomoku）

この2枚は、題字なしで出てきたあと、code であとから帯を貼っていた。
**「ダサすぎる」と言われたので（2026-11-29）、題字ごと描きなおす。**
帯を貼る道具（`_art/tools/badge.py`）はもう消してある。題字は必ず絵と一緒に描くこと。

- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。**
- 保存先は下の表のとおり。**上書きせず、`_v2` として新しく保存する。**
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

| 保存先 | 題字 | もとの絵 |
|---|---|---|
| `_art/kuzushi/sheets/KUZUSHI_ICON_v2.png` | アフロくずし | `_art/kuzushi/sheets/KUZUSHI_ICON.png` |
| `_art/gomoku/sheets/GOMOKU_ICON_v2.png` | アフロ五目ならべ | `_art/gomoku/sheets/GOMOKU_ICON.png` |

## 0. いちばん大事：題字のお手本を見ること

**うまくいった実物が2枚ある。これを必ず添付して、そっくりに描かせること。**

- `_art/race/sheets/RACE_ICON_v4.png`（アフロ追い比べ）
- `_art/mori/sheets/MORI_ICON_v2.png`（アフロ盛り）

この2枚の題字の特徴 —— **これが正解**:

- **濃い黄色のベタ塗り**。グラデーションは無い
- 太い**黒のフチ**、そのさらに外に太い**白のフチ**。2重になっている
- 丸ゴシックの、ずんぐりした太い字
- ゆるい**上向きのアーチ**に並ぶ
- **丸の下のふちに重なって、少し外にはみ出す**。丸の中に収めない
- 字が大きい。横幅は丸の直径の8割くらいある

やってはいけないこと:
- 帯・リボン・プレートの上に字を置く（あとから貼ったように見える）
- 白や灰色の字（薄くて読めない）
- 丸の内がわに小さく収める

## 1. KUZUSHI_ICON_v2　アフロくずし

もとの `KUZUSHI_ICON.png` の中身（夜空、4色のブロック、まんなかで割れている赤いブロック、
下のバー、落ちてくるアフワの玉）はそのまま気に入っている。**絵はほぼ同じで、題字だけ足す。**

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

Redraw the attached breakout-game badge, keeping its scene almost exactly as it is: a round game-icon badge with a bright blue outer ring and a thick white rim, a deep blue night sky inside, a row of coloured blocks with afro-horse faces on them across the top, one red block shattering in the middle with a yellow impact burst, a small cream afro-horse ball below it, and a wooden paddle bar near the bottom. Thick black outlines, bold saturated colours, glossy sticker look.

Leave the bottom of the circle a little clearer than the original, because the title goes there.

TITLE: write the Japanese title 「アフロくずし」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 80% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロくずし」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). Nothing cut off at the canvas edge.
```

## 2. GOMOKU_ICON_v2　アフロ五目ならべ

もとの `GOMOKU_ICON.png`（木の盤、ななめに5つ並んで光っているアフワの石、
わきに負けているブルマの石2つ）もそのまま気に入っている。**題字だけ足す。**

題字が8文字と長いので、**字がつぶれないよう、絵のほうを少し上に寄せて、下をあけること。**

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

Redraw the attached gomoku badge, keeping its scene: a round game-icon badge with a bright blue outer ring and a thick white rim, a warm honey-coloured wooden board with a dark grid inside it, five cream stones with brown afro rings and happy faces lined up diagonally and all glowing with a golden halo and sparkles, and two white-and-sky-blue afro stones off to the side looking beaten. Thick black outlines, bold saturated colours, glossy sticker look.

**Shift the whole board scene UP a little compared to the original, and leave the bottom third of the circle calmer**, because the title here is long and needs the room.

TITLE: write the Japanese title 「アフロ五目ならべ」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The eight characters must fill about 85% of the circle's width, be evenly spaced, and stay perfectly legible — it is fine for the title to be wider than the circle.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロ五目ならべ」 — eight characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). Nothing cut off at the canvas edge.
```

---

## 3. 絵が出てきたあと

```
python _art/tools/icon.py _art/kuzushi/sheets/KUZUSHI_ICON_v2.png images/icon/kuzushi.webp
python _art/tools/icon.py _art/gomoku/sheets/GOMOKU_ICON_v2.png  images/icon/gomoku.webp
```

`icon.py` がやるのは「まわりのあきを詰める・横320pxにする・webpにする」だけ。
**字は乗せない。** 乗せる道具はもう無い。
