"""Minimal pure-Python DB-API driver + SQLAlchemy dialect for Turso (libSQL).

Why this exists: the official `libsql-experimental` driver is a native (Rust)
extension. On Render's free instances it crashed inside the container
("tokio-runtime-worker panicked ... failed to join thread"), which hung every
request that touched the database. This module instead talks to Turso over
plain HTTPS using the documented "Hrana over HTTP" pipeline endpoint
(`POST /v2/pipeline`) with `requests`, which the project already depends on.

URL form:   sqlite+libsqlhttp://<host>/?auth_token=...        (https)
            sqlite+libsqlhttp://<host>:<port>/?scheme=http     (local/testing)

Transactions follow sqlite3's "legacy" behaviour that SQLAlchemy expects:
a transaction is opened implicitly before INSERT/UPDATE/DELETE/REPLACE and kept
on one server-side stream (via the baton) until commit() / rollback(). Plain
SELECTs outside a transaction are single stateless requests.
"""
import base64
import re

import requests
from sqlalchemy.dialects import registry
from sqlalchemy.dialects.sqlite.pysqlite import SQLiteDialect_pysqlite

apilevel = "2.0"
threadsafety = 1
paramstyle = "qmark"
sqlite_version_info = (3, 45, 0)
sqlite_version = "3.45.0"

DEFAULT_TIMEOUT = 20

# PEP 249 constructors / type objects some SQLAlchemy types look up.
Binary = bytes
STRING = str
BINARY = bytes
NUMBER = float
DATETIME = str
ROWID = int


class Warning(Exception):  # noqa: A001 - names are mandated by PEP 249
    pass


class Error(Exception):
    pass


class InterfaceError(Error):
    pass


class DatabaseError(Error):
    pass


class DataError(DatabaseError):
    pass


class OperationalError(DatabaseError):
    pass


class IntegrityError(DatabaseError):
    pass


class InternalError(DatabaseError):
    pass


class ProgrammingError(DatabaseError):
    pass


class NotSupportedError(DatabaseError):
    pass


_WRITE = re.compile(r"^\s*(insert|update|delete|replace)\b", re.I)


def _encode(value):
    if value is None:
        return {"type": "null"}
    if isinstance(value, bool):
        return {"type": "integer", "value": str(int(value))}
    if isinstance(value, int):
        return {"type": "integer", "value": str(value)}
    if isinstance(value, float):
        return {"type": "float", "value": value}
    if isinstance(value, (bytes, bytearray, memoryview)):
        return {"type": "blob", "base64": base64.b64encode(bytes(value)).decode()}
    if isinstance(value, str):
        return {"type": "text", "value": value}
    raise InterfaceError(f"Unsupported parameter type: {type(value).__name__}")


def _decode(cell):
    kind = cell.get("type")
    if kind == "null":
        return None
    if kind == "integer":
        return int(cell["value"])
    if kind == "float":
        return float(cell["value"])
    if kind == "blob":
        return base64.b64decode(cell["base64"] + "=" * (-len(cell["base64"]) % 4))
    return cell.get("value")


def _raise(error):
    message = error.get("message", "unknown error")
    code = str(error.get("code", ""))
    low = message.lower()
    if "constraint" in low or "constraint" in code.lower():
        raise IntegrityError(message)
    if "syntax" in low or "no such" in low or "already exists" in low:
        raise ProgrammingError(message)
    raise OperationalError(message)


class Cursor:
    arraysize = 1

    def __init__(self, connection):
        self.connection = connection
        self.description = None
        self.rowcount = -1
        self.lastrowid = None
        self._rows = []
        self._pos = 0

    def execute(self, sql, parameters=()):
        self._rows, self._pos = [], 0
        result = self.connection._run(sql, tuple(parameters or ()))
        cols = result.get("cols") or []
        self.description = (
            [(c.get("name"), None, None, None, None, None, None) for c in cols] if cols else None
        )
        self._rows = [tuple(_decode(c) for c in row) for row in result.get("rows") or []]
        self.rowcount = result.get("affected_row_count", -1) if not cols else -1
        rowid = result.get("last_insert_rowid")
        self.lastrowid = int(rowid) if rowid not in (None, "") else None
        return self

    def executemany(self, sql, seq_of_parameters):
        total = 0
        for params in seq_of_parameters:
            self.execute(sql, params)
            total += max(self.rowcount, 0)
        self.rowcount = total
        return self

    def fetchone(self):
        if self._pos >= len(self._rows):
            return None
        row = self._rows[self._pos]
        self._pos += 1
        return row

    def fetchmany(self, size=None):
        size = size or self.arraysize
        rows = self._rows[self._pos:self._pos + size]
        self._pos += len(rows)
        return rows

    def fetchall(self):
        rows = self._rows[self._pos:]
        self._pos = len(self._rows)
        return rows

    def close(self):
        self._rows = []

    def setinputsizes(self, *_):
        pass

    def setoutputsize(self, *_):
        pass

    def __iter__(self):
        return iter(self.fetchall())


class Connection:
    # SQLAlchemy's SQLite dialect reads these off the raw connection.
    isolation_level = ""

    def __init__(self, base_url, auth_token="", timeout=DEFAULT_TIMEOUT):
        self._base = base_url.rstrip("/")
        self._timeout = timeout
        self._session = requests.Session()
        self._session.headers["Content-Type"] = "application/json"
        if auth_token:
            self._session.headers["Authorization"] = f"Bearer {auth_token}"
        self._baton = None
        self._in_tx = False
        self._closed = False

    # -- transport ---------------------------------------------------------
    def _pipeline(self, statements, close):
        requests_ = [{"type": "execute", "stmt": s} for s in statements]
        if close:
            requests_.append({"type": "close"})
        body = {"baton": self._baton, "requests": requests_}
        try:
            resp = self._session.post(f"{self._base}/v2/pipeline", json=body, timeout=self._timeout)
        except requests.RequestException as exc:
            self._baton, self._in_tx = None, False
            raise OperationalError(f"Could not reach Turso: {exc}") from exc
        if resp.status_code in (401, 403):
            raise OperationalError("Turso rejected the auth token (check TURSO_AUTH_TOKEN).")
        if resp.status_code == 404:
            raise OperationalError("Turso database not found (check TURSO_DATABASE_URL).")
        if resp.status_code >= 400:
            self._baton, self._in_tx = None, False
            raise OperationalError(f"Turso HTTP {resp.status_code}: {resp.text[:200]}")
        data = resp.json()
        self._baton = None if close else data.get("baton")
        if data.get("base_url"):
            self._base = data["base_url"].rstrip("/")
        results = []
        for item in data.get("results", [])[: len(statements)]:
            if item.get("type") == "error":
                _raise(item["error"])
            results.append(item["response"]["result"])
        return results

    @staticmethod
    def _stmt(sql, params):
        return {"sql": sql, "args": [_encode(p) for p in params], "want_rows": True}

    # -- DB-API ------------------------------------------------------------
    def _run(self, sql, params):
        if self._closed:
            raise InterfaceError("Connection is closed")
        stmt = self._stmt(sql, params)
        if self._in_tx:
            return self._pipeline([stmt], close=False)[-1]
        if _WRITE.match(sql):
            # open a transaction on a new stream; kept until commit()/rollback()
            results = self._pipeline([self._stmt("BEGIN", ()), stmt], close=False)
            self._in_tx = True
            return results[-1]
        return self._pipeline([stmt], close=True)[-1]

    def cursor(self):
        return Cursor(self)

    def commit(self):
        if self._in_tx:
            try:
                self._pipeline([self._stmt("COMMIT", ())], close=True)
            finally:
                self._baton, self._in_tx = None, False
        return {}

    def rollback(self):
        if self._in_tx:
            try:
                self._pipeline([self._stmt("ROLLBACK", ())], close=True)
            except Error:
                pass  # stream already expired server-side: nothing left to roll back
            finally:
                self._baton, self._in_tx = None, False

    def close(self):
        if not self._closed:
            try:
                self.rollback()
            finally:
                self._closed = True
                self._session.close()

    def create_function(self, *args, **kwargs):  # not supported remotely; harmless no-op
        pass


def connect(url, auth_token="", timeout=DEFAULT_TIMEOUT, **_):
    return Connection(url, auth_token, timeout)


class LibsqlHttpDialect(SQLiteDialect_pysqlite):
    name = "sqlite"
    driver = "libsqlhttp"
    supports_statement_cache = True
    # Server-side SQLite: no file path, nothing to create locally.
    supports_native_datetime = False

    @classmethod
    def import_dbapi(cls):
        import libsql_http
        return libsql_http

    @classmethod
    def get_pool_class(cls, url):
        from sqlalchemy.pool import QueuePool
        return QueuePool

    def create_connect_args(self, url):
        q = dict(url.query)
        scheme = q.get("scheme", "https")
        host = url.host + (f":{url.port}" if url.port else "")
        token = q.get("auth_token") or url.password or ""
        return [], {"url": f"{scheme}://{host}", "auth_token": token}

    def on_connect(self):
        return None  # skip pysqlite's regexp()/isolation-level setup

    def get_default_isolation_level(self, dbapi_conn):
        return "SERIALIZABLE"

    def get_isolation_level(self, dbapi_connection):
        return "SERIALIZABLE"

    def set_isolation_level(self, dbapi_connection, level):
        pass

    def do_rollback(self, dbapi_connection):
        dbapi_connection.rollback()

    def do_ping(self, dbapi_connection):
        dbapi_connection.cursor().execute("SELECT 1")
        return True


registry.register("sqlite.libsqlhttp", "libsql_http", "LibsqlHttpDialect")
