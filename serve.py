"""Serve the local preview and allow video frame seeking with HTTP byte ranges."""

import argparse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from shutil import copyfileobj


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        self.video_bytes = None
        super().__init__(*args, directory=str(Path(__file__).resolve().parent), **kwargs)

    def send_head(self):
        self.video_bytes = None
        video = Path(self.translate_path(self.path))
        request = self.headers.get("Range", "")
        if video.suffix.lower() != ".mp4" or not video.is_file() or not request:
            return super().send_head()

        size = video.stat().st_size
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", request.strip())
        if not match or not any(match.groups()):
            return super().send_head()

        first, last = match.groups()
        start = int(first) if first else max(0, size - int(last))
        end = min(size - 1, int(last)) if first and last else size - 1
        if not 0 <= start <= end:
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        source = video.open("rb")
        source.seek(start)
        self.video_bytes = end - start + 1
        self.send_response(HTTPStatus.PARTIAL_CONTENT)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self.video_bytes))
        self.end_headers()
        return source

    def copyfile(self, source, outputfile):
        if self.video_bytes is None:
            copyfileobj(source, outputfile)
            return
        remaining = self.video_bytes
        while remaining:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", default=8000, type=int)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"Apex Table preview at http://127.0.0.1:{server.server_port}/", flush=True)
        server.serve_forever()
