from datetime import datetime, timezone

from extensions import db


def _now():
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=False)
    # Firebase UID for accounts created/linked via Google sign-in. Google-only
    # accounts get a random, unusable password hash so password login can't work.
    google_uid = db.Column(db.String(128), unique=True, index=True)
    created_at = db.Column(db.DateTime, default=_now)

    holdings = db.relationship("Holding", backref="user", cascade="all, delete-orphan")
    watchlist = db.relationship("WatchlistItem", backref="user", cascade="all, delete-orphan")
    alerts = db.relationship("Alert", backref="user", cascade="all, delete-orphan")
    notifications = db.relationship("Notification", backref="user", cascade="all, delete-orphan")
    push_tokens = db.relationship("PushToken", backref="user", cascade="all, delete-orphan")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email,
                "provider": "google" if self.google_uid else "password",
                "created_at": self.created_at.isoformat() if self.created_at else None}


class Holding(db.Model):
    __tablename__ = "holdings"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    symbol = db.Column(db.String(16), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    purchase_price = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=_now)

    def to_dict(self):
        return {"id": self.id, "symbol": self.symbol, "quantity": self.quantity,
                "purchase_price": self.purchase_price,
                "invested": round(self.quantity * self.purchase_price, 2)}


class WatchlistItem(db.Model):
    __tablename__ = "watchlist_items"
    __table_args__ = (db.UniqueConstraint("user_id", "symbol", name="uq_watch_user_symbol"),)
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    symbol = db.Column(db.String(16), nullable=False)
    created_at = db.Column(db.DateTime, default=_now)

    def to_dict(self):
        return {"id": self.id, "symbol": self.symbol}


class Alert(db.Model):
    __tablename__ = "alerts"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    symbol = db.Column(db.String(16), nullable=False)
    target_price = db.Column(db.Float, nullable=False)
    condition = db.Column(db.String(8), nullable=False)  # "above" | "below"
    status = db.Column(db.String(12), default="active")  # active | triggered
    created_at = db.Column(db.DateTime, default=_now)
    triggered_at = db.Column(db.DateTime)

    def to_dict(self):
        return {"id": self.id, "symbol": self.symbol, "price": self.target_price, "dir": self.condition,
                "triggeredAt": self.triggered_at.isoformat() if self.triggered_at else None}


class Notification(db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    message = db.Column(db.String(255), nullable=False)
    read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=_now)


class PushToken(db.Model):
    """A browser/device registered for Firebase Cloud Messaging web push."""
    __tablename__ = "push_tokens"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    token = db.Column(db.String(512), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=_now)
