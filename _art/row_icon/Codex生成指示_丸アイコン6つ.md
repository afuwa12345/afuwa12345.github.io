あなたは画像を1枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の2枚を開いて見て、画像生成の参照画像として使うこと。
- `_art/row_icon/sheets/REF_STYLE.png` … いまサイトで使っている丸アイコン。画風、丸の作り、太いフチ、題字の書体と置きかたの正解。同じシリーズに見えるように描く。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … キャラのデザインの正解（左から AFUWA, BURUMA, CHAFUWA, GINMA, KUROFUWA）。
コードで絵や字を描く・貼りつけるのは禁止。image_gen で絵と題字をいっしょに描く。
保存後に開いて見て、(1) 6つの題字が1字もちがわないか (2) 丸の外が本当に透過しているか（黒・白・市松模様は不可） (3) 丸どうしがくっついたり切れたりしていないか (4) キャラが参照と同じか を確かめ、だめなら2回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 保存先 `_art/row_icon/sheets/ROW_ICONS.png`（1536x1024 よこ、透過PNG）

Use the built-in image_gen tool. Generate ONE landscape image, 1536x1024, transparent background (PNG alpha), containing exactly SIX separate round badge icons in a strict grid of 3 columns x 2 rows. Every badge is the same size, a perfect circle about 430 px wide, centred in its 512x512 cell, with clear empty transparent space between badges. No drop shadows outside the circles.

STYLE: the same series as the first reference sheet: circle with a thin black outer line, bright flat colour background with small sparkles or rays, a chunky cartoon mascot with thick smooth black outlines and flat colours, and a big fat rounded Japanese title across the lower third, slightly overlapping the circle's lower edge, filled in white or bright yellow, with a thick black outline and a thin white outer outline. Simple and bold: each badge is displayed at only 66-78 px, so the title must be huge and the picture must have one single idea. Characters copied EXACTLY from the second reference.

Top-left: title ワールド . Sky-blue badge. AFUWA (dark brown afro, worried round eyes) peeks over a small round cartoon Earth whose top is covered by a big fluffy brown afro.
Top-centre: title 出馬表 . Deep green badge. KUROFUWA (navy afro, scowling, dark body) bursting out of an opening white starting gate.
Top-right: title マンガ . Orange badge. CHAFUWA (orange-red afro, big laugh) laughing while holding an open comic book.
Bottom-left: title ゲーム . Purple badge. BURUMA (sky-blue afro, white body, cocky grin) gripping a game controller.
Bottom-centre: title スタンプ . Fresh yellow-green badge. AFUWA's face inside a white speech bubble with a small pink heart.
Bottom-right: title 競馬 . Red badge. GINMA (silver afro, half-lidded cool smile) holding binoculars in front of a white running rail.

Spell every title EXACTLY: ワールド / 出馬表 / マンガ / ゲーム / スタンプ / 競馬 . No other text, letters, numbers or logos anywhere.
