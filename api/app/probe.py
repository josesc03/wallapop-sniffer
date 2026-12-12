from __future__ import annotations

import json
import re
from dataclasses import dataclass
from urllib.parse import urljoin, urlsplit

import httpx

ALLOWED_HOSTS = {"wallapop.com", "www.wallapop.com", "es.wallapop.com"}
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
NEXT_DATA = re.compile(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', re.S)
SLUG = re.compile(r"^/item/([A-Za-z0-9-]+)/?$")
MAX_REDIRECTS = 3


class ProbeError(Exception):
    """Error de comprobación con un código estable que la web traduce a un mensaje."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


@dataclass
class ItemInfo:
    url: str
    slug: str
    title: str
    price: float


def normalize_url(raw: str) -> tuple[str, str]:
    """Valida que la URL sea de un artículo de Wallapop y devuelve (url_canónica, slug).

    Solo se admiten hosts de la lista blanca: así el servidor no sirve para consultar otras webs (SSRF).
    """
    parts = urlsplit(raw.strip())
    if parts.scheme != "https" or (parts.hostname or "").lower() not in ALLOWED_HOSTS:
        raise ProbeError("invalid_url", "The URL must be an https://wallapop.com/item/... link.")
    match = SLUG.match(parts.path)
    if not match:
        raise ProbeError("invalid_url", "The URL must point to a Wallapop item page.")
    slug = match.group(1)
    return f"https://wallapop.com/item/{slug}", slug


def parse_item_html(html: str, url: str, slug: str) -> ItemInfo:
    """Extrae título y precio del JSON __NEXT_DATA__ (mismo origen de datos que usa el flow de NiFi)."""
    match = NEXT_DATA.search(html)
    if not match:
        raise ProbeError("unreadable", "The page could not be read. Wallapop may have changed its layout.")
    try:
        item = json.loads(match.group(1))["props"]["pageProps"]["item"]
        title = item["title"]["original"]
        price = float(item["price"]["cash"]["amount"])
    except (KeyError, TypeError, ValueError):
        raise ProbeError("no_price", "The item has no price: it may be sold or no longer available.") from None
    return ItemInfo(url=url, slug=slug, title=str(title), price=price)


async def probe_item(raw_url: str, client: httpx.AsyncClient | None = None) -> ItemInfo:
    url, slug = normalize_url(raw_url)
    owns_client = client is None
    client = client or httpx.AsyncClient(timeout=10, headers={"User-Agent": USER_AGENT})
    try:
        current = url
        for _ in range(MAX_REDIRECTS + 1):
            try:
                response = await client.get(current, follow_redirects=False)
            except httpx.HTTPError:
                raise ProbeError("unavailable", "Wallapop could not be reached. Try again later.") from None
            if response.is_redirect:
                # Cada redirección se revalida contra la lista blanca
                target = urljoin(current, response.headers.get("location", ""))
                if (urlsplit(target).hostname or "").lower() not in ALLOWED_HOSTS:
                    raise ProbeError("invalid_url", "The item redirects to an unsupported page.")
                current = target
                continue
            break
        else:
            raise ProbeError("unavailable", "Too many redirects while reading the item.")

        if response.status_code in (404, 410):
            raise ProbeError("not_found", "That item does not exist or was removed.")
        if response.status_code >= 400:
            raise ProbeError("unavailable", "Wallapop could not be reached. Try again later.")
        return parse_item_html(response.text, url, slug)
    finally:
        if owns_client:
            await client.aclose()
