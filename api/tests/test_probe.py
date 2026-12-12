import json

import httpx
import pytest

from app.probe import ProbeError, normalize_url, parse_item_html, probe_item


def page(item: dict) -> str:
    data = {"props": {"pageProps": {"item": item}}}
    return f'<html><script id="__NEXT_DATA__" type="application/json">{json.dumps(data)}</script></html>'


ITEM = {"title": {"original": "Bike"}, "price": {"cash": {"amount": 250.5}}, "slug": "bike-1"}


def test_normalize_strips_query_and_canonicalizes_host():
    assert normalize_url("https://es.wallapop.com/item/bike-1?utm_medium=AppShare") == (
        "https://wallapop.com/item/bike-1", "bike-1")


def test_parse_extracts_title_and_price():
    info = parse_item_html(page(ITEM), "https://wallapop.com/item/bike-1", "bike-1")
    assert (info.title, info.price) == ("Bike", 250.5)


def test_parse_without_price_raises_no_price():
    with pytest.raises(ProbeError) as e:
        parse_item_html(page({"title": {"original": "Bike"}}), "u", "s")
    assert e.value.code == "no_price"


def test_parse_without_next_data_raises_unreadable():
    with pytest.raises(ProbeError) as e:
        parse_item_html("<html></html>", "u", "s")
    assert e.value.code == "unreadable"


def client_for(handler) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


async def test_probe_maps_404_to_not_found():
    async with client_for(lambda r: httpx.Response(404)) as client:
        with pytest.raises(ProbeError) as e:
            await probe_item("https://wallapop.com/item/gone-1", client)
    assert e.value.code == "not_found"


async def test_probe_follows_allowed_redirect():
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.host == "wallapop.com":
            return httpx.Response(301, headers={"location": "https://es.wallapop.com/item/bike-1"})
        return httpx.Response(200, text=page(ITEM))

    async with client_for(handler) as client:
        info = await probe_item("https://wallapop.com/item/bike-1", client)
    assert info.price == 250.5


async def test_probe_refuses_redirect_to_other_host():
    handler = lambda r: httpx.Response(302, headers={"location": "http://169.254.169.254/latest"})
    async with client_for(handler) as client:
        with pytest.raises(ProbeError) as e:
            await probe_item("https://wallapop.com/item/bike-1", client)
    assert e.value.code == "invalid_url"
