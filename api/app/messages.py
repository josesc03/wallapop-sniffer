from __future__ import annotations

from typing import Literal

Lang = Literal["en", "es"]

_TEXTS: dict[str, dict[str, str]] = {
    "login_subject": {
        "en": "Your Wallapop Sniffer sign-in link",
        "es": "Tu enlace de acceso a Wallapop Sniffer",
    },
    "login_body": {
        "en": "Open this link to sign in (valid {minutes} minutes, one use):\n\n{link}\n\n"
              "If you did not request it, ignore this email.",
        "es": "Abre este enlace para entrar (válido {minutes} minutos, un solo uso):\n\n{link}\n\n"
              "Si no lo has pedido tú, ignora este correo.",
    },
    "removed_subject": {
        "en": "[Wallapop Sniffer] Item no longer available: {title}",
        "es": "[Wallapop Sniffer] Artículo ya no disponible: {title}",
    },
    "removed_body": {
        "en": "The item \"{title}\" is no longer available on Wallapop, so we stopped watching it.\n{url}\n",
        "es": "El artículo \"{title}\" ya no está disponible en Wallapop, así que hemos dejado de vigilarlo.\n{url}\n",
    },
}


def text(key: str, lang: str, **params: object) -> str:
    # Si el idioma no se conoce se usa inglés
    variants = _TEXTS[key]
    return variants.get(lang, variants["en"]).format(**params)
