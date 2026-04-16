const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const mqtt = require('mqtt');

const SERIAL_PORT = 'COM11';
const BAUD_RATE   = 9600;
const BROKER_URL  = 'mqtt://localhost:1883';
const TOPIC_BASE  = 'safeguard';

// Connect to Mosquitto
const client = mqtt.connect(BROKER_URL);

client.on('connect', () => {
  console.log('[MQTT] Connected to Mosquitto broker');
  startSerial();
});

client.on('error', (err) => {
  console.error('[MQTT] Broker error:', err.message);
});

function startSerial() {
  const port = new SerialPort({ path: SERIAL_PORT, baudRate: BAUD_RATE });
  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  port.on('open', () => console.log('[Serial] Arduino connected on COM11'));

  parser.on('data', (line) => {
    try {
      const data = JSON.parse(line.trim());

      // Publish each sensor to its own topic
      client.publish(`${TOPIC_BASE}/temp`,      String(data.temp));
      client.publish(`${TOPIC_BASE}/humidity`,  String(data.humidity));
      client.publish(`${TOPIC_BASE}/co2`,       String(data.co2));
      client.publish(`${TOPIC_BASE}/gas`,       String(data.gas));
      client.publish(`${TOPIC_BASE}/sound`,     String(data.sound));
      client.publish(`${TOPIC_BASE}/vibration`, String(data.vibration));

      // Also publish full payload as one combined topic
      client.publish(`${TOPIC_BASE}/all`, JSON.stringify({
        ...data,
        timestamp: new Date().toISOString()
      }));

      console.log(`[Bridge] Published | T:${data.temp} H:${data.humidity} CO2:${data.co2}`);
    } catch (e) {
      console.warn('[Bridge] Bad data:', line.trim());
    }
  });

  port.on('error', (err) => {
    console.error('[Serial] Error:', err.message);
    setTimeout(startSerial, 5000);
  });
}