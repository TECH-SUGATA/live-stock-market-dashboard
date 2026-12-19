"""Firebase helpers built on the light `google-auth` library (no firebase-admin).

* verify_id_token: checks a Firebase Authentication ID token (Google sign-in).
* send_push: sends a web push through FCM HTTP v1 using a service account.
"""
import json

import requests as http
from flask import current_app
from google.auth.transport import requests as g_requests
from google.oauth2 import id_token as g_id_token
from google.oauth2 import service_account

FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging"


class FirebaseError(Exception):
    pass


def auth_enabled():
    return bool(current_app.config.get("FIREBASE_PROJECT_ID"))


def push_enabled():
    return bool(current_app.config.get("FIREBASE_PROJECT_ID") and current_app.config.get("FIREBASE_SERVICE_ACCOUNT_JSON"))


def verify_id_token(token):
    """Return the verified claims of a Firebase ID token or raise FirebaseError."""
    project = current_app.config.get("FIREBASE_PROJECT_ID")
    if not project:
        raise FirebaseError("Google sign-in is not configured on the server.")
    try:
        claims = g_id_token.verify_firebase_token(token, g_requests.Request(), audience=project)
    except Exception as exc:  # google-auth raises ValueError / TransportError
        raise FirebaseError("Google sign-in could not be verified.") from exc
    if not claims or claims.get("iss") != f"https://securetoken.google.com/{project}":
        raise FirebaseError("Google sign-in could not be verified.")
    if not claims.get("sub"):
        raise FirebaseError("Google sign-in could not be verified.")
    return claims


_session = {"obj": None, "key": None}


def _fcm_session():
    raw = current_app.config.get("FIREBASE_SERVICE_ACCOUNT_JSON")
    if not raw:
        raise FirebaseError("Push notifications are not configured on the server.")
    if _session["obj"] is None or _session["key"] != raw:
        try:
            creds = service_account.Credentials.from_service_account_info(json.loads(raw), scopes=[FCM_SCOPE])
        except (ValueError, KeyError) as exc:
            raise FirebaseError("FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.") from exc
        _session["obj"] = g_requests.AuthorizedSession(creds)
        _session["key"] = raw
    return _session["obj"]


def send_push(token, title, body, link=None):
    """Send one notification. Returns 'ok', 'invalid' (token should be deleted) or 'error'."""
    project = current_app.config.get("FIREBASE_PROJECT_ID")
    message = {"token": token, "notification": {"title": title, "body": body}}
    if link:
        message["webpush"] = {"fcm_options": {"link": link}}
    try:
        r = _fcm_session().post(
            f"https://fcm.googleapis.com/v1/projects/{project}/messages:send",
            json={"message": message}, timeout=10,
        )
    except (http.RequestException, FirebaseError):
        return "error"
    if r.ok:
        return "ok"
    text = r.text
    # Only drop the token when FCM says the *token* is dead, not on any 400.
    if r.status_code == 404 or "UNREGISTERED" in text or (
            "INVALID_ARGUMENT" in text and "registration token" in text.lower()):
        return "invalid"
    return "error"
