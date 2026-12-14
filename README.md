# Wallapop Sniffer

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Real-time price monitoring for [Wallapop](https://wallapop.com), in the spirit of CamelCamelCamel. Users sign in on a small web app, add the Wallapop items they want to watch with a target price, and get an email when the price drops to that target (or when the item disappears). Everything is processed by a streaming pipeline: NiFi, Kafka and Flink.

| Sign in (no password) | Alert dashboard |
|---|---|
| ![Sign-in page](docs/screenshots/login.jpg) | ![Alert dashboard](docs/screenshots/dashboard.jpg) |

> **Educational project.** Scraping Wallapop may go against its Terms of Service. This repository exists to demonstrate a streaming architecture (NiFi + Kafka + Flink). Use it at your own risk, with a low request rate and only on your own machine. Do not use it to scrape at scale or to resell data. It is not affiliated with Wallapop.

## What this project demonstrates

- **Event-driven design:** NiFi ingests, Kafka decouples, Flink decides, and a consumer notifies. Each stage can fail or scale on its own.
- **Stateful stream processing:** Flink keyed state (the last price per alert) with RocksDB checkpoints and ZooKeeper high availability, so an alert fires on a *drop* and not on every reading, and the state survives restarts.
- **A real API around it:** FastAPI + MongoDB with magic-link sign-in (no passwords), signed HTTP-only cookies, rate limiting, SSRF protection on user-supplied URLs, and shared-token internal endpoints.
- **Reproducible infrastructure:** one `docker compose up`. Even the NiFi flow is created from code through its REST API, so there is no manual setup.
- **Tested and checked:** 31 API tests, a typed and linted React app, and an end-to-end run with real email delivery.

## Architecture

```mermaid
flowchart LR
    USER([User]) --> WEB[web<br/>React + nginx]
    WEB -->|/api| API[api<br/>FastAPI]
    API <--> MONGO[(MongoDB<br/>users + alerts)]
    API -->|sign-in links, removal notices| MAIL[(SMTP<br/>Mailpit in dev)]

    NIFI[Apache NiFi<br/>poll + scrape] -->|GET /internal/alerts/active| API
    WP[(Wallapop<br/>item pages)] --> NIFI
    NIFI -->|404: POST /internal/alerts/id/removed| API
    NIFI -->|wallapop_prices| K[(Apache Kafka)]
    K --> FLINK[PyFlink job<br/>keyed state: last price per alert]
    FLINK -->|wallapop_alerts| K
    K --> ALERTS[email-alerts<br/>consumer]
    ALERTS --> MAIL
```

| Component | Role |
|---|---|
| **web** (React 19, Vite, Tailwind 4) | Sign-in, alert dashboard, privacy policy. Spanish and English. Built on the author's reusable design-system components. |
| **api** (FastAPI + MongoDB) | Magic-link sign-in, alerts, item check on creation, `/internal` endpoints for NiFi. |
| **Apache NiFi** | Every minute reads the active alerts from the API, fetches each item page, extracts the JSON embedded in it (`__NEXT_DATA__`) and publishes a price message to Kafka. On a 404 it tells the API the item is gone. The flow is created automatically by [nifi/setup_flow.py](nifi/setup_flow.py). |
| **Apache Kafka** | Event bus. Topics: `wallapop_prices` and `wallapop_alerts`. |
| **PyFlink** | Keeps the last price per alert in keyed state (`ValueState`, RocksDB backend, checkpoints every 10 s) and emits an alert when `price <= target` **and** the price dropped since the previous reading. Malformed messages are discarded with a warning. The state survives restarts (see below). |
| **email-alerts** | Kafka consumer that emails each alert to the user who created it, in their language, with an unsubscribe link. |

The Flink image is built from [flink.Dockerfile](flink.Dockerfile), which adds the Kafka connector JARs and PyFlink.

## Requirements

- Docker with Docker Compose v2
- About 8 GB of free RAM (NiFi and Flink are heavy)

## Run it

1. Create your environment file and fill in the values (see the comments inside):

   ```bash
   cp .env.example .env
   ```

2. Start everything:

   ```bash
   docker compose up -d --build
   ```

   This starts Zookeeper, Kafka (and creates the topics), the Flink cluster (and submits the job), MongoDB, the API, the web app, Mailpit, NiFi, and a one-shot `nifi-setup` container that creates and starts the NiFi flow. The first build downloads several GB of images.

3. Open the web app at <http://localhost:8080> (if that port is taken, set `WEB_PORT` and `PUBLIC_BASE_URL` in `.env`), sign in with your email, and add an alert. In development no real email is sent: sign-in links and alerts are captured by Mailpit at <http://localhost:8025>.

Other useful URLs: Flink UI <http://localhost:8081>, NiFi <https://localhost:8443/nifi> (credentials from `.env`).

Check each stage:

```bash
docker compose exec kafka kafka-console-consumer --bootstrap-server kafka:29092 --topic wallapop_prices --from-beginning
docker compose exec kafka kafka-console-consumer --bootstrap-server kafka:29092 --topic wallapop_alerts --from-beginning
docker compose logs -f email-alerts
```

Stop everything with `docker compose down`. Data is kept in volumes (MongoDB, Kafka, ZooKeeper and the Flink state), so the next `docker compose up` resumes where it left off. Add `-v` to delete all of it.

### Real emails

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_STARTTLS`, `SMTP_USER`, `SMTP_PASSWORD` and `MAIL_FROM` in `.env`. For Gmail use `smtp.gmail.com`, port `587`, STARTTLS `true` and an **App Password** (Google Account > Security > App passwords), never your normal password. For a verified domain, [Resend](https://resend.com) works too: host `smtp.resend.com`, port `587`, STARTTLS `true`, user `resend`, and an API key as the password. `.env` is git-ignored: never commit it. Also set `PUBLIC_BASE_URL` to the public address of the web app (it is used in email links) and `COOKIE_SECURE=true` when serving over HTTPS.

## How it works

- **Sign-in** uses single-use magic links (no passwords). The link opens a page with a confirm button, so email link scanners cannot burn the token. The session is a signed, HTTP-only cookie.
- **Creating an alert** first checks the item on Wallapop from the server. Only `https://wallapop.com/item/...` URLs are accepted (redirects are re-validated), and it reports if the item does not exist or has no price. Requests are rate limited per IP.
- **Alerts are processed per alert**, not per item, so two users with different targets for the same item are independent.
- **Removed items:** when NiFi gets a 404/410 it calls `POST /internal/alerts/{id}/removed`. The alert leaves the queue and the user gets an email.
- **State persistence:** Flink checkpoints go to a volume (`flink-data`) and ZooKeeper remembers where the latest one is. If the cluster is recreated, the JobManager recovers the same job from its last checkpoint, so the last known price of every alert is not lost. Verified by storing a price, recreating all containers and checking that a later lower price still produced an alert with the old price as `last_price`.
- **Privacy:** the user can delete an alert, use the unsubscribe link in any email, or delete the account (all data). The `/internal` endpoints need a shared token and are not exposed by nginx.

## Message formats

Price message (NiFi to `wallapop_prices`):

```json
{"alert_id":"6b1d...","title":"Item title","price":100.0,"city":"Valencia","url":"https://wallapop.com/item/...","target_price":90,"email":"user@example.com","lang":"es","unsubscribe_url":"http://localhost:8080/unsubscribe?token=...","timestamp":"2026-12-12T21:24:31Z"}
```

Alert (Flink to `wallapop_alerts`):

```json
{"type":"TARGET_PRICE_REACHED","alert_id":"6b1d...","email":"user@example.com","lang":"es","unsubscribe_url":"...","title":"Item title","current_price":85.0,"target_price":90.0,"last_price":100.0,"savings":15.0,"url":"https://wallapop.com/item/...","timestamp":"..."}
```

## Tests

API tests (31, use an in-memory storage and a fake Wallapop):

```bash
docker run --rm -v "$PWD/api:/srv" -w /srv python:3.12-slim sh -c "pip install -q -r requirements-dev.txt && pytest -q"
```

Web: `cd web && npm ci && npm run typecheck && npm run lint && npm run build`.

## Project layout

```
.
├── docker-compose.yml     # Whole stack
├── api/                   # FastAPI service (app/ and tests/)
├── web/                   # React web app (src/components come from the author's design system)
├── nifi/                  # Script that creates the NiFi flow through its REST API
├── docs/screenshots/      # Images used in this README
├── flink-job/
│   └── sniffer_job.py     # PyFlink job (price drop detection)
├── flink.Dockerfile       # Flink image with Kafka connector JARs and PyFlink
├── email_alerts.py        # Kafka consumer that emails alerts
├── alerts.Dockerfile
└── .env.example           # Environment variables template
```

## Known limitations and roadmap

- The full pipeline was verified against a simulated Wallapop (price drops and 404s, with real email delivery through Resend), and the item check and NiFi scraping were verified once against a live Wallapop item (December 2026). Wallapop may change its page layout or block automated requests at any time.
- An item that is sold but still online (no price in the page) produces a malformed message that Flink discards; the alert stays open.
- Flink runs a single JobManager. State persistence uses ZooKeeper-based high availability with checkpoints on a local volume, which is enough to survive restarts and recreating the containers, but not the loss of the host. Production would use shared storage (S3/HDFS) and standby JobManagers.
- The API rate limiter is in memory (single instance).
- The privacy policy is a practical template, not legal advice. Have it reviewed before opening the service to the public.

## License

Released under the [MIT License](LICENSE). This is an educational project and is not affiliated with Wallapop; check their terms of service before running it against their site.
