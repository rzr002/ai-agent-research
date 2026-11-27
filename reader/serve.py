"""Serve the current generated reader on this Mac's loopback interface."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

READER = Path(__file__).resolve().parents[1] / "index.html"
PORT = 8769
ALLOWED_HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}


class ReaderHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond(include_body=True)

    def do_HEAD(self):
        self.respond(include_body=False)

    def respond(self, include_body):
        if self.headers.get("Host") not in ALLOWED_HOSTS:
            self.send_error(400)
            return
        path = urlsplit(self.path).path
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if path not in {"/", "/index.html"} or not READER.is_file():
            self.send_error(404)
            return
        html = READER.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(html)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if include_body:
            self.wfile.write(html)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", PORT), ReaderHandler) as server:
        server.serve_forever()
