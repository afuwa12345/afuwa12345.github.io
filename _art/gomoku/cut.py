# -*- coding: utf-8 -*-
u"""五目ならべのシートを切って images/gomoku/ に入れる。

石は「ふつう」と「光った石」を差しかえて使うので、4枚とも
おなじ大きさの正方形に、おなじ中心で切らないと、置いた石がずれる。
だから split4.py（1枚ずつ余白を詰める）ではなく、ここで別に切っている。
中心は「いちばん大きなかたまりの重心」。光のリングは石を囲んでいるので、
重心をとれば石のまん中に来る。
"""
import numpy as np
from PIL import Image
from scipy import ndimage

SHEETS = '_art/gomoku/sheets/'
OUT = 'images/gomoku/'


def cells(path):
    im = Image.open(path).convert('RGBA')
    W, H = im.width, im.height
    for x0, y0 in [(0, 0), (W // 2, 0), (0, H // 2), (W // 2, H // 2)]:
        yield im.crop((x0, y0, x0 + W // 2, y0 + H // 2))


def clean(cell, frac=0.02):
    u"""小さすぎるかたまり（生成のときに出たゴミ）を消す。"""
    a = np.asarray(cell).copy()
    m = a[:, :, 3] >= 16
    lab, n = ndimage.label(m)
    if n == 0:
        return cell, (cell.width / 2.0, cell.height / 2.0)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    keep = np.where(sizes >= sizes.max() * frac)[0] + 1
    a[~np.isin(lab, keep)] = 0
    big = np.argmax(sizes) + 1
    cy, cx = ndimage.center_of_mass(lab == big)
    return Image.fromarray(a), (cx, cy)


def square(cell, center, half, size):
    u"""center をまん中にした正方形で切って、size に落とす。"""
    cx, cy = center
    box = (int(round(cx - half)), int(round(cy - half)),
           int(round(cx + half)), int(round(cy + half)))
    pad = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
    src = cell.crop((max(0, box[0]), max(0, box[1]),
                     min(cell.width, box[2]), min(cell.height, box[3])))
    pad.paste(src, (max(0, -box[0]), max(0, -box[1])))
    return pad.resize((size, size), Image.LANCZOS)


def trim(cell, padding=6):
    a = np.asarray(cell)[:, :, 3]
    ys, xs = np.where(a >= 16)
    return cell.crop((max(0, xs.min() - padding), max(0, ys.min() - padding),
                      min(cell.width, xs.max() + 1 + padding),
                      min(cell.height, ys.max() + 1 + padding)))


def save(im, name, q=90):
    im.save(OUT + name + '.webp', 'WEBP', quality=q, method=6)
    print(u'  %-14s %dx%d' % (name, im.width, im.height))


# ---- 石。4枚とも 700px 角・おなじ中心 → 180px ----
print(u'石')
names = ['s_afuwa', 's_buruma', 's_afuwa_win', 's_buruma_win']
for cell, name in zip(cells(SHEETS + 'GOMOKU_STONE.png'), names):
    c, ctr = clean(cell)
    save(square(c, ctr, 350, 180), name)

# ---- ふたり。上半身なので余白を詰めるだけ ----
print(u'ふたり')
names = ['p_afuwa', 'p_afuwa_win', 'p_buruma', 'p_buruma_win']
for cell, name in zip(cells(SHEETS + 'GOMOKU_PLAYER.png'), names):
    c, _ = clean(cell)
    t = trim(c)
    h = 220
    save(t.resize((int(round(t.width * h / float(t.height))), h), Image.LANCZOS), name)

# ---- 盤。線は引いてないので、そのまま詰めて使う ----
print(u'盤')
b = Image.open(SHEETS + 'GOMOKU_BOARD.png').convert('RGBA')
b = trim(b, 0).resize((760, 760), Image.LANCZOS)
save(b, 'board', 92)
