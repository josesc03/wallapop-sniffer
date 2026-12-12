from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Protocol

from bson import ObjectId
from bson.errors import InvalidId
from pymongo import AsyncMongoClient, ReturnDocument


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


@dataclass
class User:
    id: str
    email: str
    created_at: datetime


@dataclass
class Alert:
    id: str
    user_id: str
    email: str
    url: str
    slug: str
    title: str
    target_price: float
    last_price: float | None
    status: str  # "active" | "removed"
    created_at: datetime
    lang: str = "en"


class Storage(Protocol):
    """Contrato de persistencia. Mongo en producción, memoria en los tests."""

    async def ensure_indexes(self) -> None: ...
    async def save_login_token(self, token_hash: str, email: str, expires_at: datetime,
                               privacy_accepted_at: datetime) -> None: ...
    async def consume_login_token(self, token_hash: str, now: datetime) -> tuple[str, datetime] | None: ...
    async def get_or_create_user(self, email: str) -> User: ...
    async def get_user(self, user_id: str) -> User | None: ...
    async def delete_user(self, user_id: str) -> None: ...
    async def count_active_alerts(self, user_id: str) -> int: ...
    async def find_active_alert(self, user_id: str, slug: str) -> Alert | None: ...
    async def add_alert(self, user: User, url: str, slug: str, title: str,
                        target_price: float, last_price: float | None, lang: str = "en") -> Alert: ...
    async def list_alerts(self, user_id: str) -> list[Alert]: ...
    async def get_alert(self, alert_id: str) -> Alert | None: ...
    async def delete_alert(self, alert_id: str, user_id: str | None = None) -> bool: ...
    async def list_active_alerts(self) -> list[Alert]: ...
    async def mark_alert_removed(self, alert_id: str) -> Alert | None: ...


def _object_id(value: str) -> ObjectId | None:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        return None


class MongoStorage:
    def __init__(self, url: str, db_name: str) -> None:
        self._client: AsyncMongoClient = AsyncMongoClient(url, tz_aware=True)
        db = self._client[db_name]
        self._users = db["users"]
        self._tokens = db["login_tokens"]
        self._alerts = db["alerts"]

    async def ensure_indexes(self) -> None:
        await self._users.create_index("email", unique=True)
        # Mongo borra solo los tokens caducados
        await self._tokens.create_index("expires_at", expireAfterSeconds=0)
        await self._tokens.create_index("token_hash", unique=True)
        await self._alerts.create_index([("user_id", 1), ("status", 1)])

    async def close(self) -> None:
        await self._client.close()

    async def save_login_token(self, token_hash, email, expires_at, privacy_accepted_at) -> None:
        await self._tokens.insert_one({
            "token_hash": token_hash,
            "email": email,
            "expires_at": expires_at,
            "privacy_accepted_at": privacy_accepted_at,
            "used": False,
        })

    async def consume_login_token(self, token_hash, now):
        # Operación atómica: un token solo se puede usar una vez
        doc = await self._tokens.find_one_and_update(
            {"token_hash": token_hash, "used": False, "expires_at": {"$gt": now}},
            {"$set": {"used": True}},
            return_document=ReturnDocument.BEFORE,
        )
        if doc is None:
            return None
        return doc["email"], doc["privacy_accepted_at"]

    @staticmethod
    def _user(doc) -> User:
        return User(id=str(doc["_id"]), email=doc["email"], created_at=doc["created_at"])

    async def get_or_create_user(self, email: str) -> User:
        doc = await self._users.find_one_and_update(
            {"email": email},
            {"$setOnInsert": {"email": email, "created_at": utcnow()}},
            upsert=True,
            return_document=ReturnDocument.AFTER,
        )
        return self._user(doc)

    async def get_user(self, user_id: str) -> User | None:
        oid = _object_id(user_id)
        if oid is None:
            return None
        doc = await self._users.find_one({"_id": oid})
        return self._user(doc) if doc else None

    async def delete_user(self, user_id: str) -> None:
        oid = _object_id(user_id)
        if oid is None:
            return
        await self._alerts.delete_many({"user_id": user_id})
        await self._users.delete_one({"_id": oid})

    @staticmethod
    def _alert(doc) -> Alert:
        return Alert(
            id=str(doc["_id"]), user_id=doc["user_id"], email=doc["email"], url=doc["url"],
            slug=doc["slug"], title=doc["title"], target_price=doc["target_price"],
            last_price=doc.get("last_price"), status=doc["status"], created_at=doc["created_at"],
            lang=doc.get("lang", "en"),
        )

    async def count_active_alerts(self, user_id: str) -> int:
        return await self._alerts.count_documents({"user_id": user_id, "status": "active"})

    async def find_active_alert(self, user_id: str, slug: str) -> Alert | None:
        doc = await self._alerts.find_one({"user_id": user_id, "slug": slug, "status": "active"})
        return self._alert(doc) if doc else None

    async def add_alert(self, user, url, slug, title, target_price, last_price, lang="en") -> Alert:
        doc = {
            "user_id": user.id, "email": user.email, "url": url, "slug": slug, "title": title,
            "target_price": target_price, "last_price": last_price, "status": "active",
            "created_at": utcnow(), "lang": lang,
        }
        result = await self._alerts.insert_one(doc)
        doc["_id"] = result.inserted_id
        return self._alert(doc)

    async def list_alerts(self, user_id: str) -> list[Alert]:
        cursor = self._alerts.find({"user_id": user_id}).sort("created_at", -1)
        return [self._alert(doc) async for doc in cursor]

    async def get_alert(self, alert_id: str) -> Alert | None:
        oid = _object_id(alert_id)
        if oid is None:
            return None
        doc = await self._alerts.find_one({"_id": oid})
        return self._alert(doc) if doc else None

    async def delete_alert(self, alert_id: str, user_id: str | None = None) -> bool:
        oid = _object_id(alert_id)
        if oid is None:
            return False
        query: dict = {"_id": oid}
        if user_id is not None:
            query["user_id"] = user_id
        result = await self._alerts.delete_one(query)
        return result.deleted_count == 1

    async def list_active_alerts(self) -> list[Alert]:
        return [self._alert(doc) async for doc in self._alerts.find({"status": "active"})]

    async def mark_alert_removed(self, alert_id: str) -> Alert | None:
        oid = _object_id(alert_id)
        if oid is None:
            return None
        doc = await self._alerts.find_one_and_update(
            {"_id": oid, "status": "active"},
            {"$set": {"status": "removed", "removed_at": utcnow()}},
            return_document=ReturnDocument.AFTER,
        )
        return self._alert(doc) if doc else None
