import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()
import libsql_http  # noqa: E402,F401  (registers the sqlite+libsqlhttp dialect)


TURSO_URL = os.getenv("TURSO_DATABASE_URL", "").strip()
TURSO_TOKEN = os.getenv("TURSO_AUTH_TOKEN", "").strip()


def _db_url():
    # Turso (hosted libSQL) wins when configured. Render's free disk is wiped on
    # every deploy, so a local SQLite file would lose all users and data.
    # Uses our pure-Python HTTPS driver (libsql_http.py), not the native
    # libsql-experimental package, which crashes on Render's free instances.
    if TURSO_URL:
        scheme = "http" if TURSO_URL.startswith("http://") else "https"
        host = TURSO_URL.split("://", 1)[-1].strip("/")
        return f"sqlite+libsqlhttp://{host}/?scheme={scheme}"
    url = os.getenv("DATABASE_URL", "sqlite:///stockvision.db")
    # Render/Heroku style URLs use the legacy "postgres://" scheme
    return url.replace("postgres://", "postgresql://", 1) if url.startswith("postgres://") else url


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-prod")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-change-in-prod")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=1)
    # Tokens live in httpOnly cookies (never localStorage) with CSRF protection.
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_CSRF_PROTECT = True
    JWT_COOKIE_SAMESITE = os.getenv("COOKIE_SAMESITE", "Lax")
    JWT_COOKIE_SECURE = False
    SQLALCHEMY_DATABASE_URI = _db_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = (
        {"connect_args": {"auth_token": TURSO_TOKEN}, "pool_recycle": 240}
        if TURSO_URL else {"pool_pre_ping": True}
    )
    RATELIMIT_STORAGE_URI = os.getenv("RATELIMIT_STORAGE_URI", "memory://")
    FINNHUB_API_KEY = os.getenv("FINNHUB_API_KEY", "")
    FINNHUB_BASE_URL = "https://finnhub.io/api/v1"
    COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3"
    COINGECKO_API_KEY = os.getenv("COINGECKO_API_KEY", "").strip()
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

    # Firebase (Google sign-in + web push). All optional: when unset, the
    # features are simply unavailable and the rest of the app is unaffected.
    FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "").strip()
    FIREBASE_SERVICE_ACCOUNT_JSON = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    # Shared secret for the scheduled alert check (/api/alerts/check).
    CRON_SECRET = os.getenv("CRON_SECRET", "").strip()


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False
    JWT_COOKIE_SECURE = True


config = {"development": DevelopmentConfig, "production": ProductionConfig, "default": DevelopmentConfig}
