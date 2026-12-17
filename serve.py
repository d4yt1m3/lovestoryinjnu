"""Serve the local WebGAL build with reusable browser connections."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "4173"))
    with PreviewServer(("127.0.0.1", port), partial(Handler, directory="dist")) as server:
        print(f"http://127.0.0.1:{port}/", flush=True)
        server.serve_forever()
