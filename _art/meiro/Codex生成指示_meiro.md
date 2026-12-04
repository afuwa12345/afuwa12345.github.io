# Codex 一括生成指示：ゲーム「アフロめいろ」

下の「生成リスト」の4枚を、順番にすべて生成すること。画像生成は内蔵 image_gen を使い、1回の生成で1枚ずつ作る。
パスはすべて `00_サイト本体/` からの相対パス。

> **アイコンを1枚目に置いてある。かならずそこから描くこと。**
> くずし・五目・行列と、3回つづけてアイコンだけが手に入らなかった。3回とも指示書の最後に置いていて、
> 生成が途中で打ち切られると、いつもアイコンから落ちていた。順番を変えたら一発で出た。
> **1枚目だけで力が尽きたら、そこで止めて報告していい。**

- 共通ブロック（COMMON / CHARACTERS / COMMON_BG / COMMON_ICON）と参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付してから描くこと。** あれがキャラのデザインの正解で、
  文章の説明より優先。添付せずに描くと、別のキャラになる。
- 題字のお手本に `_art/race/sheets/RACE_ICON_v4.png` と `_art/tsumiki/sheets/TSUMIKI_ICON.png` を添付する。
  （つみきの題字は一発できれいに出た実物）
- 保存先は `_art/meiro/sheets/`。
- 上書きしない。毎回できあがりを確かめて、ずれていたら最大2回まで作り直す。
- **全部終わったら、保存したファイルのフルパスを一覧で報告すること。**

**このゲームはパックマン。** 上から見た迷路の中をアフワが走って、落ちているニンジンを
ぜんぶ食べる。鬼（ライバル馬4頭）に捕まったら終わり。たまに落ちている大きなニンジンを
食べているあいだだけ、逆に鬼を追いかえせる。

**だから、この指示でいちばん大事なのは2枚目のアフワ6コマ。**
向きが変わるたびに大きさや高さが変わると、迷路の通路の中で1頭だけ浮いて見える。
**6コマぜんぶ、おなじ大きさ・おなじ中心**で描いてもらうこと。

## 0. いちばん大事な作りの決まり

スマホで、迷路のマス1つは **22px 四方くらい**。迷路は横15マス・たて17マスくらい。
アフワも鬼も、1マスにぴったり収まる大きさで描く。

- **真上から見た絵ではなく、横から見た絵でよい**（パックマンの本家と同じ、ほぼ正面）。
  ただし**上を向いた顔・下を向いた顔も要る**ので、そこだけは向きを描き分ける
- **迷路のかべと、ニンジンは描かない。** かべは code で引く（角の丸い線）。
  ニンジンはサイトにある絵を使う
- 小さいので、線は太く、色は少なく、形ははっきり。影のグラデーションは要らない
- 字は入れない（アイコンの題字だけは別）

## 1. 生成リスト

| 順 | 保存先 | 中身 | 参照画像 |
|---|---|---|---|
| 1 | `_art/meiro/sheets/MEIRO_ICON.png` | アイコン1枚（題字つき） | ICON, MASTER |
| 2 | `_art/meiro/sheets/MEIRO_AFUWA.png` | アフワ6コマ（3x2・透過） | MASTER |
| 3 | `_art/meiro/sheets/MEIRO_ONI.png` | 鬼4頭（2x2・透過） | MASTER |
| 4 | `_art/meiro/sheets/MEIRO_BG.png` | 迷路のしたじきになる芝生1枚（たて長） | BG |

1枚目 … COMMON_ICON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の ICON
2枚目 … COMMON ＋ CHARACTERS(ALL + AFUWA) ＋ 下の AFUWA
3枚目 … COMMON ＋ CHARACTERS(ALL + KUROFUWA + BURUMA + YANCHA + GINMA) ＋ 下の ONI
4枚目 … COMMON_BG ＋ 下の BG（キャラは出てこない）

## 2. 個別指示

### 1枚目 MEIRO_ICON　丸バッジ（題字つき）

```text
Use the built-in image_gen tool. Generate ONE square image, 1024x1024. This is a single icon, NOT a grid.

A round game-icon badge sticker, like a mobile game app icon: a bright green outer ring, a thick white rim inside it, and the scene filling the circle. Thick black outlines, bold saturated colours, glossy sticker look, same art style as the attached icon reference.

Inside the circle: a cheerful maze-chase scene seen from slightly above. Thick rounded bright-blue maze walls run across the circle, leaving clear open corridors between them. A trail of small orange carrots lies along one corridor. AFUWA the cream afro horse with the dark chocolate-brown afro runs along that corridor towards the viewer's left, mouth wide open about to eat a carrot, both arms out, leaning into the run. Behind AFUWA, peeking around a corner further back, are the heads of two rival afro horses chasing: one with a very dark navy-blue afro and one with a bright sky-blue afro. Keep them small and clearly behind.

The attached character sheet (AFRO_MASTER) is the authoritative model: a round flat face with a small oval muzzle inside the lower face, the snout never sticking out forward, one enormous round fluffy afro wrapping the whole head, two small pointed ears, simple black dot eyes.

Leave room across the bottom of the circle for the title.

TITLE: write the Japanese title 「アフロめいろ」 across the bottom of the badge, large and bold, OVERLAPPING the lower edge of the circle and sticking out slightly past it. Match the title style of the two attached reference badges EXACTLY: a heavy rounded Japanese gothic face, solid bright yellow fill with no gradient, a thick black outline, and a thick white outer outline around that, set on a gentle upward arc, with a soft drop shadow. The six characters must be large — about 85% of the circle's width — evenly spaced and perfectly legible.

**The title is the whole point of this image.** Spell it EXACTLY 「アフロめいろ」 — six characters, no more, no fewer — and put no other text anywhere in the image. Before you say this is finished, look at the image you made and read the characters back. If any is missing, wrong, or mangled, generate it again.

BACKGROUND outside the circle: transparent (PNG alpha). The badge must be a perfect circle, fully inside the canvas with a small margin, nothing cut off.
```

### 2枚目 MEIRO_AFUWA　アフワ6コマ（3x2・透過）

**この6コマが、この指示書のいちばん大事なところ。**
迷路の中を走りながら、向きと口の開け閉めが入れかわる。

```text
Use the built-in image_gen tool. Generate ONE image, 1536x1024, laid out as a 3x2 grid of SIX separate poses of THE SAME ONE CHARACTER (three cells across, two cells down).

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the same round flat-faced head, the small soft oval muzzle inside the lower face, the same eyes, the same body proportions, the same colours, the same thick line weight. The snout does NOT stick out forward like a real horse's. Do NOT invent a new character. Do NOT copy the sheet's text, labels or layout.

All six cells show AFUWA: a chibi afro horse standing and running on two legs, cream / pale ivory body and face, dark chocolate-brown afro and tail, pink round cheek dots, light brown muzzle. Full body, nothing cut off.

**THIS IS THE MOST IMPORTANT RULE: all six poses must be the SAME CHARACTER at EXACTLY the SAME SIZE, centred the same way in their cell.** These six frames swap from one to the next many times a second, so a change in size or height makes the character jump around. Each figure fills about 76% of the height of its cell.

Reading left to right, top row then bottom row:
1. RIGHT, MOUTH OPEN:  seen from the side facing RIGHT, running, mouth wide open as if about to eat, front leg forward, arms swinging.
2. RIGHT, MOUTH SHUT:  the SAME side-on right-facing run, same size and position, but the mouth closed in a small happy line and the legs in the opposite stride.
3. UP, MOUTH OPEN:     seen FROM BEHIND, running away from the viewer, so you mostly see the back of the enormous afro, the tail, and the backs of two legs. A sliver of the muzzle shows past the side of the afro, mouth open.
4. UP, MOUTH SHUT:     the same from-behind pose, same size, opposite stride, no muzzle showing.
5. DOWN, MOUTH OPEN:   seen FROM THE FRONT, running towards the viewer, face fully visible, mouth wide open.
6. DOWN, MOUTH SHUT:   the same front-on pose, same size, opposite stride, mouth closed in a small happy line.

There is no LEFT-facing pose: the game mirrors the right-facing ones.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no maze, no carrots, no text, no letters, no numbers. Nothing but the six figures.
```

### 3枚目 MEIRO_ONI　鬼4頭（2x2・透過）

迷路の中を追いかけてくる4頭。**入れかわりはしないが、1マスに4頭ならぶので大きさをそろえる。**

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate characters.

REFERENCE: The attached character sheet (AFRO_MASTER) is the authoritative model and overrides anything written below. Copy the character design EXACTLY: the round flat-faced head, the small soft oval muzzle inside the lower face, the eyes, the body proportions, the thick line weight. The snout does NOT stick out forward. Do NOT copy the sheet's text, labels or layout.

Four DIFFERENT chibi afro horses, each standing and running on two legs, seen FROM THE FRONT, full body, nothing cut off. They are chasing someone: each one leans forward with both arms reaching out ahead of it, in a comic "coming to get you" run.

**All four must be at EXACTLY the SAME SIZE, with the feet on the same line in every cell**, each filling about 76% of the height of its cell. They stand side by side in the game, so one that is bigger or lower looks wrong.

TOP-LEFT     KUROFUWA: dark grey body with a lighter grey muzzle, very dark NAVY-BLUE afro and tail (not pure black), thick angry eyebrows, stern frown. The scary one.
TOP-RIGHT    BURUMA:   pure white body and face, bright sky-blue afro and tail, sharp angry-looking eyebrows, open cheeky grin. Cocky.
BOTTOM-LEFT  YANCHA:   cream body, GOLDEN-YELLOW afro and tail, narrowed mischievous eyes, a straw stalk held in the corner of its mouth. The troublemaker.
BOTTOM-RIGHT GINMA:    pale off-white body, grey muzzle, silver-grey afro and tail, heavy-lidded half-closed eyes and a flat mouth. Cool and unimpressed.

The four afro colours must be clearly different from each other at a glance, even at thumbnail size.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no base, no white halo, no maze, no text, no letters, no numbers. Nothing but the four figures.
```

### 4枚目 MEIRO_BG　迷路のしたじきになる芝生

```text
Use the built-in image_gen tool. Generate ONE image, 1024x1536 (TALL, portrait), no transparency. This is a single background picture, NOT a grid.

STYLE: Flat vector illustration, same look as the attached background reference: soft flat colour bands, simple silhouette shapes, no outlines on the scenery, calm and a little retro. NOT 3D, NOT photo-real.

A horse paddock seen STRAIGHT DOWN FROM ABOVE, in the late afternoon. Mostly a calm field of mown grass in two or three very close shades of green, laid in wide soft stripes like a mown lawn, with a few tiny scattered clover and dandelion specks. Around the very edge of the picture, a narrow border of darker ground: packed sandy dirt with a few hoof prints, and at the four corners a small round straw bale seen from above.

**Keep the whole MIDDLE of the picture calm and even** — a maze of bright blue walls is drawn on top of the centre and must stay perfectly readable. Nothing busy, nothing bright, no large shapes and no strong light or shadow in the middle. The grass stripes must be very low contrast, almost the same green, so they never read as walls.

No characters, no maze, no walls, no carrots, no text, no letters, no numbers, no logos, no watermark.
```

---

## 3. 絵が出てきたあと（人の作業）

1. 4枚を `_art/meiro/sheets/` に置いて**コミット・push する**
2. アイコンは `python _art/tools/icon.py _art/meiro/sheets/MEIRO_ICON.png images/icon/meiro.webp`。
   **題字をあとから乗せる道具は無い（消した）。** 題字が出なかったら、
   `_art/tsumiki/sheets/TSUMIKI_ICON.png` を添付して「この題字とそっくりに」と頼んで描きなおすこと
3. 切り分けは Claude がやる。**`split4.py` は使わない。**
   アフワ6コマも鬼4頭も、**足もと**をそろえて、おなじ大きさの正方形で切る
   （`_art/sugoroku/cut.py` のやりかた）。
   アフワは切ったあと、6コマの中身の高さと足もとの位置を数字で出して確かめること。
   左向きは切らない。code で左右反転して使う

## 4. 遊びの中身（作る側へのメモ）

ふつうのパックマン。自分で考えたルールは足さない（面白くならなかった実績がある）。
迷路・ニンジン全部食べたら次の面・鬼4頭・大きいニンジンで逆に追いかえせる。

必ず入れるもの:

- **鬼は4頭それぞれ別の追いかけかたをする。** 本家と同じで、まっすぐ追う／先回りする／
  気まぐれ／遠いときだけ寄ってくる。4頭とも同じ動きだと、ただ逃げるだけの作業になる
- **逃げ場を作る。** 左右のはしはつながっていて、画面の外へ出ると反対から出てくる。
  のぼり（12/2）では「反対から出ると自分を見失う」ので止めたが、
  **迷路は上から見ていて自分の場所が分かるので、ここは本家どおり通してよい**
- **大きいニンジンを食べたら、鬼を青くして逃がす。** 戻るまでの残り時間が見えること。
  いきなり戻ると理不尽になる
- **アフワは6コマを使い分ける。** 向き4つ（左は右の反転）と、口の開け閉めを
  交互に。止まっているときは口を閉じる。これが「同じキャラの2コマ以上」の決まりのぶん
- **世界を動かす。** 芝生をゆっくり流す／寄り引きさせる。ニンジンは軽く上下させる
- **捕まった瞬間に、ヒットストップ・画面ゆれ・フラッシュ**（手順書の決まり、3つ以上）

鬼がいるので**強さは実測する**。`_art/meiro/measure.js` を書いて、
逃げかた（いちばん近い鬼から遠ざかる・ニンジンの多いほうへ行く）を3段の腕前でまわし、
食べたニンジンの数と残機の中央値から成績の境目を決めること。
**とくに鬼の速さは、人の速さより少しだけ遅くすること。** 同じ速さにすると、
後ろから追われた時点で詰みになって、どの腕前でも同じ点になる。
