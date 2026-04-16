#include <DHT.h>

#define DHTPIN   2
#define DHTTYPE  DHT22
#define BUZZER   8

DHT dht(DHTPIN, DHTTYPE);

const int CO2_PIN = A0;
const int GAS_PIN = A1;
const int SND_PIN = A2;
const int VIB_PIN = 3;

// ─── Thresholds ───────────────────────────────────────────────────────────────
const float TEMP_WARN = 35.0;
const float TEMP_CRIT = 45.0;
const int   HUM_WARN  = 70;
const int   HUM_CRIT  = 85;
const int   CO2_WARN  = 600;
const int   CO2_CRIT  = 800;
const int   GAS_WARN  = 400;
const int   GAS_CRIT  = 600;
const int   SND_WARN  = 600;
const int   SND_CRIT  = 800;

void setup() {
  Serial.begin(9600);
  pinMode(DHTPIN, INPUT_PULLUP);
  dht.begin();
  pinMode(VIB_PIN, INPUT_PULLUP); // internal pullup for vibration sensor
  pinMode(BUZZER,  OUTPUT);
  digitalWrite(BUZZER, LOW);
  delay(3000); // warm-up time for DHT22 and MQ sensors
  beep(200); delay(100); beep(200);
}

void loop() {
  float temp     = dht.readTemperature();
  float humidity = dht.readHumidity();
  int   co2      = analogRead(CO2_PIN);
  int   gas      = analogRead(GAS_PIN);
  int   sound    = analogRead(SND_PIN);
  int   vib      = digitalRead(VIB_PIN);

  // ─── Replace nan with 0 ───────────────────────────────────────────────────
  if (isnan(temp))     temp     = 0.0;
  if (isnan(humidity)) humidity = 0.0;

  // ─── Vibration: SW-420 is LOW when vibrating ──────────────────────────────
  int vibDetected = (vib == LOW) ? 1 : 0;

  // ─── Determine alert level ────────────────────────────────────────────────
  bool isCritical = (temp     >= TEMP_CRIT ||
                     humidity >= HUM_CRIT  ||
                     co2      >= CO2_CRIT  ||
                     gas      >= GAS_CRIT  ||
                     sound    >= SND_CRIT  ||
                     vibDetected == 1);

  bool isWarning  = (temp     >= TEMP_WARN ||
                     humidity >= HUM_WARN  ||
                     co2      >= CO2_WARN  ||
                     gas      >= GAS_WARN  ||
                     sound    >= SND_WARN);

  // ─── Buzzer ───────────────────────────────────────────────────────────────
  if (isCritical) {
    beep(100); delay(80);
    beep(100); delay(80);
    beep(100); delay(80);
  } else if (isWarning) {
    beep(400);
  }

  String level = isCritical ? "CRITICAL" : isWarning ? "WARNING" : "NORMAL";

  // ─── Send JSON ────────────────────────────────────────────────────────────
  Serial.print("{\"temp\":");        Serial.print(temp, 1);
  Serial.print(",\"humidity\":");    Serial.print(humidity, 1);
  Serial.print(",\"co2\":");         Serial.print(co2);
  Serial.print(",\"gas\":");         Serial.print(gas);
  Serial.print(",\"sound\":");       Serial.print(sound);
  Serial.print(",\"vibration\":");   Serial.print(vibDetected);
  Serial.print(",\"level\":\"");     Serial.print(level);
  Serial.println("\"}");

  delay(2000);
}

void beep(int duration) {
  digitalWrite(BUZZER, HIGH);
  delay(duration);
  digitalWrite(BUZZER, LOW);
}