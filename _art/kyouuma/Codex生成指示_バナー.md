# Codex 生成指示：『誕生馬366』の宣伝バナー

トップの「きょうの名馬」の下に置く横長の帯。本（Amazon）への入口。

- 添付するもの（必須）
  - `_art/kyouuma/ref/HON_HYOUSHI.jpg` … 本の実物の表紙。**題字の書体と、馬の絵の画風の基準**
- 保存先 … `_art/kyouuma/sheets/HON_BANNER.png`
- 出たあと … `python _art/tools/banner.py _art/kyouuma/sheets/HON_BANNER.png images/kyouuma/hon-banner.webp --nami 0`

## 大事なところ

- **題字は絵と一緒に描かせる。** あとから code で乗せるのは禁止（2026-11-29 に言われた）
- サイトの地色は生成り（#F7F2E3）。**バナーは濃紺**にして、ページの中で浮き立たせる
- アフロ馬（キャラ）は出さない。これは本の宣伝で、本の中身は紙を切り貼りした写実の馬。
  ここにチビキャラを混ぜると、買った人が「ちがう本だった」となる
- 本の中身（本文のページ、366頭ぶんの絵と戦績）は出さない。
  電子版が Amazon 独占（KDPセレクト）のあいだ、約束にぶつかる。
  表紙と題字は商品画像なので出してよい

## プロンプト

（`_art/kyouuma/prompt.txt` に同じものを UTF-8 で置いてある。CLI にはそれを流す）

```text
Use the built-in image_gen tool. Generate ONE landscape image, 1536x1024.

This is an advertising banner for a real published book.

First open and look at the reference image: _art/kyouuma/ref/HON_HYOUSHI.jpg
That is the book's actual cover, and it is the authority for two things:
  1. The TITLE lettering of 「誕生馬366」 - a heavy, elegant Japanese MINCHO
     (serif) face with strong vertical strokes and fine horizontals.
  2. The HORSE artwork style - torn-paper / cut-paper collage, flat matte
     paper texture, a horse standing calmly in profile, no ink outline,
     built from soft layered paper shapes, each horse standing on a plain
     pastel square tile (mint green, salmon pink, sky blue, butter yellow,
     lilac, peach).
Copy that title lettering and that horse style EXACTLY. Do NOT copy the
cover's grid layout, and do NOT copy any of its small caption text.

LAYOUT - this is a BANNER. Everything important must sit inside the CENTRAL
HORIZONTAL BAND of the canvas (the middle 1536 x 512 strip). The background
must continue all the way to the top and bottom edges of the canvas, but no
text, no horse and no frame line may stray outside that central band, and
nothing may touch or be cut off by the left or right edge.

BACKGROUND: a deep ink navy, almost black, with a very subtle warm paper
grain over it. A thin warm gold hairline rectangle frames the central band,
inset a little from its edges.

LEFT HALF of the band:
  - 「誕生馬366」 set very large in warm cream, in the mincho face taken from
    the reference cover.
  - directly beneath it, a short warm gold horizontal rule.
  - beneath the rule, in much smaller cream letters: 「1日1頭、その日の名馬に会える本」
  Spell both lines EXACTLY as written above. 「誕生馬366」 is five characters:
  誕 生 馬 3 6 6.

RIGHT HALF of the band: three of the paper-collage horses, each standing on
its own pastel square tile, the tiles overlapping slightly and tilted a few
degrees from each other like scattered cards, with soft drop shadows beneath
them. Use one chestnut bay horse, one white horse and one dapple grey. No
text and no numbers on the tiles.

NO OTHER TEXT anywhere in the image. No logo, no author name, no price, no
page numbers, no watermark.

Before you say this is finished, look at the image you made and read every
character back. If any character is missing, wrong or mangled, generate it
again.

Save the final image to _art/kyouuma/sheets/HON_BANNER.png
```
