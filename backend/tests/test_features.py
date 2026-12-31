"""Run with:  cd backend && python -m unittest -v

Uses a throwaway database (override with TEST_DATABASE_URL, e.g. a
sqlite+libsqlhttp:// URL pointing at tests/mock_turso.py to exercise the Turso driver). Network calls are mocked.
"""
import os
import sys
import tempfile
import time
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL", f"sqlite:///{_tmp}/test.db")
os.environ.pop("TURSO_DATABASE_URL", None)

from app import create_app  # noqa: E402
from extensions import db, limiter  # noqa: E402
from routes import market_data  # noqa: E402
from models import Alert, Notification, PushToken, User, WatchlistItem  # noqa: E402
from services.firebase import FirebaseError  # noqa: E402

CLAIMS = {"sub": "uid-1", "email": "Ada@Example.com", "email_verified": True, "name": "Ada Lovelace"}


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app("development")
        cls.app.config.update(RATELIMIT_ENABLED=False, FIREBASE_PROJECT_ID="demo-proj",
                              FIREBASE_SERVICE_ACCOUNT_JSON="{}", CRON_SECRET="s3cret")

    def setUp(self):
        with self.app.app_context():
            db.drop_all()
            db.create_all()
        self.c = self.app.test_client()

    def google(self, claims=CLAIMS, client=None):
        with mock.patch("routes.auth.verify_id_token", return_value=claims):
            return (client or self.c).post("/api/auth/google", json={"idToken": "x"})

    def csrf(self, client=None):
        cookie = (client or self.c).get_cookie("csrf_access_token")
        return {"X-CSRF-TOKEN": cookie.value}


class ResetPassword(Base):
    def setUp(self):
        super().setUp()
        with self.app.app_context():
            limiter.reset()
        self.c.post("/api/auth/register", json={"name": "Ada", "email": "ada@example.com", "password": "oldpass123"})

    def reset(self, password="newpass123", **claims):
        claims = {**CLAIMS, "auth_time": time.time(), **claims}
        with mock.patch("routes.auth.verify_id_token", return_value=claims):
            return self.app.test_client().post("/api/auth/reset-password", json={"idToken": "x", "password": password})

    def login(self, password):
        return self.app.test_client().post("/api/auth/login", json={"email": "ada@example.com", "password": password})

    def test_changes_password(self):
        self.assertEqual(self.reset().status_code, 200)
        self.assertEqual(self.login("newpass123").status_code, 200)
        self.assertEqual(self.login("oldpass123").status_code, 401)

    def test_refuses_unverified_stale_weak_and_unknown(self):
        self.assertEqual(self.reset(email_verified=False).status_code, 403)
        self.assertEqual(self.reset(auth_time=time.time() - 3600).status_code, 401)
        self.assertEqual(self.reset(password="short").status_code, 400)
        self.assertEqual(self.reset(email="nobody@example.com").status_code, 404)
        self.assertEqual(self.login("oldpass123").status_code, 200)

    def test_bad_token(self):
        with mock.patch("routes.auth.verify_id_token", side_effect=FirebaseError("bad")):
            r = self.c.post("/api/auth/reset-password", json={"idToken": "x", "password": "newpass123"})
        self.assertEqual(r.status_code, 401)


class StaySignedIn(Base):
    def setUp(self):
        super().setUp()
        with self.app.app_context():
            limiter.reset()

    def cookie(self, response):
        return next(h for h in response.headers.getlist("Set-Cookie") if h.startswith("access_token_cookie="))

    def test_signup_and_each_visit_keep_a_lasting_cookie(self):
        r = self.c.post("/api/auth/register", json={"name": "Ada", "email": "ada@example.com", "password": "oldpass123"})
        self.assertIn("Max-Age=2592000", self.cookie(r))
        self.assertIn("Max-Age=2592000", self.cookie(self.c.get("/api/auth/me")))

    def test_unticked_box_stays_a_browser_session(self):
        self.c.post("/api/auth/register", json={"name": "Ada", "email": "ada@example.com", "password": "oldpass123"})
        c = self.app.test_client()
        r = c.post("/api/auth/login", json={"email": "ada@example.com", "password": "oldpass123", "remember": False})
        self.assertNotIn("Max-Age", self.cookie(r))
        self.assertEqual(c.get("/api/auth/me").headers.getlist("Set-Cookie"), [])


class CryptoPrices(Base):
    COIN = {"id": "bitcoin", "symbol": "btc", "name": "Bitcoin", "current_price": 1}

    def test_serves_last_real_prices_when_coingecko_fails(self):
        self.google()
        market_data._cache.clear()
        self.assertEqual(self.fetch(side_effect=market_data.UpstreamError("429")).status_code, 503)
        first = self.fetch(return_value=[self.COIN])
        market_data._cache["crypto:markets"] = (0, [self.COIN])  # expired
        again = self.fetch(side_effect=market_data.UpstreamError("429"))
        self.assertEqual((first.status_code, again.status_code), (200, 200))
        self.assertEqual(again.json["coins"][0]["price"], 1)
        self.assertEqual(again.json["updatedAt"], 0)

    def fetch(self, **kwargs):
        with mock.patch("routes.crypto.coingecko", **kwargs):
            return self.c.get("/api/crypto/markets")


class GoogleLogin(Base):
    def test_creates_account_session_and_default_watchlist(self):
        r = self.google()
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json["user"]["email"], "ada@example.com")
        self.assertEqual(r.json["user"]["provider"], "google")
        self.assertEqual(self.c.get("/api/auth/me").status_code, 200)
        self.assertEqual(len(self.c.get("/api/watchlist").json["watchlist"]), 3)

    def test_second_login_reuses_same_user(self):
        self.google(); self.google(client=self.app.test_client())
        with self.app.app_context():
            self.assertEqual(User.query.count(), 1)

    def test_links_existing_password_account_by_verified_email(self):
        self.c.post("/api/auth/register", json={"name": "Ada L", "email": "ada@example.com", "password": "Passw0rdOK"})
        self.google(client=self.app.test_client())
        with self.app.app_context():
            u = User.query.one()
            self.assertEqual(u.google_uid, "uid-1")
            self.assertEqual(WatchlistItem.query.count(), 3)  # not re-seeded

    def test_unverified_email_rejected(self):
        r = self.google({**CLAIMS, "email_verified": False})
        self.assertEqual(r.status_code, 403)

    def test_bad_token_rejected(self):
        with mock.patch("routes.auth.verify_id_token", side_effect=FirebaseError("nope")):
            self.assertEqual(self.c.post("/api/auth/google", json={"idToken": "x"}).status_code, 401)
        self.assertEqual(self.c.post("/api/auth/google", json={}).status_code, 400)

    def test_google_only_account_cannot_password_login(self):
        self.google()
        r = self.app.test_client().post("/api/auth/login", json={"email": "ada@example.com", "password": "anything1"})
        self.assertEqual(r.status_code, 401)

    def test_config_endpoint(self):
        self.assertEqual(self.c.get("/api/auth/config").json, {"googleSignIn": True, "push": True})


class Alerts(Base):
    def setUp(self):
        super().setUp()
        self.google()

    def test_crud_and_validation(self):
        h = self.csrf()
        r = self.c.post("/api/alerts", json={"symbol": "aapl", "dir": "above", "price": 200}, headers=h)
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json["alert"]["symbol"], "AAPL")
        for bad in ({"symbol": "AAPL", "dir": "sideways", "price": 1}, {"symbol": "AAPL", "dir": "above", "price": -5},
                    {"symbol": "A A", "dir": "above", "price": 5}, {"symbol": "AAPL", "dir": "above", "price": "x"}):
            self.assertEqual(self.c.post("/api/alerts", json=bad, headers=h).status_code, 400, bad)
        self.assertEqual(len(self.c.get("/api/alerts").json["alerts"]), 1)
        self.assertEqual(self.c.delete(f"/api/alerts/{r.json['alert']['id']}", headers=h).status_code, 200)
        self.assertEqual(self.c.get("/api/alerts").json["alerts"], [])

    def test_client_can_mark_own_alert_triggered(self):
        h = self.csrf()
        aid = self.c.post("/api/alerts", json={"symbol": "AAPL", "dir": "above", "price": 1}, headers=h).json["alert"]["id"]
        r = self.c.post(f"/api/alerts/{aid}/trigger", headers=h)
        self.assertEqual(r.status_code, 200)
        self.assertIsNotNone(r.json["alert"]["triggeredAt"])
        other = self.app.test_client()
        self.google({**CLAIMS, "sub": "uid-2", "email": "bob@example.com", "name": "Bob B"}, client=other)
        self.assertEqual(other.post(f"/api/alerts/{aid}/trigger", headers=self.csrf(other)).status_code, 404)

    def test_requires_csrf_and_login(self):
        self.assertEqual(self.c.post("/api/alerts", json={"symbol": "AAPL", "dir": "above", "price": 1}).status_code, 401)
        self.assertEqual(self.app.test_client().get("/api/alerts").status_code, 401)

    def test_cannot_touch_other_users_alerts(self):
        h = self.csrf()
        aid = self.c.post("/api/alerts", json={"symbol": "AAPL", "dir": "above", "price": 1}, headers=h).json["alert"]["id"]
        other = self.app.test_client()
        self.google({**CLAIMS, "sub": "uid-2", "email": "bob@example.com", "name": "Bob B"}, client=other)
        self.assertEqual(other.delete(f"/api/alerts/{aid}", headers=self.csrf(other)).status_code, 404)

    def test_check_fires_once_notifies_and_prunes_dead_tokens(self):
        h = self.csrf()
        self.c.post("/api/alerts", json={"symbol": "AAPL", "dir": "above", "price": 150}, headers=h)
        self.c.post("/api/alerts", json={"symbol": "MSFT", "dir": "below", "price": 100}, headers=h)
        with mock.patch("services.firebase.push_enabled", return_value=True), \
             mock.patch("routes.push.push_enabled", return_value=True):
            self.c.post("/api/push/register", json={"token": "t" * 30}, headers=h)
            self.c.post("/api/push/register", json={"token": "d" * 30}, headers=h)
        sent = []

        def push(token, title, body, link):
            sent.append((token, body))
            return "invalid" if token.startswith("d") else "ok"

        quotes = {"AAPL": {"price": 160.0}, "MSFT": {"price": 300.0}}
        with self.app.app_context():
            from routes.alerts import run_alert_check
            out = run_alert_check(quote_fn=lambda s: quotes[s], push_fn=push)
            self.assertEqual((out["checked"], out["fired"], out["pushed"]), (2, 1, 1))
            self.assertEqual(Notification.query.count(), 1)
            self.assertEqual(PushToken.query.count(), 1)  # the dead token was removed
            again = run_alert_check(quote_fn=lambda s: quotes[s], push_fn=push)
            self.assertEqual(again["fired"], 0)  # never notifies twice
            self.assertEqual(Alert.query.filter_by(status="triggered").count(), 1)
        self.assertEqual(self.c.get("/api/alerts").json["alerts"][0]["triggeredAt"] is not None, True)

    def test_check_endpoint_secret(self):
        c = self.app.test_client()
        self.assertEqual(c.post("/api/alerts/check").status_code, 404)
        self.assertEqual(c.post("/api/alerts/check", headers={"X-Cron-Secret": "wrong"}).status_code, 404)
        with mock.patch("routes.alerts.run_alert_check", return_value={"fired": 0}):
            self.assertEqual(c.post("/api/alerts/check", headers={"X-Cron-Secret": "s3cret"}).status_code, 200)


class Push(Base):
    def test_register_validate_unregister(self):
        self.google()
        h = self.csrf()
        self.assertEqual(self.c.post("/api/push/register", json={"token": "short"}, headers=h).status_code, 400)
        self.assertEqual(self.c.post("/api/push/register", json={"token": "x" * 40}, headers=h).status_code, 201)
        self.assertEqual(self.c.post("/api/push/register", json={"token": "x" * 40}, headers=h).status_code, 201)  # idempotent
        with self.app.app_context():
            self.assertEqual(PushToken.query.count(), 1)
        self.c.delete("/api/push/register", json={"token": "x" * 40}, headers=h)
        with self.app.app_context():
            self.assertEqual(PushToken.query.count(), 0)


class FirebaseHelper(Base):
    def test_issuer_and_audience_checked(self):
        from services import firebase
        with self.app.app_context():
            with mock.patch.object(firebase.g_id_token, "verify_firebase_token",
                                   return_value={"sub": "u", "iss": "https://evil.example/demo-proj"}):
                with self.assertRaises(FirebaseError):
                    firebase.verify_id_token("t")
            with mock.patch.object(firebase.g_id_token, "verify_firebase_token",
                                   return_value={"sub": "u", "iss": "https://securetoken.google.com/demo-proj"}) as m:
                self.assertEqual(firebase.verify_id_token("t")["sub"], "u")
                self.assertEqual(m.call_args.kwargs["audience"], "demo-proj")

    def test_send_push_classifies_responses(self):
        from services import firebase
        def resp(status, text):
            return mock.Mock(ok=status < 300, status_code=status, text=text)
        with self.app.app_context():
            for r, want in ((resp(200, "{}"), "ok"), (resp(404, "UNREGISTERED"), "invalid"),
                            (resp(400, "INVALID_ARGUMENT: bad message"), "error"),
                            (resp(400, "INVALID_ARGUMENT: The registration token is not valid"), "invalid"),
                            (resp(500, "boom"), "error")):
                sess = mock.Mock(); sess.post.return_value = r
                with mock.patch.object(firebase, "_fcm_session", return_value=sess):
                    self.assertEqual(firebase.send_push("t", "a", "b"), want, r.text)


class Config(unittest.TestCase):
    def test_turso_url_is_built_from_env(self):
        import importlib
        import config
        with mock.patch.dict(os.environ, {"TURSO_DATABASE_URL": "libsql://my-db-me.turso.io", "TURSO_AUTH_TOKEN": "tok"}):
            importlib.reload(config)
            self.assertEqual(config.Config.SQLALCHEMY_DATABASE_URI, "sqlite+libsqlhttp://my-db-me.turso.io/?scheme=https")
            self.assertEqual(config.Config.SQLALCHEMY_ENGINE_OPTIONS["connect_args"], {"auth_token": "tok"})
        importlib.reload(config)
        self.assertNotIn("turso.io", config.Config.SQLALCHEMY_DATABASE_URI)


class Migration(unittest.TestCase):
    def test_adds_google_uid_to_old_database(self):
        import sqlite3
        path = os.path.join(tempfile.mkdtemp(), "old.db")
        con = sqlite3.connect(path)
        con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name VARCHAR(80) NOT NULL, email VARCHAR(255) NOT NULL, password_hash VARCHAR(128) NOT NULL, created_at DATETIME)")
        con.commit(); con.close()
        from flask import Flask
        import app as app_module
        old = Flask("old")
        old.config.update(SQLALCHEMY_DATABASE_URI=f"sqlite:///{path}")
        db.init_app(old)
        with old.app_context():
            app_module._ensure_columns()
            app_module._ensure_columns()  # idempotent
        con = sqlite3.connect(path)
        self.assertIn("google_uid", [r[1] for r in con.execute("PRAGMA table_info(users)")])


if __name__ == "__main__":
    unittest.main()
