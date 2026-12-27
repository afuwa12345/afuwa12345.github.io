# -*- coding: utf-8 -*-
u"""手元でサイトを見るための小さなサーバー。

本番（Cloudflare Pages）は `/keiba` のように拡張子なしで出している。
ふつうの `python -m http.server` はそれを 404 にしてしまうので、
サイト内のリンクと同じ形で確かめられなかった。

これは `/keiba` が来たら `keiba.html` を返す。本番と同じ見え方になる。

    python _art/tools/serve.py [ポート] [フォルダ]

ポートの既定は 8123、フォルダの既定はこのファイルから見た 00_サイト本体。
"""
import os
import sys
import posixpath
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse


class Handler(SimpleHTTPRequestHandler):

    def translate_path(self, path):
        # まずはふつうに解く
        tsuujou = super().translate_path(path)
        if os.path.exists(tsuujou) and not os.path.isdir(tsuujou):
            return tsuujou

        # 拡張子なしで来たら、同じ名前の .html を探す
        michi = unquote(urlparse(path).path)
        if michi.endswith('/'):
            return tsuujou
        if posixpath.splitext(michi)[1]:
            return tsuujou

        html = super().translate_path(michi + '.html')
        if os.path.isfile(html):
            return html
        return tsuujou

    def end_headers(self):
        # 直したそばから見たいので、ためこませない
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, fmt, *args):
        # 画像ひとつひとつまで出すとうるさい。失敗だけ出す
        if args and str(args[1]).startswith(('4', '5')):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    if len(sys.argv) > 2:
        folder = sys.argv[2]
    else:
        folder = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

    os.chdir(folder)
    print(u'%s を http://localhost:%d で出しています' % (folder, port))
    print(u'（拡張子なしのURLもそのまま開けます。止めるには Ctrl+C）')
    ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()


if __name__ == '__main__':
    main()
