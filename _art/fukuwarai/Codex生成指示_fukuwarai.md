# Codex 一括生成指示：ゲーム「アフロふくわらい」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> 生成が途中で打ち切られると、いつも最後の1枚から落ちる。アイコンが無いと一覧に出せない。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/daruma/sheets/DARUMA_ICON.png` と `_art/tobashi/sheets/TOBASHI_ICON.png` を添付する。
- 保存先は `_art/fukuwarai/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームは「ふくわらい」。** 顔の輪郭だけのアフワに、まゆ・目・はな口・ほっぺを
指で置いていく。置いている間は顔が見えない。ぜんぶ置いたら答え合わせ。
正しい場所に近いほど高い点。お正月の1本。

## 0. いちばん大事な作りの決まり

**2枚目の顔には、目・まゆ・はな口を描いてはいけない。** そこが全部である。
絵を描く道具は放っておくと顔を描き込むので、**描きあがりを必ず自分の目で見て、
点がひとつでも入っていたら描きなおすこと**。のっぺらぼうが正解。

- 顔とパーツは**同じ絵の大きさ・同じ線の太さ**で描く。あとで重ねるので、
  線の太さが違うと貼り絵に見える
- パーツは**顔に対する実寸**で描く（目は顔のはば1/5くらい）。
  こちらで拡大縮小しないで済むのがいちばんよい
- 顔は**まっすぐ正面向き・左右対称**。かたむけると、正解の場所が決められない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/fukuwarai/sheets/FUKUWARAI_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/fukuwarai/sheets/FUKUWARAI_FACE.png` | のっぺらぼうの顔1枚（透過） | MASTER |
| 3 | `_art/fukuwarai/sheets/FUKUWARAI_PARTS.png` | 顔のパーツ6個（3x2・透過） | MASTER |
| 4 | `_art/fukuwarai/sheets/FUKUWARAI_BG.png` | お正月の座敷1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の FACE
3枚目 … COMMON ＋ 下の PARTS（顔そのものは出てこない）
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 FUKUWARAI_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a warm red outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon references.

Inside the circle: a cheerful Japanese New Year scene. AFUWA the cream afro horse with the dark chocolate-brown afro fills most of the circle, seen from the front, head and shoulders, laughing happily — but her face is a FUKUWARAI face assembled all WRONG: both eyes sitting too high and crooked at different heights, the eyebrows slanted in opposite directions, the oval muzzle pushed off to one side near her cheek, two pink blush ovals in the wrong places. It should look silly and funny, not scary. Around her, a few flat New Year decorations: a small pine-and-bamboo kadomatsu, a red-and-white paper fan, a couple of gold confetti sparkles. Warm red and gold background inside the circle.

The attached character sheet (AFRO_MASTER) is the authoritative model for her colours, her afro and her head shape: a round flat face, one enormous round fluffy afro wrapping the whole head, two small pointed ears. Only the placement of her face parts is wrong, nothing else.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロふくわらい」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The eight characters must be large — about 90% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロふくわらい」 — eight characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 FUKUWARAI_FACE　のっぺらぼうの顔（透過）

**この1枚がゲームの土台。** ここに顔の部品が描かれていたら、ゲームが成り立たない。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a SINGLE character, NOT a grid.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same enormous round fluffy dark chocolate-brown afro wrapping the whole head, the same round flat cream-coloured face shape, the same two small pointed ears, the same colours, the same thick line weight. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

AFUWA's head and shoulders, seen from directly in front, perfectly upright and perfectly left-right symmetrical, filling most of the canvas, centred.

**CRITICAL: HER FACE IS COMPLETELY BLANK.** Draw the head, the afro, the ears and the plain cream face area — and NOTHING on the face itself. NO eyes. NO eyebrows. NO nose. NO muzzle. NO mouth. NO blush. NO freckles. NO dots. NO lines of any kind inside the face. It must look like a smooth blank mask, the way a fukuwarai board looks before the pieces are laid on it. The player places the eyes and the muzzle onto it later, so anything already there ruins the game.

Before you say this image is finished, look at the face you drew and check it. If there is even one dot, dash or shadow inside the face area, generate it again.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no frame, no text, no letters, no numbers.
```

### 3枚目 FUKUWARAI_PARTS　顔のパーツ6個（3x2・透過）

**顔（2枚目）にぴったり重なる実寸で。** 目は顔のはばの1/5くらい。

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024, laid out as a 3-wide by 2-tall grid of SIX separate face parts. No head, no face outline, no character — only the loose parts, floating on transparency.

These parts will be laid onto a separate blank cartoon horse face, so they must be drawn in the SAME cartoon style and the SAME thick black line weight as the attached character sheet (AFRO_MASTER), and at a size that suits a face about 600 pixels wide.

Reading left to right, top row then bottom row:
1. RIGHT EYE:   one simple round cartoon eye — a solid black oval with a single small white glint dot near the top left. About 120 pixels across.
2. LEFT EYE:    the mirror image of the first eye, the glint on the top right. Exactly the same size.
3. RIGHT EYEBROW: one short soft dark-brown eyebrow, a thick slightly curved tapered stroke, about 150 pixels wide.
4. LEFT EYEBROW:  the mirror image of the third. Exactly the same size.
5. MUZZLE:      the soft oval muzzle — a wide light-tan rounded oval with a thick black outline, two small dark nostril dots in its upper half and a simple curved smiling mouth line below them. About 320 pixels wide.
6. BLUSH PAIR:  two soft pink oval blush patches side by side, drawn as one piece with a gap between them about the width of a face, no outline, slightly transparent pink.

Each part sits alone in the middle of its own cell with clear space around it. Nothing touches anything else, nothing is cut off at a cell edge.

STYLE: Flat colours, very thick smooth black outlines (except the blush, which has no outline), almost no shading. Transparent background (PNG alpha). No head, no face, no skin-coloured background patch behind the parts, no shadow, no base, no white halo, no frame, no grid lines, no text, no letters, no numbers, no arrows.
```

### 4枚目 FUKUWARAI_BG　お正月の座敷

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A Japanese New Year room, seen straight on. Warm tatami matting across the lower third, a paper shoji screen wall behind, and beyond it a hint of a red-and-gold sunrise sky. Simple flat New Year decorations placed around the EDGES of the picture: a kadomatsu of pine and cut bamboo standing in the lower left corner, a small round kagami-mochi with a mandarin on a low stand in the lower right corner, a red-and-white paper fan and a few gold sparkles up near the top corners.

**Keep the whole MIDDLE of the picture calm and nearly empty** — a big cartoon horse's face is laid over the centre and the player drags small parts around it, so the middle must stay plain and uncluttered. No pattern, no objects, no strong shadows there.

No characters, no horses, no faces, no people, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/fukuwarai/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/fukuwarai/sheets/FUKUWARAI_ICON.png images/icon/fukuwarai.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/daruma/sheets/DARUMA_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   パーツ6個は **3x2** なので、`_art/daruma/cut.py` の `grid()` に cols=3, rows=2 を渡す。
   パーツは**それぞれ自分の形のまま**切る（そろえない。大きさが違うのが正しい）。
   顔は1枚なので、余白だけ詰めて切る。
   切ったあと、1個ずつの大きさを数字で出して確かめること
4. **顔ののっぺらぼうを目で確かめる。** 目や口が描かれていたら、そこで止めて描きなおし。
   消しゴムで消して進めない（線が残る）

## 4. 遊びの中身（作る側へのメモ）

ふくわらい。自分で考えたルールは足さない（面白くならなかった実績がある）。

必ず入れるもの:

- **指だけ。** パーツを指でつまんで、顔の上へ引いていって、離す。十字ボタンは作らない
- **置いている間は顔が見えない。** パーツをつまんだ瞬間、顔がまっ白（または影）になる。
  これが無いと、ただの貼り絵で、笑いが出ない
- **3回ぶん。** 1回目はふつう、2回目は顔がかたむいている、3回目は顔がゆっくり動く
- **点は「正しい場所からのずれ」で出す。** パーツごとに満点を決めて、
  ずれた距離で減らす。左右の目の高さがそろっていたら、おまけ点
- **最後に答え合わせ。** 自分が作った顔と、正しい顔を並べて見せる。
  ここがいちばん面白いところなので、ていねいに作る
- 成績の境目は**実測から決める**。`_art/fukuwarai/measure.js` を書いて、
  指のずれ（標準偏差）ちがいの4段で400回まわすこと。目分量で決めない
