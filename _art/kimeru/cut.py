"""アフロ馬で決めよう の絵を images/kimeru/ に入れる。
使いかた: python -I -X utf8 _art/kimeru/cut.py （00_サイト本体 で実行）
走り1コマ目は images/top/run_*.webp（線と砂けむりは消す）、2コマ目は sheets/RUN2.png。
頭の大きさと位置を1コマ目にそろえる。6〜8頭目（モモ・ミドリ・レモン）はブルマの青だけ色を変えたもの。
ヤンチャはタバコをくわえているので使わない（友だちや家族に送る画像に出るため）。"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
NA = ['afuwa', 'buruma', 'chafuwa', 'ginma', 'kurofuwa', 'yancha']   # yancha は RUN2.png のならびのために残す（書き出さない）
OUT, S = 'images/kimeru/', 360
os.makedirs(OUT, exist_ok=True)

def ichiban(im):
    """つながったかたまりのうち、いちばん大きいものだけ残す"""
    a = np.asarray(im).copy(); lab, n = ndimage.label(a[:, :, 3] > 90)
    a[lab != np.argmax(np.bincount(lab.ravel())[1:]) + 1] = 0
    al = a[:, :, 3].astype(int); a[:, :, 3] = np.clip((al - 90) * 255 // 140, 0, 255)
    return Image.fromarray(a)

def iro(im, hue, sat=1.0, val=1.0):
    a = np.asarray(im.convert('RGBA')).copy(); hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(int).copy()
    m = (abs(hsv[:, :, 0] - 142) < 22) & (hsv[:, :, 1] > 60)
    hsv[m, 0] = hue; hsv[m, 1] = np.clip(hsv[m, 1] * sat, 0, 255); hsv[m, 2] = np.clip(hsv[m, 2] * val, 0, 255)
    a[:, :, :3] = np.asarray(Image.fromarray(hsv.astype('uint8'), 'HSV').convert('RGB')); return Image.fromarray(a)

def save(im, n): im.save(OUT + n + '.webp', quality=86, method=4)
def dasu(im, n):
    save(im, n)
    if 'buruma' in n:
        save(iro(im, 236, .62, 1.04), n.replace('buruma', 'momo')); save(iro(im, 88, .78, .9), n.replace('buruma', 'midori')); save(iro(im, 33, 1.15, 1.06), n.replace('buruma', 'lemon'))

def futa(im):
    """アフロの 上・左・右 のはし"""
    m = np.asarray(im)[:, :, 3] > 128; ys = np.where(m.any(1))[0]; top = ys[0]
    xs = np.where(m[top:top + int((ys[-1] - top) * .42)].any(0))[0]; return top, xs[0], xs[-1]

sh = Image.open('_art/kimeru/sheets/RUN2.png').convert('RGBA')
for i, n in enumerate(NA):
    if n == 'yancha': continue
    a = ichiban(Image.open(f'images/top/run_{n}.webp').convert('RGBA'))
    b = ichiban(sh.crop((i % 3 * 512, i // 3 * 512, i % 3 * 512 + 512, i // 3 * 512 + 512)))
    ta, la, ra = futa(a); tb, lb, rb = futa(b); k = (ra - la) / (rb - lb)
    b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS); tb, lb, rb = futa(b)
    ba = a.getbbox()[3]; bb = b.getbbox()[3]
    box = 800
    fa = Image.new('RGBA', (box, box)); fb = Image.new('RGBA', (box, box))
    x0 = (box - (ra - la)) // 2 - 10
    h2 = bb - tb; sc = min(1, 750 / h2)
    fa.alpha_composite(a, (max(0, x0 - la), box - 6 - ba - 20)) if box - 26 - ba >= 0 else fa.alpha_composite(a.crop((0, ba - box + 6, a.width, a.height)), (max(0, x0 - la), 0))
    c = b.crop(b.getbbox()); off = b.getbbox()
    fb.paste(c, (x0 - lb + off[0], box - 6 - c.height), c)
    print(n, '頭の幅', ra - la, '倍率', round(k, 2), '1コマ目の高さ', ba - ta, '2コマ目', c.height)
    dasu(fa.resize((S, S), Image.LANCZOS), n + '1'); dasu(fb.resize((S, S), Image.LANCZOS), n + '2')
    for mood, f in (('futsu', 'futsu'), ('make', 'odoroki'), ('kachi', 'warai')):
        p = f'images/find/{n}_{f}.webp'
        if not os.path.exists(p): p = f'images/find/{n}_futsu.webp'
        dasu(Image.open(p).convert('RGBA'), f'{n}_{mood}')
g = Image.open('_art/kimeru/sheets/BG.png').convert('RGB'); g = g.crop((0, 0, g.width, 666)).resize((1100, round(666 * 1100 / g.width)), Image.LANCZOS)
w = Image.new('RGB', (2200, g.height)); w.paste(g, (0, 0)); w.paste(g.transpose(Image.FLIP_LEFT_RIGHT), (1100, 0))
w.save(OUT + 'bg.webp', quality=82, method=4); print('bg', w.size)
