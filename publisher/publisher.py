import argparse
import json
import random
import socket
import time
from datetime import datetime, timezone

import paho.mqtt.client as mqtt

INTERVAL_SECONDS = 2

SENSORS = [
    {"name": "temperature", "min": 20, "max": 23, "unit": "°C"},
    {"name": "humidite", "min": 40, "max": 50, "unit": "%"},
    {"name": "pression", "min": 1010, "max": 1015, "unit": "hPa"},
]


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--broker", default="localhost")
    parser.add_argument("--port", type=int, default=1883)
    parser.add_argument("--prefixe", default="salle/alexis-cyril/climat")
    return parser.parse_args()


def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code.is_failure:
        print(f"Connexion refusée : {reason_code}")
    else:
        print("Connecté au broker")


def on_connect_fail(client, userdata):
    print("Broker injoignable, nouvel essai...")


def on_disconnect(client, userdata, flags, reason_code, properties):
    if reason_code.is_failure:
        print("Connexion perdue, nouvel essai...")


def create_client():
    client_id = f"emetteur-{socket.gethostname()}"
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id)
    client.on_connect = on_connect
    client.on_connect_fail = on_connect_fail
    client.on_disconnect = on_disconnect
    client.reconnect_delay_set(min_delay=1, max_delay=3)
    return client


def read_sensor(sensor):
    return {
        "valeur": round(random.uniform(sensor["min"], sensor["max"]), 1),
        "unite": sensor["unit"],
        "date": datetime.now(timezone.utc).isoformat(),
    }


def publish_all(client, prefix):
    for sensor in SENSORS:
        topic = f"{prefix}/{sensor['name']}"
        message = json.dumps(read_sensor(sensor), ensure_ascii=False)
        client.publish(topic, message, retain=True)
        print(f"{topic} {message}")


def main():
    args = parse_args()
    client = create_client()
    client.connect_async(args.broker, args.port)
    client.loop_start()

    try:
        while True:
            if client.is_connected():
                publish_all(client, args.prefixe)
            time.sleep(INTERVAL_SECONDS)
    except KeyboardInterrupt:
        print("Arrêt")
    finally:
        client.disconnect()
        client.loop_stop()


if __name__ == "__main__":
    main()
