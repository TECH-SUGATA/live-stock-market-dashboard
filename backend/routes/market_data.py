"""Shared helpers for talking to Finnhub / CoinGecko with a small TTL cache.

The free tiers are heavily rate limited (Finnhub: 60 req/min), so every
upstream call is cached and failures degrade to a clear 503 that the frontend
turns into demo data instead of a broken page.
"""
import time
from threading import Lock

import requests
from flask import current_app

_cache: dict = {}
_lock = Lock()


class UpstreamError(Exception):
    pass


def cached(key, ttl, fetch):
    now = time.time()
    with _lock:
        hit = _cache.get(key)
        if hit and now - hit[0] < ttl:
            return hit[1]
    value = fetch()
    with _lock:
        _cache[key] = (now, value)
        if len(_cache) > 2000:  # crude bound so the cache can't grow forever
            for k in sorted(_cache, key=lambda k: _cache[k][0])[:500]:
                _cache.pop(k, None)
    return value


def last_good(key):
    """(saved_at, value) of the latest successful fetch, however old, or None."""
    with _lock:
        return _cache.get(key)


def finnhub(path, **params):
    key = current_app.config.get("FINNHUB_API_KEY")
    if not key:
        raise UpstreamError("Finnhub API key is not configured.")
    try:
        r = requests.get(f"{current_app.config['FINNHUB_BASE_URL']}{path}", params={**params, "token": key}, timeout=8)
    except requests.RequestException as exc:
        raise UpstreamError("Could not reach Finnhub.") from exc
    if r.status_code == 429:
        raise UpstreamError("Finnhub rate limit reached.")
    if not r.ok:
        raise UpstreamError(f"Finnhub returned {r.status_code}.")
    return r.json()


def coingecko(path, **params):
    api_key = current_app.config.get("COINGECKO_API_KEY")  # optional free "demo" key, higher limits
    headers = {"x-cg-demo-api-key": api_key} if api_key else {}
    try:
        r = requests.get(f"{current_app.config['COINGECKO_BASE_URL']}{path}", params=params, headers=headers, timeout=8)
    except requests.RequestException as exc:
        raise UpstreamError("Could not reach CoinGecko.") from exc
    if not r.ok:
        raise UpstreamError(f"CoinGecko returned {r.status_code}.")
    return r.json()
