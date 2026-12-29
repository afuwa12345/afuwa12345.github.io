あなたは画像を3枚生成して、指定の場所に保存する係です。ほかのファイルは変更しないこと。
最初に必ず `_art/ref/AFRO_MASTER.png` を開いて見て、画像生成の参照画像として使うこと。文章と絵が食い違ったら絵が勝つ。
コードで絵や字を描くのは禁止。3枚とも image_gen で生成する。
保存後に3枚とも開いて見て、(1) 透過指定のものは本当にアルファが抜けているか（黒や市松模様の背景は不可） (2) 題字の字が正しいか (3) キャラが設定シートと同じか を確かめ、だめなものだけ1回まで作り直す。
最後に、保存したファイル名と確認結果だけを短く報告する。

# 1枚目 → `_art/load/sheets/TOP_CHARA.png`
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

CHARACTER: AFUWA in all 4 cells, always seen running towards the LEFT side of the picture.
Top-left (RUN A): full sprint, front leg stretched far forward, back leg stretched far back, body leaning forward, afro streaming back, small dust puff behind the back hoof.
Top-right (RUN B): the opposite frame of the same run cycle, both legs gathered under the body, arms swapped, body slightly higher, same size and same lean, small dust puff.
Bottom-left (DASH): the final burst, body almost horizontal, afro squashed back by the wind, determined face, speed lines behind.
Bottom-right (READY): crouched starting pose facing left, both hands on the ground, nervous but determined, one sweat drop.

# 2枚目 → `_art/load/sheets/TOP_BG.png`（背景。透過しない。参照: `images/bg/jump.webp`）
Use the built-in image_gen tool. Generate ONE image at the size given below. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, gentle gradient sky, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

RULES: No characters, no text, no letters, no numbers, no logos, no watermark. Nothing important near the edges. Leave the area where the game is played plain and uncluttered so cartoon characters drawn on top stay readable.

SIZE 1536x1024. A horse-racing STARTING GATE seen perfectly straight from the front, doors CLOSED, filling the whole picture edge to edge, perfectly left-right symmetrical, with one clear vertical seam exactly in the centre where the two big doors meet (the picture will be cut in half there and the halves slide apart). Deep racing green doors (#14583A) with chunky cream padded panels, warm gold trim (#E8C468), thick black cartoon outlines, a horizontal cream rail. This one DOES have thick black outlines like the mascot art. The centre area must be calm so a character drawn on top stays readable. No numbers.

# 3枚目 → `_art/load/sheets/TOP_JI.png`（題字）
Use the built-in image_gen tool. Generate ONE wide image, 1536x1024, transparent background (PNG alpha). ONLY Japanese lettering, centred, on ONE horizontal line filling about 85% of the width: <<まもなく発走！>>
Spell it EXACTLY as given: まもなく発走！ . No other text, no character, no badge, no box behind it.
STYLE: same lettering look as `images/comic/banner.webp` and `images/top/kv_pc.webp` (open them as style references): fat, bouncy, hand-lettered rounded Japanese cartoon logo, cream-white fill with a warm yellow lower half, very thick black outline, then a white outer outline, slight upward arc, a few tiny accents (small horseshoe and star) touching the lettering. Perfectly legible at phone size.
