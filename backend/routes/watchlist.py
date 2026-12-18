import re

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from extensions import db
from models import WatchlistItem

watchlist_bp = Blueprint("watchlist", __name__, url_prefix="/api/watchlist")
SYMBOL_RE = re.compile(r"^[A-Z0-9.\-]{1,12}$")


@watchlist_bp.get("")
@jwt_required()
def list_items():
    rows = WatchlistItem.query.filter_by(user_id=int(get_jwt_identity())).order_by(WatchlistItem.id).all()
    return jsonify({"watchlist": [r.to_dict() for r in rows]})


@watchlist_bp.post("")
@jwt_required()
def add_item():
    symbol = ((request.get_json(silent=True) or {}).get("symbol") or "").strip().upper()
    if not SYMBOL_RE.match(symbol):
        return jsonify({"error": "Enter a valid stock symbol (e.g. AAPL)."}), 400
    uid = int(get_jwt_identity())
    if WatchlistItem.query.filter_by(user_id=uid, symbol=symbol).first():
        return jsonify({"error": f"{symbol} is already in your watchlist."}), 409
    item = WatchlistItem(user_id=uid, symbol=symbol)
    db.session.add(item)
    db.session.commit()
    return jsonify({"item": item.to_dict()}), 201


@watchlist_bp.delete("/<symbol>")
@jwt_required()
def remove_item(symbol):
    item = WatchlistItem.query.filter_by(user_id=int(get_jwt_identity()), symbol=symbol.upper()).first()
    if not item:
        return jsonify({"error": "Not in your watchlist."}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Removed."})
