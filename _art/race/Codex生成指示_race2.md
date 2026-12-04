# Codex 生成指示（追加）：アフロ追い比べの「走りの2コマ目」

**急ぎではない。** きょうのぶんのゲームの絵が先。手がすいたときに回すこと。

いまアフロ追い比べは、**1頭につき走る絵が1枚しか無い。**
手順書の最低ラインのいちばん上（「キャラのコマを複数枚使う」）だけが
満たせていない。跳ねかたは拍に合わせて動かしてあるが、
**脚は止まったまま**なので、よく見ると滑って見える。

この1枚（4頭ぶん）が来れば、そこが埋まる。

- 共通ブロックと参照画像は `_art/COMMON.md` のものを使う。
- **`_art/ref/AFRO_MASTER.png` を必ず添付する。**
- **さらに `_art/race/sheets/RACE_RUN_v3.png` を必ず添付する。**
  これが1コマ目。**2コマ目は、これと対になる絵でなければ意味が無い。**
- 保存先は `_art/race/sheets/RACE_RUN2.png`。

## いちばん大事なこと

2コマ目は、1コマ目と**入れかわりながら**使う。だから:

1. **4頭とも、1コマ目とおなじ大きさ・おなじ向き・おなじ画風**
2. **ひづめのいちばん下の線が、1コマ目とおなじ高さ**
3. **体（胴）の高さと中心も、1コマ目とおなじ**
4. ちがうのは**脚と尾とたてがみの位置だけ**

1枚目と2枚目で体の大きさや高さが変わると、
走っているのではなく、伸び縮みしているように見える。

```text
Use the built-in image_gen tool. Generate ONE square image, 1536x1536, laid out as a 2x2 grid of FOUR separate characters.

REFERENCE — READ THIS FIRST: two images are attached.
  * AFRO_MASTER is the character design. Copy it exactly.
  * RACE_RUN_v3 is THE SAME FOUR CHARACTERS IN THE SAME FOUR CELLS, in the FIRST frame of a running cycle. The image you are making now is the SECOND frame of that same cycle.

This is a two-frame run cycle. The two frames are swapped back and forth, so they must match in everything except the legs.

MATCH THE ATTACHED RACE_RUN_v3 EXACTLY IN:
  - which character is in which cell (top-left, top-right, bottom-left, bottom-right — same order, same colours)
  - the direction they face (running to the RIGHT, seen from the side)
  - the overall body size, and how big each one is inside its cell
  - the height of the body and head above the ground
  - **the ground line: the lowest hoof must touch the SAME height in the cell as in frame 1**
  - the line weight, the flat colours, the little speed streaks behind and the small dust puff at the back hoof

CHANGE ONLY THE LEGS, TAIL AND MANE, to the opposite half of the gallop:
  - In frame 1 the FRONT leg is reaching forward and the BACK leg is pushed back behind. In frame 2, SWAP them: the leg that was forward is now tucked back under the body, and the leg that was back is now swinging forward.
  - The tail streams slightly higher than in frame 1.
  - The afro bounces very slightly higher — no more than a few percent. It must not change size.
  - The face, the expression and the body shape stay EXACTLY as in frame 1.

STYLE: Cute chunky hand-drawn cartoon mascot. Very thick smooth black outlines, flat colours, almost no shading. Transparent background (PNG alpha). No floor, no shadow, no text, no letters, no numbers. Nothing but the four running figures and the speed streaks and dust puffs that frame 1 already has.

Before you say this is finished, put your image next to the attached RACE_RUN_v3 and check: are the four characters the same size? Is the lowest hoof at the same height? If not, generate it again.
```

## 絵が来たあと

1. `_art/race/sheets/RACE_RUN2.png` に置いてコミット・push
2. `python _art/race/cut.py`
   2コマ目があれば自動で `images/race/run_<名前>2.webp` も作る。
   **`split4.py` は使わない。** 1枚ずつ余白を詰めるので、
   入れかわった瞬間に大きさが変わる
3. 走らせるほうの差しかえは、`game/race.html` の `draw()` にある
   `phaseOf(e)`（0が着地、0.5が宙のてっぺん）を使って、
   `ph < 0.5` なら1コマ目、そうでなければ2コマ目に `src` を差しかえるだけ。
   跳ねと縮みの計算はもう入っているので、そのままでよい
