#!/bin/sh
set -eu

site_dir=$(CDPATH='' cd -- "$(dirname "$0")" && pwd -P)

if ! command -v python3 >/dev/null 2>&1; then
  echo 'お知らせ編集画面を開くには Python 3 が必要です。' >&2
  exit 1
fi

exec python3 - "$site_dir" <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys

site_dir = Path(sys.argv[1])
if not (site_dir / "manage-news.html").is_file():
    sys.exit("open-news.sh を Cango フォルダに置いて実行してください。")

handler = partial(SimpleHTTPRequestHandler, directory=str(site_dir))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    url = f"http://127.0.0.1:{server.server_port}/manage-news.html"
    print(f"お知らせ編集画面　{url}", flush=True)
    print("終了するにはこのターミナルで Ctrl+C を押してください。", flush=True)
    try:
        try:
            subprocess.run(["open", url], check=True)
        except (OSError, subprocess.CalledProcessError):
            print("ブラウザーで上のURLを開いてください。", file=sys.stderr, flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nお知らせ編集用のサーバーを終了しました。")
PY
