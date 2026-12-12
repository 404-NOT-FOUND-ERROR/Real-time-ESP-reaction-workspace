"""Serve the reaction demos and the expression library from their local sources."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


class WorkspaceHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, library, **kwargs):
        self.library = library
        super().__init__(*args, **kwargs)

    def translate_path(self, path):
        requested = unquote(urlsplit(path).path)
        if requested.startswith("/library/"):
            target = (self.library / requested.removeprefix("/library/")).resolve()
            if not target.is_relative_to(self.library):
                return str(self.library / "__outside_mount__")
            return str(target)
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    repository = Path(__file__).resolve().parents[1]
    bundled_library = repository / "library"
    local_library = repository.parents[2] / "ESP AirBoat" / "expression-library"
    default_library = bundled_library if (bundled_library / "docs/product/expression-workbench-data.js").is_file() else local_library
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8769)
    parser.add_argument("--library", type=Path, default=default_library)
    args = parser.parse_args()
    library = args.library.resolve()
    if not (library / "docs/product/expression-workbench-data.js").is_file():
        parser.error("Run git submodule update --init library, or pass --library with the expression library directory.")
    handler = partial(WorkspaceHandler, directory=str(repository), library=library)
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Expression history: http://127.0.0.1:{args.port}/history/?lang=zh-CN", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
