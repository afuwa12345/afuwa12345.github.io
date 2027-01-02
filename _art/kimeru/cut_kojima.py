"""アフロ島の右下に置く小島 sheets/KOJIMA.png を images/shima/kojima.webp に、
その看板だけ（ぷるっと動かす用）を images/shima/k_kimeru.webp に入れる。位置（%）も出す。
使いかた: python -I -X utf8 _art/kimeru/cut_kojima.py （00_サイト本体 で実行）"""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
a = np.asarray(Image.open('_art/kimeru/sheets/KOJIMA.png').convert('RGBA')).copy()
al = a[..., 3].astype(int)
lab, n = ndimage.label(al > 200); big = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1
big = ndimage.binary_dilation(ndimage.binary_fill_holes(big), iterations=2)      # まわりのうすい光をすてる
a[..., 3] = np.where(big, np.clip((al - 90) * 255 // 140, 0, 255), 0)
ys, xs = np.where(a[..., 3] > 60); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
im = Image.fromarray(a).crop((x0, y0, x1, y1)); W, H = im.size
im.resize((560, round(H * 560 / W)), Image.LANCZOS).save('images/shima/kojima.webp', quality=88, method=4)
# 看板。黄色い板のかたまり＋黒いふち
r, g, b = (a[..., i].astype(int) for i in range(3))
lab, n = ndimage.label((r > 200) & (g > 150) & (b < 120) & (np.arange(a.shape[0])[:, None] > a.shape[0] * .58))
k = ndimage.binary_fill_holes(ndimage.binary_dilation(lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1, iterations=9))
ys, xs = np.where(k); p = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
s = Image.fromarray(a); s.putalpha(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))); s = s.crop(p)
s.resize((240, round(s.height * 240 / s.width)), Image.LANCZOS).save('images/shima/k_kimeru.webp', quality=90, method=4)
print('小島', 560, round(H * 560 / W), '看板', 240, round(s.height * 240 / s.width),
      f'left:{(p[0]-x0)/W*100:.2f}%;top:{(p[1]-y0)/H*100:.2f}%;width:{(p[2]-p[0])/W*100:.2f}%')
