from flask import Blueprint

# Phase 2: Finnhub-backed quote/search/candle endpoints go here.
stocks_bp = Blueprint("stocks", __name__, url_prefix="/api/stocks")
