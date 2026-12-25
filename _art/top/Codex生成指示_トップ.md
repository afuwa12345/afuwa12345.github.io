# Codex 一括生成指示：トップページ（ポスター型の作りなおし）

下の「生成リスト」の3枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 保存先は `_art/top/sheets/`（フォルダがなければ作る）。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**これはサイトのトップページの一番上に出る絵。** GIのポスターみたいな迫力を出したい。
いまは緑のグラデーションだけで、のっぺりしている。
絵の上に、巨大な英字のロゴと日本語のコピーを重ねる。

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/top/sheets/TOP_BG.png` | トップの背景（夕方の競馬場）1枚もの | BG(`images/bg/gate.webp`) |
| 2 | `_art/top/sheets/TOP_RUN_A.png` | 走る4頭（2x2） | MASTER |
| 3 | `_art/top/sheets/TOP_RUN_B.png` | 走る・勝ちポーズ4つ（2x2） | MASTER |

1枚目 … COMMON_BG ＋ 下の TOP_BG
2・3枚目 … COMMON ＋ CHARACTERS(ALL ＋ そのキャラ) ＋ 下の RUN

---

## 2. 個別指示

### 1枚目 TOP_BG　夕方の競馬場

添付の `images/bg/gate.webp` は**画風と作りの参考**。ただし、あれは真昼の明るい空で、
今回ほしいのは**夕方**。あの絵をそのまま夕方にした感じにする。

**文字が上に乗る。** 白い巨大な英字と日本語が、絵の左半分と上半分に重なる。
だから**左上から中央にかけては、空か暗い面だけ**にして、細かいものを置かないこと。

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, no transparency. This is a single background picture, NOT a grid.

SCENE: A Japanese horse-racing track at golden hour, seen from inside the course looking across the turf toward the grandstand. From bottom to top: deep green turf with soft mowing stripes in the foreground, the white running rail, the long grandstand as a calm silhouette band with warm lit windows, a row of floodlight pylons, low hills, then a big evening sky.

COMPOSITION (important, text will be drawn on top):
- Put the horizon line (where the turf meets the grandstand) at about 55% down the image.
- Keep the LEFT HALF and the TOP HALF simple and uncluttered: open sky and plain turf only. No pylons, no buildings and no detail there.
- Put the grandstand and the floodlight pylons on the RIGHT side.
- The image will be cropped to a wide strip and also to a tall rectangle, so nothing important may touch the edges.

LIGHT AND COLOUR: Warm low sun coming from the right. Deep green turf in shadow (dark enough that white text stays readable on it), a dusk sky going from deep teal-green at the top through amber to a warm orange glow near the horizon, a few flat clouds catching the light. Moody and cinematic, but still clean and friendly.

STYLE: Flat vector illustration, same look and line-free scenery as the attached background reference: soft flat colour bands, simple silhouette shapes, a gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

RULES: No characters, no horses, no people, no text, no letters, no numbers, no logos, no watermark.
```

### 2枚目 TOP_RUN_A　走る4頭

全身。**二足で全力疾走している**ところ。ポスターの主役になるので、止まって立っている絵ではだめ。
4つのセルで**キャラが違う**（いつもの「同じキャラの4ポーズ」ではない）。

```text
The four cells show FOUR DIFFERENT characters, one per cell. Each one is sprinting at full speed on its TWO legs, like a cartoon mascot running, NOT like a four-legged racehorse.

RUNNING POSE for all four: body leaning forward into the run, one arm swung forward and one swung back, both legs fully stretched in a big stride with the hooves off the ground, the enormous afro and the tail streaming backwards from the speed. Small dust puffs under the hooves and a few short speed lines behind the body are allowed. The face is simple and determined, looking ahead or slightly toward the viewer.

Each character runs toward the LEFT of its cell, seen from a three-quarter front angle so the face is clearly visible.

TOP-LEFT     TOP_RUN_AFUWA:    AFUWA
TOP-RIGHT    TOP_RUN_BURUMA:   BURUMA
BOTTOM-LEFT  TOP_RUN_CHAFUWA:  CHAFUWA
BOTTOM-RIGHT TOP_RUN_KUROFUWA: KUROFUWA

Keep the whole character inside its cell: the whole afro, both arms, both legs, the tail and the hooves.
```

### 3枚目 TOP_RUN_B　残りの2頭と、勝ちポーズ2つ

```text
The four cells show FOUR DIFFERENT poses, one per cell.

TOP-LEFT     TOP_RUN_GINMA:  GINMA, sprinting at full speed on two legs, exactly the same running pose and angle as the other running cells: leaning forward, arms swung, legs stretched in a big stride, afro and tail streaming back, small dust puffs and short speed lines allowed.
TOP-RIGHT    TOP_RUN_YANCHA: YANCHA, the same sprinting pose.
BOTTOM-LEFT  TOP_WIN_AFUWA:  AFUWA just after winning: standing tall and proud, chest out, BOTH arms thrown straight up in a big V, both hooves on the ground, mouth open in a shout, eyes shut in a happy squeeze. A couple of small sparkle marks around it are allowed.
BOTTOM-RIGHT TOP_WIN_KUROFUWA: KUROFUWA after winning: standing in a strong confident pose, one arm raised with a clenched fist, the other on its hip, chin up, stern satisfied face.

Keep the whole character inside its cell: the whole afro, both arms, both legs, the tail and the hooves.
```
