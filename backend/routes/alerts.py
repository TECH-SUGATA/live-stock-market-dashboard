import re
from datetime import datetime, timezone

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from extensions import db, limiter
from models import Alert, Notification, PushToken
from services.firebase import push_enabled, send_push
from .market_data import UpstreamError, cached
from .stocks import _quote

alerts_bp = Blueprint("alerts", __name__, url_prefix="/api/alerts")
SYMBOL_RE = re.compile(r"^[A-Z0-9.\-]{1,12}$")
MAX_ALERTS_PER_USER = 50


@alerts_bp.get("")
@jwt_required()
def list_alerts():
    rows = Alert.query.filter_by(user_id=int(get_jwt_identity())).order_by(Alert.id).all()
    return jsonify({"alerts": [a.to_dict() for a in rows]})


@alerts_bp.post("")
@jwt_required()
def create_alert():
    d = request.get_json(silent=True) or {}
    symbol = str(d.get("symbol") or "").strip().upper()
    direction = d.get("dir")
    try:
        price = float(d.get("price"))
    except (TypeError, ValueError):
        price = 0
    if not SYMBOL_RE.match(symbol):
        return jsonify({"error": "Enter a valid stock symbol."}), 400
    if direction not in ("above", "below"):
        return jsonify({"error": "Direction must be 'above' or 'below'."}), 400
    if not 0 < price < 1e9:
        return jsonify({"error": "Enter a valid target price."}), 400
    uid = int(get_jwt_identity())
    if Alert.query.filter_by(user_id=uid, status="active").count() >= MAX_ALERTS_PER_USER:
        return jsonify({"error": f"You can have at most {MAX_ALERTS_PER_USER} active alerts."}), 409
    a = Alert(user_id=uid, symbol=symbol, condition=direction, target_price=price)
    db.session.add(a)
    db.session.commit()
    return jsonify({"alert": a.to_dict()}), 201


@alerts_bp.delete("/<int:alert_id>")
@jwt_required()
def delete_alert(alert_id):
    a = Alert.query.filter_by(id=alert_id, user_id=int(get_jwt_identity())).first()
    if not a:
        return jsonify({"error": "Alert not found."}), 404
    db.session.delete(a)
    db.session.commit()
    return jsonify({"message": "Deleted."})


@alerts_bp.post("/<int:alert_id>/trigger")
@jwt_required()
def mark_triggered(alert_id):
    """The open page spotted the crossing and already told the user; stop the cron re-notifying."""
    a = Alert.query.filter_by(id=alert_id, user_id=int(get_jwt_identity())).first()
    if not a:
        return jsonify({"error": "Alert not found."}), 404
    if a.status != "triggered":
        a.status, a.triggered_at = "triggered", datetime.now(timezone.utc)
        db.session.commit()
    return jsonify({"alert": a.to_dict()})


def _hit(alert, price):
    return (alert.condition == "above" and price >= alert.target_price) or \
           (alert.condition == "below" and price <= alert.target_price)


def run_alert_check(quote_fn=None, push_fn=None):
    """Evaluate every active alert once. Returns a small summary dict.

    Each alert fires at most once: it is marked triggered *before* sending so a
    retry or overlapping cron run can never notify twice.
    """
    quote_fn = quote_fn or (lambda s: cached(f"quote:{s}", 15, lambda: _quote(s)))
    push_fn = push_fn or send_push
    active = Alert.query.filter_by(status="active").all()
    prices, skipped = {}, 0
    for sym in sorted({a.symbol for a in active}):
        try:
            q = quote_fn(sym)
        except UpstreamError:
            skipped += 1
            continue
        if q:
            prices[sym] = q["price"]

    fired, sent = 0, 0
    frontend = current_app.config.get("FRONTEND_URL")
    for a in active:
        price = prices.get(a.symbol)
        if price is None or not _hit(a, price):
            continue
        a.status, a.triggered_at = "triggered", datetime.now(timezone.utc)
        msg = f"{a.symbol} is {a.condition} ${a.target_price:.2f} (now ${price:.2f})"
        db.session.add(Notification(user_id=a.user_id, message=msg[:255]))
        db.session.commit()
        fired += 1
        if push_enabled() or push_fn is not send_push:
            for t in PushToken.query.filter_by(user_id=a.user_id).all():
                result = push_fn(t.token, "StockVision price alert", msg, f"{frontend}/alerts")
                if result == "ok":
                    sent += 1
                elif result == "invalid":
                    db.session.delete(t)
            db.session.commit()
    return {"checked": len(active), "fired": fired, "pushed": sent, "skippedSymbols": skipped}


@alerts_bp.post("/check")
@limiter.limit("30 per minute")
def check_alerts():
    """Called by an external scheduler (e.g. cron-job.org) with the CRON_SECRET."""
    secret = current_app.config.get("CRON_SECRET")
    given = request.headers.get("X-Cron-Secret", "")
    import hmac
    if not secret or not hmac.compare_digest(secret, given):
        return jsonify({"error": "Not found."}), 404  # don't reveal the endpoint exists
    return jsonify(run_alert_check())
