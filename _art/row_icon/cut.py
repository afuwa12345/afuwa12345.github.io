"""ROW_ICONS.png（3列×2段）を6つに切って images/tool_icon/ に入れる。
使いかた: python -I -X utf8 _art/row_icon/cut.py （00_サイト本体 で実行）"""
from PIL import Image
NA = [['world', 'board', 'comic'], ['game', 'stamp', 'keiba']]
XS, YS = [0, 522, 1007, 1536], [0, 510, 1024]
im = Image.open('_art/row_icon/sheets/ROW_ICONS.png').convert('RGBA')
# 丸の外にうっすら残った色を消す
im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 40 else (255 if v > 250 else v)))
for r in range(2):
    for c in range(3):
        k = im.crop((XS[c], YS[r], XS[c + 1], YS[r + 1]))
        k = k.crop(k.getchannel('A').getbbox())
        n = max(k.size)
        w = Image.new('RGBA', (n, n), (0, 0, 0, 0))
        w.paste(k, ((n - k.width) // 2, (n - k.height) // 2))
        # 色のついた透明部分が、縮めたときにフチへにじまないようにする
        w = w.convert('RGBa').resize((200, 200), Image.LANCZOS).convert('RGBA')
        w.save(f'images/tool_icon/{NA[r][c]}.webp', quality=88, method=6)
        print(NA[r][c], k.size)
