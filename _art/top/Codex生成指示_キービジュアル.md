# Codex 一括生成指示：トップのキービジュアル（題字を絵の中に描く）

下の「生成リスト」の3枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

- 共通ブロック（COMMON / CHARACTERS）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 1・2枚目は **`images/logo.webp` も必ず添付する。** 題字の書体をあれに合わせるため。
- 保存先は `_art/top/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

## ねらい

ねこあつめ・星のカービィ・ウマ娘の公式サイトを見てきた結果、どこも
**トップの一番上が「1枚の絵」で、題字がその絵の中に描き込まれている。**
ロゴをグラデーションの上に置いているサイトは1つもなかった。

いまのアフロ馬サイトは、緑のグラデーションの上にロゴ画像が乗っているだけ。
だから「ふつうの情報サイト」に見える。**それをやめて、1枚絵にする。**

これはサイトの顔になる絵。いちばん力を入れるところ。

---

## 1. 生成リスト

| 順 | 保存先 | サイズ | 中身 |
|---|---|---|---|
| 1 | `_art/top/sheets/TOP_KV_SP.png` | 1024x1536（たて） | スマホ用キービジュアル |
| 2 | `_art/top/sheets/TOP_KV_PC.png` | 1536x1024（よこ） | パソコン用キービジュアル |
| 3 | `_art/top/sheets/TOP_PATTERN.png` | 1024x1024 | 背景にしきつめる柄（継ぎ目なし） |

1・2枚目 … COMMON の STYLE と CHARACTERS（ALL ＋ 6キャラ全部）＋ 下の個別指示
3枚目 … 下の個別指示だけ

---

## 2. 個別指示

### 1枚目 TOP_KV_SP　スマホ用キービジュアル（たて）

スマホで見たときに画面の上半分を全部うめる絵。これが一番だいじ。

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (portrait), no transparency. This is a single illustrated key visual, NOT a grid.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model for the characters and overrides anything written below. Copy the character design EXACTLY: the same round flat face, the same small oval muzzle inside the lower face, the same enormous afro, the same body proportions, the same colours, the same thick line weight. Do NOT invent new characters and do NOT redesign them. Do NOT copy the sheet's text, labels or layout.
The second attached image (the round red logo badge) is the authoritative model for the LETTERING STYLE ONLY. Do not draw the badge itself.

WHAT THIS IS: the main key visual at the top of a cute Japanese character website. It must feel like a poster: bold, colourful, packed, instantly readable on a phone.

SCENE: All SIX afro horse mascots charging toward the viewer together, in a tight joyful group, running on their TWO legs like cartoon mascots, NOT on four legs. They are bursting out of the picture toward the camera: the ones in front are bigger and lower, the ones behind are smaller and higher, so the group makes a lively triangle. Big strides, afros and tails streaming back, arms swinging, dust puffs under the hooves, a few bold speed lines. Every face is clearly visible and full of character.

CHARACTERS AND PLACEMENT:
- AFUWA is the hero: biggest, dead centre at the FRONT, in the lower half, running straight at the viewer with a determined face.
- BURUMA and CHAFUWA flank AFUWA, slightly behind and to each side.
- KUROFUWA, GINMA and YANCHA fill the row behind them, smaller.
Keep every character whole: the complete afro, both arms, both legs, the tail and the hooves. Nothing cut off by the edges.

TITLE, DRAWN INTO THE PICTURE (this is required, not optional):
Across the TOP THIRD of the image, draw the words
AFRO HORSE
as one big hand-drawn logotype, on two lines, enormous and centred, filling most of the width. Match the attached logo badge exactly: a heavy rounded playful sans-serif, PURE WHITE letter fill, a very thick BLACK outline around each letter, and a bold RED drop shadow offset down and to the right. Set the words on a gentle upward arc with a slight tilt, like a sticker. The letters must be large, evenly spaced, perfectly legible and spelled EXACTLY "AFRO HORSE". No other text, no letters, no numbers, no Japanese characters, no watermark anywhere in the image.
The characters' afros may overlap the bottom of the lettering a little, so the title and the art feel like one picture rather than text pasted on top. The lettering must stay fully readable.

BACKGROUND: A bright, bold cartoon racecourse. A deep green turf field with soft mowing stripes in the lower third, a white running rail, and above it a strong SUNBURST: thick radiating rays in warm cream and golden yellow spreading out from behind the title, filling the sky. Scatter a few simple flat clouds, small white sparkles and confetti shapes. Keep the sky area directly behind the letters calm enough that the white letters stay readable.

STYLE: Cute chunky hand-drawn cartoon, the same as the character sheet. Very thick smooth black outlines on the characters, flat saturated colours, almost no shading. Bright, warm, friendly and a bit retro, like a Japanese character-goods poster. NOT 3D, NOT photo-real, NOT anime, NOT detailed.

MARGINS: leave a small safe margin all the way around. Nothing important may touch the edges.
```

### 2枚目 TOP_KV_PC　パソコン用キービジュアル（よこ）

1枚目と**同じ絵・同じ色・同じ題字**を、よこ長に組みなおしたもの。別の絵にしないこと。

```text
Use the built-in image_gen tool. Generate ONE image, 1536x1024 (landscape), no transparency. This is a single illustrated key visual, NOT a grid.

This is the SAME key visual as the portrait version, re-laid out for a wide screen. Same six characters, same art style, same colours, same sunburst racecourse background, same drawn title. Follow every rule from the portrait brief, with these layout changes:

- The six mascots spread out into a WIDE charging line across the lower two thirds, AFUWA biggest and centred at the front, the other five fanned out to the left and right, the outer ones slightly smaller and further back.
- Draw the title AFRO HORSE on ONE line, huge, centred across the upper third, in the same white-fill / thick-black-outline / red-drop-shadow hand-drawn logotype on a gentle upward arc.
- The sunburst rays radiate from behind the title and fill the whole sky.

Keep every character whole, nothing cut off. No other text anywhere.
```

### 3枚目 TOP_PATTERN　背景にしきつめる柄

ページの地に、うすく全面にしきつめる柄。無地の面をなくすため。
**継ぎ目が出ないこと**がすべて。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, no transparency. This is a SEAMLESS REPEATING TILE, not a picture.

CONTENT: A simple flat pattern on a warm cream background (#F7F2E3). Scatter three motifs evenly over the whole tile, all drawn as plain flat silhouettes with NO outlines, in a soft muted sage green, about 12% contrast against the cream so it reads as a very faint texture:
- a horseshoe (U shape with small nail dots)
- a small round fluffy afro puff
- a four-pointed sparkle

RULES: The motifs must be scattered at varied rotations and evenly spread, with no visible rows, no visible clusters and no large empty areas. The pattern MUST tile seamlessly: every motif that touches an edge must continue exactly on the opposite edge, and the left edge must match the right edge and the top edge must match the bottom edge pixel for pixel. No characters, no text, no letters, no numbers, no border, no frame, no watermark, no drop shadows, no gradients.
```

---

## 3. 出てきた絵をどうするか

1. 生成された PNG を `_art/top/sheets/` に入れる（上の表のとおり）
2. 切らない。3枚とも1枚もの
3. あとは Claude がサイズを整えて `images/top/` に入れ、トップページにつなぐ
