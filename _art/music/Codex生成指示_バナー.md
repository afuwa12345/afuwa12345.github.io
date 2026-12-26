# Codex 生成指示：MUSIC のバナー（ヤンチャ）

トップに置く横長の帯。**「今週の記念チケット」「今週の重賞分析」と同じ作り**で、
MUSIC（アフロ馬のうた）ぶんを足す。主役は **ヤンチャ**。

- 添付するもの（必須）
  - `_art/ref/AFRO_MASTER.png` … キャラのデザインの基準
  - `images/ticket/banner.webp` … **帯の作りと題字のお手本。これにそっくりに**
- 保存先 … `_art/music/sheets/MUSIC_BANNER.png`
- 出たあと … `python _art/tools/banner.py _art/music/sheets/MUSIC_BANNER.png images/music/banner.webp`

## 大事なところ

- **題字は絵と一緒に描かせる。** あとから code で乗せるのは禁止（2026-11-29 に言われた）
- チケットの帯は黄色。**こっちは紫〜桃色**にして、ならべたときに別物に見えるようにする
- まんなかの帯（3:1）の中に、ぜんぶ入れること。上下は背景だけにして、あとで切る

## プロンプト

```text
Use the built-in image_gen tool. Generate ONE landscape image, 1536x1024.

REFERENCE 1 (AFRO_MASTER): the authoritative character design. Copy it EXACTLY — the same round flat face, the small soft oval muzzle inside the lower face, the enormous afro wrapping the whole head, the two-legged chibi body, the thick even black outlines and flat colours. Do NOT invent a new character. Do NOT copy the sheet's text or layout.

REFERENCE 2 (the yellow ticket banner): the authoritative BANNER LAYOUT and TITLE STYLE. Copy its construction exactly — comic-pop sunburst rays behind everything, halftone dot texture, a black ribbon across the top with a horseshoe on each side, one huge Japanese title across the middle, a smaller brush-stroke line with a big arrow below it, and chunky stars scattered around. Only the colours and the words change.

LAYOUT — this is a BANNER, and everything important must sit inside the CENTRAL HORIZONTAL BAND of the canvas (the middle 1536 x 512 strip). The sunburst background must continue all the way to the top and bottom edges of the canvas, but NO character, NO text and NO arrow may stray outside that central band. Nothing may be cut off by the left or right edge either.

COLOURS: hot magenta and deep purple instead of the reference's yellow. Sunburst rays in magenta and violet, halftone dots in pink, a few silver-grey ray wedges at the far left and right corners like the reference has.

CHARACTER (left third of the band): YANCHA — a chibi afro-horse mascot standing on two legs, cream body and face, GOLDEN-YELLOW enormous afro and tail, narrowed mischievous eyes, a straw stalk held in the corner of its mouth. It wears big chunky headphones over the afro and is singing into a retro microphone it holds in one hand, leaning back in a cocky rock-star pose, the other arm thrown up. Full body, nothing cut off.

PROPS (right side): a couple of bold cartoon music notes and a small retro speaker, drawn with the same thick black outlines.

TITLE (the whole point of this image): write the Japanese title 「アフロ馬のうた」 large and bold across the middle of the band, to the right of the character. Match the reference banner's title style EXACTLY: a heavy rounded Japanese gothic face, thick black outline with a thick white outline outside that, a hard drop shadow, set on a gentle arc. Spell it EXACTLY 「アフロ馬のうた」 — seven characters, no more, no fewer.

SECOND LINE: below the title, write 「きいてみる！」 in white on a rough magenta brush stroke, with a big white-outlined arrow pointing right beside it. Spell it EXACTLY 「きいてみる！」.

TOP RIBBON: a black ribbon across the top of the band with the words AFRO HORSE in white capitals, a white horseshoe on each side of the words — exactly like the reference.

NO OTHER TEXT anywhere in the image. Before you say this is finished, look at the image you made and read every character back. If any is missing, wrong or mangled, generate it again.
```
