from __future__ import annotations

import uuid
from datetime import datetime

from app.probe import ItemInfo, ProbeError, normalize_url
from app.storage import Alert, User, utcnow


class InMemoryStorage:
    """Implementación en memoria del contrato Storage para los tests."""

    def __init__(self) -> None:
        self.users: dict[str, User] = {}
        self.tokens: dict[str, dict] = {}
        self.alerts: dict[str, Alert] = {}

    async def ensure_indexes(self) -> None:
        return None

    async def save_login_token(self, token_hash, email, expires_at, privacy_accepted_at) -> None:
        self.tokens[token_hash] = {"email": email, "expires_at": expires_at,
                                   "privacy_accepted_at": privacy_accepted_at, "used": False}

    async def consume_login_token(self, token_hash: str, now: datetime):
        doc = self.tokens.get(token_hash)
        if doc is None or doc["used"] or doc["expires_at"] <= now:
            return None
        doc["used"] = True
        return doc["email"], doc["privacy_accepted_at"]

    async def get_or_create_user(self, email: str) -> User:
        for user in self.users.values():
            if user.email == email:
                return user
        user = User(id=uuid.uuid4().hex, email=email, created_at=utcnow())
        self.users[user.id] = user
        return user

    async def get_user(self, user_id: str):
        return self.users.get(user_id)

    async def delete_user(self, user_id: str) -> None:
        self.users.pop(user_id, None)
        self.alerts = {k: a for k, a in self.alerts.items() if a.user_id != user_id}

    async def count_active_alerts(self, user_id: str) -> int:
        return sum(1 for a in self.alerts.values() if a.user_id == user_id and a.status == "active")

    async def find_active_alert(self, user_id: str, slug: str):
        return next((a for a in self.alerts.values()
                     if a.user_id == user_id and a.slug == slug and a.status == "active"), None)

    async def add_alert(self, user, url, slug, title, target_price, last_price, lang="en") -> Alert:
        alert = Alert(id=uuid.uuid4().hex, user_id=user.id, email=user.email, url=url, slug=slug,
                      title=title, target_price=target_price, last_price=last_price,
                      status="active", created_at=utcnow(), lang=lang)
        self.alerts[alert.id] = alert
        return alert

    async def list_alerts(self, user_id: str):
        return [a for a in self.alerts.values() if a.user_id == user_id]

    async def get_alert(self, alert_id: str):
        return self.alerts.get(alert_id)

    async def delete_alert(self, alert_id: str, user_id: str | None = None) -> bool:
        alert = self.alerts.get(alert_id)
        if alert is None or (user_id is not None and alert.user_id != user_id):
            return False
        del self.alerts[alert_id]
        return True

    async def list_active_alerts(self):
        return [a for a in self.alerts.values() if a.status == "active"]

    async def mark_alert_removed(self, alert_id: str):
        alert = self.alerts.get(alert_id)
        if alert is None or alert.status != "active":
            return None
        alert.status = "removed"
        return alert


class FakeMailer:
    def __init__(self) -> None:
        self.outbox: list[dict] = []

    async def send(self, to: str, subject: str, body: str) -> None:
        self.outbox.append({"to": to, "subject": subject, "body": body})


class FakeProber:
    """Simula Wallapop: configura `items` (slug -> (título, precio)) y los slugs ausentes dan 404."""

    def __init__(self) -> None:
        self.items: dict[str, tuple[str, float]] = {}

    async def __call__(self, raw_url: str) -> ItemInfo:
        url, slug = normalize_url(raw_url)
        if slug not in self.items:
            raise ProbeError("not_found", "That item does not exist or was removed.")
        title, price = self.items[slug]
        return ItemInfo(url=url, slug=slug, title=title, price=price)
