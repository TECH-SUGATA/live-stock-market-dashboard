import re

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from extensions import db
from models import Holding

portfolio_bp = Blueprint("portfolio", __name__, url_prefix="/api/portfolio")
SYMBOL_RE = re.compile(r"^[A-Z0-9.\-]{1,12}$")


def _parse(d):
    symbol = (d.get("symbol") or "").strip().upper()
    if not SYMBOL_RE.match(symbol):
        return None, "Enter a valid stock symbol (e.g. AAPL)."
    try:
        qty, price = float(d.get("quantity")), float(d.get("purchase_price"))
    except (TypeError, ValueError):
        return None, "Quantity and purchase price must be numbers."
    if qty <= 0 or price <= 0:
        return None, "Quantity and purchase price must be greater than zero."
    return (symbol, qty, price), None


def _own(hid):
    return Holding.query.filter_by(id=hid, user_id=int(get_jwt_identity())).first()


@portfolio_bp.get("")
@jwt_required()
def list_holdings():
    rows = Holding.query.filter_by(user_id=int(get_jwt_identity())).order_by(Holding.id).all()
    return jsonify({"holdings": [h.to_dict() for h in rows]})


@portfolio_bp.post("")
@jwt_required()
def add_holding():
    parsed, e = _parse(request.get_json(silent=True) or {})
    if e:
        return jsonify({"error": e}), 400
    h = Holding(user_id=int(get_jwt_identity()), symbol=parsed[0], quantity=parsed[1], purchase_price=parsed[2])
    db.session.add(h)
    db.session.commit()
    return jsonify({"holding": h.to_dict()}), 201


@portfolio_bp.put("/<int:hid>")
@jwt_required()
def edit_holding(hid):
    h = _own(hid)
    if not h:
        return jsonify({"error": "Holding not found."}), 404
    parsed, e = _parse(request.get_json(silent=True) or {})
    if e:
        return jsonify({"error": e}), 400
    h.symbol, h.quantity, h.purchase_price = parsed
    db.session.commit()
    return jsonify({"holding": h.to_dict()})


@portfolio_bp.delete("/<int:hid>")
@jwt_required()
def delete_holding(hid):
    h = _own(hid)
    if not h:
        return jsonify({"error": "Holding not found."}), 404
    db.session.delete(h)
    db.session.commit()
    return jsonify({"message": "Holding removed."})
