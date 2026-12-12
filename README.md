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

Stop everything with `docker compose down`.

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

- NiFi only processes the first item of `config.json` (`$.products[0]`). Supporting several items needs a SplitJson processor.
- The last price per item lives in Flink keyed state (`ValueState`) with checkpoints every 10 s, but the state backend is the default in-memory one and there is no savepoint on restart, so state is lost if the cluster is recreated. Next step: RocksDB backend with a persistent checkpoint directory.
- The NiFi flow must be imported by hand (step 4).
- Planned: a Spring Boot service that consumes `wallapop_prices`, stores the price history in PostgreSQL and exposes a REST API, with Testcontainers tests and a GitHub Actions pipeline.

## License

No license has been chosen yet.
