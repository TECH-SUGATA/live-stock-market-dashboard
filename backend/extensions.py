from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

db = SQLAlchemy()
bcrypt = Bcrypt()
jwt = JWTManager()
# In-memory limiter storage is per-process. Use a Redis URI via RATELIMIT_STORAGE_URI
# if you run several gunicorn workers and need shared counters.
limiter = Limiter(key_func=get_remote_address, default_limits=[])
