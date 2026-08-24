const mqtt = require("mqtt");
const readline = require("readline");

const MQTT_URL =
    "mqtt://broker.emqx.io";

const MQTT_TOPIC =
    "roblox/chat";


const client =
    mqtt.connect(MQTT_URL);


const rl =
    readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });


client.on("connect", () => {

    console.log(
        "Connected to MQTT"
    );

    console.log(
        "Type your message:"
    );

    ask();

});


function ask() {

    rl.question("> ", (message) => {

        if (
            message.trim() !== ""
        ) {

            client.publish(
                MQTT_TOPIC,
                message
            );

            console.log(
                "[SENT]",
                message
            );

        }

        ask();

    });

}