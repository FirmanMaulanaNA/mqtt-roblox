const express = require("express");
const mqtt = require("mqtt");

const app = express();

const PORT = process.env.PORT || 10000;

const MQTT_URL = "mqtt://broker.emqx.io";
const MQTT_TOPIC = "roblox/chat";

let messages = [];
let nextId = 1;


// ==========================================
// MQTT
// ==========================================

const mqttClient = mqtt.connect(MQTT_URL);

mqttClient.on("connect", () => {

    console.log("================================");
    console.log("MQTT CONNECTED");
    console.log("Broker:", MQTT_URL);
    console.log("Topic:", MQTT_TOPIC);
    console.log("================================");

    mqttClient.subscribe(
        MQTT_TOPIC,
        (error) => {

            if (error) {

                console.error(
                    "Subscribe Error:",
                    error
                );

                return;
            }

            console.log(
                "Subscribed to:",
                MQTT_TOPIC
            );
        }
    );
});


mqttClient.on("message", (topic, payload) => {

    const text =
        payload.toString();

    const message = {

        id: nextId++,

        text: text,

        time: Date.now()
    };

    messages.push(message);

    if (messages.length > 500) {
        messages.shift();
    }

    console.log(
        "[MQTT MESSAGE]",
        text
    );
});


mqttClient.on("error", (error) => {

    console.error(
        "MQTT ERROR:",
        error.message
    );
});


// ==========================================
// TEST ENDPOINT
// ==========================================

app.get("/", (req, res) => {

    res.send(
        "Roblox MQTT Bridge Online"
    );

});


app.get("/test", (req, res) => {

    res.send(
        "NODE SERVER OK"
    );

});


// ==========================================
// STATUS
// ==========================================

app.get("/status", (req, res) => {

    res.json({

        online: true,

        mqtt:
            mqttClient.connected,

        topic:
            MQTT_TOPIC,

        messages:
            messages.length,

        lastId:
            nextId - 1

    });

});


// ==========================================
// ROBLOX POLL
// ==========================================

app.get("/poll", (req, res) => {

    const lastId =
        Number(
            req.query.lastId || 0
        );

    const newMessages =
        messages.filter(
            message =>
                message.id > lastId
        );

    res.json(
        newMessages
    );

});


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            "HTTP Server running on port",
            PORT
        );

    }
);