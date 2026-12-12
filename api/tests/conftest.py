import re

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

from .fakes import FakeMailer, FakeProber, InMemoryStorage

ITEM_URL = "https://wallapop.com/item/zapatillas-fila-123"


@pytest.fixture
def env():
    settings = Settings(secret_key="test-secret", internal_token="internal-secret",
                        public_base_url="http://testserver", max_alerts_per_user=2)
    storage, mailer, prober = InMemoryStorage(), FakeMailer(), FakeProber()
    prober.items["zapatillas-fila-123"] = ("Zapatillas Fila", 100.0)
    app = create_app(settings, storage=storage, prober=prober, mailer=mailer)
    with TestClient(app) as client:
        yield type("Env", (), {"client": client, "storage": storage, "mailer": mailer,
                               "prober": prober, "app": app})


def sign_in(env, email="user@example.com"):
    """Pide el enlace, lo extrae del email falso y lo verifica: deja la cookie en el cliente."""
    res = env.client.post("/api/auth/request-link", json={"email": email, "accept_privacy": True})
    assert res.status_code == 202
    token = re.search(r"token=([\w-]+)", env.mailer.outbox[-1]["body"]).group(1)
    res = env.client.post("/api/auth/verify", json={"token": token})
    assert res.status_code == 200
    return token
