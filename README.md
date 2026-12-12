# Wallapop Sniffer

Real-time price monitoring pipeline for [Wallapop](https://wallapop.com). It watches an item and raises an alert (console and, optionally, email) when its price drops to your target price.

> **Educational project.** Scraping Wallapop may go against its Terms of Service. This repository exists to demonstrate a streaming architecture (NiFi + Kafka + Flink). Use it at your own risk, with a low request rate and only on your own machine. Do not use it to scrape at scale or to resell data.

## Architecture

```mermaid
flowchart LR
    CFG[config.json<br/>items + target price] --> NIFI
    WP[(Wallapop<br/>item page)] --> NIFI
    NIFI[Apache NiFi<br/>scraping + preprocessing] -->|wallapop_prices| K[(Apache Kafka)]
    K -->|wallapop_prices| FLINK[PyFlink job<br/>last price per item<br/>+ target price check]
    FLINK -->|wallapop_alerts| K
    K -->|wallapop_alerts| MAIL[email-alerts<br/>Python consumer]
    MAIL --> GM[Gmail SMTP]
```

| Component | Role |
|---|---|
| **Apache NiFi** | Reads `config.json`, polls the item page every minute, extracts the JSON embedded in the page (`__NEXT_DATA__`) and publishes a normalized message to Kafka. |
| **Apache Kafka** | Event bus. Topics: `wallapop_prices` (prices) and `wallapop_alerts` (alerts). |
| **PyFlink** | Keeps the last seen price per item in keyed state and emits an alert when `price <= target` **and** the price dropped since the previous reading. |
| **api** (FastAPI + MongoDB) | Users, magic-link sign-in and alerts. Checks that an item exists before saving an alert, and exposes `/internal` endpoints for NiFi. |
| **web** (React + Vite + Tailwind) | Sign-in, alert dashboard and privacy policy, built with the reusable components of the author's design system. |
| **email-alerts** | Small Python consumer that reads alerts and sends them by Gmail. Without credentials it only prints them. |

The Flink image is built from [flink.Dockerfile](flink.Dockerfile), which adds the Kafka connector JARs and PyFlink.

## Requirements

- Docker with Docker Compose v2
- About 8 GB of free RAM (NiFi and Flink are heavy)

## Run it

1. Create your environment file:

   ```bash
   cp .env.example .env
   ```

   Edit `.env`: set a NiFi password (12 characters minimum). The email variables are optional.

2. Set the item to watch in [config.json](config.json) (item URL and target price in EUR).

3. Start everything:

   ```bash
   docker compose up -d --build
   ```

   This starts Zookeeper, Kafka, creates both topics, starts the Flink cluster, submits the PyFlink job, starts NiFi and the alerts consumer. The first build downloads several GB of images.

4. Import the NiFi flow (one-time, manual step):
   1. Open <https://localhost:8443/nifi> (accept the self-signed certificate) and sign in with the credentials from `.env`.
   2. Drag a **Process Group** onto the canvas and use the **Import from file** icon to select [main.json](main.json).
   3. Enter the group and start all processors.

5. Check that it works:

   ```bash
   # Prices published by NiFi
   docker compose exec kafka kafka-console-consumer --bootstrap-server kafka:29092 --topic wallapop_prices --from-beginning

   # Alerts produced by Flink
   docker compose exec kafka kafka-console-consumer --bootstrap-server kafka:29092 --topic wallapop_alerts --from-beginning

   # Alerts consumer output
   docker compose logs -f email-alerts
   ```

   The Flink UI is at <http://localhost:8081>.

6. Open the web app at <http://localhost:8080>. Sign-in emails are captured by Mailpit at <http://localhost:8025> (no real email is sent in development).

Stop everything with `docker compose down`.

### Web and API

- The web is available in Spanish and English (switcher in the header); sign-in and removal emails follow the language chosen.
- Sign-in uses single-use magic links (no passwords). The session is a signed, HTTP-only cookie.
- Creating an alert first checks the item on Wallapop from the server (only `wallapop.com` item URLs are accepted) and reports if it does not exist or has no price.
- `POST /internal/alerts/{id}/removed` (token protected, not exposed by nginx) closes an alert and emails the user when an item disappears.
- Account deletion removes the user and all their alerts; every alert email is meant to carry an unsubscribe link.
- API tests: `docker run --rm -v "$PWD/api:/srv" -w /srv python:3.12-slim sh -c "pip install -q -r requirements-dev.txt && pytest -q"`.
- To send real emails, set the `SMTP_*` and `MAIL_FROM` variables in `.env` (see `.env.example`).

### Email alerts

Set `EMAIL_SENDER`, `EMAIL_RECIPIENT` and `EMAIL_APP_PASSWORD` in `.env`. The password must be a Gmail **App Password** (Google Account > Security > App passwords), not your normal password. `.env` is git-ignored; never commit it.

## Message formats

Price message (NiFi to `wallapop_prices`):

```json
{"id":"item-slug-123","title":"Item title","price":1499,"city":"Madrid","url":"https://...","target_price":1500,"timestamp":"..."}
```

Alert (Flink to `wallapop_alerts`):

```json
{"type":"TARGET_PRICE_REACHED","id":"item-slug-123","title":"Item title","current_price":1495.0,"target_price":1500.0,"last_price":1499.0,"savings":4.0,"url":"https://...","timestamp":"..."}
```

## Project layout

```
.
├── docker-compose.yml     # Whole stack
├── flink.Dockerfile       # Flink image with Kafka connector JARs and PyFlink
├── alerts.Dockerfile      # Image for the email alerts consumer
├── flink-job/
│   └── sniffer_job.py     # PyFlink job (price drop detection)
├── email_alerts.py        # Kafka consumer that sends alerts by email
├── main.json              # NiFi flow export
├── config.json            # Items to watch
└── .env.example           # Environment variables template
```

## Known limitations and roadmap

- NiFi and the email-alerts service are not yet connected to the web app: NiFi still reads `config.json` (first item only) and alerts go to one fixed recipient. Next step: NiFi reads `/internal/alerts/active`, includes the recipient and unsubscribe link in each message, and calls `/internal/alerts/{id}/removed` on a 404.
- The last price per item lives in Flink keyed state (`ValueState`) with checkpoints every 10 s, but the state backend is the default in-memory one and there is no savepoint on restart, so state is lost if the cluster is recreated. Next step: RocksDB backend with a persistent checkpoint directory.
- The NiFi flow must be imported by hand (step 4).
- Not yet verified against a live Wallapop item page (the parsing is covered by tests with sample HTML).

## License

No license has been chosen yet.
