"""曲の拍をはかって js/afro-music.js に bpm と haku を書きこむ。

■ 曲を足したら、これを1回うごかすだけ（00_サイト本体 で）
    python -X utf8 _art/night/haku.py
  bpm がまだ無い曲だけをはかって、自動で書きこむ。はかりおわった曲には触らない。
■ ためしにはかるだけ（書きこまない）
    python -X utf8 _art/night/haku.py audio/〇〇.m4a
    python -X utf8 _art/night/haku.py audio/〇〇.m4a@170   ← だいたいの速さを教える

zure は、曲を8つに切ってはかったときの拍のずれ（秒）。真ん中の値が 0.05 をこえたら
「あやしい」と出る。そのときは @ で速さを教えてはかりなおす

■ 速さがゆれる曲（生演奏のような曲。アフロ天下取れ がそう）
  zure に 0.1 をこえるところがあれば、1つの速さでは合わない。そのときは拍を1つずつ
  追いかけて、8拍ごとの時刻を hyou に書きこむ（はじめの数字が haku のかわり）"""
import os, re, sys, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
SR, HOP = 11025, 64
FPS = SR / HOP
JS = 'js/afro-music.js'

def onset(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); n = 512; w = np.hanning(n); k = (len(x) - n) // HOP
    out = np.zeros(k); prev = None
    for s in range(0, k, 4000):
        e = min(k, s + 4000); idx = np.arange(s, e)[:, None] * HOP + np.arange(n)
        m = np.log1p(20 * np.abs(np.fft.rfft(x[idx] * w, axis=1)))
        m[:, 1:8] *= 2.0                           # 低い音（キック）を重く
        d = np.diff(np.vstack([prev if prev is not None else m[:1], m]), axis=0); prev = m[-1:]
        out[s:e] = np.maximum(d, 0).sum(1)
    o = np.maximum(out - np.convolve(out, np.ones(173) / 173, 'same'), 0)
    return np.convolve(o, np.hanning(9), 'same'), len(x) / SR

def comb(o, bpm):
    return (o * np.exp(-2j * np.pi * np.arange(len(o)) / FPS * bpm / 60)).sum()

def oikake(o, b0):
    """拍を1つずつ追いかける。前の拍からの間がいつもの長さに近く、音の立ち上がりが強い所をつなぐ"""
    # まず曲全体のほんとうの速さ。倍の細かさ（8分）で見ると取りちがえにくい
    c = np.arange(b0 - 3, b0 + 3, .02); b = float(c[int(np.argmax([abs(comb(o, 2 * v)) for v in c]))])
    T = FPS * 60 / b; q = o / o.std(); n = len(q)
    d = np.arange(int(T * .85), int(T * 1.15) + 1); ba = -400 * np.log(d / T) ** 2
    ten = q.copy(); mae = np.full(n, -1)
    for i in range(d[-1], n):
        v = ten[i - d] + ba; k = int(np.argmax(v))
        ten[i] = q[i] + v[k]; mae[i] = i - d[k]
    i = n - int(T) + int(np.argmax(ten[n - int(T):])); r = []
    while i >= 0: r.append(i); i = mae[i]
    r = np.array(r[::-1]) / FPS + 256 / SR
    # 1拍ごとのがたつきをならす（前後8拍に直線をあてて、その場の値をとる）
    k = np.arange(len(r)); m = []
    for j in k:
        a, e = max(0, j - 8), min(len(r), j + 9); m.append(np.polyval(np.polyfit(k[a:e], r[a:e], 1), j))
    return b, [round(float(v), 2) for v in m[::8]] + ([round(float(m[-1] + (m[-1] - m[-9]) * (8 - (len(m) - 1) % 8) / 8), 2)] if (len(m) - 1) % 8 else [])

def hakaru(p):
    p, _, me = p.partition('@')
    o, naga = onset(p)
    # 曲のさいしょから最後まで、同じ速さで打ちつづけている拍がいちばん強く出る
    lo, hi = (float(me) - 2, float(me) + 2) if me else (80, 180)
    c = np.arange(lo, hi, .1); b = c[int(np.argmax([abs(comb(o, v)) for v in c]))]
    c = np.arange(b - .2, b + .2, .01); b = float(c[int(np.argmax([abs(comb(o, v)) for v in c]))])
    def iso(a, e):
        q = np.zeros_like(o); i, j = int(a * FPS), int(e * FPS); q[i:j] = o[i:j]
        return (-np.angle(comb(q, b)) / (2 * np.pi)) % 1
    T = 60 / b; ph = iso(0, naga)
    z = [((iso(naga * k / 8, naga * (k + 1) / 8) - ph + .5) % 1 - .5) * T for k in range(8)]
    ok = float(np.median(np.abs(z))) < .05
    print(f"{p}  bpm: {b:.2f}, haku: {ph * T + 256 / SR:.3f}  {'OK' if ok else '★あやしい'}  zure {[round(float(v), 3) for v in z]}", flush=True)
    if max(abs(v) for v in z) > .1:
        b, hyou = oikake(o, b)
        print(f"  → 速さがゆれている。bpm {b:.2f} 前後で、8拍ごとの時刻を {len(hyou)} こ書く")
        return round(b, 2), hyou, True
    return round(b, 2), round(ph * T + 256 / SR, 3), ok

def kakikomu():
    s = open(JS, encoding='utf-8', newline='').read()
    # コメントの中（まだ出さない曲）は見ない
    ato = s[s.index('var TRACKS'):]; ato = ato[:ato.index('];')]
    todo = [k for k in re.findall(r"\{[^{}]*?id: '[^']+'[^{}]*?\}", ato) if 'bpm:' not in k]
    if not todo: print('はかる曲はありません（ぜんぶ bpm が入っています）'); return
    srcs = [re.search(r"src: '([^']+)'", k).group(1) for k in todo]
    with ThreadPoolExecutor(3) as ex: res = list(ex.map(hakaru, srcs))
    for k, (b, h, ok) in zip(todo, res):
        if not ok: print('  → 書きこまずに残しました:', re.search(r"id: '([^']+)'", k).group(1)); continue
        kaku = f"haku: {h:.3f}," if isinstance(h, float) else f"hyou: [{', '.join(f'{v:g}' for v in h)}],"
        s = s.replace(k, re.sub(r"(\n\s*)(src: '[^']+',)", lambda m: f"{m[1]}{m[2]}{m[1]}bpm: {b:.2f}, {kaku}", k, count=1))
    open(JS + '.tmp', 'w', encoding='utf-8', newline='').write(s); os.replace(JS + '.tmp', JS)

if __name__ == '__main__':
    if len(sys.argv) > 1:
        with ThreadPoolExecutor(3) as ex: list(ex.map(hakaru, sys.argv[1:]))
    else: kakikomu()
