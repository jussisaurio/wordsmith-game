"""Loopback-only playtest server. Every request reads the current build."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PlaytestHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        # A previous build may have cached this path with a second-resolution
        # Last-Modified timestamp. Never reuse that body on a conditional GET.
        for header in ('If-Modified-Since', 'If-None-Match'):
            if header in self.headers:
                del self.headers[header]
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument("--lab", action="store_true", help="Use a separate origin for playtest recordings")
    port = 4197 if parser.parse_args().lab else 4187
    handler = partial(PlaytestHandler, directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer(('127.0.0.1', port), handler) as server:
        server.serve_forever()
