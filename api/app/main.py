from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import timedelta
from typing import Awaitable, Callable

from fastapi import Depends, FastAPI, Header, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

from .config import Settings
from .mailer import Mailer
from .probe import ItemInfo, ProbeError, probe_item
from .security import (
    SESSION_COOKIE,
    RateLimiter,
    SessionSigner,
    UnsubscribeSigner,
    hash_token,
    new_login_token,
)
from .storage import Alert, MongoStorage, Storage, User, utcnow

Prober = Callable[[str], Awaitable[ItemInfo]]

PROBE_STATUS = {"invalid_url": 422, "not_found": 404, "no_price": 422, "unreadable": 502, "unavailable": 502}


class LinkRequest(BaseModel):
    email: EmailStr
    accept_privacy: bool


class VerifyRequest(BaseModel):
    token: str = Field(min_length=10, max_length=200)


class ProbeRequest(BaseModel):
    url: str = Field(max_length=500)


class AlertCreate(BaseModel):
    url: str = Field(max_length=500)
    target_price: float = Field(gt=0, lt=1_000_000)


def alert_out(alert: Alert) -> dict:
    return {
        "id": alert.id, "url": alert.url, "title": alert.title, "target_price": alert.target_price,
        "last_price": alert.last_price, "status": alert.status, "created_at": alert.created_at.isoformat(),
    }


def create_app(
    settings: Settings | None = None,
    storage: Storage | None = None,
    prober: Prober | None = None,
    mailer: Mailer | None = None,
) -> FastAPI:
    settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.storage = storage or MongoStorage(settings.mongo_url, settings.mongo_db)
        await app.state.storage.ensure_indexes()
        yield
        close = getattr(app.state.storage, "close", None)
        if close:
            await close()

    app = FastAPI(title="Wallapop Sniffer API", lifespan=lifespan)
    app.state.settings = settings
    app.state.prober = prober or probe_item
    app.state.mailer = mailer or Mailer(settings)
    app.state.session = SessionSigner(settings.secret_key, settings.session_days * 86400)
    app.state.unsubscribe = UnsubscribeSigner(settings.secret_key)
    # Límites por IP: pocos enlaces de acceso y pocas comprobaciones contra Wallapop
    link_limiter = RateLimiter(max_requests=5, window_seconds=3600)
    probe_limiter = RateLimiter(max_requests=20, window_seconds=600)

    def get_storage(request: Request) -> Storage:
        return request.app.state.storage

    def client_ip(request: Request) -> str:
        return request.client.host if request.client else "unknown"

    async def current_user(request: Request, store: Storage = Depends(get_storage)) -> User:
        cookie = request.cookies.get(SESSION_COOKIE)
        user_id = app.state.session.loads(cookie) if cookie else None
        user = await store.get_user(user_id) if user_id else None
        if user is None:
            raise HTTPException(401, "Not signed in.")
        return user

    def require_internal(x_internal_token: str | None = Header(default=None)) -> None:
        # Sin token configurado los endpoints internos quedan cerrados
        if not settings.internal_token or x_internal_token != settings.internal_token:
            raise HTTPException(403, "Forbidden.")

    async def run_probe(url: str) -> ItemInfo:
        try:
            return await app.state.prober(url)
        except ProbeError as e:
            raise HTTPException(PROBE_STATUS.get(e.code, 400), {"code": e.code, "message": e.message}) from None

    def unsubscribe_link(alert_id: str) -> str:
        return f"{settings.public_base_url}/unsubscribe?token={app.state.unsubscribe.dumps(alert_id)}"

    # ── Autenticación por enlace mágico ───────────────────────────────

    @app.post("/api/auth/request-link", status_code=202)
    async def request_link(body: LinkRequest, request: Request, store: Storage = Depends(get_storage)):
        if not body.accept_privacy:
            raise HTTPException(422, "You must accept the privacy policy.")
        if not link_limiter.allow(client_ip(request)):
            raise HTTPException(429, "Too many requests. Try again later.")
        email = body.email.lower()
        token, token_hash = new_login_token()
        now = utcnow()
        expires = now + timedelta(minutes=settings.login_link_minutes)
        await store.save_login_token(token_hash, email, expires, now)
        link = f"{settings.public_base_url}/auth/verify?token={token}"
        await app.state.mailer.send(
            email,
            "Your Wallapop Sniffer sign-in link",
            f"Open this link to sign in (valid {settings.login_link_minutes} minutes, one use):\n\n{link}\n\n"
            "If you did not request it, ignore this email.",
        )
        # Misma respuesta exista o no la cuenta: no se revela quién está registrado
        return {"status": "sent"}

    @app.post("/api/auth/verify")
    async def verify(body: VerifyRequest, response: Response, store: Storage = Depends(get_storage)):
        # Es un POST (no un GET) para que los escáneres de enlaces del correo no gasten el token
        consumed = await store.consume_login_token(hash_token(body.token), utcnow())
        if consumed is None:
            raise HTTPException(400, "This link is invalid or has expired.")
        user = await store.get_or_create_user(consumed[0])
        response.set_cookie(
            SESSION_COOKIE, app.state.session.dumps(user.id),
            max_age=settings.session_days * 86400, httponly=True,
            samesite="lax", secure=settings.cookie_secure, path="/",
        )
        return {"email": user.email}

    @app.post("/api/auth/logout", status_code=204)
    async def logout(response: Response):
        response.delete_cookie(SESSION_COOKIE, path="/")

    @app.get("/api/me")
    async def me(user: User = Depends(current_user)):
        return {"email": user.email}

    @app.delete("/api/me", status_code=204)
    async def delete_me(response: Response, user: User = Depends(current_user),
                        store: Storage = Depends(get_storage)):
        # Borra el usuario y todas sus alertas (derecho de supresión)
        await store.delete_user(user.id)
        response.delete_cookie(SESSION_COOKIE, path="/")

    # ── Alertas ───────────────────────────────────────────────────────

    @app.post("/api/alerts/probe")
    async def probe(body: ProbeRequest, request: Request, _: User = Depends(current_user)):
        if not probe_limiter.allow(client_ip(request)):
            raise HTTPException(429, "Too many checks. Try again in a few minutes.")
        item = await run_probe(body.url)
        return {"url": item.url, "title": item.title, "price": item.price}

    @app.post("/api/alerts", status_code=201)
    async def create_alert(body: AlertCreate, request: Request, user: User = Depends(current_user),
                           store: Storage = Depends(get_storage)):
        if not probe_limiter.allow(client_ip(request)):
            raise HTTPException(429, "Too many checks. Try again in a few minutes.")
        if await store.count_active_alerts(user.id) >= settings.max_alerts_per_user:
            raise HTTPException(409, f"Limit of {settings.max_alerts_per_user} active alerts reached.")
        # Se comprueba el artículo en el momento de crear la alerta
        item = await run_probe(body.url)
        if await store.find_active_alert(user.id, item.slug):
            raise HTTPException(409, "You already have an alert for this item.")
        alert = await store.add_alert(user, item.url, item.slug, item.title, body.target_price, item.price)
        return alert_out(alert)

    @app.get("/api/alerts")
    async def list_alerts(user: User = Depends(current_user), store: Storage = Depends(get_storage)):
        return [alert_out(a) for a in await store.list_alerts(user.id)]

    @app.delete("/api/alerts/{alert_id}", status_code=204)
    async def delete_alert(alert_id: str, user: User = Depends(current_user),
                           store: Storage = Depends(get_storage)):
        if not await store.delete_alert(alert_id, user.id):
            raise HTTPException(404, "Alert not found.")

    @app.post("/api/unsubscribe")
    async def unsubscribe(body: VerifyRequest, store: Storage = Depends(get_storage)):
        # Enlace de baja de los emails: no requiere sesión, la firma identifica la alerta
        alert_id = app.state.unsubscribe.loads(body.token)
        if alert_id is None:
            raise HTTPException(400, "Invalid unsubscribe link.")
        await store.delete_alert(alert_id)
        return {"status": "removed"}

    # ── Endpoints internos para NiFi ──────────────────────────────────

    @app.get("/internal/alerts/active", dependencies=[Depends(require_internal)])
    async def internal_active(store: Storage = Depends(get_storage)):
        return [
            {"id": a.id, "url": a.url, "target_price": a.target_price, "email": a.email,
             "unsubscribe_url": unsubscribe_link(a.id)}
            for a in await store.list_active_alerts()
        ]

    @app.post("/internal/alerts/{alert_id}/removed", dependencies=[Depends(require_internal)])
    async def internal_removed(alert_id: str, store: Storage = Depends(get_storage)):
        # NiFi lo llama al recibir un 404: la alerta sale de la cola y se avisa al usuario
        alert = await store.mark_alert_removed(alert_id)
        if alert is None:
            raise HTTPException(404, "Active alert not found.")
        await app.state.mailer.send(
            alert.email,
            f"[Wallapop Sniffer] Item no longer available: {alert.title}",
            f"The item \"{alert.title}\" is no longer available on Wallapop, so we stopped watching it.\n"
            f"{alert.url}\n",
        )
        return {"status": "removed"}

    @app.get("/api/health")
    async def health():
        return {"status": "ok"}

    return app


def _default_app() -> FastAPI:
    return create_app()


# uvicorn app.main:app
app = _default_app()
