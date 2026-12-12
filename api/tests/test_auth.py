from .conftest import sign_in


def test_magic_link_signs_in_and_sets_session(env):
    sign_in(env)
    assert env.client.get("/api/me").json() == {"email": "user@example.com"}


def test_requires_privacy_acceptance(env):
    res = env.client.post("/api/auth/request-link", json={"email": "a@example.com", "accept_privacy": False})
    assert res.status_code == 422
    assert env.mailer.outbox == []


def test_link_is_single_use(env):
    token = sign_in(env)
    res = env.client.post("/api/auth/verify", json={"token": token})
    assert res.status_code == 400


def test_garbage_token_is_rejected(env):
    res = env.client.post("/api/auth/verify", json={"token": "x" * 40})
    assert res.status_code == 400


def test_me_requires_session(env):
    assert env.client.get("/api/me").status_code == 401


def test_tampered_cookie_is_rejected(env):
    env.client.cookies.set("sniffer_session", "forged.value.here")
    assert env.client.get("/api/me").status_code == 401


def test_logout_clears_session(env):
    sign_in(env)
    assert env.client.post("/api/auth/logout").status_code == 204
    assert env.client.get("/api/me").status_code == 401


def test_delete_account_removes_user_and_alerts(env):
    sign_in(env)
    env.client.post("/api/alerts", json={"url": "https://wallapop.com/item/zapatillas-fila-123", "target_price": 80})
    assert env.client.delete("/api/me").status_code == 204
    assert env.storage.users == {} and env.storage.alerts == {}
    assert env.client.get("/api/me").status_code == 401


def test_request_link_is_rate_limited(env):
    codes = [env.client.post("/api/auth/request-link",
                             json={"email": "a@example.com", "accept_privacy": True}).status_code
             for _ in range(6)]
    assert codes[:5] == [202] * 5 and codes[5] == 429
