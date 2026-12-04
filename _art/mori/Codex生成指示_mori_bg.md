# Codex 生成指示（追加）：アフロ盛りの背景

**急ぎではない。** きょうのぶんのゲームの絵が先。手がすいたときに回すこと。

アフロ盛りには、このゲーム用の背景が無い。
いまは `images/bg/gate.webp`（アフロ発走のもの）を借りている。
借りものでもちゃんと動いてはいるが、2本のゲームで同じ景色が出る。

この1枚が来れば、そこが埋まる。

- 共通ブロック（COMMON_BG）と参照画像は `_art/COMMON.md` のものを使う。
- 参照に `images/bg/gate.webp` を添付して、明るさと色味をそろえる。
- 保存先は `_art/mori/sheets/MORI_BG.png`。

このゲームは「どこまでアフロを盛れるか」の見せ物。
**まん中で大きな顔がふくらむ**ので、まん中は何も無い空でなければならない。
いまは「ふくらむほど画面が寄っていく」ようにしてあるので、
**上下左右にすこし余分がある絵**だと、寄せても端が見えない。

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1280 (slightly TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same bright sunny look and the same colour temperature as the attached background reference: soft flat colour bands, simple silhouette shapes, a gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A small open-air show ring on a racecourse infield, on a bright clear afternoon, seen straight on from the front at standing height.

  - The top two-thirds is a clear blue sky with a gentle gradient and two or three small flat clouds, placed OFF to the sides.
  - Across the middle distance, a low grandstand runs from edge to edge, packed with a crowd drawn as rows of tiny simple coloured dots — no faces, no detail. A row of small colourful triangular bunting flags is strung above it.
  - Below that, a white rail fence, then a wide band of neatly mown green grass in soft alternating stripes filling the bottom third.
  - A few flower planters and a low wooden judging table at the far left and far right edges only.

**Keep the whole MIDDLE of the picture empty sky and plain grass.** A very large cartoon head inflates in the centre and must stay perfectly readable. Nothing busy, nothing bright and no large shape anywhere in the middle half of the picture.

Leave a comfortable margin of plain sky and plain grass around all four edges: the picture is slowly zoomed in during play, so the edges must not carry anything important.

No characters, no animals, no balloons, no text, no letters, no numbers, no logos, no watermark.
```

## 絵が来たあと

1. `_art/mori/sheets/MORI_BG.png` に置いてコミット・push
2. `python _art/tools/` のどれも使わず、ふつうに webp へ。
   幅 720px くらいに落として `images/bg/mori.webp` に入れる
   （`_art/nobori/cut.py` の `do_bg()` と同じやりかた）
3. `game/mori.html` の2か所を差しかえるだけ:
   - `#scTitle { --bgt: url(../images/bg/gate.webp); ... }`
   - `.m-far { background: url(../images/bg/gate.webp) ... }`
