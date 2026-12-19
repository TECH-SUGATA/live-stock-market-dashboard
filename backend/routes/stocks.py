import re

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from .market_data import UpstreamError, cached, finnhub

stocks_bp = Blueprint("stocks", __name__, url_prefix="/api/stocks")

SYMBOL_RE = re.compile(r"^[A-Z.\-]{1,10}$")
MAX_SYMBOLS = 30


def _clean_symbols(raw):
    seen, out = set(), []
    for s in (raw or "").upper().split(","):
        s = s.strip()
        if SYMBOL_RE.match(s) and s not in seen:
            seen.add(s)
            out.append(s)
    return out[:MAX_SYMBOLS]


def _quote(symbol):
    q = finnhub("/quote", symbol=symbol)
    if not q.get("c"):  # Finnhub returns zeros for unknown symbols
        return None
    return {
        "symbol": symbol,
        "price": q["c"],
        "change": q.get("d") or 0,
        "changePct": round(q.get("dp") or 0, 2),
        "high": q.get("h"),
        "low": q.get("l"),
        "open": q.get("o"),
        "prevClose": q.get("pc"),
    }


@stocks_bp.get("/quotes")
@jwt_required()
def quotes():
    """Batch quotes: /api/stocks/quotes?symbols=AAPL,MSFT"""
    symbols = _clean_symbols(request.args.get("symbols"))
    if not symbols:
        return jsonify({"error": "Provide ?symbols=AAPL,MSFT"}), 400
    out = []
    try:
        for s in symbols:
            q = cached(f"quote:{s}", 15, lambda s=s: _quote(s))
            if q:
                out.append(q)
    except UpstreamError as exc:
        return jsonify({"error": str(exc)}), 503
    return jsonify({"quotes": out})


@stocks_bp.get("/fundamentals")
@jwt_required()
def fundamentals():
    """Market cap, P/E, dividend yield and beta: /api/stocks/fundamentals?symbols=AAPL"""
    symbols = _clean_symbols(request.args.get("symbols"))
    if not symbols:
        return jsonify({"error": "Provide ?symbols=AAPL,MSFT"}), 400

    def fetch(s):
        m = (finnhub("/stock/metric", symbol=s, metric="all") or {}).get("metric") or {}
        return {
            "symbol": s,
            # Finnhub reports market cap in millions of USD; the UI uses billions.
            "mcap": round(m["marketCapitalization"] / 1000, 1) if m.get("marketCapitalization") else None,
            "pe": m.get("peTTM") or m.get("peBasicExclExtraTTM"),
            "div": m.get("currentDividendYieldTTM") or m.get("dividendYieldIndicatedAnnual") or 0,
            "beta": m.get("beta"),
        }

    out = []
    try:
        for s in symbols:
            out.append(cached(f"fund:{s}", 6 * 3600, lambda s=s: fetch(s)))
    except UpstreamError as exc:
        return jsonify({"error": str(exc)}), 503
    return jsonify({"fundamentals": out})
