"""A tiny fake Turso server (Hrana-over-HTTP /v2/pipeline) backed by sqlite3.

Used to test libsql_http.py without network access or a real Turso account.
Run standalone:  python tests/mock_turso.py 8099 [token]
"""
import base64
import json
import sqlite3
import sys
import threading
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def _cell(v):
    if v is None:
        return {"type": "null"}
    if isinstance(v, int):
        return {"type": "integer", "value": str(v)}
    if isinstance(v, float):
        return {"type": "float", "value": v}
    if isinstance(v, bytes):
        return {"type": "blob", "base64": base64.b64encode(v).decode().rstrip("=")}
    return {"type": "text", "value": v}


def _arg(a):
    t = a["type"]
    if t == "null":
        return None
    if t == "integer":
        return int(a["value"])
    if t == "float":
        return float(a["value"])
    if t == "blob":
        return base64.b64decode(a["base64"] + "=" * (-len(a["base64"]) % 4))
    return a["value"]


class MockTurso:
    def __init__(self, token="secret"):
        self.token = token
        self.db = sqlite3.connect(":memory:", check_same_thread=False, isolation_level=None)
        self.lock = threading.RLock()
        self.streams = {}  # baton -> True while a stream holds the write lock
        self.requests = 0

    def handler(self):
        outer = self

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_POST(self):
                outer.requests += 1
                if self.headers.get("Authorization") != f"Bearer {outer.token}":
                    return self._send(401, {"error": "unauthorized"})
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                baton = body.get("baton")
                if baton and baton not in outer.streams:
                    return self._send(400, {"error": "stream expired"})
                outer.lock.acquire()
                try:
                    if baton is None:
                        baton = uuid.uuid4().hex
                    results, closed = [], False
                    for req in body["requests"]:
                        if req["type"] == "close":
                            closed = True
                            results.append({"type": "ok", "response": {"type": "close"}})
                            continue
                        st = req["stmt"]
                        try:
                            cur = outer.db.execute(st["sql"], [_arg(a) for a in st.get("args", [])])
                            cols = [{"name": d[0], "decltype": None} for d in (cur.description or [])]
                            rows = [[_cell(v) for v in r] for r in cur.fetchall()] if cols else []
                            results.append({"type": "ok", "response": {"type": "execute", "result": {
                                "cols": cols, "rows": rows,
                                "affected_row_count": max(cur.rowcount, 0),
                                "last_insert_rowid": str(cur.lastrowid) if cur.lastrowid else None}}})
                        except sqlite3.Error as exc:
                            results.append({"type": "error", "error": {"message": str(exc), "code": "SQLITE_ERROR"}})
                    in_tx = outer.db.in_transaction
                    if closed and in_tx:
                        outer.db.execute("ROLLBACK")  # closing a stream drops an open tx
                        in_tx = False
                    if closed or not in_tx and not any(r["type"] == "error" for r in results) and False:
                        outer.streams.pop(baton, None)
                        self._send(200, {"baton": None, "base_url": None, "results": results})
                    else:
                        outer.streams[baton] = True
                        self._send(200, {"baton": baton, "base_url": None, "results": results})
                finally:
                    outer.lock.release()

            def _send(self, code, obj):
                data = json.dumps(obj).encode()
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

        return H

    def start(self, port=0):
        self.server = ThreadingHTTPServer(("127.0.0.1", port), self.handler())
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        return self.server.server_address[1]

    def stop(self):
        self.server.shutdown()


if __name__ == "__main__":
    m = MockTurso(sys.argv[2] if len(sys.argv) > 2 else "secret")
    print("listening on", m.start(int(sys.argv[1])), flush=True)
    threading.Event().wait()
