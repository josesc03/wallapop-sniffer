import json
import os
import smtplib
import sys
from email.mime.text import MIMEText

from kafka import KafkaConsumer

# Configuración leída del entorno (ver .env.example); nunca se escriben credenciales en el código
KAFKA_BROKER = os.environ.get("KAFKA_BROKER", "localhost:9092")
ALERTS_TOPIC = os.environ.get("ALERTS_TOPIC", "wallapop_alerts")
SMTP_HOST = os.environ.get("SMTP_HOST", "mailpit")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "1025"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
SMTP_STARTTLS = os.environ.get("SMTP_STARTTLS", "false").lower() == "true"
MAIL_FROM = os.environ.get("MAIL_FROM", "Wallapop Sniffer <noreply@sniffer.local>")

TEXTS = {
    "en": {
        "subject": "[Wallapop Sniffer] {title} at {price} EUR",
        "body": "Target price reached!\n\nItem:           {title}\nCurrent price:  {price} EUR\n"
                "Target price:   {target} EUR\nSavings:        {savings} EUR\nLink:           {url}\n",
        "footer": "\nStop watching this item: {unsubscribe}\n",
    },
    "es": {
        "subject": "[Wallapop Sniffer] {title} a {price} EUR",
        "body": "¡Precio objetivo alcanzado!\n\nArtículo:       {title}\nPrecio actual:  {price} EUR\n"
                "Precio objetivo: {target} EUR\nAhorro:         {savings} EUR\nEnlace:         {url}\n",
        "footer": "\nDejar de vigilar este artículo: {unsubscribe}\n",
    },
}


def render(alert: dict) -> tuple[str, str]:
    """Devuelve (asunto, cuerpo) en el idioma de la alerta."""
    texts = TEXTS.get(alert.get("lang", "en"), TEXTS["en"])
    values = {
        "title": alert["title"], "price": alert["current_price"], "target": alert["target_price"],
        "savings": alert["savings"], "url": alert["url"], "unsubscribe": alert.get("unsubscribe_url", ""),
    }
    body = texts["body"].format(**values)
    if values["unsubscribe"]:
        body += texts["footer"].format(**values)
    return texts["subject"].format(**values), body


def send_email(recipient: str, subject: str, body: str) -> None:
    message = MIMEText(body)
    message["Subject"] = subject
    message["From"] = MAIL_FROM
    message["To"] = recipient

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as smtp:
        if SMTP_STARTTLS:
            smtp.starttls()
        if SMTP_USER:
            smtp.login(SMTP_USER, SMTP_PASSWORD)
        smtp.send_message(message)


def main() -> None:
    consumer = KafkaConsumer(
        ALERTS_TOPIC,
        bootstrap_servers=KAFKA_BROKER,
        value_deserializer=lambda m: json.loads(m.decode("utf-8")),
        auto_offset_reset="latest",
        group_id="email-alerts-group",
    )
    print(f"Listening on {ALERTS_TOPIC}, sending through {SMTP_HOST}:{SMTP_PORT}", flush=True)

    for record in consumer:
        alert = record.value
        subject, body = render(alert)
        # El destinatario viaja en la propia alerta: es el usuario que creó la alerta en la web
        try:
            send_email(alert["email"], subject, body)
            print(f"[EMAIL SENT] {alert['title']}", flush=True)
        except (smtplib.SMTPException, TimeoutError, OSError) as e:
            # Un fallo de red no debe tumbar el consumidor
            print(f"[EMAIL FAILED] {e.__class__.__name__}", file=sys.stderr, flush=True)


if __name__ == "__main__":
    main()
