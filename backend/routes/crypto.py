import time

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

from .market_data import UpstreamError, cached, coingecko, last_good

crypto_bp = Blueprint("crypto", __name__, url_prefix="/api/crypto")


@crypto_bp.get("/markets")
@jwt_required()
def markets():
    """Top 25 coins by market cap with 7-day sparkline (CoinGecko, no key needed)."""
    try:
        data = cached(
            "crypto:markets", 120,
            lambda: coingecko(
                "/coins/markets", vs_currency="usd", order="market_cap_desc",
                per_page=25, page=1, sparkline="true", price_change_percentage="24h,7d",
            ),
        )
    except UpstreamError as exc:
        # Older real prices are better than none; the page shows how old they are.
        saved = last_good("crypto:markets")
        if not saved:
            return jsonify({"error": str(exc)}), 503
        data = saved[1]
    coins = [
        {
            "id": c["id"], "symbol": c["symbol"].upper(), "name": c["name"], "image": c.get("image"),
            "price": c.get("current_price"), "mcap": c.get("market_cap"), "volume": c.get("total_volume"),
            "rank": c.get("market_cap_rank"),
            "change24h": c.get("price_change_percentage_24h_in_currency"),
            "change7d": c.get("price_change_percentage_7d_in_currency"),
            "spark": (c.get("sparkline_in_7d") or {}).get("price", [])[::6],
        }
        for c in data
    ]
    saved_at = (last_good("crypto:markets") or (time.time(),))[0]
    return jsonify({"coins": coins, "updatedAt": int(saved_at * 1000)})
