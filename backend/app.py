import os

from flask import Flask, jsonify
from flask_cors import CORS

from config import config
from extensions import bcrypt, db, jwt, limiter
from routes.auth import auth_bp
from routes.crypto import crypto_bp
from routes.portfolio import portfolio_bp
from routes.stocks import stocks_bp
from routes.watchlist import watchlist_bp


def create_app(env=None):
    app = Flask(__name__)
    app.config.from_object(config[env or os.getenv("FLASK_ENV", "default")])

    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    limiter.init_app(app)
    CORS(app, origins=[app.config["FRONTEND_URL"]], supports_credentials=True)

    for bp in (auth_bp, stocks_bp, crypto_bp, watchlist_bp, portfolio_bp):
        app.register_blueprint(bp)

    @app.get("/")
    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "stockvision-api"})

    # Uniform JSON errors, including expired/missing auth.
    @jwt.unauthorized_loader
    def _missing(reason):
        return jsonify({"error": "Please log in to continue."}), 401

    @jwt.expired_token_loader
    def _expired(h, p):
        return jsonify({"error": "Your session has expired. Please log in again."}), 401

    @jwt.invalid_token_loader
    def _invalid(reason):
        return jsonify({"error": "Invalid session. Please log in again."}), 401

    @app.errorhandler(429)
    def _limited(e):
        return jsonify({"error": "Too many attempts. Please wait a moment and try again."}), 429

    @app.errorhandler(404)
    def _nf(e):
        return jsonify({"error": "Not found."}), 404

    @app.errorhandler(500)
    def _boom(e):
        return jsonify({"error": "Something went wrong on our side."}), 500

    with app.app_context():
        db.create_all()
    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)))
