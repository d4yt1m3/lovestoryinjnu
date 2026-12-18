"""Serve the local WebGAL build with reusable browser connections."""
import os
import argparse
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def translate_path(self, path):
        target = Path(super().translate_path(path))
        if self.server.october and target in (Path("dist/game/scene/start.txt"), Path("dist/game/config.txt")):
            return str(Path(".cache/october") / target.name)
        return str(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--october", action="store_true")
    args = parser.parse_args()
    if args.october:
        preview = Path(".cache/october")
        preview.mkdir(parents=True, exist_ok=True)
        config = Path("dist/game/config.txt").read_text(encoding="utf-8")
        (preview / "config.txt").write_text(
            config.replace("Game_key:", "Game_key:OctoberPreview"), encoding="utf-8"
        )
        (preview / "start.txt").write_text(
            "changeBg:osmanthus-path.webp -next;\n"
            "setVar:photoSpot=0;\n"
            "choose:许知夏　·　一张纸的距离:october-xu.txt|林晚晴　·　第六十秒:october-lin.txt|陈映禾　·　快门借你一下:october-chen.txt;\n",
            encoding="utf-8",
        )
    port = int(os.environ.get("PORT", "4179" if args.october else "4173"))
    with PreviewServer(("127.0.0.1", port), partial(Handler, directory="dist")) as server:
        server.october = args.october
        print(f"http://127.0.0.1:{port}/", flush=True)
        server.serve_forever()
