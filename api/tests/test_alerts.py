from .conftest import ITEM_URL, sign_in

INTERNAL = {"X-Internal-Token": "internal-secret"}


def test_create_and_list_alert(env):
    sign_in(env)
    res = env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80})
    assert res.status_code == 201
    assert res.json()["title"] == "Zapatillas Fila" and res.json()["last_price"] == 100.0
    assert len(env.client.get("/api/alerts").json()) == 1


def test_probe_returns_item_without_saving(env):
    sign_in(env)
    res = env.client.post("/api/alerts/probe", json={"url": ITEM_URL + "?utm_source=share"})
    assert res.status_code == 200
    assert res.json() == {"url": ITEM_URL, "title": "Zapatillas Fila", "price": 100.0}
    assert env.client.get("/api/alerts").json() == []


def test_probe_reports_missing_item(env):
    sign_in(env)
    res = env.client.post("/api/alerts/probe", json={"url": "https://wallapop.com/item/does-not-exist-9"})
    assert res.status_code == 404 and res.json()["detail"]["code"] == "not_found"


def test_rejects_non_wallapop_urls(env):
    sign_in(env)
    for url in ["https://evil.example.com/item/x-1", "http://wallapop.com/item/x-1",
                "https://wallapop.com.evil.com/item/x-1", "https://wallapop.com/search?q=x"]:
        res = env.client.post("/api/alerts/probe", json={"url": url})
        assert res.status_code == 422 and res.json()["detail"]["code"] == "invalid_url", url


def test_alerts_require_session(env):
    assert env.client.get("/api/alerts").status_code == 401
    assert env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80}).status_code == 401


def test_duplicate_alert_is_rejected(env):
    sign_in(env)
    env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80})
    res = env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 70})
    assert res.status_code == 409


def test_alert_limit_per_user(env):
    sign_in(env)
    for slug in ["a-1", "b-2"]:
        env.prober.items[slug] = (slug, 10.0)
        assert env.client.post("/api/alerts", json={"url": f"https://wallapop.com/item/{slug}", "target_price": 5}).status_code == 201
    env.prober.items["c-3"] = ("c", 10.0)
    res = env.client.post("/api/alerts", json={"url": "https://wallapop.com/item/c-3", "target_price": 5})
    assert res.status_code == 409


def test_target_price_must_be_positive(env):
    sign_in(env)
    assert env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 0}).status_code == 422


def test_delete_own_alert_only(env):
    sign_in(env, "owner@example.com")
    alert_id = env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80}).json()["id"]
    env.client.post("/api/auth/logout")
    sign_in(env, "other@example.com")
    assert env.client.delete(f"/api/alerts/{alert_id}").status_code == 404
    env.client.post("/api/auth/logout")
    sign_in(env, "owner@example.com")
    assert env.client.delete(f"/api/alerts/{alert_id}").status_code == 204


def test_internal_endpoints_need_token(env):
    assert env.client.get("/internal/alerts/active").status_code == 403
    assert env.client.get("/internal/alerts/active", headers={"X-Internal-Token": "wrong"}).status_code == 403


def test_internal_active_lists_alerts_with_recipient(env):
    sign_in(env)
    env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80})
    data = env.client.get("/internal/alerts/active", headers=INTERNAL).json()
    assert len(data) == 1 and data[0]["email"] == "user@example.com" and data[0]["target_price"] == 80
    assert "/unsubscribe?token=" in data[0]["unsubscribe_url"]


def test_removed_item_closes_alert_and_emails_user(env):
    sign_in(env)
    alert_id = env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80}).json()["id"]
    env.mailer.outbox.clear()
    assert env.client.post(f"/internal/alerts/{alert_id}/removed", headers=INTERNAL).status_code == 200
    assert env.client.get("/internal/alerts/active", headers=INTERNAL).json() == []
    assert len(env.mailer.outbox) == 1 and env.mailer.outbox[0]["to"] == "user@example.com"
    assert env.client.get("/api/alerts").json()[0]["status"] == "removed"
    # Una segunda notificación no vuelve a enviar el correo
    assert env.client.post(f"/internal/alerts/{alert_id}/removed", headers=INTERNAL).status_code == 404
    assert len(env.mailer.outbox) == 1


def test_unsubscribe_link_deletes_alert_without_session(env):
    sign_in(env)
    env.client.post("/api/alerts", json={"url": ITEM_URL, "target_price": 80})
    url = env.client.get("/internal/alerts/active", headers=INTERNAL).json()[0]["unsubscribe_url"]
    token = url.split("token=")[1]
    env.client.post("/api/auth/logout")
    assert env.client.post("/api/unsubscribe", json={"token": token}).status_code == 200
    assert env.storage.alerts == {}
    assert env.client.post("/api/unsubscribe", json={"token": "x" * 30}).status_code == 400


def test_emails_use_the_language_of_the_user(env):
    res = env.client.post("/api/auth/request-link",
                          json={"email": "es@example.com", "accept_privacy": True, "lang": "es"})
    assert res.status_code == 202
    assert "enlace de acceso" in env.mailer.outbox[-1]["subject"]

    sign_in(env, "es@example.com")
    alert_id = env.client.post("/api/alerts",
                               json={"url": ITEM_URL, "target_price": 80, "lang": "es"}).json()["id"]
    env.mailer.outbox.clear()
    env.client.post(f"/internal/alerts/{alert_id}/removed", headers=INTERNAL)
    assert "ya no disponible" in env.mailer.outbox[0]["subject"]
    assert env.client.get("/internal/alerts/active", headers=INTERNAL).json() == []


def test_unknown_language_is_rejected(env):
    res = env.client.post("/api/auth/request-link",
                          json={"email": "a@example.com", "accept_privacy": True, "lang": "xx"})
    assert res.status_code == 422
