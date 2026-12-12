import json
import os
import smtplib
import sys
from email.mime.text import MIMEText

from kafka import KafkaConsumer

# Configuración leída del entorno (ver .env.example); nunca se escriben credenciales en el código
KAFKA_BROKER = os.environ.get("KAFKA_BROKER", "localhost:9092")
ALERTS_TOPIC = os.environ.get("ALERTS_TOPIC", "wallapop_alerts")
RECIPIENT = os.environ.get("EMAIL_RECIPIENT", "")
SENDER = os.environ.get("EMAIL_SENDER", "")
APP_PASSWORD = os.environ.get("EMAIL_APP_PASSWORD", "")

# Si faltan los datos de correo, el servicio sigue funcionando y solo imprime las alertas
EMAIL_ENABLED = bool(RECIPIENT and SENDER and APP_PASSWORD)


def format_body(alert: dict) -> str:
    return (
        "Target price reached!\n\n"
        f"Item:           {alert['title']}\n"
        f"Current price:  {alert['current_price']} EUR\n"
        f"Target price:   {alert['target_price']} EUR\n"
        f"Savings:        {alert['savings']} EUR\n"
        f"Link:           {alert['url']}\n"
    )


def send_email(alert: dict) -> None:
    message = MIMEText(format_body(alert))
    message["Subject"] = f"[Wallapop Sniffer] {alert['title']} at {alert['current_price']} EUR"
    message["From"] = SENDER
    message["To"] = RECIPIENT

    with smtplib.SMTP("smtp.gmail.com", 587, timeout=10) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.login(SENDER, APP_PASSWORD)
        smtp.send_message(message)


def main() -> None:
    consumer = KafkaConsumer(
        ALERTS_TOPIC,
        bootstrap_servers=KAFKA_BROKER,
        value_deserializer=lambda m: json.loads(m.decode("utf-8")),
        auto_offset_reset="latest",
        group_id="email-alerts-group",
    )

    mode = f"emailing {RECIPIENT}" if EMAIL_ENABLED else "email disabled, console only"
    print(f"Listening on {ALERTS_TOPIC} ({mode})", flush=True)

    for record in consumer:
        alert = record.value
        print(format_body(alert), flush=True)

        if not EMAIL_ENABLED:
            continue
        try:
            send_email(alert)
            print(f"[EMAIL SENT] {alert['title']}", flush=True)
        except (smtplib.SMTPException, TimeoutError, OSError) as e:
            # Un fallo de red no debe tumbar el consumidor
            print(f"[EMAIL FAILED] {e.__class__.__name__}", file=sys.stderr, flush=True)


if __name__ == "__main__":
    main()
