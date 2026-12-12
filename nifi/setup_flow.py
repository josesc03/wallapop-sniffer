"""Crea y arranca el flow de NiFi a través de su API REST.

Sustituye a la importación manual de un JSON: al ser código, el flow se puede revisar y es
idempotente (si el grupo ya existe, solo se asegura de que esté arrancado).

Flow:
  GenerateFlowFile (cada minuto)
    -> InvokeHTTP  GET /internal/alerts/active de la API
    -> SplitJson   (una FlowFile por alerta)
    -> EvaluateJsonPath (url, target_price, email, ...)
    -> InvokeHTTP  GET del artículo en Wallapop
         Response -> ReplaceText -> EvaluateJsonPath -> ReplaceText -> PublishKafka
         No Retry (404/410) -> RouteOnAttribute -> InvokeHTTP POST /internal/alerts/{id}/removed
"""
import os
import sys
import time

import requests
import urllib3

urllib3.disable_warnings()

NIFI = os.environ.get("NIFI_URL", "https://nifi:8443")
API = os.environ.get("API_URL", "http://api:8000")
USERNAME = os.environ["NIFI_USERNAME"]
PASSWORD = os.environ["NIFI_PASSWORD"]
INTERNAL_TOKEN = os.environ["SNIFFER_INTERNAL_TOKEN"]
KAFKA_BROKER = os.environ.get("KAFKA_BROKER", "kafka:29092")
PRICES_TOPIC = os.environ.get("PRICES_TOPIC", "wallapop_prices")
POLL_PERIOD = os.environ.get("POLL_PERIOD", "1 min")
# Permite apuntar el flow a un Wallapop simulado en las pruebas
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
GROUP_NAME = "wallapop-sniffer"

session = requests.Session()
session.verify = False


def call(method: str, path: str, **kwargs):
    response = session.request(method, f"{NIFI}/nifi-api{path}", timeout=30, **kwargs)
    if not response.ok:
        sys.exit(f"NiFi {method} {path} -> {response.status_code}: {response.text[:800]}")
    return response


def wait_for_nifi() -> None:
    print("Waiting for NiFi...", flush=True)
    for _ in range(120):
        try:
            if session.get(f"{NIFI}/nifi-api/access/config", timeout=5).ok:
                return
        except requests.RequestException:
            pass
        time.sleep(5)
    sys.exit("NiFi did not become ready in time")


def login() -> None:
    token = call("POST", "/access/token", data={"username": USERNAME, "password": PASSWORD}).text
    session.headers["Authorization"] = f"Bearer {token}"


def set_state(group_id: str, state: str) -> None:
    call("PUT", f"/flow/process-groups/{group_id}", json={"id": group_id, "state": state})


def create_processor(group_id, name, type_, x, y, properties, terminate=(), period=None):
    config = {"properties": properties, "autoTerminatedRelationships": list(terminate)}
    if period:
        config["schedulingPeriod"] = period
    body = {
        "revision": {"version": 0},
        "component": {"type": type_, "name": name, "position": {"x": x, "y": y}, "config": config},
    }
    processor = call("POST", f"/process-groups/{group_id}/processors", json=body).json()
    return processor["id"]


def connect(group_id, source, destination, relationships):
    def end(processor_id):
        return {"id": processor_id, "groupId": group_id, "type": "PROCESSOR"}

    body = {
        "revision": {"version": 0},
        "component": {
            "source": end(source),
            "destination": end(destination),
            "selectedRelationships": relationships,
        },
    }
    call("POST", f"/process-groups/{group_id}/connections", json=body)


def build_flow(group_id: str) -> None:
    std = "org.apache.nifi.processors.standard"
    token_header = {"X-Internal-Token": INTERNAL_TOKEN}
    http_ends = ["Failure", "No Retry", "Original", "Retry"]

    generate = create_processor(
        group_id, "Every minute", f"{std}.GenerateFlowFile", 0, 0, {"File Size": "0B"},
        period=POLL_PERIOD,
    )
    list_alerts = create_processor(
        group_id, "Get active alerts", f"{std}.InvokeHTTP", 0, 200,
        {"HTTP Method": "GET", "Remote URL": f"{API}/internal/alerts/active", **token_header},
        terminate=http_ends,
    )
    split = create_processor(
        group_id, "One FlowFile per alert", f"{std}.SplitJson", 0, 400,
        {"JsonPath Expression": "$[*]"}, terminate=["failure", "original"],
    )
    attrs = create_processor(
        group_id, "Read alert fields", f"{std}.EvaluateJsonPath", 0, 600,
        {
            "Destination": "flowfile-attribute",
            "alert_id": "$.id", "url": "$.url", "target_price": "$.target_price",
            "email": "$.email", "unsubscribe_url": "$.unsubscribe_url", "lang": "$.lang",
        },
        terminate=["failure", "unmatched"],
    )
    fetch = create_processor(
        group_id, "Fetch Wallapop item", f"{std}.InvokeHTTP", 0, 800,
        {"HTTP Method": "GET", "Remote URL": "${url}", "Useragent": USER_AGENT},
        terminate=["Failure", "Original", "Retry"],
    )
    gone = create_processor(
        group_id, "Item gone? (404/410)", f"{std}.RouteOnAttribute", 500, 800,
        {
            "Routing Strategy": "Route to Property name",
            "gone": "${invokehttp.status.code:equals(404):or(${invokehttp.status.code:equals(410)})}",
        },
        terminate=["unmatched"],
    )
    notify = create_processor(
        group_id, "Tell API the item is gone", f"{std}.InvokeHTTP", 500, 1000,
        {"HTTP Method": "POST", "Remote URL": f"{API}/internal/alerts/${{alert_id}}/removed",
         **token_header},
        terminate=http_ends + ["Response"],
    )
    extract = create_processor(
        group_id, "Extract __NEXT_DATA__", f"{std}.ReplaceText", 0, 1000,
        {
            "Regular Expression": r'(?s).*<script id="__NEXT_DATA__" type="application/json">(.*?)</script>.*',
            "Replacement Value": "$1",
            "Evaluation Mode": "Entire text",
        },
        terminate=["failure"],
    )
    item_fields = create_processor(
        group_id, "Read item fields", f"{std}.EvaluateJsonPath", 0, 1200,
        {
            "Destination": "flowfile-attribute",
            "title": "$.props.pageProps.item.title.original",
            "price": "$.props.pageProps.item.price.cash.amount",
            "city": "$.props.pageProps.item.location.city",
        },
        terminate=["failure", "unmatched"],
    )
    message = create_processor(
        group_id, "Build price message", f"{std}.ReplaceText", 0, 1400,
        {
            "Regular Expression": "(?s).*",
            "Replacement Strategy": "Always Replace",
            "Evaluation Mode": "Entire text",
            "Replacement Value": (
                '{"alert_id":"${alert_id}","title":"${title:escapeJson()}","price":${price},'
                '"city":"${city:escapeJson()}","url":"${url}","target_price":${target_price},'
                '"email":"${email}","lang":"${lang}","unsubscribe_url":"${unsubscribe_url}",'
                "\"timestamp\":\"${now():format(\"yyyy-MM-dd'T'HH:mm:ss'Z'\", 'UTC')}\"}"
            ),
        },
        terminate=["failure"],
    )
    publish = create_processor(
        group_id, "Publish to Kafka", "org.apache.nifi.processors.kafka.pubsub.PublishKafka_2_6",
        0, 1600,
        {"bootstrap.servers": KAFKA_BROKER, "topic": PRICES_TOPIC, "use-transactions": "false"},
        terminate=["failure", "success"],
    )

    connect(group_id, generate, list_alerts, ["success"])
    connect(group_id, list_alerts, split, ["Response"])
    connect(group_id, split, attrs, ["split"])
    connect(group_id, attrs, fetch, ["matched"])
    connect(group_id, fetch, extract, ["Response"])
    connect(group_id, fetch, gone, ["No Retry"])
    connect(group_id, gone, notify, ["gone"])
    connect(group_id, extract, item_fields, ["success"])
    connect(group_id, item_fields, message, ["matched"])
    connect(group_id, message, publish, ["success"])


def main() -> None:
    wait_for_nifi()
    login()
    root = call("GET", "/flow/process-groups/root").json()["processGroupFlow"]["id"]
    groups = call("GET", f"/process-groups/{root}/process-groups").json()["processGroups"]
    existing = next((g for g in groups if g["component"]["name"] == GROUP_NAME), None)
    if existing:
        group_id = existing["id"]
        print(f"Group '{GROUP_NAME}' already exists, making sure it is running", flush=True)
    else:
        body = {
            "revision": {"version": 0},
            "component": {"name": GROUP_NAME, "position": {"x": 0, "y": 0}},
        }
        group_id = call("POST", f"/process-groups/{root}/process-groups", json=body).json()["id"]
        build_flow(group_id)
        print("Flow created", flush=True)
    set_state(group_id, "RUNNING")
    print("Flow running", flush=True)


if __name__ == "__main__":
    main()
