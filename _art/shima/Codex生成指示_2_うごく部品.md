あなたは画像を1枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の2枚を開いて見て、画像生成の参照画像として使うこと。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … キャラのデザインの正解（左から AFUWA, BURUMA, CHAFUWA, GINMA, KUROFUWA）。
- `_art/shima/sheets/REF_SHIMA.png` … この部品を重ねる島の見本。気球の形と、キャラの小ささの参考。
コードで絵を描く・貼りつけるのは禁止。image_gen で描く。
保存後に開いて見て、(1) 9つの絵がそれぞれのマスの中に、はなれて入っているか (2) 背景が本当に透過しているか（黒・白・市松模様は不可） (3) キャラが参照と同じか を確かめ、だめなら2回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 保存先 `_art/shima/sheets/BUHIN.png`（1536x1536 正方形、透過PNG）

Use the built-in image_gen tool. Generate ONE square image, 1536x1536, transparent background (PNG alpha), containing exactly NINE separate cartoon stickers in a strict 3 x 3 grid, each centred in its own 512x512 cell with wide clear empty transparent space around it. No shadows on the ground, no white outline around the stickers, no text at all.
STYLE: chunky cartoon, thick smooth black outlines, bright flat colours, exactly like the references. They are displayed very small on a phone, so poses must be simple and clear. Full bodies, nothing cropped.

Row 1: three hot-air balloons whose balloon part is a big fluffy AFRO with cream stripes below and a small woven basket: (a) dark brown afro (b) sky-blue afro (c) pink afro.
Row 2: (d) AFUWA standing, facing front, one arm up waving hello, worried face. (e) BURUMA running fast, side view facing LEFT, cocky grin, small dust puff behind. (f) CHAFUWA jumping with joy, both arms up, big laugh.
Row 3: (g) GINMA dancing in black sunglasses, one arm pointing up. (h) KUROFUWA standing with crossed arms, scowling. (i) a small white and red cartoon sailing boat with a fluffy brown afro on top of its mast, side view, no crew.
