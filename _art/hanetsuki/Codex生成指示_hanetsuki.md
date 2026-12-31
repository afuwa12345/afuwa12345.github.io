# Codex 一括生成指示：ゲーム「アフロはねつき」

下の「生成リスト」の5枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。**
  **鼻先を前に突き出さない。丸い顔に、小さい楕円の口もと。**
- 題字のお手本に `_art/kakizome/sheets/KAKI_ICON.png` と `_art/tako/sheets/TAKO_ICON.png` を添付する。
- 保存先は `_art/hanetsuki/sheets/`。上書きしない。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「羽根つき」。** アフワとブルマが、羽子板で羽根を打ちあう。
画面はたて。**下がじぶん（アフワ）、上があいて（ブルマ）。** 羽根は上下に行き来する。
負けたほうは顔に墨を塗られる（墨の絵は `images/kakizome/blot.webp` を使いまわすので描かなくていい）。

## 0. いちばん大事な作りの決まり

- **アフワとブルマは、おなじ大きさ・おなじ向きの付けかたで描く。**
  上下に向かいあって置くので、形がそろっていないと、どちらかだけ強そうに見える。
- 4コマは入れかわって使う。**足もとの高さを4コマでそろえる**こと。
  （もちつき・かきぞめで2回つづけてここを外している）
- **顔は見えるように。** 下のキャラを後ろ姿にしない。
  斜め横から見た姿で、顔がこちらを向いているように描く。
- 羽子板は**キャラが持った状態**で描く。板だけの絵も別に1つ用意する。

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/hanetsuki/sheets/HANE_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/hanetsuki/sheets/HANE_AFUWA.png` | アフワ4コマ（2x2・透過） | MASTER |
| 3 | `_art/hanetsuki/sheets/HANE_BURUMA.png` | ブルマ4コマ（2x2・透過） | MASTER |
| 4 | `_art/hanetsuki/sheets/HANE_ITEM.png` | 小物4つ（2x2・透過） | ― |
| 5 | `_art/hanetsuki/sheets/HANE_BG.png` | 庭1枚（たて長） | BG |

## 2. 個別指示

### 1枚目 HANE_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: AFUWA the cream afro horse with the dark chocolate-brown afro, standing on two legs, swinging a decorated wooden battledore paddle (hagoita) with both hooves, a big determined grin, eyes bright. A feathered shuttlecock (hane) with a small dark seed body and three or four bright feathers flies through the air above her, trailing a white motion arc. Behind her a clear winter sky, a bare plum branch with a few pink blossoms, and a tiled roof edge. A couple of gold sparkles.

Her face is normal, correct and happy: both round black eyes level with each other, the soft oval muzzle in its proper place, a wide cheerful smile. The attached character sheet (AFRO_MASTER) is the authoritative model. The snout must NOT stick out forward like a real horse's.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title exactly as these seven characters: アフロはねつき
across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The seven characters must be large - about 88% of the circle's width - evenly spaced and perfectly legible.

The title must be exactly アフロはねつき - seven characters, no more, no fewer - and no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 HANE_AFUWA　アフワ4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, two large round eyes, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's.

All four cells show AFUWA standing upright on two legs, seen from a three-quarter view, her body turned to the right but **her face turned towards the viewer so it is fully visible**, holding a decorated wooden battledore paddle (hagoita) - a flat rounded rectangular wooden bat with a short handle, pale wood with a red and gold pattern on one face. Cream / pale ivory body, dark chocolate-brown afro, short tuft tail. Whole body in frame, nothing cut off. There is NO shuttlecock in any cell.

THIS IS THE MOST IMPORTANT RULE: all four must be the SAME CHARACTER at EXACTLY the SAME SIZE, standing with the bottom of her hooves at the SAME HEIGHT in every cell. These four swap from one to the next during play, so any change in size or standing height makes her jump.

Reading left to right, top row then bottom row:
1. READY: paddle held up beside her head, knees slightly bent, watching and waiting, mouth a small determined line, eyes focused.
2. HIT: swinging the paddle forward and upward in a strong arc across her body, leaning into it, afro bouncing, eyes wide, mouth open in a shout.
3. MISS: she has missed - the paddle swung past nothing, body twisted off balance, one leg lifted, eyes screwed shut, mouth a wide wobbly O.
4. WIN: both hooves raised high holding the paddle overhead in triumph, bouncing on her toes, eyes happy curves, wide open smile.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No ground, no shadow, no base, no white halo, no frame, no speed lines, no text, no letters, no numbers. Nothing but the four horses and their paddles.
```

### 3枚目 HANE_BURUMA　ブルマ4コマ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate poses of THE SAME ONE CHARACTER.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model for the body plan, head shape and line weight. This character is BURUMA: pure white body and face, bright sky-blue afro and tail, sharp angry-looking eyebrows, an open cheeky grin. Cocky. Same chibi afro-horse build as the reference, same round flat face, same small oval muzzle. The snout does NOT stick out forward.

All four cells show BURUMA standing upright on two legs, seen from a three-quarter view, his body turned to the LEFT but **his face turned towards the viewer so it is fully visible**, holding a decorated wooden battledore paddle (hagoita), pale wood with a blue and silver pattern. Whole body in frame, nothing cut off. There is NO shuttlecock in any cell.

**He must be drawn at the SAME overall size and build as the Afuwa sheet**, because the two face each other on screen and a size difference makes one look stronger. All four cells the SAME SIZE, hooves at the SAME HEIGHT.

Reading left to right, top row then bottom row:
1. READY: paddle held up beside his head, smirking confidently, one eyebrow raised.
2. HIT: swinging the paddle forward and downward in a strong arc, leaning into it, eyes narrowed, mouth open in a sharp grin.
3. MISS: he has missed - paddle swung past nothing, body twisted off balance, eyes wide in shock, mouth a flat startled line.
4. LOSE: slumped, paddle hanging from one hoof, shoulders down, eyes watering, mouth a wobbly frown.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No ground, no shadow, no base, no white halo, no frame, no speed lines, no text, no letters, no numbers. Nothing but the four horses and their paddles.
```

### 4枚目 HANE_ITEM　小物4つ（2x2・透過）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 2x2 grid of FOUR separate objects. No horses, no people, no hands.

TOP-LEFT      HANE:   a Japanese shuttlecock (hane) seen from the side: a small round dark seed body (black with a glossy highlight) with four bright feathers fanning out above it, the feathers tipped in red, white and green. Drawn UPRIGHT, the seed at the bottom.
TOP-RIGHT     GOLD:   the same shuttlecock but golden - a shining gold seed body and gold feathers, with three small sparkles around it.
BOTTOM-LEFT   ITA:    a decorated wooden battledore paddle (hagoita) alone, seen face-on: a flat rounded rectangular wooden bat with a short handle, pale wood, a red and gold floral pattern on the face. Drawn standing upright, handle at the bottom.
BOTTOM-RIGHT  POW:    a bold cartoon impact burst - a spiky white star shape with a thick black outline and a yellow inner glow, the kind drawn at the moment a bat strikes a ball. No text inside it.

STYLE: Cute chunky hand-drawn cartoon. Very thick smooth black outlines, flat saturated colours, one simple highlight, almost no shading. Transparent background (PNG alpha). No ground, no shadow, no base plate, no white halo, no frame, no text, no letters, no numbers, no Japanese characters. Nothing but the four objects.
```

### 5枚目 HANE_BG　庭

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A quiet Japanese garden on a clear New Year morning, seen straight on. Along the TOP of the picture, a pale winter sky with a few soft clouds and a bare plum branch with pink blossoms reaching in from one side. Along the BOTTOM, a swept sandy courtyard with a low stone lantern at one edge and a clipped pine. Between them, a long horizontal band of plain pale sand and a distant tiled wall.

**Keep the whole MIDDLE of the picture calm and plain** - two characters stand facing each other there and a shuttlecock flies between them, so nothing busy, no strong patterns, no people and no strong shadows in the middle band.

No characters, no horses, no shuttlecock, no paddles, no text, no letters, no numbers, no Japanese characters, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 5枚を `_art/hanetsuki/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/hanetsuki/sheets/HANE_ICON.png images/icon/hanetsuki.webp`。
   **題字をあとから乗せる道具は無い（消した）。**
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ・ブルマは**足もと**をそろえて切る。小物は自分の形のまま。
   **アフワとブルマは、切ったあとの大きさを数字で見くらべること。**
   どちらかが大きいと、向かいあわせたときに不公平に見える

## 4. 遊びの中身（作る側へのメモ）

### ⚠ これは「相手がいるゲーム」。かならず入れるもの

**これまでの相手つきゲームと同じ決まりがある。**

- **強さ10段。** 1が いちばん弱く、10が いちばん強い
- **ふたりよう。** 1台の端末で2人。下がプレイヤー1、上がプレイヤー2
- **強さは出す前に実測する。** `_art/hanetsuki/measure.js` を書いて、
  各段のCPUどうし・CPU対模型の人を何百回も戦わせ、勝率を表にしてから出す。
  **目分量で「だいたい強い」と決めない**

### 芯

- **指だけ。羽子板をなぞって左右に動かす。十字ボタンは作らない**
- 羽根は上下に行き来する。**板に当たった場所で返る角度が変わる**
  （まん中なら まっすぐ、端なら斜め）のが、唯一の操作の深み
- 落としたら相手に1点。**負けたほうは顔に墨**（`images/kakizome/blot.webp` を
  顔の上に重ねる）
- 続けて打ちあった回数（ラリー）を見せる。**長いラリーほど羽根が速くなる**
- 世界が動いて見えるように、**打った瞬間の POW と、羽根の軌跡**は必ず入れる

### かきぞめ（1/4）で分かったこと

- **なぞる系は、ずれを「両方向から」測ること。**
  お手本→なぞった道 だけだと、書き出しにちょん と触るだけで満点になる。
  逆だけだと、線の上をぐるぐるして稼げる。両方の平均にすれば、
  なぞり残しも はみ出しも同じように引かれる。
- **CSS の `aspect-ratio` は `height:100%` に負ける。**
  正方形の紙が 298x542 になって字がのびた。
  「はばとたての小さいほう」に合わせるのは CSS だけでは書けないので、
  JS で入れること。**`clientWidth` には padding が入る**のも忘れない。
  flex の中では `flex: 0 0 auto` も要る（でないと横だけ縮められる）。
- **画面の書きかえは、できごとを全部さばいてから1回だけ。**
  1本ごとにお手本を引きなおしたら、字の最後の1本を書いた瞬間に
  つぎの字のお手本が出て、まだ消えていない自分の字と重なった。
- **運の要素が無いゲームは、腕前がそのまま点になる。**
  たこあげ（空の運が大きい）は上の3段が同じ段に入ってしまったが、
  かきぞめは4段ともきれいに分かれた。
