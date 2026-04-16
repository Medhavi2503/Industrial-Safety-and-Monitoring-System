
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const mqtt = require('mqtt');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Set();
let sensorStore = {};

// WebSocket for React frontend
wss.on('connection', (ws) => {
  clients.add(ws);
  ws.send(JSON.stringify({ type: 'init', data: sensorStore }));
  ws.on('close', () => clients.delete(ws));
});

function broadcast(data) {
  const msg = JSON.stringify({ type: 'sensor', data });
  clients.forEach(ws => { if (ws.readyState === 1) ws.send(msg); });
}

// Subscribe to all Safeguard MQTT topics
const mqttClient = mqtt.connect('mqtt://localhost:1883');

mqttClient.on('connect', () => {
  console.log('[MQTT] Backend subscribed to broker');
  mqttClient.subscribe('safeguard/#'); // # = all subtopics
});

mqttClient.on('message', (topic, message) => {
  const sensor = topic.split('/')[1]; // e.g. "temp", "gas"
  const value  = message.toString();

  if (sensor === 'all') {
    try {
      const data = JSON.parse(value);
      data.level = getSeverity(data);
      sensorStore = { ...sensorStore, ...data };
      broadcast(data);
      console.log(`[MQTT] ${data.level} | T:${data.temp} H:${data.humidity} CO2:${data.co2}`);
    } catch(e) {}
  } else {
    sensorStore[sensor] = value;
  }
});

function getSeverity({ temp, humidity, co2, gas, sound, vibration }) {
  if (temp > 80 || co2 > 800 || gas > 600 || sound > 900 || vibration == 1) return 'CRITICAL';
  if (temp > 60 || co2 > 600 || gas > 400 || sound > 700) return 'WARNING';
  return 'NORMAL';
}

// REST fallback
app.get('/api/sensors', (req, res) => res.json(sensorStore));

server.listen(4000, () => console.log('[Server] Running on port 4000'));