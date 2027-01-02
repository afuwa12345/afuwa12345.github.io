"""題字 sheets/JI.png（緑の背景）を抜いて images/kimeru/ji.webp にする。
使いかた: python -I -X utf8 _art/kimeru/cut_ji.py （00_サイト本体 で実行）"""
import numpy as np
from PIL import Image
a = np.asarray(Image.open('_art/kimeru/sheets/JI.png').convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = g - np.maximum(r, b)                                  # 緑っぽさ。0=絵、255=背景
al = np.clip(255 - (m - 20) * 255 // 150, 0, 255)
g2 = np.where(m > 0, np.maximum(r, b), g)                 # ふちに残る緑を消す
im = Image.fromarray(np.dstack([r, g2, b, al]).astype('uint8'), 'RGBA')
ys, xs = np.where(al > 128); im = im.crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))
im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
im.save('images/kimeru/ji.webp', quality=88, method=4); print(im.size)
