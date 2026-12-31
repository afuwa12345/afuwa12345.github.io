あなたは画像を1枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の2枚を開いて見て、画像生成の参照画像として使うこと。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … キャラのデザインの正解。使うのは左はしの AFUWA だけ。
- `_art/load/sheets/WORLD_CHARA.png` … 同じシリーズ（ローディング）の絵。アフワの顔、線の太さ、大きさをそろえる。
コードで絵を描く・貼りつけるのは禁止。image_gen で描く。
保存後に開いて見て、(1) 4つの絵がそれぞれのマスの中に、はなれて入っているか (2) 背景が本当に透過しているか（黒・白・市松模様は不可） (3) 上の2つは体と本が同じ大きさ・同じ位置で、めくるページと表情だけがちがうか (4) アフワが参照と同じか (5) 字が入っていないか を確かめ、だめなら2回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 保存先 `_art/load/sheets/COMIC_CHARA.png`（1536x1536 正方形、透過PNG）

Use the built-in image_gen tool. Generate ONE square image, 1536x1536, transparent background (PNG alpha), a strict 2x2 grid of FOUR separate pictures, each centred in its own cell with generous clear empty space on every side, nothing cropped, nothing touching.
STYLE: cute chunky cartoon mascot, very thick smooth black outlines, flat bright colours, almost no shading. No text, no letters, no numbers anywhere, also not on the book. No floor, no shadow, no white halo.

The first three cells show AFUWA (dark brown giant fluffy afro, cream body, round eyes, pink cheeks) seen from the front, sitting on the ground with both legs stretched forward and the hooves visible, with one BIG open comic book. The book has a bright yellow cover and white pages with a few simple empty black comic-panel frames.
Top-left (READ A): the open book rests on the lap, tilted so that we see its white pages, both hands hold its left and right edges, eyes looking down at the book, small curious smile.
Top-right (READ B): EXACTLY the same body, head and book, same size and same position, but one page is standing straight up in the middle of being turned, the eyes are wide open and the mouth is a small round "oh".
Bottom-left (FINISHED): same size and same sitting place, bursting out laughing with eyes closed and a huge open mouth, both arms thrown up, one hand holding the closed yellow comic book high.
Bottom-right (PAGE, no character): one single loose white comic page, slightly curled as if flying in the wind, with four simple empty black comic-panel frames, thick black outline.
