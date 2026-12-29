あなたは画像を3枚生成して、指定の場所に保存する係です。ほかのファイルは変更しないこと。
最初に必ず `_art/ref/AFRO_MASTER.png` を開いて見て、画像生成の参照画像として使うこと。文章と絵が食い違ったら絵が勝つ。
コードで絵や字を描くのは禁止。3枚とも image_gen で生成する。
保存後に3枚とも開いて見て、(1) 透過指定のものは本当にアルファが抜けているか（黒や市松模様の背景は不可） (2) 題字の字が正しいか (3) キャラが設定シートと同じか を確かめ、だめなものだけ1回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 1枚目 → `_art/load/sheets/MUSIC_CHARA.png`
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate poses.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Study it first. Copy the character design EXACTLY: the same head shape, the same muzzle, the same eyes, the same body proportions, the same colours, the same line weight. Do NOT invent a new character, do NOT redesign, do NOT "improve" it. If the words below and the sheet disagree, the sheet wins. Do NOT copy the sheet's text, labels or layout.

HEAD SHAPE (people keep getting this wrong): the head is a ROUND flat-faced head seen almost straight on, with the muzzle drawn as a small soft oval INSIDE the lower part of the face. The snout does NOT stick out forward like a real horse's. The enormous afro wraps all the way around that round head.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colors, almost no shading. Simple, friendly, a little goofy. NOT 3D, NOT realistic, NOT detailed, NOT anime.

LAYOUT:
- Exactly 4 cells, 2 columns x 2 rows, equal size, generous empty space between cells. No borders, no frames.
- One full-body pose per cell, centered, nothing cut off: the whole afro, both arms, both legs, the tail and the hooves must be fully inside the cell.
- Same character size in all 4 cells. No strong perspective.

BACKGROUND: Transparent (PNG alpha). No floor, no shadow, no white halo. No text, letters or numbers. Draw ONLY the props and effect marks a pose explicitly allows.

ACTION: Each pose must read instantly at phone size, as a frozen frame of a big cartoon movement: strong lean, fully stretched arms and legs, squash and stretch, plus speed lines or dust puffs where allowed. The face stays simple; the body does the acting.

ALL AFRO HORSES: a chibi cartoon horse MASCOT that stands and moves on TWO legs like a person, NOT on four legs. Body plan: an upright rounded body, TWO short arms with simple rounded hands, TWO short legs ending in dark hooves, and a short tuft tail. The head sits on top and is ROUND and flat-faced, with a small soft oval muzzle inside the lower face and two tiny nostril dots; the snout never sticks out forward. The mane is one ENORMOUS round fluffy afro wrapping the whole head, far bigger than the face, drawn as soft overlapping bumps. Two small pointed ears poke out of the afro. Simple black dot eyes. Thick even black outline, flat colours, almost no shading.

NEVER draw it as a four-legged horse, a pony or a foal.

AFUWA (アフワ, the main character): cream / pale ivory body and face, dark chocolate-brown afro and tail, pink round cheek dots, light brown muzzle, worried droopy eyebrows and a small frown. Timid but trying.

CHARACTER: AFUWA in the first 3 cells, wearing big chunky purple-and-pink DJ headphones over the afro, seen from the front.
Top-left (DANCE A): dancing, hips swung to the left, right arm pointing up high, left hand on hip, happy open mouth.
Top-right (DANCE B): mirror beat of the same dance, hips swung to the right, left arm pointing up high, right hand on hip, happy open mouth, same size and same foot position.
Bottom-left (JUMP): jumping for joy, both arms up, both legs bent, eyes closed happily.
Bottom-right (RECORD, no character): one vinyl record seen perfectly flat from the front, a perfect circle, black with chunky shiny highlights and a few thick groove rings, hot pink centre label with a simple cream afro-horse face silhouette and no text, thick black outline.

# 2枚目 → `_art/load/sheets/MUSIC_BG.png`（背景。透過しない。参照: `images/bg/jump.webp`）
Use the built-in image_gen tool. Generate ONE image at the size given below. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

RULES: No characters, no text, no letters, no numbers, no logos, no watermark. Nothing important near the edges. Leave the area where the game is played plain and uncluttered so cartoon characters drawn on top stay readable.

SIZE 1024x1536 (portrait). A dreamy night music stage: deep purple to near-black (#120E1C) background, soft violet and pink spotlights coming from the top corners, two big speaker silhouettes low at the far left and right, tiny stars and soft music notes in the dark. The centre is plain and dark-violet glowing so a character stays readable. Also works when cropped to a wide screen around the centre.

# 3枚目 → `_art/load/sheets/MUSIC_JI.png`（題字）
Use the built-in image_gen tool. Generate ONE wide image, 1536x1024, transparent background (PNG alpha). ONLY Japanese lettering, centred, on ONE horizontal line filling about 85% of the width: <<チューニング中♪>>
Spell it EXACTLY as given: チューニング中♪ . No other text, no character, no badge, no box behind it.
STYLE: same lettering look as `images/comic/banner.webp` and `images/top/kv_pc.webp` (open them as style references): fat, bouncy, hand-lettered rounded Japanese cartoon logo, light lavender to pink fill, very thick black outline, then a white outer outline, slight upward arc, a few tiny accents (music note and sparkle) touching the lettering. Perfectly legible at phone size.
