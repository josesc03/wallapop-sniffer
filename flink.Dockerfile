FROM flink:1.18-scala_2.12

RUN wget -P /opt/flink/lib \
    https://repo1.maven.org/maven2/org/apache/flink/flink-connector-kafka/1.17.1/flink-connector-kafka-1.17.1.jar

RUN wget -P /opt/flink/lib \
    https://repo1.maven.org/maven2/org/apache/kafka/kafka-clients/3.4.0/kafka-clients-3.4.0.jar

RUN apt-get update && apt-get install -y python3-pip && \
    pip3 install apache-flink==1.18.0

# Directorio del estado persistente (checkpoints de RocksDB); se monta como volumen
RUN mkdir -p /flink-data && chown flink:flink /flink-data
