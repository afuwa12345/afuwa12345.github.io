あなたは画像を2枚生成して、指定の場所に保存する係です。ほかのファイルは変更・上書きしないこと。
最初に必ず次の3枚を開いて見て、2枚とも画像生成の参照画像として使うこと。
- `_art/oshogatsu/sheets/2027_TATE.png` … 元になる絵。本人が気に入っている。キャラ、着物、ひつじ、ポーズ、表情、色、背景をこのまま引きつぐ。
- `images/top/kv_pc.webp` … 「AFRO HORSE」の題字の正解。字の形をそっくりにする。
- `_art/oshogatsu/sheets/REF_MASTERS.png` … 5キャラのデザインの正解。
コードで絵や字を描く・貼りつける・合成するのは禁止。image_gen で絵と題字をいっしょに描く。
保存後に開いて見て、(1) 題字3つが1字もちがわないか (2) 馬が5頭で参照と同じ顔・色か (3) 手足の数がおかしくないか (4) はしで切れていないか を確かめ、だめなら1枚につき2回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 1枚目 → `_art/oshogatsu/sheets/2027_TATE2.png`（1024x1536 たて、透過しない）

Use the built-in image_gen tool. Redraw the first reference picture (the New Year poster) as ONE portrait illustration, 1024x1536, keeping the same five horses, same kimono, same sheep gag, same poses, faces and colours, same red sun, Mount Fuji, sunburst, rail and turf. Changes:

LETTERING, drawn into the picture, three centred lines in the top 38%:
Line 1, the BIGGEST, one line filling about 92% of the width: AFRO HORSE . Match the title in the second reference exactly: heavy rounded playful letters, pure white fill, very thick black outline, bold red offset shadow, gentle upward arc.
Line 2, about 60% of the height of line 1, filling about 85% of the width: あけましておめでとう！ . Fat rounded hand-drawn letters, white fill, thick black outline, red shadow. The characters one by one: あ け ま し て お め で と う ！
Line 3, short, centred under line 2: 2027 . Warm yellow fill, thick black outline, red shadow.
Spell all three EXACTLY. No other text, letters or numbers anywhere.

COMPOSITION: the group of five horses is larger than in the reference and fills the width; no big empty patch of grass at the bottom. All lettering, faces, afros and hooves stay between y=130 and y=1400. The top 128 px holds only sky rays; the lowest strip holds only turf with a few small tufts of grass and tiny flowers.

# 2枚目 → `_art/oshogatsu/sheets/2027_YOKO.png`（1536x1024 よこ、透過しない）

Use the built-in image_gen tool. The SAME poster re-laid out as ONE landscape illustration, 1536x1024. Same five horses, same kimono, same sheep gag, same faces and colours, same background elements, same lettering style.

COMPOSITION: the five horses stand in a wide row across the lower 60%: from left to right GINMA (silver afro, purple haori, a similar pale sheep beside), BURUMA (blue afro, red haori, laughing and pointing at Afuwa), AFUWA in the exact centre and clearly the biggest (dark brown afro, black formal kimono, worried frozen face, one sheep hugging the top of the afro with a small pink heart, one sheep on each side of the afro), CHAFUWA (orange-red afro, green haori, hugging a sheep), KUROFUWA (navy afro, white haori, arms crossed, scowling, a tiny sheep asleep on the afro). Every horse whole, hooves included, nothing cut off. The red sun and Mount Fuji are behind Afuwa.

LETTERING, drawn into the picture, in the top 36%:
Line 1, the BIGGEST, one line filling about 85% of the width: AFRO HORSE (same as the second reference).
Line 2, smaller, one line: 2027 あけましておめでとう！ with 2027 in warm yellow and the Japanese in white, both with thick black outline and red shadow.
Spell EXACTLY. No other text, letters or numbers anywhere. The sheep on Afuwa's head may touch but must not hide any letter.

# 2枚に共通
STYLE: cute chunky hand-drawn cartoon, very thick smooth black outlines, flat saturated colours, almost no shading. Not 3D, not realistic, not anime. Horses stand on TWO legs with two arms. Exactly FIVE horses, no golden-yellow-afro horse. Keep at least 40 px of margin around all lettering.
