"""Serves the site locally for previews, telling the browser to keep no copy.

Python's http.server sends no Cache-Control, so browsers reused stale pages and
iframes after an edit and showed a version that no longer existed.
Run from the repo root: python3 dev/serve.py [port]
"""
import http.server, sys

class NoStore(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8770
http.server.ThreadingHTTPServer(('127.0.0.1', port), NoStore).serve_forever()
