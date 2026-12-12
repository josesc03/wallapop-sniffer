import json
import logging
import os

from pyflink.common import Configuration, Types
from pyflink.common.serialization import SimpleStringSchema
from pyflink.datastream import KeyedProcessFunction, RuntimeContext, StreamExecutionEnvironment
from pyflink.datastream.connectors.kafka import FlinkKafkaConsumer, FlinkKafkaProducer
from pyflink.datastream.state import ValueStateDescriptor

# ── CONFIG ────────────────────────────────────────────────────────
KAFKA_BROKER = os.environ.get("KAFKA_BROKER", "kafka:29092")
INPUT_TOPIC = "wallapop_prices"
OUTPUT_TOPIC = "wallapop_alerts"
CHECKPOINT_INTERVAL_MS = 10_000

logger = logging.getLogger("sniffer_job")


def parse_message(raw):
    """Devuelve (alert_id, mensaje_original) o None si el mensaje no es válido."""
    try:
        item = json.loads(raw)
        # Se valida aquí para descartar mensajes mal formados antes del estado
        float(item["price"])
        float(item["target_price"])
        # El estado es por alerta (no por artículo): cada usuario tiene su propio precio objetivo
        item["email"]
        return item["alert_id"], raw
    except (ValueError, KeyError, TypeError) as e:
        logger.warning("Discarding malformed message (%s): %s", e.__class__.__name__, raw)
        return None


class PriceDropDetector(KeyedProcessFunction):
    """Guarda el último precio por artículo en estado gestionado de Flink (ValueState)
    y emite una alerta cuando el precio baja y alcanza el precio objetivo."""

    def open(self, runtime_context: RuntimeContext):
        self.last_price_state = runtime_context.get_state(
            ValueStateDescriptor("last_price", Types.DOUBLE())
        )

    def process_element(self, value, ctx):
        item = json.loads(value[1])
        current_price = float(item["price"])
        target_price = float(item["target_price"])

        last_price = self.last_price_state.value()
        self.last_price_state.update(current_price)

        # Primer avistamiento: solo se guarda el precio, no hay con qué comparar
        if last_price is None:
            return

        if current_price <= target_price and current_price < last_price:
            yield json.dumps({
                "type": "TARGET_PRICE_REACHED",
                "alert_id": item["alert_id"],
                "email": item["email"],
                "lang": item.get("lang", "en"),
                "unsubscribe_url": item.get("unsubscribe_url", ""),
                "title": item["title"],
                "current_price": current_price,
                "target_price": target_price,
                "last_price": last_price,
                "savings": round(last_price - current_price, 2),
                "url": item["url"],
                "timestamp": item["timestamp"],
            })


# ── ENTORNO ───────────────────────────────────────────────────────
config = Configuration()
config.set_string("python.executable", "python3")
env = StreamExecutionEnvironment.get_execution_environment(config)
env.set_parallelism(1)  # Para evitar problemas de orden en esta demo
env.enable_checkpointing(CHECKPOINT_INTERVAL_MS)

# ── CONSUMER ─────────────────────────────────────────────────────
consumer = FlinkKafkaConsumer(
    topics=INPUT_TOPIC,
    deserialization_schema=SimpleStringSchema(),
    properties={
        "bootstrap.servers": KAFKA_BROKER,
        "group.id": "flink-sniffer-group",
        "auto.offset.reset": "earliest",
    },
)

# ── PIPELINE ──────────────────────────────────────────────────────
alerts = (
    env.add_source(consumer)
    .map(parse_message, output_type=Types.TUPLE([Types.STRING(), Types.STRING()]))
    .filter(lambda parsed: parsed is not None)
    .key_by(lambda parsed: parsed[0])
    .process(PriceDropDetector(), output_type=Types.STRING())
)

# ── PRODUCER: Kafka wallapop_alerts ──────────────────────────────
alerts.add_sink(
    FlinkKafkaProducer(
        topic=OUTPUT_TOPIC,
        serialization_schema=SimpleStringSchema(),
        producer_config={"bootstrap.servers": KAFKA_BROKER},
    )
)

# ── ARRANCAR ──────────────────────────────────────────────────────
env.execute("Wallapop Sniffer Job")
