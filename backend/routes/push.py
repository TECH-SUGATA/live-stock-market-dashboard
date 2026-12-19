from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from extensions import db
from models import PushToken
from services.firebase import push_enabled

push_bp = Blueprint("push", __name__, url_prefix="/api/push")
MAX_TOKENS_PER_USER = 10


@push_bp.post("/register")
@jwt_required()
def register():
    if not push_enabled():
        return jsonify({"error": "Push notifications are not enabled on this server."}), 503
    token = (request.get_json(silent=True) or {}).get("token")
    if not isinstance(token, str) or not 20 <= len(token) <= 512:
        return jsonify({"error": "Invalid push token."}), 400
    uid = int(get_jwt_identity())
    row = PushToken.query.filter_by(token=token).first()
    if row:
        row.user_id = uid  # the same browser may be re-used by another account
    else:
        if PushToken.query.filter_by(user_id=uid).count() >= MAX_TOKENS_PER_USER:
            oldest = PushToken.query.filter_by(user_id=uid).order_by(PushToken.id).first()
            db.session.delete(oldest)
        db.session.add(PushToken(user_id=uid, token=token))
    db.session.commit()
    return jsonify({"message": "Push notifications enabled."}), 201


@push_bp.delete("/register")
@jwt_required()
def unregister():
    token = (request.get_json(silent=True) or {}).get("token")
    row = PushToken.query.filter_by(token=token, user_id=int(get_jwt_identity())).first() if token else None
    if row:
        db.session.delete(row)
        db.session.commit()
    return jsonify({"message": "Push notifications disabled."})
