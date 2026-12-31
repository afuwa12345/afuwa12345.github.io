あなたは画像を1枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の2枚を開いて見て、画像生成の参照画像として使うこと。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … キャラのデザインの正解（左から AFUWA, BURUMA, CHAFUWA, GINMA, KUROFUWA）。
- `_art/night/sheets/REF_NIGHT.png` … 踊りの雰囲気の見本。
コードで絵を描く・貼りつけるのは禁止。image_gen で描く。
保存後に開いて見て、(1) 4列×5段の20コマが、はなれて入っているか (2) 背景が本当に透過しているか（黒・白・市松模様は不可） (3) 同じ段のキャラは大きさと顔がそろっていて、ポーズだけがはっきりちがうか を確かめ、だめなら2回まで作り直す。
最後に、保存したファイル名、画像の大きさ、確認結果だけを短く報告する。

# 保存先 `_art/night/sheets/ODORU.png`（たて長 1536x1920、透過PNG。その大きさが出せないときは 1024x1280 に近いたて長）

Use the built-in image_gen tool. Generate ONE portrait sprite sheet with transparent background (PNG alpha): a strict grid of 4 columns x 5 rows = 20 separate full-body dancing characters. Each figure is centred in its own cell with clear empty transparent space on all sides, nothing touching or cropped. In a row the SAME character appears four times at EXACTLY the same scale, feet at the same height in the cell, only the pose changes. Same scale for all rows.
STYLE: chunky cartoon mascots with giant fluffy afros, thick smooth black outlines, flat bright colours, exactly like the references. Displayed about 75 px wide, so poses must be big, clear and obviously different. No shadows, no motion lines, no notes, no text.

ROWS (top to bottom): 1 AFUWA (dark brown afro, cream body, worried round eyes, dancing nervously but trying hard). 2 BURUMA (sky-blue afro, white body, cocky grin). 3 GINMA (silver afro, white body, black sunglasses, cool smile). 4 CHAFUWA (orange-red afro, orange body, huge laugh). 5 KUROFUWA (navy afro, dark grey body, scowling, dancing seriously).

COLUMNS, the same dance step for every row:
1 = STEP LEFT: whole body leaning to the viewer's left, hips out, both arms swung to the left, right leg stretched out.
2 = STEP RIGHT: the mirror idea, body leaning to the viewer's right, both arms swung to the right, left leg stretched out.
3 = JUMP: both arms thrown straight up, both knees bent, body in the air.
4 = DISCO POINT: one arm pointing diagonally up to the upper right, other hand on the hip, legs wide apart, classic disco pose.
