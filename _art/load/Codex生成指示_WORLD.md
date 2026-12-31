あなたは画像を1枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の3枚を開いて見て、画像生成の参照画像として使うこと。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … キャラのデザインの正解。使うのは左はしの AFUWA だけ。
- `_art/load/sheets/MUSIC_CHARA.png` … 同じシリーズ（ローディング）の絵。線の太さと大きさをそろえる。
- `_art/shima/sheets/BUHIN.png` … 右下のヨットの、赤と白の船体の色と形の参考。
コードで絵を描く・貼りつけるのは禁止。image_gen で描く。
保存後に開いて見て、(1) 4つの絵がそれぞれのマスの中に、はなれて入っているか (2) 背景が本当に透過しているか（黒・白・市松模様は不可） (3) 3つの小舟が同じ大きさ・同じ位置で、アフワの動きだけがちがうか (4) アフワが参照と同じか を確かめ、だめなら2回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 保存先 `_art/load/sheets/WORLD_CHARA.png`（1536x1536 正方形、透過PNG）

Use the built-in image_gen tool. Generate ONE square image, 1536x1536, transparent background (PNG alpha), a strict 2x2 grid of FOUR separate pictures, each centred in its own cell with generous clear empty space on every side, nothing cropped, nothing touching.
STYLE: cute chunky cartoon mascot, very thick smooth black outlines, flat bright colours, almost no shading. No text, no letters. No water, no splash, no shadow in the first three cells.

The first three cells show AFUWA (dark brown giant fluffy afro, cream body, worried round eyes, pink cheeks) sitting in the SAME small chubby wooden rowing boat with a red hull and one white stripe, side view with the bow pointing to the RIGHT, AFUWA turned three-quarters to the viewer. The boat must have exactly the same size, shape and position in all three cells, so that the cells can be flipped like an animation.
Top-left (ROW A): leaning forward, both arms stretched forward, the oar blade reaching to the front, trying hard, worried face, one sweat drop.
Top-right (ROW B): leaning back, arms pulled to the chest, the oar blade swept to the back, eyes squeezed shut with effort.
Bottom-left (ARRIVED): standing up in the boat with both arms thrown up high, huge happy open-mouthed smile, the oar resting inside the boat.
Bottom-right (WAVES, no character): one wide low strip of cartoon sea waves, about 3 times as wide as tall, four rounded wave crests in a row, bright blue with white foam tops and a thick black outline on the upper edge only, flat bottom.
