from __future__ import annotations

import hashlib
import secrets
import time
from collections import defaultdict, deque

from itsdangerous import BadSignature, URLSafeSerializer, URLSafeTimedSerializer

SESSION_COOKIE = "sniffer_session"


def new_login_token() -> tuple[str, str]:
    """Devuelve (token_para_el_enlace, hash_para_guardar). En la base solo se guarda el hash."""
    token = secrets.token_urlsafe(32)
    return token, hash_token(token)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class SessionSigner:
    """Cookie de sesión firmada (no cifrada): contiene solo el id de usuario."""

    def __init__(self, secret: str, max_age_seconds: int) -> None:
        self._serializer = URLSafeTimedSerializer(secret, salt="session")
        self._max_age = max_age_seconds

    def dumps(self, user_id: str) -> str:
        return self._serializer.dumps({"uid": user_id})

    def loads(self, value: str) -> str | None:
        try:
            return self._serializer.loads(value, max_age=self._max_age)["uid"]
        except (BadSignature, KeyError, TypeError):
            return None


class UnsubscribeSigner:
    """Firma el id de una alerta para el enlace de baja de los emails (sin caducidad)."""

    def __init__(self, secret: str) -> None:
        self._serializer = URLSafeSerializer(secret, salt="unsubscribe")

    def dumps(self, alert_id: str) -> str:
        return self._serializer.dumps(alert_id)

    def loads(self, value: str) -> str | None:
        try:
            return self._serializer.loads(value)
        except BadSignature:
            return None


class RateLimiter:
    """Límite de peticiones en memoria por clave (ventana deslizante).

    Vale para una sola instancia de la API; con varias réplicas habría que moverlo a Redis o Mongo.
    """

    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self._max = max_requests
        self._window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self._window:
            hits.popleft()
        if len(hits) >= self._max:
            return False
        hits.append(now)
        return True
