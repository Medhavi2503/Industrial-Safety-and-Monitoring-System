const LIMITS = {
  temperature: {
    warn: 80, critical: 90, unit: '°C',
    warnMsg:     'Temperature is elevated. Check ventilation.',
    criticalMsg: 'CRITICAL temperature! Evacuate zone immediately.',
  },
  humidity: {
    warn: 70, critical: 85, unit: '%',
    warnMsg:     'High humidity. Check drainage systems.',
    criticalMsg: 'CRITICAL humidity! Risk of equipment damage.',
  },
  gas: {
    warn: 400, critical: 700, unit: 'ppm',
    warnMsg:     'Gas level rising. Increase ventilation immediately.',
    criticalMsg: 'CRITICAL gas level! Evacuate zone, risk of poisoning.',
  },
  co2: {
    warn: 700, critical: 850, unit: 'ppm',
    warnMsg:     'CO2 is rising. Increase ventilation.',
    criticalMsg: 'CRITICAL CO2 level! Evacuate zone now.',
  },
  sound: {
    warn: 85, critical: 105, unit: 'dB',
    warnMsg:     'Sound level high. Workers must wear ear protection.',
    criticalMsg: 'CRITICAL sound level! Hearing damage risk. Stop machinery.',
  },
  noise: {
    warn: 85, critical: 100, unit: 'dB',
    warnMsg:     'Noise level high. Issue ear protection.',
    criticalMsg: 'CRITICAL noise! Enforce earmuffs immediately.',
  },
  vibration: {
    warn: 5, critical: 8, unit: 'mm/s',
    warnMsg:     'Vibration elevated. Inspect machinery.',
    criticalMsg: 'CRITICAL vibration! Stop machine, check for fault.',
  },
};

function checkSensor(zone, sensorType, value) {
  const limit = LIMITS[sensorType];
  if (!limit) return null;

  let severity = null;
  let message  = null;

  if (value >= limit.critical) {
    severity = 'CRITICAL';
    message  = `[${zone}] ${limit.criticalMsg} (${value}${limit.unit})`;
  } else if (value >= limit.warn) {
    severity = 'WARNING';
    message  = `[${zone}] ${limit.warnMsg} (${value}${limit.unit})`;
  }

  if (!severity) return null;

  const ratio      = (value - limit.warn) / (limit.critical - limit.warn);
  const confidence = Math.min(0.99, 0.82 + ratio * 0.17).toFixed(2);

  return { zone, sensor: sensorType, value, severity, message,
           confidence: parseFloat(confidence) };
}

module.exports = { checkSensor };