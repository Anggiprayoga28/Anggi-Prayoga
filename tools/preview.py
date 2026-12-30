"""Pratinjau lokal dengan dukungan pencarian posisi di video MP4."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


class PreviewHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        if path.suffix.lower() != ".mp4" or not path.is_file():
            return super().send_head()

        stat = path.stat()
        size = stat.st_size
        first, last = 0, size - 1
        modified = self.date_time_string(stat.st_mtime)
        requested = self.headers.get("Range", "")
        match = re.fullmatch(r"bytes=([0-9]{0,19})-([0-9]{0,19})", requested)
        if self.headers.get("If-Range", modified) != modified:
            match = None
        partial_request = bool(match and any(match.groups()))
        if partial_request:
            begin, end = match.groups()
            if begin:
                first = int(begin)
                if end:
                    last = min(int(end), size - 1)
            else:
                first = max(0, size - int(end))
            if first > last:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None

        stream = path.open("rb")
        stream.seek(first)
        self.remaining = last - first + 1
        self.send_response(206 if partial_request else 200)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Last-Modified", modified)
        self.send_header("Content-Length", str(self.remaining))
        if partial_request:
            self.send_header("Content-Range", f"bytes {first}-{last}/{size}")
        self.end_headers()
        return stream

    def copyfile(self, source, output):
        try:
            if self.remaining is None:
                return super().copyfile(source, output)
            while self.remaining:
                data = source.read(min(self.remaining, 128 * 1024))
                if not data:
                    break
                output.write(data)
                self.remaining -= len(data)
        except (BrokenPipeError, ConnectionResetError):
            # A seek or closing the player cancels the previous transfer.
            pass


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    handler = partial(PreviewHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Beranda portofolio di http://127.0.0.1:{args.port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
