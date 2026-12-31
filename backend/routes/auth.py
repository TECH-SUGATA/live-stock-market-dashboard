import re
import secrets
import time
from datetime import timedelta

from flask import Blueprint, jsonify, request
from flask_jwt_extended import (create_access_token, get_jwt, get_jwt_identity, jwt_required,
                                set_access_cookies, unset_jwt_cookies)

from extensions import bcrypt, db, limiter
from models import User, WatchlistItem
from services.firebase import FirebaseError, verify_id_token

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$")


def err(msg, code=400):
    return jsonify({"error": msg}), code


def password_problem(pw):
    if len(pw) < 8:
        return "Password must be at least 8 characters."
    if not re.search(r"[A-Za-z]", pw) or not re.search(r"\d", pw):
        return "Password must contain at least one letter and one number."
    if len(pw) > 72:
        return "Password must be 72 characters or fewer."
    return None


DEFAULT_WATCHLIST = ("AAPL", "TSLA", "NVDA")


def _seed_watchlist(user):
    for sym in DEFAULT_WATCHLIST:
        db.session.add(WatchlistItem(user_id=user.id, symbol=sym))
    db.session.commit()


def _session_response(user, remember, status=200):
    ttl = timedelta(days=30) if remember else timedelta(days=1)
    token = create_access_token(identity=str(user.id), expires_delta=ttl,
                                additional_claims={"remember": remember})
    resp = jsonify({"user": user.to_dict()})
    resp.status_code = status
    # Without max_age the cookie is a browser-session cookie (cleared on close).
    set_access_cookies(resp, token, max_age=int(ttl.total_seconds()) if remember else None)
    return resp


@auth_bp.post("/register")
@limiter.limit("10 per hour")
def register():
    d = request.get_json(silent=True) or {}
    name = (d.get("name") or "").strip()
    email = (d.get("email") or "").strip().lower()
    pw = d.get("password") or ""
    if not 2 <= len(name) <= 80:
        return err("Please enter your full name (2-80 characters).")
    if not EMAIL_RE.match(email) or len(email) > 255:
        return err("Please enter a valid email address.")
    problem = password_problem(pw)
    if problem:
        return err(problem)
    if User.query.filter_by(email=email).first():
        return err("An account with this email already exists.", 409)
    user = User(name=name, email=email,
                password_hash=bcrypt.generate_password_hash(pw).decode("utf-8"))
    db.session.add(user)
    db.session.commit()
    _seed_watchlist(user)
    return _session_response(user, remember=True, status=201)


@auth_bp.post("/login")
@limiter.limit("5 per minute")
def login():
    d = request.get_json(silent=True) or {}
    email = (d.get("email") or "").strip().lower()
    pw = d.get("password") or ""
    user = User.query.filter_by(email=email).first()
    # Same message for unknown email and wrong password (no account enumeration).
    if not user or not bcrypt.check_password_hash(user.password_hash, pw):
        return err("Invalid email or password.", 401)
    return _session_response(user, remember=bool(d.get("remember", True)))


@auth_bp.post("/google")
@limiter.limit("10 per minute")
def google_login():
    """Exchange a Firebase (Google) ID token for the app's normal httpOnly session cookie."""
    d = request.get_json(silent=True) or {}
    token = d.get("idToken")
    if not isinstance(token, str) or not token:
        return err("Missing Google sign-in token.")
    try:
        claims = verify_id_token(token)
    except FirebaseError as exc:
        return err(str(exc), 401)
    email = (claims.get("email") or "").strip().lower()
    if not email or not claims.get("email_verified"):
        return err("Your Google account must have a verified email address.", 403)
    uid = claims["sub"]

    user = User.query.filter_by(google_uid=uid).first()
    if not user:
        user = User.query.filter_by(email=email).first()
        if user:
            # Safe to link: Google has verified this person owns the email.
            user.google_uid = uid
        else:
            name = (claims.get("name") or email.split("@")[0]).strip()[:80]
            if len(name) < 2:
                name = email.split("@")[0][:80].ljust(2, "_")
            user = User(name=name, email=email, google_uid=uid,
                        password_hash=bcrypt.generate_password_hash(secrets.token_urlsafe(32)).decode("utf-8"))
            db.session.add(user)
            db.session.flush()
            for sym in DEFAULT_WATCHLIST:
                db.session.add(WatchlistItem(user_id=user.id, symbol=sym))
        db.session.commit()
    return _session_response(user, remember=bool(d.get("remember", True)))


@auth_bp.post("/reset-password")
@limiter.limit("5 per minute")
def reset_password():
    """Set a new password after the person proved they own the email (Firebase email link)."""
    d = request.get_json(silent=True) or {}
    token, pw = d.get("idToken"), d.get("password")
    if not isinstance(token, str) or not token:
        return err("Missing reset link. Request a new one.")
    problem = password_problem(pw if isinstance(pw, str) else "")
    if problem:
        return err(problem)
    try:
        claims = verify_id_token(token)
    except FirebaseError:
        return err("This reset link could not be verified. Request a new one.", 401)
    email = (claims.get("email") or "").strip().lower()
    if not email or not claims.get("email_verified"):
        return err("This email address is not verified.", 403)
    # Only a fresh sign-in may change a password, not an old token.
    if time.time() - claims.get("auth_time", 0) > 15 * 60:
        return err("This reset link has expired. Request a new one.", 401)
    user = User.query.filter_by(email=email).first()
    if not user:
        return err("There is no StockVision account for this email. Please sign up.", 404)
    user.password_hash = bcrypt.generate_password_hash(pw).decode("utf-8")
    db.session.commit()
    return jsonify({"message": "Password updated."})


@auth_bp.get("/config")
def public_config():
    """Tells the frontend which optional features this server has enabled."""
    from services.firebase import auth_enabled, push_enabled
    return jsonify({"googleSignIn": auth_enabled(), "push": push_enabled()})


@auth_bp.post("/logout")
def logout():
    resp = jsonify({"message": "Logged out."})
    unset_jwt_cookies(resp)
    return resp


@auth_bp.get("/me")
@jwt_required()
def me():
    user = db.session.get(User, int(get_jwt_identity()))
    if not user:
        return err("Account not found.", 401)
    # Each visit restarts the 30 days, so people who use the app stay signed in.
    if get_jwt().get("remember"):
        return _session_response(user, remember=True)
    return jsonify({"user": user.to_dict()})


@auth_bp.put("/me")
@jwt_required()
def update_me():
    user = db.session.get(User, int(get_jwt_identity()))
    name = ((request.get_json(silent=True) or {}).get("name") or "").strip()
    if not 2 <= len(name) <= 80:
        return err("Please enter a valid name (2-80 characters).")
    user.name = name
    db.session.commit()
    return jsonify({"user": user.to_dict()})


@auth_bp.post("/change-password")
@jwt_required()
@limiter.limit("5 per minute")
def change_password():
    d = request.get_json(silent=True) or {}
    user = db.session.get(User, int(get_jwt_identity()))
    if not bcrypt.check_password_hash(user.password_hash, d.get("current_password") or ""):
        return err("Current password is incorrect.", 403)
    problem = password_problem(d.get("new_password") or "")
    if problem:
        return err(problem)
    user.password_hash = bcrypt.generate_password_hash(d["new_password"]).decode("utf-8")
    db.session.commit()
    return jsonify({"message": "Password updated."})
